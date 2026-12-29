<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('federations', fn (Blueprint $table) => $table->json('bank_codes')->nullable());
        Schema::create('federation_bank_accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('federation_id')->constrained()->restrictOnDelete();
            $table->string('bank_code', 30);
            $table->string('account_number', 50);
            $table->string('holder');
            $table->string('label', 100)->nullable();
            $table->string('currency', 3)->default('NIO');
            $table->boolean('is_active')->default(true);
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['federation_id', 'bank_code', 'account_number'], 'federation_bank_account_unique');
        });
        Schema::table('budget_allocations', function (Blueprint $table) {
            $table->foreignId('bank_account_id')->nullable()->constrained('federation_bank_accounts')->restrictOnDelete();
            $table->string('account_holder')->nullable();
        });
    }

    public function down(): void
    {
        if (DB::table('federation_bank_accounts')->exists()) {
            throw new RuntimeException('No se pueden eliminar cuentas bancarias registradas mediante rollback.');
        }
        Schema::table('budget_allocations', function (Blueprint $table) {
            $table->dropConstrainedForeignId('bank_account_id');
            $table->dropColumn('account_holder');
        });
        Schema::dropIfExists('federation_bank_accounts');
        Schema::table('federations', fn (Blueprint $table) => $table->dropColumn('bank_codes'));
    }
};
