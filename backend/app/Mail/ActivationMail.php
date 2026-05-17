<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ActivationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public User $user) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Kích hoạt tài khoản NoteApp');
    }

    public function content(): Content
    {
        $frontend = config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173'));
        $link = rtrim($frontend, '/').'/activate?token='.$this->user->activation_token;

        return new Content(
            htmlString: '<p>Xin chào '.e($this->user->display_name).',</p>
            <p>Cảm ơn bạn đã đăng ký NoteApp. Vui lòng nhấp vào liên kết bên dưới để kích hoạt tài khoản:</p>
            <p><a href="'.$link.'">Kích hoạt tài khoản</a></p>
            <p>Nếu bạn không yêu cầu, vui lòng bỏ qua email này.</p>'
        );
    }
}
