<?php

namespace App\Mail;

use App\Models\Note;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NoteSharedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public User $owner, public User $recipient, public Note $note, public string $permission) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->owner->display_name.' đã chia sẻ ghi chú với bạn');
    }

    public function content(): Content
    {
        $frontend = env('FRONTEND_URL', 'http://localhost:5173');
        return new Content(
            htmlString: '<p>Xin chào '.e($this->recipient->display_name).',</p>
            <p><b>'.e($this->owner->display_name).'</b> ('.e($this->owner->email).') đã chia sẻ ghi chú "'.e($this->note->title ?: 'Không tiêu đề').'" với bạn.</p>
            <p>Quyền: <b>'.($this->permission === 'edit' ? 'Chỉnh sửa' : 'Chỉ xem').'</b></p>
            <p><a href="'.rtrim($frontend, '/').'/shared">Mở NoteApp</a></p>'
        );
    }
}
