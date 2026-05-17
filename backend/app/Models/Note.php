<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Note extends Model
{
    protected $fillable = [
        'user_id', 'title', 'content', 'color', 'is_pinned', 'pinned_at', 'password_hash',
    ];

    protected $hidden = ['password_hash'];

    protected $casts = [
        'is_pinned' => 'boolean',
        'pinned_at' => 'datetime',
    ];

    protected $appends = ['is_locked'];

    public function getIsLockedAttribute(): bool
    {
        return !empty($this->password_hash);
    }

    public function user() { return $this->belongsTo(User::class); }
    public function images() { return $this->hasMany(NoteImage::class); }
    public function labels() { return $this->belongsToMany(Label::class, 'label_note'); }
    public function shares() { return $this->hasMany(NoteShare::class); }
}
