<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class NotePasswordController extends Controller
{
    public function verify(Request $request, Note $note)
    {
        $this->owns($request, $note);
        $data = $request->validate(['password' => ['required', 'string']]);
        if (!$note->password_hash || !Hash::check($data['password'], $note->password_hash)) {
            return response()->json(['message' => 'Mật khẩu không đúng'], 422);
        }
        return response()->json(['ok' => true]);
    }

    public function enable(Request $request, Note $note)
    {
        $this->owns($request, $note);
        $data = $request->validate([
            'password' => ['required', 'string', 'min:4', 'confirmed'],
        ]);
        if ($note->password_hash) {
            return response()->json(['message' => 'Ghi chú đã có mật khẩu'], 422);
        }
        $note->password_hash = Hash::make($data['password']);
        $note->save();
        return response()->json(['message' => 'Đã bật mật khẩu']);
    }

    public function change(Request $request, Note $note)
    {
        $this->owns($request, $note);
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:4', 'confirmed'],
        ]);
        if (!$note->password_hash || !Hash::check($data['current_password'], $note->password_hash)) {
            return response()->json(['message' => 'Mật khẩu hiện tại không đúng'], 422);
        }
        $note->password_hash = Hash::make($data['password']);
        $note->save();
        return response()->json(['message' => 'Đã đổi mật khẩu']);
    }

    public function disable(Request $request, Note $note)
    {
        $this->owns($request, $note);
        $data = $request->validate(['current_password' => ['required', 'string']]);
        if (!$note->password_hash || !Hash::check($data['current_password'], $note->password_hash)) {
            return response()->json(['message' => 'Mật khẩu không đúng'], 422);
        }
        $note->password_hash = null;
        $note->save();
        return response()->json(['message' => 'Đã tắt mật khẩu']);
    }

    private function owns(Request $request, Note $note): void
    {
        if ($note->user_id !== $request->user()->id) abort(403);
    }
}
