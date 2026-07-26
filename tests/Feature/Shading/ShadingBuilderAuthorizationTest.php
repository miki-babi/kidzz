<?php

namespace Tests\Feature\Shading;

use Tests\TestCase;

class ShadingBuilderAuthorizationTest extends TestCase
{
    /**
     * A basic feature test example.
     */
    public function test_example(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }
}
