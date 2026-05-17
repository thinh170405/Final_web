<?php

namespace App\Http\Controllers;

use App\Mail\NoteSharedMail;
use App\Models\Note;
use App\Models\NoteShare;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ShareController extends Controller
{
    public function list(Request $request, Note $note)
    {
        $this->owns($request, $note);
        return response()->json(['shares' => $note->shares()->with('user:id,email,display_name')->get()]);
    }

    public function store(Request $request, Note $note)
    {
        $this->owns($request, $note);
        $data = $request->validate([
            'emails' => ['required', 'array', 'min:1'],
            'emails.*' => ['email'],
            'permission' => ['required', 'in:view,edit'],
        ]);

        $owner = $request->user();
        $results = [];
        foreach ($data['emails'] as $email) {
            if ($email === $owner->email) {
                $results[] = ['email' => $email, 'status' => 'skipped', 'reason' => 'Là chủ sở hữu'];
                continue;
            }
            $recipient = User::where('email', $email)->first();
            if (!$recipient) {
                $results[] = ['email' => $email, 'status' => 'not_found'];
                continue;
            }
            $share = NoteShare::updateOrCreate(
                ['note_id' => $note->id, 'shared_with_user_id' => $recipient->id],
                ['permission' => $data['permission'], 'seen' => false]
            );
            try { Mail::to($recipient->email)->send(new NoteSharedMail($owner, $recipient, $note, $data['permission'])); } catch (\Throwable $e) {}
            $results[] = ['email' => $email, 'status' => 'shared', 'share' => $share->load('user:id,email,display_name')];
        }
        return response()->json(['results' => $results]);
    }

    public function update(Request $request, Note $note, NoteShare $share)
    {
        $this->owns($request, $note);
        if ($share->note_id !== $note->id) abort(404);
        $data = $request->validate(['permission' => ['required', 'in:view,edit']]);
        $share->update($data);
        return response()->json(['share' => $share]);
    }

    public function destroy(Request $request, Note $note, NoteShare $share)
    {
        $this->owns($request, $note);
        if ($share->note_id !== $note->id) abort(404);
        $share->delete();
        return response()->json(['message' => 'Đã thu hồi']);
    }

    public function incoming(Request $request)
    {
        $shares = NoteShare::with(['note.user:id,email,display_name', 'note.images', 'note.labels'])
            ->where('shared_with_user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get();
        return response()->json(['shares' => $shares]);
    }

    public function markSeen(Request $request)
    {
        NoteShare::where('shared_with_user_id', $request->user()->id)
            ->where('seen', false)->update(['seen' => true]);
        return response()->json(['ok' => true]);
    }

    public function unseenCount(Request $request)
    {
        return response()->json([
            'count' => NoteShare::where('shared_with_user_id', $request->user()->id)->where('seen', false)->count(),
        ]);
    }

    private function owns(Request $request, Note $note): void
    {
        if ($note->user_id !== $request->user()->id) abort(403);
    }
}
