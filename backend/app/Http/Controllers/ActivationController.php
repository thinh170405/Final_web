<?php

namespace App\Http\Controllers;

use App\Mail\ActivationMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class ActivationController extends Controller
{
    public function activate(Request $request)
    {
        $data = $request->validate(['token' => ['required', 'string']]);
        $user = User::where('activation_token', $data['token'])->first();
        if (!$user) {
            return response()->json(['message' => 'Token không hợp lệ'], 404);
        }
        if ($user->activated_at) {
            return response()->json(['message' => 'Tài khoản đã được kích hoạt']);
        }
        $user->activated_at = now();
        $user->activation_token = null;
        $user->save();
        return response()->json(['message' => 'Kích hoạt thành công', 'user' => $user]);
    }

    public function resend(Request $request)
    {
        $user = $request->user();
        if ($user->activated_at) {
            return response()->json(['message' => 'Tài khoản đã được kích hoạt']);
        }
        if (!$user->activation_token) {
            $user->activation_token = Str::random(64);
            $user->save();
        }
        try {
            Mail::to($user->email)->send(new ActivationMail($user));
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Không gửi được email: '.$e->getMessage()], 500);
        }
        return response()->json(['message' => 'Đã gửi lại email kích hoạt']);
    }
}
