<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    public function show(Request $request)
    {
        return response()->json(['user' => $request->user()]);
    }

    public function update(Request $request)
    {
        $user = $request->user();
        $data = $request->validate([
            'display_name' => ['sometimes', 'string', 'max:100'],
            'avatar' => ['sometimes', 'nullable', 'image', 'max:2048'],
        ]);

        if ($request->hasFile('avatar')) {
            if ($user->avatar) {
                Storage::disk('public')->delete($user->avatar);
            }
            $path = $request->file('avatar')->store('avatars', 'public');
            $user->avatar = $path;
        }
        if (array_key_exists('display_name', $data)) {
            $user->display_name = $data['display_name'];
        }
        $user->save();
        return response()->json(['user' => $user]);
    }

    public function changePassword(Request $request)
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);
        $user = $request->user();
        if (!Hash::check($data['current_password'], $user->password)) {
            return response()->json(['message' => 'Mật khẩu hiện tại không đúng'], 422);
        }
        $user->password = $data['password'];
        $user->save();
        return response()->json(['message' => 'Đổi mật khẩu thành công']);
    }

    public function updatePreferences(Request $request)
    {
        $data = $request->validate([
            'theme' => ['sometimes', 'in:light,dark'],
            'font_size' => ['sometimes', 'in:small,medium,large'],
            'note_color' => ['sometimes', 'string', 'max:20'],
        ]);
        $user = $request->user();
        $prefs = $user->preferences ?? [];
        $user->preferences = array_merge($prefs, $data);
        $user->save();
        return response()->json(['user' => $user]);
    }
}
