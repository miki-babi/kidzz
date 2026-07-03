<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

class StorageLinkRouteTest extends TestCase
{
    public function test_storage_link_route_is_public(): void
    {
        Artisan::shouldReceive('call')
            ->once()
            ->with('storage:link')
            ->andReturn(0);

        Artisan::shouldReceive('output')
            ->once()
            ->andReturn('The [public/storage] link has been connected to [storage/app/public].');

        $response = $this->get('/storage');

        $response->assertOk();
        $response->assertJson([
            'message' => 'Storage link created successfully.',
            'output' => 'The [public/storage] link has been connected to [storage/app/public].',
        ]);
    }
}
