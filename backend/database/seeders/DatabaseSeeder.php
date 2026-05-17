<?php

namespace Database\Seeders;

use App\Models\Label;
use App\Models\Note;
use App\Models\NoteShare;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $alice = User::updateOrCreate(
            ['email' => 'demo1@demo.com'],
            [
                'display_name' => 'Thịnh Đẹp Trai',
                'password' => Hash::make('demo1234'),
                'activated_at' => now(),
                'preferences' => ['theme' => 'light', 'font_size' => 'medium', 'note_color' => '#ffffff'],
            ]
        );

        $bob = User::updateOrCreate(
            ['email' => 'demo2@demo.com'],
            [
                'display_name' => 'hehe',
                'password' => Hash::make('demo1234'),
                'activated_at' => now(),
                'preferences' => ['theme' => 'dark', 'font_size' => 'medium', 'note_color' => '#ffffff'],
            ]
        );

        // Labels for Alice
        $work = Label::firstOrCreate(['user_id' => $alice->id, 'name' => 'công việc']);
        $personal = Label::firstOrCreate(['user_id' => $alice->id, 'name' => 'cá nhân']);
        $ideas = Label::firstOrCreate(['user_id' => $alice->id, 'name' => 'ý tưởng']);

        // Notes for Alice
        $n1 = Note::firstOrCreate(
            ['user_id' => $alice->id, 'title' => 'Danh sách mua sắm'],
            ['content' => "- Sữa\n- Bánh mì\n- Trứng\n- Trái cây", 'color' => '#fef3c7']
        );
        $n1->labels()->syncWithoutDetaching([$personal->id]);

        $n2 = Note::firstOrCreate(
            ['user_id' => $alice->id, 'title' => 'Họp dự án (ghim)'],
            [
                'content' => "Thứ 2 lúc 10:00 sáng\nĐịa điểm: phòng họp số 3\nNội dung: review tiến độ Q2.",
                'is_pinned' => true,
                'pinned_at' => now(),
                'color' => '#dbeafe',
            ]
        );
        $n2->labels()->syncWithoutDetaching([$work->id]);

        $n3 = Note::firstOrCreate(
            ['user_id' => $alice->id, 'title' => 'Ý tưởng app NoteApp'],
            [
                'content' => "- Cộng tác realtime\n- PWA offline\n- Chia sẻ ghi chú\n- Khóa note bằng mật khẩu",
                'color' => '#dcfce7',
            ]
        );
        $n3->labels()->syncWithoutDetaching([$ideas->id, $work->id]);

        $n4 = Note::firstOrCreate(
            ['user_id' => $alice->id, 'title' => 'Note bí mật (có mật khẩu)'],
            [
                'content' => "Đây là nội dung bí mật chỉ chủ ghi chú đọc được.",
                'password_hash' => Hash::make('1234'),
            ]
        );

        // Notes for Bob
        $b1 = Note::firstOrCreate(
            ['user_id' => $bob->id, 'title' => 'Việc cần làm'],
            ['content' => "- Hoàn thành đồ án cuối kỳ\n- Đọc sách\n- Gym 3 buổi/tuần"]
        );

        // Alice shares n3 with Bob (edit) and n1 with Bob (view)
        NoteShare::firstOrCreate(
            ['note_id' => $n3->id, 'shared_with_user_id' => $bob->id],
            ['permission' => 'edit', 'seen' => false]
        );
        NoteShare::firstOrCreate(
            ['note_id' => $n1->id, 'shared_with_user_id' => $bob->id],
            ['permission' => 'view', 'seen' => false]
        );

        $this->command?->info('Seeded demo data:');
        $this->command?->info('  demo1@demo.com / demo1234  (Thịnh Đẹp Trai — 4 notes, 3 labels, 2 shared to hehe)');
        $this->command?->info('  demo2@demo.com / demo1234  (hehe — 1 own note, 2 received)');
    }
}
