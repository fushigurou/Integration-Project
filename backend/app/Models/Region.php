<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Region extends Model
{
    protected $table = 'region';

    protected $primaryKey = 'id_r';

    public $timestamps = false;

    public function getRouteKeyName(): string
    {
        return 'id_r';
    }

    protected $fillable = [
        'nom',
        'adresse',
        'id_dr',
    ];

    public function directeurRegional(): BelongsTo
    {
        return $this->belongsTo(DirecteurRegional::class, 'id_dr', 'id_dr');
    }
}
