<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('games')
            ->whereIn('engine', ['story', 'speech'])
            ->update(['available_on_web' => false]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('games')
            ->whereIn('engine', ['story', 'speech'])
            ->update(['available_on_web' => true]);
    }
};
