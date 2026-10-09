<?php

use App\Models\Competition;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('competitions', fn (Blueprint $table) => $table->boolean('is_simulated')->default(false));
        Schema::table('budget_allocations', fn (Blueprint $table) => $table->boolean('is_simulated')->default(false));
        Schema::table('competition_expenses', function (Blueprint $table) {
            $table->foreignId('budget_allocation_id')->nullable()->constrained()->restrictOnDelete();
            $table->string('funding_status', 20)->default('pending');
            $table->unsignedInteger('lock_version')->default(0);
            $table->timestamp('voided_at')->nullable();
            $table->foreignId('voided_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->text('void_reason')->nullable();
        });
        DB::table('competition_expenses')->where('kind', 'planned')->update(['funding_status' => 'not_applicable']);
        $demoIds = DB::table('federation_source_records')->where('source', 'weightlifting-demo-event-2026')->where('model_type', Competition::class)->pluck('model_id');
        DB::table('competitions')->whereIn('id', $demoIds)->update(['is_simulated' => true]);
        Schema::create('budget_expense_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('budget_allocation_id')->constrained()->restrictOnDelete();
            $table->foreignId('competition_expense_id')->constrained()->restrictOnDelete();
            $table->foreignId('recorded_by')->constrained('users')->restrictOnDelete();
            $table->string('kind', 20);
            $table->decimal('amount', 14, 2);
            $table->uuid('operation_key');
            $table->unsignedInteger('sequence');
            $table->text('reason');
            $table->json('snapshot');
            $table->timestamp('created_at');
            $table->unique(['operation_key', 'sequence']);
        });
    }

    public function down(): void
    {
        if (DB::table('budget_expense_movements')->exists()) {
            throw new RuntimeException('No se puede eliminar la bitácora financiera con movimientos registrados.');
        }
        Schema::dropIfExists('budget_expense_movements');
        Schema::table('competition_expenses', function (Blueprint $table) {
            $table->dropConstrainedForeignId('budget_allocation_id');
            $table->dropConstrainedForeignId('voided_by');
            $table->dropColumn(['funding_status', 'lock_version', 'voided_at', 'void_reason']);
        });
        Schema::table('budget_allocations', fn (Blueprint $table) => $table->dropColumn('is_simulated'));
        Schema::table('competitions', fn (Blueprint $table) => $table->dropColumn('is_simulated'));
    }
};
