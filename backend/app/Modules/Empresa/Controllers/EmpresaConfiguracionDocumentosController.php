<?php

namespace App\Modules\Empresa\Controllers;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Modules\Empresa\Services\EmpresaConfiguracionDocumentosService;

class EmpresaConfiguracionDocumentosController extends Controller
{
    protected EmpresaConfiguracionDocumentosService $configuracionService;

    public function __construct(EmpresaConfiguracionDocumentosService $configuracionService)
    {
        $this->configuracionService = $configuracionService;
    }

    public function show(Request $request)
    {
        $empresa = $request->user();
        $configuracion = $this->configuracionService->obtener($empresa);

        return response()->json([
            'success' => true,
            'empresa' => [
                'empresa' => $empresa->empresa,
                'nombre_comercial' => $configuracion['nombre_comercial'],
                'logo_url' => $empresa->logo_url,
            ],
            'configuracion' => $configuracion,
        ]);
    }

    public function update(Request $request)
    {
        $empresa = $request->user();

        $datos = $request->validate([
            'nombre_comercial' => ['sometimes', 'nullable', 'string', 'max:150'],
            'seguro_porcentaje' => ['required', 'numeric', 'min:0', 'max:100'],
            'pie_pagina' => ['nullable', 'string', 'max:2000'],
            'logo_url' => ['sometimes', 'nullable', 'url', 'max:2048'],
        ]);

        if (!empty($datos['logo_url'])) {
            $host = parse_url($datos['logo_url'], PHP_URL_HOST);
            $path = parse_url($datos['logo_url'], PHP_URL_PATH);

            if ($host !== 'res.cloudinary.com' || !str_contains($path ?? '', '/dt3jhwxfw/image/upload/')) {
                return response()->json(['message' => 'La URL del logo no es válida.',], 422);
            }
        }

        $configuracion = $this->configuracionService->actualizar($empresa, $datos);

        return response()->json([
            'success' => true,
            'message' => 'La configuración de documentos se actualizó correctamente.',
            'configuracion' => $configuracion,
            'empresa' => [
                'empresa' => $empresa->empresa,
                'nombre_comercial' => $configuracion['nombre_comercial'],
                'logo_url' => $empresa->fresh()->logo_url,
            ],
        ]);
    }

    public function actualizarPlantillas(Request $request)
    {
        $empresa = $request->user();

        $datos = $request->validate([
            'plantillas' => ['present', 'array', 'max:50'],
            'plantillas.*.id' => ['required', 'string', 'max:100'],
            'plantillas.*.nombre' => ['required', 'string', 'max:150'],
            'plantillas.*.bloques' => ['present', 'array', 'max:50'],
            'plantillas.*.bloques.*.id' => ['required', 'string', 'max:100'],
            'plantillas.*.bloques.*.titulo' => ['required', 'string', 'max:150'],
            'plantillas.*.bloques.*.contenido' => ['required', 'string', 'max:5000'],
            'plantillas.*.bloques.*.orden' => ['required', 'integer', 'min:0'],
        ]);

        $configuracion = $this->configuracionService->actualizarPlantillas($empresa,  $datos['plantillas']);

        return response()->json([
            'success' => true,
            'message' => 'Las plantillas se actualizaron correctamente.',
            'plantillas' => $configuracion['plantillas_clausulas'],
        ]);
    }
}