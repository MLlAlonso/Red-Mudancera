<?php

namespace App\Modules\SolicitudMudanza\Services;
use App\Modules\Empresa\Models\Empresa;
use App\Modules\Empresa\Services\EmpresaConfiguracionDocumentosService;
use App\Modules\SolicitudMudanza\Models\SolicitudMudanza;

class CotizacionService
{
    public function __construct(
        private EmpresaConfiguracionDocumentosService $documentosService,
        private ReciboColorService $colorService,
        private CotizacionPdfService $pdfService
    ) {}

    public function obtenerDatos(Empresa $empresa, int $solicitudId): array
    {
        $solicitud = $this->obtenerSolicitud($empresa, $solicitudId);
        $configuracion = $this->documentosService->obtener($empresa);

        return [
            'solicitud' => [
                'id' => $solicitud->id,
                'nombre' => $solicitud->nombre,
                'telefono' => $solicitud->telefono,
                'email' => $solicitud->email,
                'origen' => $solicitud->origen,
                'destino' => $solicitud->destino,
                'tipo_vivienda_origen' => $solicitud->tipo_vivienda,
                'tipo_vivienda_destino' => $solicitud->vivienda_destino,
                'pisos_origen' => $solicitud->origen_pisos,
                'elevador_origen' => $solicitud->origen_elevador,
                'acarreo_origen' => $solicitud->origen_acarreo,
                'pisos_destino' => $solicitud->destino_pisos,
                'elevador_destino' => $solicitud->destino_elevador,
                'acarreo_destino' => $solicitud->destino_acarreo,
                'tipo_servicio' => $solicitud->tipo_servicio,
                'distancia' => $solicitud->distancia_km,
                'tipo_mudanza' => $solicitud->tipo_mudanza,
                'inventario' => $solicitud->inventario,
            ],

            'empresa' => [
                'nombre' => $configuracion['nombre_comercial'],
                'nombre_comercial' => $configuracion['nombre_comercial'],
                'nombre_legal' => $empresa->empresa,
                'logo' => $empresa->logo_url,
                'representante' => $empresa->representante,
                'telefono' => $empresa->tel,
                'email' => $empresa->email,
                'rfc' => $empresa->rfc,
                'base' => $empresa->base,
            ],

            'configuracion' => [
                'seguro_porcentaje' => $configuracion['seguro_porcentaje'],
                'plantillas_clausulas' => $configuracion['plantillas_clausulas'] ?? [],
                'pie_pagina' => $configuracion['pie_pagina'],
            ],

            'colores' => $this->colorService->obtener($empresa),
        ];
    }

