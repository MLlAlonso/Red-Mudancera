<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">

    @php
        $formatoEtiqueta = function ($valor) {
            if ($valor === null || trim((string) $valor) === '') {
                return 'No especificado';
            }

            $texto = str_replace(['_', '-'], ' ', (string) $valor);
            $texto = preg_replace('/\s+/', ' ', trim($texto));
            return mb_convert_case($texto, MB_CASE_TITLE, 'UTF-8');
        };

        $primary = $colores['primary'] ?? '#09233E';
        $accent = $colores['accent'] ?? '#1C8F6A';
        $background = $colores['background'] ?? '#F4F7F6';
        $text = $colores['text'] ?? '#202B35';
        $formatoPrecio = fn($valor) => '$' . number_format((float) $valor, 2) . ' MXN';
        $fechaActual = now()->format('d/m/Y');
        $tipoMudanza = $formatoEtiqueta($cotizacion['servicio']['tipo_mudanza'] ?? null);
        $seguroTipo = $cotizacion['precios']['seguro_tipo'] ?? 'no_incluir';

        $inventarioTexto = trim(strip_tags(
            html_entity_decode(
                $cotizacion['servicio']['inventario'] ?? '',
                ENT_QUOTES | ENT_HTML5,
                'UTF-8'
            )
        ));

        $origen = [
            'direccion' => $cotizacion['servicio']['origen'] ?? 'No especificado',
            'tipo_vivienda' => $cotizacion['servicio']['tipo_vivienda_origen'] ?? null,
            'pisos' => $cotizacion['servicio']['pisos_origen'] ?? null,
            'elevador' => $cotizacion['servicio']['elevador_origen'] ?? null,
            'acarreo' => $cotizacion['servicio']['acarreo_origen'] ?? null,
        ];

        $destino = [
            'direccion' => $cotizacion['servicio']['destino'] ?? 'No especificado',
            'tipo_vivienda' => $cotizacion['servicio']['tipo_vivienda_destino'] ?? null,
            'pisos' => $cotizacion['servicio']['pisos_destino'] ?? null,
            'elevador' => $cotizacion['servicio']['elevador_destino'] ?? null,
            'acarreo' => $cotizacion['servicio']['acarreo_destino'] ?? null,
        ];

        $empresaNombre = $empresa['nombre_comercial'] ?? $empresa['nombre'] ?? 'Empresa';
        $telefonoEmpresa = $empresa['telefono'] ?? null;
        $correoEmpresa = $empresa['email'] ?? null;

        $datosFooter = implode(
            ' | ',
            array_filter([$empresaNombre, $telefonoEmpresa, $correoEmpresa,], fn($dato) => $dato !== null && trim((string) $dato) !== '')
        );
        $precios = $cotizacion['precios'] ?? [];
        $maniobrasConCosto = collect($precios['maniobras'] ?? [])->filter(fn($maniobra) => (float) ($maniobra['precio'] ?? 0) > 0);
        $mostrarSeguro = $seguroTipo === 'cobrar' && (float) ($precios['seguro_cobrado'] ?? 0) > 0;
        $mostrarAdicionalM3 = (float) ($precios['precio_adicional_m3'] ?? 0) > 0;
        $mostrarIVA = (float) ($precios['importe_iva'] ?? 0) > 0;
    @endphp

    <style>
        @page {
            margin: 94px 25px 65px 25px;
        }

        * {
            box-sizing: border-box;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 12px;
            color:
                {{ $text }}
            ;
            line-height: 1.5;
            margin: 0;
        }

        table {
            border-collapse: collapse;
        }

        /* =========================================
           HEADER
        ========================================= */

        .header {
            position: fixed;
            top: -76px;
            left: 0;
            right: 0;
            height: 58px;
            padding: 8px 10px;
            background:
                {{ $primary }}
            ;
            border-radius: 5px;
        }

        .header-table {
            width: 100%;
            height: 100%;
        }

        .header-table td {
            vertical-align: middle;
        }

        .header-logo-cell {
            width: 25%;
        }

        .logo {
            max-width: 120px;
            max-height: 60px;
        }

        .header-title-cell {
            width: 50%;
            text-align: center;
            color: #ffffff;
        }

        .document-title {
            font-size: 18px;
            font-weight: bold;
        }

        .header-date-cell {
            width: 25%;
            text-align: right;
            color: #ffffff;
            font-size: 12px;
        }

        .header-date-label {
            display: block;
            color: #d7e1e8;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        /* =========================================
           SECCIONES
        ========================================= */

        .section {
            margin-top: 17px;
        }

        .section:first-child {
            margin-top: 0;
        }

        .section-title {
            padding: 7px 10px;
            margin-bottom: 9px;
            background:
                {{ $background }}
            ;
            border-left: 3px solid
                {{ $accent }}
            ;
            color:
                {{ $primary }}
            ;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
        }

        .label {
            display: block;
            margin-bottom: 3px;
            color: #64748b;
            font-size: 12px;
        }

        .value {
            display: block;
            color:
                {{ $text }}
            ;
            font-size: 12px;
            font-weight: bold;
            word-wrap: break-word;
        }


        /* =========================================
   DATOS DEL CLIENTE Y TIPO DE SERVICIO
========================================= */

        .client-service-table {
            width: 100%;
            table-layout: fixed;
        }

        .client-service-table td {
            vertical-align: middle;
        }

        .client-name-cell {
            width: 70%;
            padding: 12px 14px;
            border: 1px solid #e5e7eb;
            border-radius: 5px;
            background: #ffffff;
        }

        .client-service-cell {
            width: 30%;
            padding: 12px 15px;
            background:
                {{ $primary }}
            ;
            border-radius: 5px;
            text-align: center;
        }

        .client-service-label {
            display: block;
            margin-bottom: 2px;
            color: #d7e1e8;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .client-service-value {
            display: block;
            color: #ffffff;
            font-size: 16px;
            font-weight: bold;
            line-height: 1.4;
            word-wrap: break-word;
        }

        .client-name-label {
            display: block;
            margin-bottom: 2px;
            color: #64748b;
            font-size: 12px;
        }

        .client-name-value {
            display: block;
            color:
                {{ $primary }}
            ;
            font-size: 16px;
            font-weight: bold;
            word-wrap: break-word;
        }

        /* =========================================
           ORIGEN Y DESTINO
        ========================================= */

        .locations-table {
            width: 100%;
            table-layout: fixed;
        }

        .locations-table>tbody>tr>td {
            width: 50%;
            padding: 0 6px;
            vertical-align: top;
        }

        .locations-table>tbody>tr>td:first-child {
            padding-left: 0;
        }

        .locations-table>tbody>tr>td:last-child {
            padding-right: 0;
        }

        .location-card {
            border: 1px solid #e5e7eb;
            border-radius: 5px;
            overflow: hidden;
        }

        .location-heading {
            padding: 9px 10px;
            background:
                {{ $primary }}
            ;
            color: #ffffff;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
        }

        .location-address {
            padding: 10px;
            min-height: 30px;
            background:
                {{ $background }}
            ;
            color:
                {{ $primary }}
            ;
            font-size: 12px;
            font-weight: bold;
            word-wrap: break-word;
        }

        .location-details {
            width: 100%;
        }

        .location-details td {
            width: 50%;
            padding: 8px 9px;
            border-bottom: 1px solid #edf0f2;
            vertical-align: top;
        }

        .location-details tr:last-child td {
            border-bottom: 0;
        }

        /* =========================================
           PRESUPUESTO
        ========================================= */

        .price-table {
            width: 100%;
        }

        .price-table th,
        .price-table td {
            padding: 8px 10px;
            border-bottom: 1px solid #e5e7eb;
            font-size: 12px;
            vertical-align: middle;
        }

        .price-table th {
            background:
                {{ $background }}
            ;
            color:
                {{ $primary }}
            ;
            font-weight: bold;
            text-align: left;
        }

        .price-table th:last-child,
        .price-table td:last-child {
            width: 30%;
            text-align: right;
            white-space: nowrap;
        }

        .price-table td:first-child {
            width: 70%;
        }

        .price-concept {
            color:
                {{ $text }}
            ;
        }

        .price-amount {
            font-weight: bold;
        }

        .price-total {
            margin-top: 10px;
            padding: 12px 15px;
            background:
                {{ $primary }}
            ;
            border-radius: 5px;
            color: #ffffff;
            text-align: right;
        }

        .price-total-label {
            display: block;
            font-size: 12px;
            letter-spacing: 0.5px;
        }

        .price-total strong {
            display: block;
            margin-top: 2px;
            font-size: 22px;
        }

        .price-additional {
            margin-top: 7px;
            padding: 7px 10px;
            background:
                {{ $background }}
            ;
            border-radius: 4px;
            text-align: right;
            color: #64748b;
            font-size: 12px;
            line-height: 1.4;
        }

        .price-additional strong {
            color:
                {{ $primary }}
            ;
            font-size: 14px;
            font-weight: bold;
        }

        /* =========================================
           INVENTARIO
        ========================================= */

        .inventory {
            padding: 11px;
            border: 1px solid #e5e7eb;
            border-radius: 5px;
            font-size: 12px;
            line-height: 1.6;
            word-wrap: break-word;
        }

        /* =========================================
           CLAUSULAS
        ========================================= */

        .clause {
            margin-bottom: 12px;
            font-size: 12px;
            line-height: 1.6;
            word-wrap: break-word;
        }

        .clause strong {
            display: block;
            margin-bottom: 3px;
            color:
                {{ $primary }}
            ;
            font-size: 12px;
        }

        /* =========================================
           FOOTER
           LINEA 1: EMPRESA | TELEFONO | CORREO
           LINEA 2: LEYENDA CENTRADA
                    PAGINACION A LA DERECHA
        ========================================= */

        .footer {
            position: fixed;
            bottom: -45px;
            left: 0;
            right: 0;
            height: 43px;
            padding-top: 3px;
            border-top: 1px solid
                {{ $accent }}
            ;
            color: #64748b;
            font-size: 12px;
            line-height: 1.3;
        }

        .footer-table {
            width: 100%;
            table-layout: fixed;
        }

        .footer-table td {
            vertical-align: middle;
            font-size: 12px;
        }

        .footer-contact-row td {
            height: 19px;
        }

        .footer-company {
            text-align: center;
            color:
                {{ $primary }}
            ;
            font-size: 12px;
            font-weight: bold;
            white-space: nowrap;
        }

        .footer-bottom-row td {
            height: 19px;
        }

        .footer-legend {
            text-align: center;
            color: #64748b;
            font-size: 12px;
        }

        /* La paginación se dibuja desde CotizacionPdfService.
           Esta celda reserva su espacio a la derecha. */
        .footer-pagination-space {
            width: 20%;
        }

        /* =========================================
           CONTROL DE PAGINACION
        ========================================= */

        .page-break-avoid {
            page-break-inside: avoid;
        }

        .section-title,
        .location-heading,
        .price-total {
            page-break-after: avoid;
        }

        .clause {
            page-break-inside: avoid;
        }
    </style>
</head>

<body>

    <!-- =========================================
         HEADER
    ========================================== -->

    <div class="header">
        <table class="header-table">
            <tr>
                <td class="header-logo-cell">
                    @if($logo)
                        <img src="{{ $logo }}" class="logo">
                    @else
                        <span style="color: #ffffff; font-size: 12px; font-weight: bold;">
                            {{ $empresaNombre }}
                        </span>
                    @endif
                </td>

                <td class="header-title-cell">
                    <span class="document-title">
                        Cotización de mudanza
                    </span>
                </td>

                <td class="header-date-cell">
                    <span class="header-date-label">
                        Fecha de emisión
                    </span>

                    {{ $fechaActual }}
                </td>
            </tr>
        </table>
    </div>

    <!-- =========================================
         FOOTER
    ========================================== -->

    <div class="footer">
        <table class="footer-table">

            <!-- PRIMERA LINEA: DATOS DE EMPRESA -->

            <tr class="footer-contact-row">
                <td colspan="3" class="footer-company">
                    {{ $datosFooter }}
                </td>
            </tr>

            <!-- SEGUNDA LINEA: LEYENDA Y PAGINACION -->

            <tr class="footer-bottom-row">
                <td colspan="2" class="footer-legend">
                    Cotización generada con Mudanza Fácil
                </td>

                <td class="footer-pagination-space">
                    &nbsp;
                </td>
            </tr>

        </table>
    </div>


    <!-- =========================================
     CLIENTE Y TIPO DE SERVICIO
========================================== -->

    <div class="section page-break-avoid">

        <table class="client-service-table">
            <tr>
                <!-- NOMBRE DEL CLIENTE -->

                <td class="client-name-cell">
                    <span class="client-name-label">
                        Nombre del cliente
                    </span>

                    <span class="client-name-value">
                        {{ $cotizacion['cliente']['nombre'] }}
                    </span>
                </td>

                <td style="width: 10px;"></td>

                <!-- TIPO DE SERVICIO -->

                <td class="client-service-cell">
                    <span class="client-service-label">
                        Tipo de servicio
                    </span>

                    <span class="client-service-value">
                        {{ $tipoMudanza }}
                    </span>
                </td>
            </tr>
        </table>

    </div>


    <!-- =========================================
         ORIGEN Y DESTINO
    ========================================== -->
    <div class="section page-break-avoid">
        <table class="locations-table">
            <tbody>
                <tr>

                    <!-- ORIGEN -->

                    <td>
                        <div class="location-card">

                            <div class="location-heading">
                                Origen
                            </div>

                            <div class="location-address">
                                {{ $origen['direccion'] }}
                            </div>

                            <table class="location-details">
                                <tr>
                                    <td>
                                        <span class="label">Tipo de vivienda</span>

                                        <span class="value">
                                            {{ $formatoEtiqueta($origen['tipo_vivienda']) }}
                                        </span>
                                    </td>

                                    <td>
                                        <span class="label">Pisos</span>

                                        <span class="value">
                                            {{ $formatoEtiqueta($origen['pisos']) }}
                                        </span>
                                    </td>
                                </tr>

                                <tr>
                                    <td>
                                        <span class="label">Elevador</span>

                                        <span class="value">
                                            {{ $formatoEtiqueta($origen['elevador']) }}
                                        </span>
                                    </td>

                                    <td>
                                        <span class="label">Acarreo</span>

                                        <span class="value">
                                            {{ $formatoEtiqueta($origen['acarreo']) }}
                                        </span>
                                    </td>
                                </tr>
                            </table>
                        </div>
                    </td>

                    <!-- DESTINO -->

                    <td>
                        <div class="location-card">

                            <div class="location-heading">
                                Destino
                            </div>

                            <div class="location-address">
                                {{ $destino['direccion'] }}
                            </div>

                            <table class="location-details">
                                <tr>
                                    <td>
                                        <span class="label">Tipo de vivienda</span>

                                        <span class="value">
                                            {{ $formatoEtiqueta($destino['tipo_vivienda']) }}
                                        </span>
                                    </td>

                                    <td>
                                        <span class="label">Pisos</span>

                                        <span class="value">
                                            {{ $formatoEtiqueta($destino['pisos']) }}
                                        </span>
                                    </td>
                                </tr>

                                <tr>
                                    <td>
                                        <span class="label">Elevador</span>

                                        <span class="value">
                                            {{ $formatoEtiqueta($destino['elevador']) }}
                                        </span>
                                    </td>

                                    <td>
                                        <span class="label">Acarreo</span>

                                        <span class="value">
                                            {{ $formatoEtiqueta($destino['acarreo']) }}
                                        </span>
                                    </td>
                                </tr>
                            </table>
                        </div>
                    </td>

                </tr>
            </tbody>
        </table>
    </div>

    <!-- =========================================
         PRESUPUESTO
    ========================================== -->

    <div class="section">
        <div class="section-title">
            Presupuesto del servicio
        </div>

        <table class="price-table">
            <thead>
                <tr>
                    <th>Concepto</th>
                    <th>Importe</th>
                </tr>
            </thead>

            <tbody>

                @if((float) ($precios['precio_mudanza'] ?? 0) > 0)
                    <tr>
                        <td class="price-concept">
                            Servicio de mudanza
                        </td>

                        <td class="price-amount">
                            {{ $formatoPrecio($precios['precio_mudanza']) }}
                        </td>
                    </tr>
                @endif

                @if($mostrarSeguro)
                    <tr>
                        <td class="price-concept">
                            Seguro ({{ number_format((float) $precios['seguro_porcentaje'], 2) }}%)

                            <br>

                            Valor declarado:
                            {{ $formatoPrecio($precios['seguro_valor_declarado']) }}
                        </td>

                        <td class="price-amount">
                            {{ $formatoPrecio($precios['seguro_cobrado']) }}
                        </td>
                    </tr>
                @endif

                @foreach($maniobrasConCosto as $maniobra)
                    <tr>
                        <td class="price-concept">
                            {{ $maniobra['descripcion'] }}
                        </td>

                        <td class="price-amount">
                            {{ $formatoPrecio($maniobra['precio']) }}
                        </td>
                    </tr>
                @endforeach

                @if($mostrarIVA)
                    <tr>
                        <td class="price-concept">
                            IVA ({{ $precios['porcentaje_iva'] }}%)
                        </td>

                        <td class="price-amount">
                            {{ $formatoPrecio($precios['importe_iva']) }}
                        </td>
                    </tr>
                @endif

            </tbody>
        </table>

        <div class="price-total page-break-avoid">
            <span class="price-total-label">
                Total de la cotización
            </span>

            <strong>
                {{ $formatoPrecio($precios['total'] ?? 0) }}
            </strong>
        </div>
    </div>

    @if((float) ($precios['precio_adicional_m3'] ?? 0) > 0)
        <div class="price-additional page-break-avoid">
            Costo adicional por metro cúbico:
            <strong>
                {{ $formatoPrecio($precios['precio_adicional_m3']) }}
            </strong>
        </div>
    @endif

    <!-- =========================================
         INVENTARIO
    ========================================== -->

    @if($inventarioTexto !== '')
        <div class="section">
            <div class="section-title">
                Inventario
            </div>

            <div class="inventory">
                {!! nl2br(e($inventarioTexto)) !!}
            </div>
        </div>
    @endif

    <!-- =========================================
         CLAUSULAS Y CONDICIONES
    ========================================== -->

    @if(!empty($cotizacion['clausulas']))
        <div class="section">
            <div class="section-title">
                Cláusulas y condiciones
            </div>

            @foreach($cotizacion['clausulas'] as $bloque)
                <div class="clause page-break-avoid">
                    <strong>
                        {{ $bloque['titulo'] }}
                    </strong>

                    {!! nl2br(e($bloque['contenido'])) !!}
                </div>
            @endforeach
        </div>
    @endif

</body>

</html>