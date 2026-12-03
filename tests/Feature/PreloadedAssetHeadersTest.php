<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PreloadedAssetHeadersTest extends TestCase
{
    use RefreshDatabase;

    /**
     * LiteSpeed / Cloudflare abort Inertia HTML responses when the Vite
     * modulepreload Link header exceeds the response-header buffer.
     * Laravel then logs 200 while the browser shows a generic 500.
     */
    public function test_inertia_html_pages_cap_the_vite_link_header(): void
    {
        $home = $this->get(route('home'));
        $login = $this->get(route('login'));

        $home->assertOk();
        $login->assertOk();

        $this->assertLinkHeaderFitsSharedHostBuffer($home->headers->get('Link'));
        $this->assertLinkHeaderFitsSharedHostBuffer($login->headers->get('Link'));
    }

    private function assertLinkHeaderFitsSharedHostBuffer(?string $header): void
    {
        if ($header === null || $header === '') {
            $this->assertTrue(true);

            return;
        }

        $this->assertLessThan(
            4096,
            strlen($header),
            'Vite Link preload header is large enough to 500 on LiteSpeed.',
        );
    }
}
