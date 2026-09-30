<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('federations', function (Blueprint $table) {
            $table->boolean('is_olympic')->nullable();
        });
        Schema::table('athletes', function (Blueprint $table) {
            $table->unsignedTinyInteger('age')->nullable();
            $table->string('department')->nullable();
            $table->string('identity_number', 100)->nullable();
            $table->boolean('from_school_sport')->nullable();
            $table->string('academy')->nullable();
            $table->boolean('has_passport')->nullable();
        });
        Schema::create('federation_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('federation_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('year');
            $table->unsignedInteger('national_teams_count')->nullable();
            $table->unsignedInteger('reported_athletes_count')->nullable();
            $table->unsignedInteger('national_events_count')->nullable();
            $table->unsignedInteger('international_events_count')->nullable();
            $table->unsignedInteger('registered_associations_count')->nullable();
            $table->unsignedInteger('annual_trainings_count')->nullable();
            $table->unsignedInteger('high_performance_athletes_count')->nullable();
            $table->text('categories')->nullable();
            $table->text('medals')->nullable();
            $table->text('achievements')->nullable();
            $table->text('budget')->nullable();
            $table->text('national_ranking')->nullable();
            $table->text('international_ranking')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['federation_id', 'year']);
        });
        Schema::create('athlete_performances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('athlete_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('year');
            $table->string('national_ranking')->nullable();
            $table->string('international_ranking')->nullable();
            $table->text('achievements')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['athlete_id', 'year']);
        });
        Schema::create('sports_documents', function (Blueprint $table) {
            $table->id();
            $table->morphs('documentable');
            $table->string('type', 60);
            $table->string('original_name');
            $table->string('path');
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('size');
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['documentable_type', 'documentable_id', 'type'], 'sports_document_owner_type_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sports_documents');
        Schema::dropIfExists('athlete_performances');
        Schema::dropIfExists('federation_reports');
        Schema::table('athletes', fn (Blueprint $table) => $table->dropColumn([
            'age', 'department', 'identity_number', 'from_school_sport', 'academy', 'has_passport',
        ]));
        Schema::table('federations', fn (Blueprint $table) => $table->dropColumn('is_olympic'));
    }
};
