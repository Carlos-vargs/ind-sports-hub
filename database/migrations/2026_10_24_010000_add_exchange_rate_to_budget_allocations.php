<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('budget_allocations', fn (Blueprint $table) => $table->decimal('exchange_rate', 10, 4)->nullable());
    }

    public function down(): void
    {
        if (DB::table('budget_allocations')->whereNotNull('exchange_rate')->exists()) {
            throw new RuntimeException('Conserva las tasas de las asignaciones convertidas antes de revertir.');
        }
        Schema::table('budget_allocations', fn (Blueprint $table) => $table->dropColumn('exchange_rate'));
    }
};
