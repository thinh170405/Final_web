<?php

namespace App\Events;

use App\Models\Note;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class NoteUpdated implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Note $note, public int $actorId) {}

    public function broadcastOn(): array
    {
        return [new PrivateChannel('note.'.$this->note->id)];
    }

    public function broadcastAs(): string
    {
        return 'NoteUpdated';
    }

    public function broadcastWith(): array
    {
        return [
            'note' => $this->note,
            'actor_id' => $this->actorId,
        ];
    }
}