    public function generar(Empresa $empresa, int $solicitudId, array $data): array
    {
        $solicitud = $this->obtenerSolicitud($empresa, $solicitudId);
        $configuracion = $this->documentosService->obtener($empresa);
        $precioMudanza = round((float) $data['precio_mudanza'], 2);
        $precioAdicionalM3 = round((float) ($data['precio_adicional_m3'] ?? 0), 2);

        $maniobras = collect($data['maniobras'] ?? [])
            ->map(function ($maniobra) {
                return [
                    'descripcion' => trim($maniobra['descripcion']),
                    'precio' => round((float) $maniobra['precio'], 2),
                ];
            })
            ->values()
            ->all();

        $totalManiobras = round(collect($maniobras)->sum('precio'), 2);
        $tipoSeguro = $data['seguro_tipo'];
        $valorDeclarado = in_array($tipoSeguro,  ['cobrar', 'incluir_sin_costo'], true) ? round((float) ($data['seguro_valor_declarado'] ?? 0), 2) : 0;
        $porcentajeSeguro = $tipoSeguro === 'cobrar'  ? (float) $data['seguro_porcentaje'] : 0;
        $importeSeguroCalculado = $tipoSeguro === 'cobrar' ? round($valorDeclarado * ($porcentajeSeguro / 100), 2) : 0;
        $seguroCobrado = $tipoSeguro === 'cobrar' ? $importeSeguroCalculado : 0;
        $subtotal = round($precioMudanza + $seguroCobrado + $totalManiobras, 2);
        $aplicarIva = (bool) $data['aplicar_iva'];
        $porcentajeIva = 16;
        $importeIva = $aplicarIva ? round($subtotal * ($porcentajeIva / 100), 2) : 0;
        $total = round($subtotal + $importeIva, 2);

        $bloquesClausulas = collect($data['bloques_clausulas'] ?? [])
            ->sortBy('orden')
            ->values()
            ->map(function ($bloque, $index) {
                return [
                    'titulo' => trim($bloque['titulo']),
                    'contenido' => $this->sanitizarHtmlClausula((string) ($bloque['contenido'] ?? '')),
                    'orden' => $index,
                ];
            })
            ->filter(fn($bloque) => $bloque['titulo'] !== '' && trim(strip_tags($bloque['contenido'])) !== '')
            ->values()
            ->all();

        $cotizacion = [
            'fecha' => now()->format('d/m/Y'),

            'cliente' => [
                'nombre' => $data['nombre_cliente'],
                'telefono' => $data['telefono'],
                'correo' => $data['correo'] ?? null,
            ],

            'servicio' => [
                'origen' => $data['origen'],
                'destino' => $data['destino'],
                'tipo_vivienda_origen' => $data['tipo_vivienda_origen'] ?? null,
                'tipo_vivienda_destino' => $data['tipo_vivienda_destino'] ?? null,
                'pisos_origen' => $data['pisos_origen'] ?? null,
                'elevador_origen' => $data['elevador_origen'] ?? null,
                'acarreo_origen' => $data['acarreo_origen'] ?? null,
                'pisos_destino' => $data['pisos_destino'] ?? null,
                'elevador_destino' => $data['elevador_destino'] ?? null,
                'acarreo_destino' => $data['acarreo_destino'] ?? null,
                'tipo_servicio' => $data['tipo_servicio'] ?? null,
                'distancia' => $data['distancia'] ?? null,
                'tipo_mudanza' => $data['tipo_mudanza'],
                'inventario' => $data['inventario'] ?? null,
            ],

            'precios' => [
                'precio_mudanza' => $precioMudanza,
                'precio_adicional_m3' => $precioAdicionalM3,
                'seguro_tipo' => $tipoSeguro,
                'seguro_valor_declarado' => $valorDeclarado,
                'seguro_porcentaje' => $porcentajeSeguro,
                'seguro_calculado' => $importeSeguroCalculado,
                'seguro_cobrado' => $seguroCobrado,
                'maniobras' => $maniobras,
                'total_maniobras' => $totalManiobras,
                'subtotal' => $subtotal,
                'aplicar_iva' => $aplicarIva,
                'porcentaje_iva' => $porcentajeIva,
                'importe_iva' => $importeIva,
                'total' => $total,
            ],

            'nota' => [
                'titulo' => $data['nota_titulo'] ?? null,
                'texto' => $data['nota_texto'] ?? null,
            ],

            'clausulas' => $bloquesClausulas,
        ];

        $datosEmpresa = [
            'nombre' => $configuracion['nombre_comercial'],
            'nombre_comercial' => $configuracion['nombre_comercial'],
            'nombre_legal' => $empresa->empresa,
            'logo' => $empresa->logo_url,
            'representante' => $empresa->representante,
            'telefono' => $empresa->tel,
            'email' => $empresa->email,
            'rfc' => $empresa->rfc,
            'base' => $empresa->base,
            'pie_pagina' => $configuracion['pie_pagina'],
        ];

        $colores = $this->colorService->obtener($empresa);
        $pdf = $this->pdfService->generar($cotizacion, $datosEmpresa, $colores);

        if (($data['inventario_actualizacion'] ?? 'mantener') === 'actualizar') {
            $nuevoInventario = $data['inventario'] ?? null;

            if ($solicitud->inventario !== $nuevoInventario) {
                $solicitud->inventario = $nuevoInventario;
                $solicitud->save();
            }
        }

        $nombreArchivo = $this->generarNombreArchivo(
            $datosEmpresa['nombre_comercial'],
            $cotizacion['cliente']['nombre'],
            $cotizacion['servicio']['origen'],
            $cotizacion['servicio']['destino']
        );

        return ['contenido' => $pdf, 'nombre_archivo' => $nombreArchivo,];
    }

