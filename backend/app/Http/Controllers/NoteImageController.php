<?php

namespace App\Http\Controllers;

use App\Models\Note;
use App\Models\NoteImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class NoteImageController extends Controller
{
    public function store(Request $request, Note $note)
    {
        if ($note->user_id !== $request->user()->id) {
            $share = $note->shares()->where('shared_with_user_id', $request->user()->id)->first();
            if (!$share || $share->permission !== 'edit') abort(403);
        }
        $request->validate([
            'images' => ['required', 'array'],
            'images.*' => ['image', 'max:5120'],
        ]);
        $created = [];
        foreach ($request->file('images') as $file) {
            $path = $file->store('notes', 'public');
            $created[] = $note->images()->create(['path' => $path]);
        }
        return response()->json(['images' => $created], 201);
    }

    public function destroy(Request $request, NoteImage $image)
    {
        $note = $image->note;
        if ($note->user_id !== $request->user()->id) {
            $share = $note->shares()->where('shared_with_user_id', $request->user()->id)->first();
            if (!$share || $share->permission !== 'edit') abort(403);
        }
        Storage::disk('public')->delete($image->path);
        $image->delete();
        return response()->json(['message' => 'Đã xóa hình']);
    }
}
