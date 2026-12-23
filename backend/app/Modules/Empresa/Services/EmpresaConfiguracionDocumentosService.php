<?php

namespace App\Modules\Empresa\Services;
use App\Modules\Empresa\Models\Empresa;

class EmpresaConfiguracionDocumentosService
{
    public function obtener(Empresa $empresa): array
    {
        $configuracion = $empresa->configuracion_documentos ?? [];
        $nombreComercial = trim((string) ($configuracion['nombre_comercial'] ?? ''));

        return [
            'nombre_comercial' => $nombreComercial !== '' ? $nombreComercial : $empresa->empresa,
            'plantillas_clausulas' => $configuracion['plantillas_clausulas'] ?? [],
            'seguro_porcentaje' => $configuracion['seguro_porcentaje'] ?? 2,
            'pie_pagina' => $configuracion['pie_pagina'] ?? '',
        ];
    }

    public function actualizar(Empresa $empresa, array $datos): array
    {
        $configuracionActual = $empresa->configuracion_documentos ?? [];
        $nombreComercial = trim((string) ($datos['nombre_comercial'] ?? ''));

        $configuracionActualizada = array_merge($configuracionActual, [
            'nombre_comercial' => $nombreComercial !== '' ? $nombreComercial : $empresa->empresa,
            'seguro_porcentaje' => $datos['seguro_porcentaje'] ?? 2,
            'pie_pagina' => $datos['pie_pagina'] ?? '',
        ]);

        $configuracionActualizada['plantillas_clausulas'] = $configuracionActual['plantillas_clausulas'] ?? [];
        unset($configuracionActualizada['clausulas']);
        $empresa->configuracion_documentos = $configuracionActualizada;

        // El logo pertenece a la tabla empresas, no al JSON.
        if (array_key_exists('logo_url', $datos)) {
            $empresa->logo = $datos['logo_url'];
        }

        $empresa->save();
        return $this->obtener($empresa->fresh());
    }

    public function actualizarPlantillas(Empresa $empresa, array $plantillas): array
    {
        $configuracion = $empresa->configuracion_documentos ?? [];
        $configuracion['plantillas_clausulas'] = $plantillas;
        unset($configuracion['clausulas']);
        $empresa->configuracion_documentos = $configuracion;
        $empresa->save();

        return $this->obtener($empresa->fresh());
    }
}