<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Chauffeur extends Model
{
    protected $table = 'chauffeur';

    protected $primaryKey = 'id_ch';

    public $timestamps = false;

    public function getRouteKeyName(): string
    {
        return 'id_ch';
    }

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'num',
        'cin',
        'adresse',
        'id_dr',
    ];

    public function directeurRegional(): BelongsTo
    {
        return $this->belongsTo(DirecteurRegional::class, 'id_dr', 'id_dr');
    }
}
