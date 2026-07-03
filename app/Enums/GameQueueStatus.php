<?php

namespace App\Enums;

enum GameQueueStatus: string
{
    case Pending = 'pending';
    case Completed = 'completed';
}
