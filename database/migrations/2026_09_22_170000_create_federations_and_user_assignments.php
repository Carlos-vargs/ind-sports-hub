<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('federations', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('acronym', 20)->unique();
            $table->string('headquarters');
            $table->text('description');
            $table->timestamps();
        });

        Schema::create('federation_user', function (Blueprint $table) {
            $table->foreignId('federation_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->primary(['federation_id', 'user_id']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('belongs_to_federation');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('belongs_to_federation')->default(false);
        });

        Schema::dropIfExists('federation_user');
        Schema::dropIfExists('federations');
    }
};
