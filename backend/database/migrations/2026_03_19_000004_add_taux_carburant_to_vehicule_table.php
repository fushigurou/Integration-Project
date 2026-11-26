<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('vehicule', 'taux_carburant')) {
            Schema::table('vehicule', function (Blueprint $table) {
                $table->unsignedTinyInteger('taux_carburant')->default(100)->after('etat');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('vehicule', 'taux_carburant')) {
            Schema::table('vehicule', function (Blueprint $table) {
                $table->dropColumn('taux_carburant');
            });
        }
    }
};
