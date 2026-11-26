<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Vehicule extends Model
{
    protected $table = 'vehicule';

    protected $primaryKey = 'id_v';

    public $timestamps = false;

    public function getRouteKeyName(): string
    {
        return 'id_v';
    }

    protected $fillable = [
        'matricule',
        'marque',
        'etat',
        'taux_carburant',
        'id_dr',
    ];

    protected function casts(): array
    {
        return [
            'taux_carburant' => 'integer',
        ];
    }

    public function directeurRegional(): BelongsTo
    {
        return $this->belongsTo(DirecteurRegional::class, 'id_dr', 'id_dr');
    }
}
