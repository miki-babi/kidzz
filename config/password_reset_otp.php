<?php

return [

    /*
    |--------------------------------------------------------------------------
    | OTP Length
    |--------------------------------------------------------------------------
    |
    | Number of digits in the password-reset OTP emailed to mobile clients.
    |
    */

    'length' => (int) env('PASSWORD_RESET_OTP_LENGTH', 6),

    /*
    |--------------------------------------------------------------------------
    | OTP Time-to-Live (minutes)
    |--------------------------------------------------------------------------
    |
    | How long a generated OTP remains valid before it expires.
    |
    */

    'ttl_minutes' => (int) env('PASSWORD_RESET_OTP_TTL', 10),

    /*
    |--------------------------------------------------------------------------
    | Cache Key Prefix
    |--------------------------------------------------------------------------
    */

    'cache_prefix' => 'password_reset_otp:',

];
