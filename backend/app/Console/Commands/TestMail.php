<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class TestMail extends Command
{
    protected $signature = 'mail:test {to}';
    protected $description = 'Send a test email to verify SMTP configuration';

    public function handle()
    {
        $to = $this->argument('to');
        try {
            Mail::raw('Đây là email test từ NoteApp. Nếu bạn nhận được, cấu hình SMTP đang hoạt động.', function ($m) use ($to) {
                $m->to($to)->subject('NoteApp — Test Email');
            });
            $this->info("✓ Gửi mail thành công đến: $to");
        } catch (\Throwable $e) {
            $this->error('✗ Lỗi: '.$e->getMessage());
            return 1;
        }
        return 0;
    }
}
