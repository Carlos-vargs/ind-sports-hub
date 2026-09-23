<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('federations', function (Blueprint $table) {
            $table->json('social_links')->nullable();
            $table->string('logo_path')->nullable();
            $table->string('cover_image_path')->nullable();
        });

        Schema::create('athletes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('federation_id')->constrained()->cascadeOnDelete();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('discipline');
            $table->string('category')->nullable();
            $table->string('status')->default('active')->index();
            $table->string('profile_image_path')->nullable();
            $table->timestamps();
        });

        Schema::create('federation_activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('federation_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->dateTime('occurred_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('federation_activities');
        Schema::dropIfExists('athletes');

        Schema::table('federations', function (Blueprint $table) {
            $table->dropColumn([
                'social_links',
                'logo_path',
                'cover_image_path',
            ]);
        });
    }
};
