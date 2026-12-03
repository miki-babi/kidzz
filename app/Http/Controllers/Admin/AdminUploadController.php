<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAdminUploadRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

class AdminUploadController extends Controller
{
    public function store(StoreAdminUploadRequest $request): JsonResponse
    {
        $config = $request->typeConfig();

        $path = $request->file('file')->store($config['directory'], 'public');

        if ($path === false) {
            abort(500, 'Upload could not be stored.');
        }

        return response()->json([
            'path' => $path,
            'url' => Storage::disk('public')->url($path),
        ], 201);
    }
}
