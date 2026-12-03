<?php

namespace App\Console\Commands;

use App\Support\LanIp;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('lan:url {--port=8000}')]
#[Description('Print the LAN URL of the API so other devices on the network can reach it')]
class LanUrl extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $port = (int) $this->option('port');

        $this->newLine();
        $this->components->info('LAN API base URL: http://'.LanIp::detect().":{$port}/api/v1");
        $this->line("  <fg=gray>Ensure port {$port} is allowed through Windows Firewall.</>");
        $this->newLine();

        return self::SUCCESS;
    }
}
