<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">

    @php
        $primary = $colores['primary'] ?? '#09233E';
        $accent = $colores['accent'] ?? '#1C8F6A';
        $background = $colores['background'] ?? '#F4F7F6';
        $text = $colores['text'] ?? '#202B35';
        $formatoPrecio = fn($valor) => '$' . number_format((float) $valor, 2) . ' MXN';
        $tipoMudanza = ['compartida' => 'Compartida', 'exclusiva' => 'Exclusiva',][$cotizacion['servicio']['tipo_mudanza']] ?? $cotizacion['servicio']['tipo_mudanza'];
        $seguroTipo = $cotizacion['precios']['seguro_tipo'] ?? 'no_incluir';

        $inventarioTexto = trim(strip_tags(
            html_entity_decode(
                $cotizacion['servicio']['inventario'] ?? '',
                ENT_QUOTES | ENT_HTML5,
                'UTF-8'
            )
        ));

        $origen = [
            'tipo_vivienda' => $cotizacion['servicio']['tipo_vivienda_origen'] ?? null,
            'pisos' => $cotizacion['servicio']['pisos_origen'] ?? null,
            'elevador' => $cotizacion['servicio']['elevador_origen'] ?? null,
            'acarreo' => $cotizacion['servicio']['acarreo_origen'] ?? null,
        ];

        $destino = [
            'tipo_vivienda' => $cotizacion['servicio']['tipo_vivienda_destino'] ?? null,
            'pisos' => $cotizacion['servicio']['pisos_destino'] ?? null,
            'elevador' => $cotizacion['servicio']['elevador_destino'] ?? null,
            'acarreo' => $cotizacion['servicio']['acarreo_destino'] ?? null,
        ];

        $tieneDetallesOrigen = collect($origen)->contains(fn($valor) => !empty($valor));
        $tieneDetallesDestino = collect($destino)->contains(fn($valor) => !empty($valor));
        $empresaNombre = $empresa['nombre_comercial'] ?? $empresa['nombre'] ?? 'Empresa';
    @endphp

    <style>
        @page {
            margin: 20px;
        }

        * {
            box-sizing: border-box;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 14px;
            color:
                {{ $text }}
            ;
            line-height: 1.5;
        }

        table {
            border-collapse: collapse;
        }

        .header {
            background:
                {{ $primary }}
            ;
            color: #fff;
            padding: 10px;
            border-radius: 6px;
        }

        .header-table {
            width: 100%;
        }

        .logo {
            max-width: 140px;
            max-height: 80px;
        }

        .company-name {
            font-size: 20px;
            font-weight: bold;
        }

        .document-title {
            text-align: right;
            font-size: 14px;
        }

        .document-title strong {
            font-size: 24px;
        }

        .section {
            margin-top: 20px;
        }

        .section-title {
            background:
                {{ $background }}
            ;
            border-left: 4px solid
                {{ $accent }}
            ;
            padding: 10px;
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 10px;
            color:
                {{ $primary }}
            ;
        }

        .data-table {
            width: 100%;
        }

        .data-table td {
            width: 50%;
            padding: 9px;
            border-bottom: 1px solid #e5e7eb;
            vertical-align: top;
        }

        .label {
            display: block;
            color: #64748b;
            font-size: 14px;
            margin-bottom: 2px;
        }

        .value {
            font-weight: bold;
            font-size: 14px;
            color:
                {{ $text }}
            ;
            word-wrap: break-word;
        }

        .route {
            padding: 10px;
            background:
                {{ $background }}
            ;
            border-radius: 5px;
        }

        .route-table {
            width: 100%;
        }

        .route-city {
            width: 45%;
            font-size: 14px;
            font-weight: bold;
            vertical-align: middle;
            word-wrap: break-word;
        }

        .route-arrow {
            width: 10%;
            text-align: center;
            color:
                {{ $accent }}
            ;
            font-size: 22px;
            font-weight: bold;
            vertical-align: middle;
        }

        .location-card {
            width: 100%;
            border: 1px solid #e5e7eb;
            border-radius: 5px;
            margin-bottom: 10px;
        }

        .location-heading {
            padding: 10px 12px;
            background:
                {{ $background }}
            ;
            border-bottom: 1px solid #e5e7eb;
            color:
                {{ $primary }}
            ;
            font-size: 14px;
            font-weight: bold;
        }

        .location-content {
            padding: 5px 8px;
        }

        .location-table {
            width: 100%;
        }

        .location-table td {
            width: 50%;
            padding: 9px 8px;
            vertical-align: top;
            border-bottom: 1px solid #edf0f2;
        }

        .location-table tr:last-child td {
            border-bottom: 0;
        }

        .inventory {
            padding: 10px;
            border: 1px solid #e5e7eb;
            border-radius: 5px;
            min-height: 40px;
            font-size: 12px;
            line-height: 1.6;
            word-wrap: break-word;
        }

        .price-table {
            width: 100%;
        }

        .price-table th,
        .price-table td {
            padding: 10px 12px;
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
            text-align: right;
            white-space: nowrap;
        }

        .price-table td:first-child {
            width: 70%;
        }

        .price-table td:last-child {
            width: 30%;
        }

        .price-concept {
            font-weight: normal;
        }

        .price-total {
            background:
                {{ $primary }}
            ;
            color: #fff;
            padding: 10px;
            margin-top: 10px;
            text-align: right;
            border-radius: 5px;
        }

        .price-total span {
            font-size: 14px;
        }

        .price-total strong {
            display: block;
            font-size: 26px;
            margin-top: 3px;
        }

        .insurance-note {
            margin-top: 10px;
            padding: 10px;
            background:
                {{ $background }}
            ;
            border-radius: 5px;
            font-size: 14px;
        }

        .note {
            padding: 10px;
            border: 1px solid #e5e7eb;
            border-radius: 5px;
            margin-top: 10px;
            font-size: 12px;
            line-height: 1.6;
        }

        .note strong {
            display: block;
            margin-bottom: 7px;
            font-size: 14px;
            color:
                {{ $primary }}
            ;
        }

        .clause {
            margin-bottom: 16px;
            font-size: 12px;
            line-height: 1.6;
            word-wrap: break-word;
        }

        .clause strong {
            display: block;
            margin-bottom: 5px;
            color:
                {{ $primary }}
            ;
            font-size: 14px;
        }

        .footer {
            margin-top: 20px;
            padding-top: 10px;
            border-top: 2px solid
                {{ $accent }}
            ;
            text-align: center;
            color: #64748b;
            font-size: 14px;
            line-height: 1.6;
        }

        .footer strong {
            color:
                {{ $primary }}
            ;
            font-size: 14px;
        }

        .muted {
            color: #64748b;
            font-size: 12px;
        }

        .page-break-avoid {
            page-break-inside: avoid;
        }
    </style>
