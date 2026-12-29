<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('first_name')->nullable();
            $table->string('last_name')->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('department')->nullable();
            $table->text('address')->nullable();
            $table->boolean('belongs_to_federation')->default(false);
        });

        DB::table('users')
            ->orderBy('id')
            ->eachById(function (object $user): void {
                $nameParts = preg_split('/\s+/', trim((string) $user->name), 2);

                DB::table('users')
                    ->where('id', $user->id)
                    ->update([
                        'first_name' => $nameParts[0] ?? '',
                        'last_name' => $nameParts[1] ?? '',
                    ]);
            });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'first_name',
                'last_name',
                'phone',
                'department',
                'address',
                'belongs_to_federation',
            ]);
        });
    }
};
