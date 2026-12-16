<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * Thrown when credentials being linked to a guest account already belong
 * to a different existing account — the client should sign in to that
 * account and merge instead.
 */
class AccountLinkConflictException extends RuntimeException
{
    public static function emailInUse(): self
    {
        return new self('An account with this email already exists.');
    }

    public static function googleAccountInUse(): self
    {
        return new self('This Google account is already linked to an existing account.');
    }
}
