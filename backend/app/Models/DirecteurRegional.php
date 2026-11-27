<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class DirecteurRegional extends Model
{
    protected $table = 'directeur_regional';

    protected $primaryKey = 'id_dr';

    public $incrementing = false;

    public $timestamps = false;

    public function getRouteKeyName(): string
    {
        return 'id_dr';
    }

    protected $fillable = [
        'id_dr',
        'role',
        'nom_region',
    ];

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class, 'id_dr', 'id_user');
    }

    public function region(): HasOne
    {
        return $this->hasOne(Region::class, 'id_dr', 'id_dr');
    }

    public function chauffeurs(): HasMany
    {
        return $this->hasMany(Chauffeur::class, 'id_dr', 'id_dr');
    }

    public function vehicules(): HasMany
    {
        return $this->hasMany(Vehicule::class, 'id_dr', 'id_dr');
    }
}
