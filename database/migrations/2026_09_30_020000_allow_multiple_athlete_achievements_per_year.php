<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('athlete_performances', function (Blueprint $table) {
            $table->dropUnique(['athlete_id', 'year']);
            $table->index(['athlete_id', 'year']);
        });
    }

    public function down(): void
    {
        if (DB::table('athlete_performances')->groupBy('athlete_id', 'year')->havingRaw('COUNT(*) > 1')->exists()) {
            throw new RuntimeException('No se puede restaurar un registro por año mientras existan varios logros. No se eliminó información.');
        }
        Schema::table('athlete_performances', function (Blueprint $table) {
            $table->dropIndex(['athlete_id', 'year']);
            $table->unique(['athlete_id', 'year']);
        });
    }
};