    /**
     * La empresa debe haber comprado el contacto.
     */
    private function obtenerSolicitud(Empresa $empresa, int $solicitudId): SolicitudMudanza
    {
        return SolicitudMudanza::whereHas('compras', function ($query) use ($empresa) {
            $query->where('empresa_id', $empresa->id);
        })->findOrFail($solicitudId);
    }

    private function generarNombreArchivo(string $empresa, string $cliente, string $origen, string $destino): string
    {
        $base = \Illuminate\Support\Str::slug($empresa . '-' . $origen . '-' . $destino);

        if (!$base) {
            $base = \Illuminate\Support\Str::slug($empresa . '-' . $cliente);
        }

        return 'cotizacion-' . $base . '.pdf';
    }

    private function sanitizarHtmlClausula(string $html): string
    {
        if (trim($html) === '') {
            return '';
        }

        $documento = new \DOMDocument('1.0', 'UTF-8');
        $htmlCompleto = '<?xml encoding="UTF-8">' . '<div id="contenido-clausula">' . $html . '</div>';
        $erroresAnteriores = libxml_use_internal_errors(true);
        $documento->loadHTML($htmlCompleto, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NONET);
        libxml_clear_errors();
        libxml_use_internal_errors($erroresAnteriores);
        $contenedor = $documento->getElementById('contenido-clausula');

        if (!$contenedor) {
            return e(strip_tags($html));
        }

        $etiquetasPermitidas = [
            'div',
            'p',
            'br',
            'strong',
            'b',
            'em',
            'i',
            'u',
            'span',
            'ul',
            'ol',
            'li',
        ];

        $etiquetasBloqueadas = [
            'script',
            'style',
            'iframe',
            'object',
            'embed',
            'svg',
            'math',
            'form',
            'input',
            'textarea',
            'button',
            'noscript',
        ];

        $limpiarNodo = function (\DOMNode $nodo) use (&$limpiarNodo,  $etiquetasPermitidas, $etiquetasBloqueadas): string {
            if ($nodo instanceof \DOMText) {
                return htmlspecialchars($nodo->nodeValue ?? '', ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8');
            }

            if (!$nodo instanceof \DOMElement) {
                return '';
            }

            $etiqueta = strtolower($nodo->tagName);

            if (in_array($etiqueta, $etiquetasBloqueadas, true)) {
                return '';
            }

            $contenido = '';

            foreach ($nodo->childNodes as $hijo) {
                $contenido .= $limpiarNodo($hijo);
            }

            if (!in_array($etiqueta, $etiquetasPermitidas, true)) {
                return $contenido;
            }

            $atributos = '';

            if ($nodo->hasAttribute('style')) {
                $estilo = $nodo->getAttribute('style');

                if (preg_match(
                    '/(?:^|;)\s*text-align\s*:\s*(left|center|right|justify)\s*(?:;|$)/i',
                    $estilo,
                    $coincidencia
                )) {
                    $alineacion = strtolower($coincidencia[1]);
                    $atributos = ' style="text-align: ' . $alineacion . ';"';
                }
            }

            if ($etiqueta === 'br') {
                return '<br>';
            }

            return '<' . $etiqueta . $atributos . '>' . $contenido . '</' . $etiqueta . '>';
        };

        $resultado = '';

        foreach ($contenedor->childNodes as $nodo) {
            $resultado .= $limpiarNodo($nodo);
        }

        return trim($resultado);
    }
}