</head>

<body>
    <div class="header">
        <table class="header-table">
            <tr>
                <td width="55%">
                    @if($logo)
                        <img src="{{ $logo }}" class="logo">
                    @else
                        <div class="company-name">
                            {{ $empresaNombre }}
                        </div>
                    @endif
                </td>

                <td width="45%" class="document-title">
                    <strong>COTIZACIÓN</strong>
                    <br>
                    {{ $cotizacion['fecha'] }}
                </td>
            </tr>
        </table>
    </div>

    <div class="section">
        <div class="section-title">DATOS DEL CLIENTE</div>

        <table class="data-table">
            <tr>
                <td>
                    <span class="label">Nombre del cliente</span>
                    <span class="value">
                        {{ $cotizacion['cliente']['nombre'] }}
                    </span>
                </td>

                <td>
                    <span class="label">Teléfono</span>
                    <span class="value">
                        {{ $cotizacion['cliente']['telefono'] }}
                    </span>
                </td>
            </tr>

            @if(!empty($cotizacion['cliente']['correo']))
                <tr>
                    <td colspan="2">
                        <span class="label">Correo electrónico</span>
                        <span class="value">
                            {{ $cotizacion['cliente']['correo'] }}
                        </span>
                    </td>
                </tr>
            @endif
        </table>
    </div>

    <div class="section">
        <div class="section-title">DETALLES DE LA MUDANZA</div>

        <div class="route page-break-avoid">
            <table class="route-table">
                <tr>
                    <td class="route-city">
                        <span class="label">ORIGEN</span>
                        {{ $cotizacion['servicio']['origen'] }}
                    </td>

                    <td class="route-arrow">→</td>

                    <td class="route-city">
                        <span class="label">DESTINO</span>
                        {{ $cotizacion['servicio']['destino'] }}
                    </td>
                </tr>
            </table>
        </div>

        <table class="data-table">
            <tr>
                <td>
                    <span class="label">Tipo de mudanza</span>
                    <span class="value">{{ $tipoMudanza }}</span>
                </td>

                <td>
                    <span class="label">Tipo de servicio</span>
                    <span class="value">
                        {{ $cotizacion['servicio']['tipo_servicio'] ?: 'No especificado' }}
                    </span>
                </td>
            </tr>

            <tr>
                <td>
                    <span class="label">Distancia</span>
                    <span class="value">
                        {{ $cotizacion['servicio']['distancia'] !== null
    ? number_format((float) $cotizacion['servicio']['distancia'], 2) . ' km' : 'No especificada' }}
                    </span>
                </td>

                <td>
                    <span class="label">Contacto</span>
                    <span class="value">
                        {{ $cotizacion['cliente']['telefono'] }}
                    </span>
                </td>
            </tr>
        </table>
    </div>

    <div class="section">
        <div class="location-card page-break-avoid">
            <div class="location-heading">
                ORIGEN
            </div>

            <div class="location-content">
                <table class="location-table">
                    <tr>
                        <td>
                            <span class="label">Dirección de origen</span>
                            <span class="value">
                                {{ $cotizacion['servicio']['origen'] }}
                            </span>
                        </td>

                        <td>
                            <span class="label">Tipo de vivienda</span>
                            <span class="value">
                                {{ $origen['tipo_vivienda'] ?: 'No especificado' }}
                            </span>
                        </td>
                    </tr>

                    <tr>
                        <td>
                            <span class="label">Pisos</span>
                            <span class="value">
                                {{ $origen['pisos'] ?: 'No especificado' }}
                            </span>
                        </td>

                        <td>
                            <span class="label">Elevador</span>
                            <span class="value">
                                {{ $origen['elevador'] ?: 'No especificado' }}
                            </span>
                        </td>
                    </tr>

                    <tr>
                        <td colspan="2">
                            <span class="label">Acarreo</span>
                            <span class="value">
                                {{ $origen['acarreo'] ?: 'No especificado' }}
                            </span>
                        </td>
                    </tr>
                </table>
            </div>
        </div>
    </div>

    <div class="section">
        <div class="location-card page-break-avoid">
            <div class="location-heading">
                DESTINO
            </div>

            <div class="location-content">
                <table class="location-table">
                    <tr>
                        <td>
                            <span class="label">Dirección de destino</span>
                            <span class="value">
                                {{ $cotizacion['servicio']['destino'] }}
                            </span>
                        </td>

                        <td>
                            <span class="label">Tipo de vivienda</span>
                            <span class="value">
                                {{ $destino['tipo_vivienda'] ?: 'No especificado' }}
                            </span>
                        </td>
                    </tr>

                    <tr>
                        <td>
                            <span class="label">Pisos</span>
                            <span class="value">
                                {{ $destino['pisos'] ?: 'No especificado' }}
                            </span>
                        </td>

                        <td>
                            <span class="label">Elevador</span>
                            <span class="value">
                                {{ $destino['elevador'] ?: 'No especificado' }}
                            </span>
                        </td>
                    </tr>

                    <tr>
                        <td colspan="2">
                            <span class="label">Acarreo</span>
                            <span class="value">
                                {{ $destino['acarreo'] ?: 'No especificado' }}
                            </span>
                        </td>
                    </tr>
                </table>
            </div>
        </div>
    </div>

    @if($inventarioTexto !== '')
        <div class="section">
            <div class="section-title">INVENTARIO</div>

            <div class="inventory">
                {!! nl2br(e($inventarioTexto)) !!}
            </div>
        </div>
    @endif

    <div class="section">
        <div class="section-title">DESGLOSE DE LA COTIZACIÓN</div>

        <table class="price-table">
            <thead>
                <tr>
                    <th>Concepto</th>
                    <th>Importe</th>
                </tr>
            </thead>

            <tbody>
                <tr>
                    <td class="price-concept">
                        Servicio de mudanza
                    </td>

                    <td>
                        {{ $formatoPrecio($cotizacion['precios']['precio_mudanza']) }}
                    </td>
                </tr>

                @if($seguroTipo === 'cobrar')
                    <tr>
                        <td class="price-concept">
                            Seguro ({{ number_format((float) $cotizacion['precios']['seguro_porcentaje'], 2) }}%)
                            <br>
                            <span class="muted">
                                Valor declarado: {{ $formatoPrecio($cotizacion['precios']['seguro_valor_declarado']) }}
                            </span>
                        </td>

                        <td>
                            {{ $formatoPrecio($cotizacion['precios']['seguro_cobrado']) }}
                        </td>
                    </tr>

                @elseif($seguroTipo === 'incluir_sin_costo')
                    <tr>
                        <td class="price-concept">
                            Seguro incluido como cortesía
                        </td>

                        <td>
                            Sin costo
                        </td>
                    </tr>
                @endif

                @foreach($cotizacion['precios']['maniobras'] as $maniobra)
                    <tr>
                        <td class="price-concept">
                            {{ $maniobra['descripcion'] }}
                        </td>

                        <td>
                            {{ $formatoPrecio($maniobra['precio']) }}
                        </td>
                    </tr>
                @endforeach

                <tr>
                    <td>
                        <strong>Subtotal</strong>
                    </td>

                    <td>
                        <strong>
                            {{ $formatoPrecio($cotizacion['precios']['subtotal']) }}
                        </strong>
                    </td>
                </tr>

                <tr>
                    <td>
                        IVA
                        ({{ $cotizacion['precios']['porcentaje_iva'] }}%)

                        @if(!$cotizacion['precios']['aplicar_iva'])
                            <span class="muted">No aplicado</span>
                        @endif
                    </td>

                    <td>
                        {{ $formatoPrecio($cotizacion['precios']['importe_iva']) }}
                    </td>
                </tr>
            </tbody>
        </table>

        <div class="price-total page-break-avoid">
            <span>TOTAL DE LA COTIZACIÓN</span>

            <strong>
                {{ $formatoPrecio($cotizacion['precios']['total']) }}
            </strong>
        </div>
    </div>

    @if($cotizacion['nota']['titulo'] || $cotizacion['nota']['texto'])
        <div class="section">
            <div class="section-title">NOTAS DE ESTA COTIZACIÓN</div>

            <div class="note">
                @if($cotizacion['nota']['titulo'])
                    <strong>
                        {{ $cotizacion['nota']['titulo'] }}
                    </strong>
                @endif

                @if($cotizacion['nota']['texto'])
                    <div>
                        {!! nl2br(e($cotizacion['nota']['texto'])) !!}
                    </div>
                @endif
            </div>
        </div>
    @endif

    <div class="section">
        <div class="section-title">CONDICIONES DEL SERVICIO</div>

        @if($cotizacion['clausulas']['politica_seguro'])
            <div class="clause">
                <strong>POLÍTICA DE SEGURO</strong>

                {!! nl2br(e($cotizacion['clausulas']['politica_seguro'])) !!}
            </div>
        @endif

        @if($cotizacion['clausulas']['incluye_servicio'])
            <div class="clause">
                <strong>EL SERVICIO INCLUYE Y EXCLUYE</strong>

                {!! nl2br(e($cotizacion['clausulas']['incluye_servicio'])) !!}
            </div>
        @endif

        @if($cotizacion['clausulas']['condiciones_pago_cancelacion'])
            <div class="clause">
                <strong>CONDICIONES DE PAGO Y CANCELACIÓN</strong>

                {!! nl2br(e($cotizacion['clausulas']['condiciones_pago_cancelacion'])) !!}
            </div>
        @endif
    </div>

    <div class="footer">
        <strong>{{ $empresaNombre }}</strong>

        @if(!empty($empresa['telefono']))
            | {{ $empresa['telefono'] }}
        @endif

        @if(!empty($empresa['email']))
            | {{ $empresa['email'] }}
        @endif

        @if(!empty($empresa['pie_pagina']))
            <br>
            {{ $empresa['pie_pagina'] }}
        @endif

        <br>
        Documento generado mediante Mudanza Fácil.
    </div>
</body>

</html>