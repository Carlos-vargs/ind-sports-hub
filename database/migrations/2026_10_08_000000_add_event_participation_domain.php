<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('federations', function (Blueprint $table) {
            $table->string('headquarters')->nullable()->change();
            $table->text('description')->nullable()->change();
            $table->unsignedInteger('declared_athletes_count')->nullable();
            $table->unsignedSmallInteger('declared_athletes_year')->nullable();
        });
        Schema::table('athletes', function (Blueprint $table) {
            $table->date('birth_date')->nullable();
            $table->string('sex', 10)->nullable();
        });
        Schema::table('competitions', function (Blueprint $table) {
            $table->date('scheduled_on')->nullable()->change();
            $table->unsignedSmallInteger('calendar_year')->nullable()->index();
            $table->date('ends_on')->nullable();
            $table->string('date_precision', 20)->default('exact');
            $table->string('activity_kind', 20)->default('competition');
            $table->string('status', 20)->default('planned');
            $table->string('scope', 20)->nullable();
            $table->string('venue')->nullable();
            $table->string('location')->nullable();
            $table->string('organizer')->nullable();
            $table->text('category_notes')->nullable();
            $table->unsignedInteger('expected_athletes')->nullable();
            $table->unsignedInteger('expected_staff')->nullable();
        });
        DB::table('competitions')->orderBy('id')->each(function ($competition) {
            DB::table('competitions')->where('id', $competition->id)->update([
                'calendar_year' => (int) substr($competition->scheduled_on, 0, 4),
                'ends_on' => $competition->scheduled_on,
            ]);
        });
        Schema::create('sports_modalities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('federation_id')->constrained()->restrictOnDelete();
            $table->string('name');
            $table->unique(['federation_id', 'name']);
            $table->timestamps();
        });
        Schema::create('national_teams', function (Blueprint $table) {
            $table->id();
            $table->foreignId('federation_id')->constrained()->restrictOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('sports_categories')->restrictOnDelete();
            $table->foreignId('modality_id')->nullable()->constrained('sports_modalities')->restrictOnDelete();
            $table->string('name');
            $table->string('kind', 20)->default('selection');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
        Schema::create('national_team_memberships', function (Blueprint $table) {
            $table->id();
            $table->foreignId('national_team_id')->constrained()->restrictOnDelete();
            $table->foreignId('athlete_id')->constrained()->restrictOnDelete();
            $table->date('joined_on')->nullable();
            $table->date('left_on')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
        Schema::create('federation_people', function (Blueprint $table) {
            $table->id();
            $table->foreignId('federation_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('affiliation');
            $table->string('role');
            $table->timestamps();
        });
        Schema::create('competition_participants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competition_id')->constrained()->restrictOnDelete();
            $table->foreignId('athlete_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('person_id')->nullable()->constrained('federation_people')->restrictOnDelete();
            $table->string('name');
            $table->string('affiliation')->nullable();
            $table->string('role');
            $table->string('status', 20)->default('called');
            $table->unique(['competition_id', 'athlete_id']);
            $table->unique(['competition_id', 'person_id']);
            $table->timestamps();
        });
        Schema::create('competition_trials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competition_id')->constrained()->restrictOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('sports_categories')->restrictOnDelete();
            $table->foreignId('modality_id')->nullable()->constrained('sports_modalities')->restrictOnDelete();
            $table->string('name');
            $table->string('participation_kind', 20);
            $table->timestamps();
        });
        Schema::create('competition_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competition_trial_id')->constrained()->restrictOnDelete();
            $table->foreignId('national_team_id')->nullable()->constrained()->restrictOnDelete();
            $table->string('name');
            $table->timestamps();
        });
        Schema::create('competition_entry_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competition_entry_id')->constrained()->restrictOnDelete();
            $table->foreignId('competition_participant_id')->constrained()->restrictOnDelete();
            $table->string('name');
            $table->unique(['competition_entry_id', 'competition_participant_id'], 'entry_participant_unique');
        });
        Schema::create('competition_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competition_entry_id')->constrained()->restrictOnDelete();
            $table->foreignId('recognized_participant_id')->nullable()->constrained('competition_participants')->restrictOnDelete();
            $table->string('phase');
            $table->unsignedInteger('attempt')->nullable();
            $table->unsignedInteger('position')->nullable();
            $table->decimal('mark', 18, 4)->nullable();
            $table->string('unit', 30)->nullable();
            $table->string('score', 100)->nullable();
            $table->string('opponent_score', 100)->nullable();
            $table->string('opponent')->nullable();
            $table->string('opponent_representation')->nullable();
            $table->string('outcome', 30)->nullable();
            $table->boolean('is_final')->default(false);
            $table->string('medal', 10)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
        Schema::table('athlete_performances', function (Blueprint $table) {
            $table->foreignId('competition_result_id')->nullable()->constrained()->restrictOnDelete();
        });
        Schema::create('competition_expenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competition_id')->constrained()->restrictOnDelete();
            $table->string('concept');
            $table->decimal('amount', 14, 2);
            $table->string('currency', 3);
            $table->string('kind', 20);
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
        Schema::create('competition_changes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competition_id')->constrained()->restrictOnDelete();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action');
            $table->json('before')->nullable();
            $table->json('after');
            $table->text('reason')->nullable();
            $table->timestamps();
        });
        Schema::create('federation_source_records', function (Blueprint $table) {
            $table->id();
            $table->string('source');
            $table->string('external_key');
            $table->string('model_type');
            $table->unsignedBigInteger('model_id');
            $table->string('fingerprint', 64);
            $table->json('provenance');
            $table->unique(['source', 'external_key']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('federation_source_records');
        Schema::dropIfExists('competition_changes');
        Schema::dropIfExists('competition_expenses');
        Schema::table('athlete_performances', fn (Blueprint $table) => $table->dropConstrainedForeignId('competition_result_id'));
        foreach (['competition_results', 'competition_entry_members', 'competition_entries', 'competition_trials', 'competition_participants', 'federation_people', 'national_team_memberships', 'national_teams', 'sports_modalities'] as $name) {
            Schema::dropIfExists($name);
        }
        Schema::table('competitions', fn (Blueprint $table) => $table->dropColumn(['calendar_year', 'ends_on', 'date_precision', 'activity_kind', 'status', 'scope', 'venue', 'location', 'organizer', 'category_notes', 'expected_athletes', 'expected_staff']));
        Schema::table('athletes', fn (Blueprint $table) => $table->dropColumn(['birth_date', 'sex']));
        Schema::table('federations', fn (Blueprint $table) => $table->dropColumn(['declared_athletes_count', 'declared_athletes_year']));
    }
};
