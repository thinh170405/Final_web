<?php

namespace App\Http\Controllers;

use App\Mail\ActivationMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'display_name' => ['required', 'string', 'max:100'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        $user = User::create([
            'email' => $data['email'],
            'display_name' => $data['display_name'],
            'password' => $data['password'],
            'activation_token' => Str::random(64),
            'preferences' => ['theme' => 'light', 'font_size' => 'medium', 'note_color' => '#ffffff'],
        ]);

        try {
            Mail::to($user->email)->send(new ActivationMail($user));
        } catch (\Throwable $e) {
            // log only — registration should still succeed
            logger()->warning('Activation mail failed: '.$e->getMessage());
        }

        $token = $user->createToken('auth')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Email hoặc mật khẩu không đúng'], 422);
        }

        $token = $user->createToken('auth')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Đã đăng xuất']);
    }

    public function me(Request $request)
    {
        return response()->json(['user' => $request->user()]);
    }
}
