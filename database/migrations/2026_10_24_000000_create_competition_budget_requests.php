<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('competition_budget_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competition_id')->constrained()->restrictOnDelete();
            $table->foreignId('requested_by')->constrained('users')->restrictOnDelete();
            $table->uuid('request_key')->unique();
            $table->string('currency', 3);
            $table->decimal('amount', 14, 2);
            $table->json('expenses');
            $table->text('notes')->nullable();
            $table->string('status')->default('pending');
            $table->foreignId('budget_allocation_id')->nullable()->unique()->constrained()->restrictOnDelete();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->text('review_notes')->nullable();
            $table->timestamps();
            $table->index(['competition_id', 'status']);
        });
    }

    public function down(): void
    {
        if (DB::table('competition_budget_requests')->exists()) {
            throw new RuntimeException('Conserva las solicitudes presupuestarias antes de revertir.');
        }
        Schema::dropIfExists('competition_budget_requests');
    }
};
