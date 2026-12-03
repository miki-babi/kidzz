<?php

namespace App\Console\Commands;

use App\Support\LanIp;
use Illuminate\Foundation\Console\ServeCommand as BaseServeCommand;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Input\InputOption;

#[AsCommand(name: 'serve')]
class ServeCommand extends BaseServeCommand
{
    /**
     * Execute the console command.
     *
     * @return int
     *
     * @throws \Exception
     */
    public function handle()
    {
        if ($this->option('lan')) {
            $port = (int) ($this->input->getOption('port') ?: 8000);

            $this->components->info('LAN API base URL: http://'.LanIp::detect().":{$port}/api/v1");
            $this->line("  <fg=gray>Ensure port {$port} is allowed through Windows Firewall.</>");
            $this->newLine();
        }

        return parent::handle();
    }

    /**
     * Get the host for the command.
     *
     * @return string
     */
    protected function host()
    {
        if ($this->option('lan')) {
            return '0.0.0.0';
        }

        return parent::host();
    }

    /**
     * Get the console command options.
     *
     * @return array
     */
    protected function getOptions()
    {
        return array_merge(parent::getOptions(), [
            ['lan', null, InputOption::VALUE_NONE, 'Serve on all interfaces and print the LAN URL for other devices on the network'],
        ]);
    }
}
