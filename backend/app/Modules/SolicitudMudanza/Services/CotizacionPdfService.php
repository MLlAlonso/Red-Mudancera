<?php

namespace App\Modules\SolicitudMudanza\Services;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class CotizacionPdfService
{
    private const CLOUDINARY_HOST = 'res.cloudinary.com';
    private const CLOUDINARY_PATH = '/dt3jhwxfw/image/upload/';

    public function generar(array $cotizacion, array $empresa, array $colores): string
    {
        $logo = $this->imagenCloudinary($empresa['logo'] ?? null);

        $pdf = Pdf::loadView(
            'pdf.cotizaciones.cotizacion',
            [
                'cotizacion' => $cotizacion,
                'empresa' => $empresa,
                'colores' => $colores,
                'logo' => $logo,
            ]
        )->setPaper('letter', 'portrait');

        $pdf->render();
        $dompdf = $pdf->getDomPDF();
        $canvas = $dompdf->getCanvas();
        $fontMetrics = $dompdf->getFontMetrics();
        $font = $fontMetrics->get_font('DejaVu Sans', 'normal');
        $fontSize = 10;
        $pageWidth = $canvas->get_width();
        $pageHeight = $canvas->get_height();
        $paginationText = 'Página {PAGE_NUM} de {PAGE_COUNT}';

        $textWidth = $fontMetrics->getTextWidth(
            $paginationText,
            $font,
            $fontSize
        );

        $x = $pageWidth - 4 - $textWidth;

        // Misma línea vertical que la leyenda centrada del footer.
        $y = $pageHeight - 30;
        $paginationColor = [0.39, 0.45, 0.54];

        $canvas->page_text(
            $x,
            $y,
            $paginationText,
            $font,
            $fontSize,
            $paginationColor
        );

        return $pdf->output();
    }
    
    private function imagenCloudinary(?string $url): ?string
    {
        if (!$url || !$this->esUrlCloudinaryPermitida($url)) {
            return null;
        }

        try {
            $response = Http::timeout(10)->withOptions(['allow_redirects' => false])->get($url);
            if (!$response->successful()) {
                return null;
            }

            $contenido = $response->body();
            if (!$contenido || strlen($contenido) > 3 * 1024 * 1024) {
                return null;
            }

            $informacion = @getimagesizefromstring($contenido);
            if (!$informacion) {
                return null;
            }

            $mime = $informacion['mime'] ?? '';

            if (!in_array($mime, ['image/png', 'image/jpeg', 'image/gif', 'image/webp',], true)) {
                return null;
            }

            return 'data:' . $mime . ';base64,' . base64_encode($contenido);
        } catch (\Throwable $e) {
            report($e);
            return null;
        }
    }

    private function esUrlCloudinaryPermitida(string $url): bool
    {
        if (!filter_var($url, FILTER_VALIDATE_URL)) {
            return false;
        }

        $partes = parse_url($url);
        if (!$partes) {
            return false;
        }

        return
            strtolower($partes['scheme'] ?? '') === 'https' &&
            strtolower($partes['host'] ?? '') === self::CLOUDINARY_HOST &&
            str_starts_with($partes['path'] ?? '', self::CLOUDINARY_PATH) &&
            !isset($partes['user']) &&
            !isset($partes['pass']) &&
            !isset($partes['port']);
    }
}