<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('chauffeur');
    }

    public function down(): void
    {
        // Intentionally empty: chauffeur domain removed.
    }
};
