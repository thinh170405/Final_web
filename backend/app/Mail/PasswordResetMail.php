<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PasswordResetMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public string $email, public string $token, public string $otp) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Đặt lại mật khẩu NoteApp');
    }

    public function content(): Content
    {
        $frontend = config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173'));
        $link = rtrim($frontend, '/').'/reset-password?token='.$this->token.'&email='.urlencode($this->email);

        return new Content(
            htmlString: '<p>Bạn đã yêu cầu đặt lại mật khẩu.</p>
            <p>Nhấp vào liên kết: <a href="'.$link.'">Đặt lại mật khẩu</a></p>
            <p>Hoặc dùng mã OTP: <b style="font-size:18px">'.$this->otp.'</b></p>
            <p>Mã có hiệu lực trong 60 phút. Nếu bạn không yêu cầu, vui lòng bỏ qua.</p>'
        );
    }
}
