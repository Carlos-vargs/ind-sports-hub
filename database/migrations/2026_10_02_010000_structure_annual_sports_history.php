<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sports_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('federation_id')->constrained()->restrictOnDelete();
            $table->string('name', 100);
            $table->string('discipline', 100);
            $table->string('branch', 100)->nullable();
            $table->string('sex', 30)->nullable();
            $table->unsignedTinyInteger('min_age')->nullable();
            $table->unsignedTinyInteger('max_age')->nullable();
            $table->string('category_key', 64);
            $table->timestamps();
            $table->unique(['federation_id', 'category_key']);
        });
        Schema::table('athletes', function (Blueprint $table) {
            $table->foreignId('category_id')->nullable()->constrained('sports_categories')->restrictOnDelete();
            $table->boolean('is_high_performance')->nullable();
            $table->string('historical_key', 100)->nullable();
            $table->unique(['federation_id', 'historical_key']);
        });
        Schema::create('athlete_seasons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('athlete_id')->constrained()->cascadeOnDelete();
            $table->foreignId('federation_id')->constrained()->restrictOnDelete();
            $table->unsignedSmallInteger('year');
            $table->foreignId('category_id')->nullable()->constrained('sports_categories')->restrictOnDelete();
            $table->string('status')->nullable();
            $table->string('source')->default('operational');
            $table->boolean('is_high_performance')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['athlete_id', 'federation_id', 'year']);
        });
        Schema::table('athlete_performances', function (Blueprint $table) {
            $table->foreignId('federation_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('sports_categories')->restrictOnDelete();
            $table->text('results')->nullable();
            $table->unsignedInteger('gold_medals')->nullable();
            $table->unsignedInteger('silver_medals')->nullable();
            $table->unsignedInteger('bronze_medals')->nullable();
            $table->string('historical_reference', 100)->nullable();
            $table->unique(['federation_id', 'historical_reference']);
        });
        Schema::create('sports_history_imports', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('federation_id')->constrained()->restrictOnDelete();
            $table->foreignId('uploaded_by')->constrained('users')->restrictOnDelete();
            $table->string('filename');
            $table->string('status')->default('preview');
            $table->json('payload');
            $table->timestamp('expires_at');
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamps();
        });

        // Preserve existing data; do not infer previous years' status or medals.
        DB::table('athletes')->orderBy('id')->eachById(function ($athlete) {
            $categoryId = null;
            if (filled($athlete->category)) {
                $key = hash('sha256', mb_strtolower(trim($athlete->discipline).'|'.trim($athlete->category).'||||'));
                $categoryId = DB::table('sports_categories')->where('federation_id', $athlete->federation_id)->where('category_key', $key)->value('id');
                if (! $categoryId) {
                    $categoryId = DB::table('sports_categories')->insertGetId([
                        'federation_id' => $athlete->federation_id, 'name' => $athlete->category,
                        'discipline' => $athlete->discipline, 'category_key' => $key,
                        'created_at' => now(), 'updated_at' => now(),
                    ]);
                }
                DB::table('athletes')->where('id', $athlete->id)->update(['category_id' => $categoryId]);
            }
            DB::table('athlete_seasons')->insert([
                'athlete_id' => $athlete->id, 'federation_id' => $athlete->federation_id,
                'year' => now()->year, 'category_id' => $categoryId, 'status' => $athlete->status,
                'created_at' => now(), 'updated_at' => now(),
            ]);
            DB::table('athlete_performances')->where('athlete_id', $athlete->id)->update([
                'federation_id' => $athlete->federation_id,
                // Historical category was not captured: leave it unknown.
            ]);
        });
    }

    public function down(): void
    {
        if (DB::table('sports_history_imports')->exists() || DB::table('athlete_performances')->whereNotNull('historical_reference')->exists()) {
            throw new RuntimeException('El rollback eliminaría historial importado. Exporta y migra los datos antes de revertir.');
        }
        Schema::dropIfExists('sports_history_imports');
        Schema::table('athlete_performances', function (Blueprint $table) {
            $table->dropUnique(['federation_id', 'historical_reference']);
            $table->dropConstrainedForeignId('federation_id');
            $table->dropConstrainedForeignId('category_id');
            $table->dropColumn(['results', 'gold_medals', 'silver_medals', 'bronze_medals', 'historical_reference']);
        });
        Schema::dropIfExists('athlete_seasons');
        Schema::table('athletes', function (Blueprint $table) {
            $table->dropUnique(['federation_id', 'historical_key']);
            $table->dropConstrainedForeignId('category_id');
            $table->dropColumn(['is_high_performance', 'historical_key']);
        });
        Schema::dropIfExists('sports_categories');
    }
};
