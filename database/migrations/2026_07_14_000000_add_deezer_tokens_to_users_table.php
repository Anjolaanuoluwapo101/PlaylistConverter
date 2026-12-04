<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->text('deezer_access_token')->nullable();
            $table->text('deezer_refresh_token')->nullable();
            $table->timestamp('deezer_token_expires_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'deezer_access_token',
                'deezer_refresh_token',
                'deezer_token_expires_at',
            ]);
        });
    }
};
