<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PasswordResetOtpNotification extends Notification
{
    use Queueable;

    public function __construct(public readonly string $otp) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $minutes = max(1, (int) config('password_reset_otp.ttl_minutes', 10));

        return (new MailMessage)
            ->subject('Your password reset code')
            ->line('Use the following code to reset your Lifeline Kids password:')
            ->line('**'.$this->otp.'**')
            ->line("This code expires in {$minutes} minutes.")
            ->line('If you did not request a password reset, you can ignore this email.');
    }
}
