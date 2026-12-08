<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('empresa_firmas_recibo', function (Blueprint $table) {
            $table->id();
            $table->foreignId('empresa_id')->constrained('empresas')->cascadeOnDelete();
            $table->string('nombre', 100);
            $table->text('imagen_url');
            $table->timestamps();
            $table->index(['empresa_id', 'created_at']);
        });

        $empresas = DB::table('empresas')->whereNotNull('firma_recibo_path')->where('firma_recibo_path', '!=', '')->get(['id', 'firma_recibo_path']);

        foreach ($empresas as $empresa) {
            DB::table('empresa_firmas_recibo')->insert([
                'empresa_id' => $empresa->id,
                'nombre' => 'Firma principal',
                'imagen_url' => $empresa->firma_recibo_path,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('empresa_firmas_recibo');
    }
};