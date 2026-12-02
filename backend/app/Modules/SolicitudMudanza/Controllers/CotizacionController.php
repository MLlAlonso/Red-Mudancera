<?php

namespace App\Modules\SolicitudMudanza\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Modules\SolicitudMudanza\Requests\GenerarCotizacionRequest;
use App\Modules\SolicitudMudanza\Services\CotizacionService;

class CotizacionController extends Controller
{
    public function __construct(private CotizacionService $service) {}

    public function datos(int $solicitudId)
    {
        $empresa = auth('empresa')->user();
        $datos = $this->service->obtenerDatos($empresa, $solicitudId);
        return response()->json(['success' => true, ...$datos,]);
    }

    public function generar( GenerarCotizacionRequest $request, int $solicitudId ) {
        $empresa = auth('empresa')->user();

        $resultado = $this->service->generar(
            $empresa,
            $solicitudId,
            $request->validated()
        );

        return response($resultado['contenido'], 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="' . $resultado['nombre_archivo'] . '"',
            'Content-Length' => strlen($resultado['contenido']),
            'Cache-Control' => 'private, no-store, max-age=0',
            'Access-Control-Expose-Headers' => 'Content-Disposition',
        ]);
    }
}