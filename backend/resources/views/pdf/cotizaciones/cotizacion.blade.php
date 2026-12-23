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

        $nombreComercial = trim((string) ($empresa['nombre_comercial'] ?? ''));
        $nombreRegistrado = trim((string) ($empresa['nombre_legal'] ?? $empresa['nombre'] ?? ''));
        $empresaNombre = $nombreComercial !== '' ? $nombreComercial : ($nombreRegistrado !== '' ? $nombreRegistrado : 'Empresa');
        $telefonoEmpresa = $empresa['telefono'] ?? null;
        $correoEmpresa = $empresa['email'] ?? null;

        $datosFooter = implode(
            ' | ',
            array_filter(
                [$empresaNombre, $telefonoEmpresa, $correoEmpresa],
                fn($dato) => $dato !== null && trim((string) $dato) !== ''
            )
        );

        $precios = $cotizacion['precios'] ?? [];
        $maniobrasConCosto = collect($precios['maniobras'] ?? [])->filter(fn($maniobra) => (float) ($maniobra['precio'] ?? 0) > 0);
        $mostrarSeguro = in_array($seguroTipo, ['cobrar', 'incluir_sin_costo'], true) && (float) ($precios['seguro_valor_declarado'] ?? 0) > 0;
        $mostrarIVA = (float) ($precios['importe_iva'] ?? 0) > 0;
        $mostrarSubtotal = isset($precios['subtotal']);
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
            font-size: 12pt;
            color:
                {{ $text }}
            ;
            line-height: 1.3;
            margin: 0;
        }

        table {
            border-collapse: collapse;
        }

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
            font-size: 20pt;
            font-weight: bold;
        }

        .header-date-cell {
            width: 25%;
            text-align: right;
            color: #ffffff;
            font-size: 12pt;
        }

        .header-date-label {
            display: block;
            color: #d7e1e8;
            font-size: 10pt;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .section {
            margin-top: 13px;
            page-break-inside: auto;
        }

        .section:first-child {
            margin-top: 0;
        }

        .section-title {
            padding: 6px 10px;
            margin-bottom: 7px;
            background:
                {{ $background }}
            ;
            border-left: 3px solid
                {{ $accent }}
            ;
            color:
                {{ $primary }}
            ;
            font-size: 14pt;
            font-weight: bold;
            text-transform: uppercase;
            page-break-after: avoid;
        }

        .label {
            display: block;
            margin-bottom: 3px;
            color: #64748b;
            font-size: 12pt;
        }

        .value {
            display: block;
            color:
                {{ $text }}
            ;
            font-size: 12pt;
            font-weight: bold;
            word-wrap: break-word;
        }

        .client-service-table {
            width: 100%;
            table-layout: fixed;
        }

        .client-service-table td {
            vertical-align: middle;
        }

        .client-name-cell {
            width: 70%;
            padding: 5px 8px;
            border: 1px solid #e5e7eb;
            border-radius: 5px;
            background: #ffffff;
        }

        .client-service-cell {
            width: 30%;
            padding: 5px 8px;
            background: #ffffff;
            border: 1px solid
                {{ $primary }}
            ;
            border-radius: 5px;
            text-align: center;
        }

        .client-service-label {
            display: block;
            margin-bottom: 0;
            color: #64748b;
            font-size: 9pt;
            font-weight: bold;
            line-height: 1.1;
            text-transform: uppercase;
            letter-spacing: 0.3px;
        }

        .client-service-value {
            display: block;
            color:
                {{ $primary }}
            ;
            font-size: 12pt;
            font-weight: bold;
            line-height: 1.15;
            word-wrap: break-word;
        }

        .client-name-label {
            display: block;
            margin-bottom: 0;
            color: #64748b;
            font-size: 9pt;
            line-height: 1.1;
        }

        .client-name-value {
            display: block;
            color:
                {{ $primary }}
            ;
            font-size: 14pt;
            font-weight: bold;
            line-height: 1.15;
            word-wrap: break-word;
        }

        .locations-table {
            width: 100%;
            table-layout: fixed;
        }

        .locations-table>tbody>tr>td {
            width: 50%;
            padding: 0 4px;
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
            padding: 5px 8px;
            background:
                {{ $background }}
            ;
            color:
                {{ $primary }}
            ;
            font-size: 14pt;
            font-weight: bold;
            text-transform: uppercase;
            border-bottom: 1px solid #e5e7eb;
        }

        .location-address {
            padding: 7px 8px;
            min-height: 30px;
            background: #ffffff;
            color: #000000;
            font-size: 13pt;
            font-weight: bold;
            word-wrap: break-word;
        }

        .location-details {
            width: 100%;
        }

        .location-details td {
            width: 50%;
            padding: 6px 8px;
            border-bottom: 1px solid #edf0f2;
            vertical-align: top;
        }

        .location-details tr:last-child td {
            border-bottom: 0;
        }

        .price-table {
            width: 100%;
        }

        .price-table th,
        .price-table td {
            padding: 7px 9px;
            border-bottom: 1px solid #e5e7eb;
            font-size: 12pt;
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

        .price-subtotal td {
            background:
                {{ $background }}
            ;
            color:
                {{ $primary }}
            ;
            font-weight: bold;
            border-top: 1px solid #d1d5db;
        }

        .insurance-declared-value {
            display: block;
            margin-top: 1px;
            color: #64748b;
            font-size: 9pt;
            font-weight: normal;
            line-height: 1.2;
        }

        .price-total {
            margin-top: 8px;
            padding: 9px 12px;
            background:
                {{ $primary }}
            ;
            border-radius: 5px;
            color: #ffffff;
            text-align: left;
        }

        .price-total-table {
            width: 100%;
            table-layout: fixed;
        }

        .price-total-table td {
            vertical-align: middle;
        }

        .price-total-label-cell {
            width: 45%;
            text-align: left;
        }

        .price-total-label {
            display: block;
            font-size: 14pt;
            font-weight: bold;
            line-height: 1.2;
        }

        .price-total-amount-cell {
            width: 55%;
            text-align: right;
            white-space: nowrap;
        }

        .price-total-amount {
            font-size: 26pt;
            font-weight: bold;
            line-height: 1.1;
        }

        .price-total-currency {
            font-size: 11pt;
            font-weight: normal;
            vertical-align: baseline;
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
            font-size: 12pt;
            line-height: 1.4;
        }

        .price-additional strong {
            color: #000000;
            font-size: 14pt;
            font-weight: bold;
        }

        .inventory {
            padding: 8px 10px;
            border: 1px solid #e5e7eb;
            border-radius: 5px;
            font-size: 12pt;
            line-height: 1.3;
            word-wrap: break-word;
            page-break-inside: auto;
            orphans: 2;
            widows: 2;
        }

        .clause {
            margin-bottom: 10px;
            font-size: 12pt;
            line-height: 1.3;
            word-wrap: break-word;

            page-break-inside: auto;
            orphans: 2;
            widows: 2;
        }

        .clause-title {
            display: block;
            margin-bottom: 5px;
            color: #000000;
            font-size: 18px;
            font-weight: bold;
            line-height: 1.2;

            page-break-after: avoid;
        }

        .clause-content {
            font-size: 12pt;
            line-height: 1.3;
            color:
                {{ $text }}
            ;
            word-wrap: break-word;

            page-break-inside: auto;
            orphans: 2;
            widows: 2;
        }

        .clause-content p,
        .clause-content div {
            margin-top: 0;
            margin-bottom: 5pt;
            line-height: 1.3;

            orphans: 2;
            widows: 2;
        }

        .clause-content p:last-child,
        .clause-content div:last-child {
            margin-bottom: 0;
        }

        .clause-content strong,
        .clause-content b {
            font-weight: bold;
        }

        .clause-content em,
        .clause-content i {
            font-style: italic;
        }

        .clause-content u {
            text-decoration: underline;
        }

        .clause-content ul,
        .clause-content ol {
            margin-top: 4pt;
            margin-bottom: 5pt;
            padding-left: 22px;
            line-height: 1.3;
        }

        .clause-content li {
            margin-bottom: 3pt;
            line-height: 1.3;
        }

        .clause-content br {
            line-height: 1.3;
        }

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
            font-size: 10pt;
            line-height: 1.3;
        }

        .footer-table {
            width: 100%;
            table-layout: fixed;
        }

        .footer-table td {
            vertical-align: middle;
            font-size: 10pt;
        }

        .footer-contact-row td {
            height: 19px;
        }

        .footer-company {
            text-align: center;
            color:
                {{ $primary }}
            ;
            font-size: 10pt;
            font-weight: bold;
            white-space: nowrap;
        }

        .footer-bottom-row td {
            height: 19px;
        }

        .footer-legend {
            text-align: center;
            color: #64748b;
            font-size: 10pt;
        }

        .footer-pagination-space {
            width: 20%;
        }

        .page-break-avoid {
            page-break-inside: avoid;
        }

        .section-title,
        .location-heading,
        .price-total,
        .clause-title {
            page-break-after: avoid;
        }

        .section,
        .inventory,
        .clause,
        .clause-content {
            page-break-inside: auto;
        }

        .clause-content,
        .clause-content p {
            orphans: 2;
            widows: 2;
        }
    </style>
</head>

<body>
    <div class="header">
        <table class="header-table">
            <tr>
                <td class="header-logo-cell">
                    @if($logo)
                        <img src="{{ $logo }}" class="logo">
                    @else
                        <span style="color: #ffffff; font-size: 12pt; font-weight: bold;">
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

    <div class="footer">
        <table class="footer-table">
            <tr class="footer-contact-row">
                <td colspan="3" class="footer-company">
                    {{ $datosFooter }}
                </td>
            </tr>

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

    <div class="section page-break-avoid">
        <table class="client-service-table">
            <tr>
                <td class="client-name-cell">
                    <span class="client-name-label">
                        Nombre del cliente
                    </span>

                    <span class="client-name-value">
                        {{ $cotizacion['cliente']['nombre'] }}
                    </span>
                </td>

                <td style="width: 10px;"></td>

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

    <div class="section page-break-avoid">
        <table class="locations-table">
            <tbody>
                <tr>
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
                            @if($seguroTipo === 'cobrar')
                                Seguro ({{ number_format((float) $precios['seguro_porcentaje'], 2) }}%)
                            @else
                                Seguro incluido como cortesía
                            @endif

                            <span class="insurance-declared-value">
                                Cantidad asegurada: {{ $formatoPrecio($precios['seguro_valor_declarado']) }}
                            </span>
                        </td>

                        <td class="price-amount">
                            @if($seguroTipo === 'cobrar')
                                {{ $formatoPrecio($precios['seguro_cobrado']) }}
                            @else
                                Sin costo
                            @endif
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

                @if($mostrarSubtotal)
                    <tr class="price-subtotal">
                        <td class="price-concept">
                            Subtotal
                        </td>

                        <td class="price-amount">
                            {{ $formatoPrecio($precios['subtotal']) }}
                        </td>
                    </tr>
                @endif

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
            <table class="price-total-table">
                <tr>
                    <td class="price-total-label-cell">
                        <span class="price-total-label">
                            Total de la cotización
                        </span>
                    </td>

                    <td class="price-total-amount-cell">
                        <span class="price-total-amount">
                            ${{ number_format((float) ($precios['total'] ?? 0), 2) }}
                        </span>

                        <span class="price-total-currency">
                            MXN
                        </span>
                    </td>
                </tr>
            </table>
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

    @if(!empty($cotizacion['clausulas']))
        <div class="section">
            <div class="section-title">
                Cláusulas y condiciones
            </div>

            @foreach($cotizacion['clausulas'] as $bloque)
                <div class="clause">
                    <div class="clause-title">
                        {{ $bloque['titulo'] }}
                    </div>

                    <div class="clause-content">
                        {!! $bloque['contenido'] !!}
                    </div>
                </div>
            @endforeach
        </div>
    @endif
</body>

</html>