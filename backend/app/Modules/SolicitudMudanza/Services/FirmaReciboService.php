<?php

namespace App\Modules\SolicitudMudanza\Services;

use Illuminate\Validation\ValidationException;
use App\Modules\Empresa\Models\Empresa;
use App\Modules\Empresa\Models\EmpresaFirmaRecibo;

class FirmaReciboService
{
    private const CLOUDINARY_HOST = 'res.cloudinary.com';
    private const CLOUDINARY_PATH = '/dt3jhwxfw/image/upload/';

    private function validarUrl(string $url): string
    {
        $partes = parse_url($url);

        $valida =
            filter_var($url, FILTER_VALIDATE_URL) && $partes &&
            strtolower($partes['scheme'] ?? '') === 'https' &&
            strtolower($partes['host'] ?? '') === self::CLOUDINARY_HOST &&
            str_starts_with($partes['path'] ?? '', self::CLOUDINARY_PATH) &&
            !isset($partes['user']) &&
            !isset($partes['pass']) &&
            !isset($partes['port']);

        if (!$valida) {
            throw ValidationException::withMessages(['firma' => 'La firma debe ser una imagen válida alojada en Cloudinary.',]);
        }

        return $url;
    }

    public function guardarFirma(Empresa $empresa, string $url): string
    {
        $url = $this->validarUrl($url);
        $empresa->firma_recibo_path = $url;
        $empresa->save();
        return $url;
    }

    public function guardarFirmaTemporal(string $url): string
    {
        return $this->validarUrl($url);
    }

    public function guardarFirmaCliente(string $url): string
    {
        return $this->validarUrl($url);
    }

    public function obtenerFirma(Empresa $empresa): ?string
    {
        if (!$empresa->firma_recibo_path) {
            return null;
        }

        try {
            return $this->validarUrl($empresa->firma_recibo_path);
        } catch (ValidationException $e) {
            return null;
        }
    }

    public function obtenerFirmaData(Empresa $empresa): ?string
    {
        return $this->obtenerFirma($empresa);
    }

    public function eliminarFirma(Empresa $empresa): void
    {
        $empresa->firma_recibo_path = null;
        $empresa->save();
    }

    public function listarFirmas(Empresa $empresa)
    {
        return $empresa->firmasRecibo()->latest()->get(['id', 'nombre', 'imagen_url', 'created_at']);
    }

    public function obtenerFirmaPorId(Empresa $empresa, int $firmaId): EmpresaFirmaRecibo
    {
        return $empresa->firmasRecibo()->findOrFail($firmaId);
    }

    public function crearFirma(Empresa $empresa, string $nombre, string $imagenUrl): EmpresaFirmaRecibo
    {
        $imagenUrl = $this->validarUrl($imagenUrl);

        return $empresa->firmasRecibo()->create([
            'nombre' => trim($nombre),
            'imagen_url' => $imagenUrl,
        ]);
    }

    public function actualizarFirmaCatalogo(Empresa $empresa, int $firmaId, array $data): EmpresaFirmaRecibo
    {
        $firma = $this->obtenerFirmaPorId($empresa, $firmaId);
        $actualizacion = [];

        if (array_key_exists('nombre', $data)) {
            $actualizacion['nombre'] = trim($data['nombre']);
        }

        if (!empty($data['imagen_url'])) {
            $actualizacion['imagen_url'] = $this->validarUrl($data['imagen_url']);
        }

        $firma->update($actualizacion);
        return $firma->fresh();
    }

    public function eliminarFirmaCatalogo(Empresa $empresa, int $firmaId): void
    {
        $firma = $this->obtenerFirmaPorId($empresa, $firmaId);
        $firma->delete();
    }
}