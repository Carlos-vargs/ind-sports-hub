<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('athletes', function (Blueprint $table) {
            $table->string('identification_type', 30)->nullable();
        });
        DB::table('athletes')->where(function ($query) {
            $query->where(fn ($q) => $q->whereNotNull('identity_number')->where('identity_number', '<>', ''))
                ->orWhereExists(fn ($q) => $q->selectRaw('1')->from('sports_documents')
                    ->whereColumn('documentable_id', 'athletes.id')->where('documentable_type', 'App\\Models\\Athlete')->where('type', 'identity'));
        })->update(['identification_type' => 'identity']);
        Schema::create('athlete_transfers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('athlete_id')->constrained()->restrictOnDelete();
            $table->foreignId('origin_federation_id')->constrained('federations')->restrictOnDelete();
            $table->foreignId('destination_federation_id')->constrained('federations')->restrictOnDelete();
            $table->foreignId('recorded_by')->constrained('users')->restrictOnDelete();
            $table->date('transferred_on');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        if (DB::table('athlete_transfers')->exists()) {
            throw new RuntimeException('No se puede eliminar el historial de transferencias.');
        }
        Schema::dropIfExists('athlete_transfers');
        Schema::table('athletes', fn (Blueprint $table) => $table->dropColumn('identification_type'));
    }
};
