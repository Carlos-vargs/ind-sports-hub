<?php

use App\Support\CategoryCatalog;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sports_category_bases', function (Blueprint $table) {
            $table->id();
            $table->foreignId('federation_id')->constrained()->restrictOnDelete();
            $table->string('name', 100);
            $table->string('discipline', 100);
            $table->string('catalog_key', 64);
            $table->boolean('is_active')->default(true);
            $table->boolean('needs_review')->default(false);
            $table->timestamps();
            $table->unique(['federation_id', 'catalog_key']);
        });
        Schema::table('sports_categories', function (Blueprint $table) {
            $table->foreignId('base_id')->nullable()->constrained('sports_category_bases')->restrictOnDelete();
            $table->string('type_label', 100)->nullable();
            $table->boolean('is_active')->default(true);
        });
        Schema::table('sports_modalities', fn (Blueprint $table) => $table->boolean('is_active')->default(true));
        foreach (DB::table('sports_categories')->orderBy('id')->get() as $type) {
            $descriptor = CategoryCatalog::describe($type->name, $type->discipline);
            $base = DB::table('sports_category_bases')->where('federation_id', $type->federation_id)->where('catalog_key', $descriptor['catalog_key'])->value('id');
            $base ??= DB::table('sports_category_bases')->insertGetId(['federation_id' => $type->federation_id, 'name' => $descriptor['name'], 'discipline' => $type->discipline, 'catalog_key' => $descriptor['catalog_key'], 'is_active' => true, 'needs_review' => $descriptor['needs_review'], 'created_at' => now(), 'updated_at' => now()]);
            DB::table('sports_categories')->where('id', $type->id)->update(['base_id' => $base, 'type_label' => $descriptor['type_label']]);
        }
    }

    public function down(): void
    {
        Schema::table('sports_modalities', fn (Blueprint $table) => $table->dropColumn('is_active'));
        Schema::table('sports_categories', function (Blueprint $table) {
            $table->dropConstrainedForeignId('base_id');
            $table->dropColumn(['type_label', 'is_active']);
        });
        Schema::dropIfExists('sports_category_bases');
    }
};
