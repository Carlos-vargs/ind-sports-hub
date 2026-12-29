<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sports_documents', function (Blueprint $table) {
            $table->string('type', 60)->nullable()->change();
        });
    }

    public function down(): void
    {
        if (DB::table('sports_documents')->whereNull('type')->exists()) {
            throw new RuntimeException('No se puede revertir mientras existan documentos sin clasificación.');
        }
        Schema::table('sports_documents', function (Blueprint $table) {
            $table->string('type', 60)->nullable(false)->change();
        });
    }
};
