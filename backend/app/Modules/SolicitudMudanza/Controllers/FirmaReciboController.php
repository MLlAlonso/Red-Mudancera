<?php

namespace App\Modules\SolicitudMudanza\Controllers;

use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Modules\SolicitudMudanza\Services\FirmaReciboService;

class FirmaReciboController extends Controller
{
    public function __construct(private FirmaReciboService $service) {}

    public function index()
    {
        $empresa = auth('empresa')->user();
        return response()->json(['data' => $this->service->listarFirmas($empresa),]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:100'],
            'imagen_url' => ['required', 'string', 'url', 'max:2048'],
        ], [
            'nombre.required' => 'Ingresa un nombre para la firma.',
            'nombre.max' => 'El nombre no puede superar los 100 caracteres.',
            'imagen_url.required' => 'Debes proporcionar una imagen de firma.',
            'imagen_url.url' => 'La imagen de firma no tiene una URL válida.',
        ]);

        $firma = $this->service->crearFirma(
            auth('empresa')->user(),
            $data['nombre'],
            $data['imagen_url']
        );

        return response()->json([
            'message' => 'Firma guardada correctamente.',
            'data' => $firma,
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:100'],
            'imagen_url' => ['sometimes', 'nullable', 'string', 'url', 'max:2048'],
        ], [
            'nombre.required' => 'Ingresa un nombre para la firma.',
            'nombre.max' => 'El nombre no puede superar los 100 caracteres.',
            'imagen_url.url' => 'La imagen de firma no tiene una URL válida.',
        ]);

        $firma = $this->service->actualizarFirmaCatalogo(auth('empresa')->user(), $id, $data);

        return response()->json([
            'message' => 'Firma actualizada correctamente.',
            'data' => $firma,
        ]);
    }

    public function destroy(int $id)
    {
        $this->service->eliminarFirmaCatalogo(auth('empresa')->user(), $id);
        return response()->json(['message' => 'Firma eliminada correctamente.',]);
    }
}