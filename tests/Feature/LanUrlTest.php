<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

class LanUrlTest extends TestCase
{
    public function test_it_prints_the_lan_api_url(): void
    {
        Artisan::call('lan:url', ['--port' => 8000]);

        $this->assertMatchesRegularExpression(
            '/\d{1,3}(\.\d{1,3}){3}:8000\/api\/v1/',
            Artisan::output()
        );
    }

    public function test_serve_command_accepts_the_lan_option(): void
    {
        $this->assertTrue(
            Artisan::all()['serve']->getDefinition()->hasOption('lan')
        );
    }
}
