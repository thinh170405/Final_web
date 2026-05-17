<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NoteShare extends Model
{
    protected $fillable = ['note_id', 'shared_with_user_id', 'permission', 'seen'];
    protected $casts = ['seen' => 'boolean'];

    public function note() { return $this->belongsTo(Note::class); }
    public function user() { return $this->belongsTo(User::class, 'shared_with_user_id'); }
}
