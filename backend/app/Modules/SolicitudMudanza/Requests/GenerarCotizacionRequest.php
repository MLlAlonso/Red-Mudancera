<?php

namespace App\Modules\SolicitudMudanza\Requests;
use Illuminate\Foundation\Http\FormRequest;

class GenerarCotizacionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth('empresa')->check();
    }

    public function rules(): array
    {
        return [
            'nombre_cliente' => ['required', 'string', 'max:255'],
            'telefono' => ['required', 'string', 'max:30'],
            'correo' => ['nullable', 'email', 'max:255'],
            'origen' => ['required', 'string', 'max:1000'],
            'destino' => ['required', 'string', 'max:1000'],
            'tipo_vivienda_origen' => ['nullable', 'string', 'max:150'],
            'tipo_vivienda_destino' => ['nullable', 'string', 'max:150'],
            'pisos_origen' => ['nullable', 'string', 'max:50',],
            'elevador_origen' => ['nullable', 'string', 'max:100'],
            'acarreo_origen' => ['nullable', 'string', 'max:150'],
            'pisos_destino' => ['nullable', 'string', 'max:50',],
            'elevador_destino' => ['nullable', 'string', 'max:100'],
            'acarreo_destino' => ['nullable', 'string', 'max:150'],
            'tipo_servicio' => ['nullable', 'string', 'max:100'],
            'distancia' => ['nullable', 'numeric', 'min:0', 'max:100000'],
            'tipo_mudanza' => ['required', 'in:compartida,exclusiva'],
            'inventario' => ['nullable', 'string', 'max:10000'],
            'inventario_actualizacion' => ['sometimes', 'in:mantener,actualizar',],
            'precio_mudanza' => ['required', 'numeric', 'gt:0', 'max:9999999999.99',],
            'precio_adicional_m3' => ['nullable', 'numeric', 'min:0', 'max:9999999999.99',],
            'seguro_tipo' => ['required', 'in:no_incluir,cobrar,incluir_sin_costo',],
            'seguro_valor_declarado' => ['required_if:seguro_tipo,cobrar,incluir_sin_costo', 'nullable', 'numeric', 'gt:0', 'max:9999999999.99',],
            'seguro_porcentaje' => ['required_if:seguro_tipo,cobrar', 'nullable', 'numeric', 'min:0', 'max:100',],
            'maniobras' => ['nullable', 'array', 'max:30'],
            'maniobras.*.descripcion' => ['required', 'string', 'max:255',],
            'maniobras.*.precio' => ['required', 'numeric', 'min:0', 'max:9999999999.99',],
            'aplicar_iva' => ['required', 'boolean'],
            'nota_titulo' => ['nullable', 'string', 'max:150'],
            'nota_texto' => ['nullable', 'string', 'max:2000'],
            'bloques_clausulas' => ['nullable', 'array', 'max:50'],
            'bloques_clausulas.*.titulo' => ['required', 'string', 'max:150'],
            'bloques_clausulas.*.contenido' => ['required', 'string', 'max:5000'],
            'bloques_clausulas.*.orden' => ['required', 'integer', 'min:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'nombre_cliente.required' => 'Ingresa el nombre del cliente.',
            'telefono.required' => 'Ingresa el teléfono del cliente.',
            'correo.email' => 'El correo electrónico no es válido.',
            'origen.required' => 'Ingresa el origen de la mudanza.',
            'destino.required' => 'Ingresa el destino de la mudanza.',
            'tipo_mudanza.required' => 'Selecciona el tipo de mudanza.',
            'tipo_mudanza.in' => 'El tipo de mudanza no es válido.',
            'precio_mudanza.required' => 'Ingresa el precio de la mudanza.',
            'precio_mudanza.gt' => 'El precio debe ser mayor a cero.',
            'seguro_tipo.required' => 'Selecciona una opción de seguro.',
            'seguro_valor_declarado.required_if' => 'Ingresa el valor declarado por el cliente.',
            'seguro_valor_declarado.gt' => 'El valor declarado debe ser mayor a cero.',
            'seguro_porcentaje.required_if' => 'Ingresa el porcentaje del seguro.',
            'seguro_porcentaje.max' => 'El porcentaje del seguro no puede superar el 100%.',
            'maniobras.*.descripcion.required' => 'Describe cada maniobra agregada.',
            'maniobras.*.precio.required' => 'Ingresa el precio de cada maniobra.',
        ];
    }
}