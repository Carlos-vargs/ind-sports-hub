<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('competitions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('federation_id')->constrained()->restrictOnDelete();
            $table->string('title');
            $table->date('scheduled_on')->index();
            $table->json('types')->nullable();
            $table->text('planning_notes')->nullable();
            $table->text('change_reason')->nullable();
            $table->text('results')->nullable();
            $table->unsignedInteger('attendance')->nullable();
            $table->text('executed_amount')->nullable();
            $table->text('referee_payment')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index(['federation_id', 'scheduled_on']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('competitions');
    }
};
