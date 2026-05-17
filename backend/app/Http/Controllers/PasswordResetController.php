<?php

namespace App\Http\Controllers;

use App\Mail\PasswordResetMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class PasswordResetController extends Controller
{
    public function forgot(Request $request)
    {
        $data = $request->validate(['email' => ['required', 'email']]);
        $user = User::where('email', $data['email'])->first();
        // Always return 200 to prevent email enumeration
        if (!$user) {
            return response()->json(['message' => 'Nếu email tồn tại, mã đặt lại đã được gửi']);
        }
        $token = Str::random(64);
        $otp = (string) random_int(100000, 999999);

        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $user->email],
            ['token' => Hash::make($token), 'otp' => Hash::make($otp), 'created_at' => now()]
        );

        try {
            Mail::to($user->email)->send(new PasswordResetMail($user->email, $token, $otp));
        } catch (\Throwable $e) {
            logger()->warning('Reset mail failed: '.$e->getMessage());
        }

        return response()->json(['message' => 'Nếu email tồn tại, mã đặt lại đã được gửi']);
    }

    public function reset(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['nullable', 'string'],
            'otp' => ['nullable', 'string'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        if (empty($data['token']) && empty($data['otp'])) {
            return response()->json(['message' => 'Cần token hoặc OTP'], 422);
        }

        $row = DB::table('password_reset_tokens')->where('email', $data['email'])->first();
        if (!$row) {
            return response()->json(['message' => 'Yêu cầu không hợp lệ'], 422);
        }

        // 60 minute expiry
        if (strtotime($row->created_at) < time() - 3600) {
            return response()->json(['message' => 'Mã đã hết hạn'], 422);
        }

        $valid = (!empty($data['token']) && Hash::check($data['token'], $row->token))
              || (!empty($data['otp']) && $row->otp && Hash::check($data['otp'], $row->otp));

        if (!$valid) {
            return response()->json(['message' => 'Token hoặc OTP không đúng'], 422);
        }

        $user = User::where('email', $data['email'])->first();
        if (!$user) {
            return response()->json(['message' => 'Người dùng không tồn tại'], 404);
        }
        $user->password = $data['password'];
        $user->save();
        // revoke all existing tokens — user must log in again manually
        $user->tokens()->delete();
        DB::table('password_reset_tokens')->where('email', $data['email'])->delete();

        return response()->json(['message' => 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.']);
    }
}
