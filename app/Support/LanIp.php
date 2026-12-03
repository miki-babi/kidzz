<?php

namespace App\Support;

class LanIp
{
    /**
     * Detect the primary LAN IPv4 address.
     *
     * Opens a UDP socket toward a public IP to reveal which interface routes
     * outbound traffic (no traffic is sent), so the correct adapter is chosen
     * even when VPN/WSL/Hyper-V adapters are present.
     */
    public static function detect(): string
    {
        $socket = function_exists('socket_create')
            ? @socket_create(AF_INET, SOCK_DGRAM, SOL_UDP)
            : false;

        if ($socket !== false) {
            @socket_connect($socket, '8.8.8.8', 53);

            if (@socket_getsockname($socket, $ip) && filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
                socket_close($socket);

                return $ip;
            }

            socket_close($socket);
        }

        return gethostbyname(gethostname());
    }
}
