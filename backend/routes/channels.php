<?php

use App\Models\Note;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('note.{noteId}', function ($user, $noteId) {
    $note = Note::find($noteId);
    if (!$note) return false;
    if ($note->user_id === $user->id) return true;
    return $note->shares()->where('shared_with_user_id', $user->id)->exists();
});
