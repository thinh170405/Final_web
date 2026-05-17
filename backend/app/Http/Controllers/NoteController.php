<?php

namespace App\Http\Controllers;

use App\Events\NoteUpdated;
use App\Models\Note;
use App\Models\NoteShare;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class NoteController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $q = trim((string) $request->query('q', ''));
        $labelIds = array_filter(array_map('intval', explode(',', (string) $request->query('labels', ''))));

        $query = Note::with(['images', 'labels'])
            ->where('user_id', $user->id);

        if ($q !== '') {
            $query->where(function ($w) use ($q) {
                $w->where('title', 'like', "%$q%")->orWhere('content', 'like', "%$q%");
            });
        }
        if (!empty($labelIds)) {
            $query->whereHas('labels', fn ($w) => $w->whereIn('labels.id', $labelIds));
        }

        $notes = $query->orderByDesc('is_pinned')
            ->orderByDesc('pinned_at')
            ->orderByDesc('updated_at')
            ->get();

        return response()->json(['notes' => $notes]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['nullable', 'string', 'max:255'],
            'content' => ['nullable', 'string'],
            'color' => ['nullable', 'string', 'max:20'],
        ]);
        $data['title'] = $data['title'] ?? '';
        $note = $request->user()->notes()->create($data);
        return response()->json(['note' => $note->load(['images', 'labels'])], 201);
    }

    public function show(Request $request, Note $note)
    {
        $this->authorizeAccess($request, $note, 'view');
        return response()->json(['note' => $note->load(['images', 'labels', 'shares.user'])]);
    }

    public function update(Request $request, Note $note)
    {
        $this->authorizeAccess($request, $note, 'edit');
        $data = $request->validate([
            'title' => ['sometimes', 'nullable', 'string', 'max:255'],
            'content' => ['sometimes', 'nullable', 'string'],
            'color' => ['sometimes', 'nullable', 'string', 'max:20'],
        ]);
        if (array_key_exists('title', $data) && $data['title'] === null) {
            $data['title'] = '';
        }
        $note->fill($data);
        $note->save();

        try {
            broadcast(new NoteUpdated($note->fresh(['images', 'labels']), $request->user()->id))->toOthers();
        } catch (\Throwable $e) {
            logger()->error('Broadcast failed: '.$e->getMessage(), ['trace' => $e->getTraceAsString()]);
        }

        return response()->json(['note' => $note->load(['images', 'labels'])]);
    }

    public function destroy(Request $request, Note $note)
    {
        $this->authorizeOwner($request, $note);
        if ($note->password_hash) {
            $request->validate(['note_password' => ['required', 'string']]);
            if (!Hash::check($request->input('note_password'), $note->password_hash)) {
                return response()->json(['message' => 'Mật khẩu ghi chú không đúng'], 422);
            }
        }
        foreach ($note->images as $img) {
            Storage::disk('public')->delete($img->path);
        }
        $note->delete();
        return response()->json(['message' => 'Đã xóa']);
    }

    public function togglePin(Request $request, Note $note)
    {
        $this->authorizeOwner($request, $note);
        $note->is_pinned = !$note->is_pinned;
        $note->pinned_at = $note->is_pinned ? now() : null;
        $note->save();
        return response()->json(['note' => $note]);
    }

    public function syncLabels(Request $request, Note $note)
    {
        $this->authorizeAccess($request, $note, 'edit');
        $data = $request->validate(['label_ids' => ['array'], 'label_ids.*' => ['integer']]);
        $ids = $note->user->labels()->whereIn('id', $data['label_ids'] ?? [])->pluck('id');
        $note->labels()->sync($ids);
        return response()->json(['note' => $note->load('labels')]);
    }

    // ---- access helpers ----
    private function authorizeOwner(Request $request, Note $note): void
    {
        if ($note->user_id !== $request->user()->id) {
            abort(403, 'Không có quyền');
        }
    }

    private function authorizeAccess(Request $request, Note $note, string $level = 'view'): void
    {
        $uid = $request->user()->id;
        if ($note->user_id === $uid) return;

        $share = $note->shares()->where('shared_with_user_id', $uid)->first();
        if (!$share) abort(403, 'Không có quyền');
        if ($level === 'edit' && $share->permission !== 'edit') abort(403, 'Chỉ được xem');
    }
}
