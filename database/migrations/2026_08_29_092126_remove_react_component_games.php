<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (! Schema::hasTable('games') || ! Schema::hasColumn('games', 'engine')) {
            return;
        }

        DB::table('games')
            ->where('engine', 'react')
            ->delete();

        Schema::table('games', function (Blueprint $table) {
            $table->string('engine')->default('matching')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasTable('games') || ! Schema::hasColumn('games', 'engine')) {
            return;
        }

        Schema::table('games', function (Blueprint $table) {
            $table->string('engine')->default('react')->change();
        });
    }
};
