<?php

namespace App\Modules\Empresa\Models;
use Illuminate\Database\Eloquent\Model;

class EmpresaFirmaRecibo extends Model
{
    protected $table = 'empresa_firmas_recibo';

    protected $fillable = [
        'empresa_id',
        'nombre',
        'imagen_url',
    ];

    public function empresa()
    {
        return $this->belongsTo(Empresa::class, 'empresa_id');
    }
}