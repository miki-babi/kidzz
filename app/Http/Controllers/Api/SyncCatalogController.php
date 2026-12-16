<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContentVersion;
use App\Support\SyncCatalogPayload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SyncCatalogController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $currentVersion = ContentVersion::current();
        $sinceVersion = $request->integer('since_version');

        if ($sinceVersion > 0 && $sinceVersion >= $currentVersion) {
            return response()->json([
                'content_version' => $currentVersion,
                'unchanged' => true,
            ]);
        }

        return response()->json([
            'content_version' => $currentVersion,
            'unchanged' => false,
            ...SyncCatalogPayload::toArray(),
        ]);
    }
}
