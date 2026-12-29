<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('budget_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('federation_id')->constrained()->restrictOnDelete();
            $table->string('reference', 100)->unique();
            $table->decimal('amount', 14, 2);
            $table->string('currency', 3)->default('NIO');
            $table->date('issued_on');
            $table->unsignedSmallInteger('period_year');
            $table->unsignedTinyInteger('period_month');
            $table->decimal('rendered_amount', 14, 2)->nullable();
            $table->string('bank_name', 100)->nullable();
            $table->string('destination_account', 100)->nullable();
            $table->unsignedSmallInteger('rendered_year')->nullable();
            $table->unsignedTinyInteger('rendered_month')->nullable();
            $table->text('concept');
            $table->string('check_number', 100)->nullable();
            $table->string('transfer_number', 100)->nullable();
            $table->text('observations')->nullable();
            $table->string('daf_responsible')->nullable();
            $table->string('planning_responsible')->nullable();
            $table->string('federation_followup_responsible')->nullable();
            $table->string('accounting_analyst')->nullable();
            $table->string('status')->default('pending');
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->foreignId('accepted_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamp('accepted_at')->nullable();
            $table->timestamps();
            $table->index(['federation_id', 'period_year', 'status']);
        });
        Schema::create('budget_allocation_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('budget_allocation_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->string('from_status')->nullable();
            $table->string('to_status');
            $table->text('observations')->nullable();
            $table->timestamps();
        });
        Schema::create('notifications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('type');
            $table->morphs('notifiable');
            $table->text('data');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        if (DB::table('budget_allocations')->exists()) {
            throw new RuntimeException('El rollback eliminaría asignaciones y auditoría. Conserva los movimientos antes de revertir.');
        }
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('budget_allocation_events');
        Schema::dropIfExists('budget_allocations');
    }
};
