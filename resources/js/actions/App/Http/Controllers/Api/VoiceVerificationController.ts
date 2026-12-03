import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\VoiceVerificationController::store
 * @see app/Http/Controllers/Api/VoiceVerificationController.php:16
 * @route '/api/v1/voice/verify'
 */
const storee14f937c080aac4401cb7da2d9a9febb = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storee14f937c080aac4401cb7da2d9a9febb.url(options),
    method: 'post',
})

storee14f937c080aac4401cb7da2d9a9febb.definition = {
    methods: ["post"],
    url: '/api/v1/voice/verify',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\VoiceVerificationController::store
 * @see app/Http/Controllers/Api/VoiceVerificationController.php:16
 * @route '/api/v1/voice/verify'
 */
storee14f937c080aac4401cb7da2d9a9febb.url = (options?: RouteQueryOptions) => {
    return storee14f937c080aac4401cb7da2d9a9febb.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\VoiceVerificationController::store
 * @see app/Http/Controllers/Api/VoiceVerificationController.php:16
 * @route '/api/v1/voice/verify'
 */
storee14f937c080aac4401cb7da2d9a9febb.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storee14f937c080aac4401cb7da2d9a9febb.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\VoiceVerificationController::store
 * @see app/Http/Controllers/Api/VoiceVerificationController.php:16
 * @route '/api/v1/voice/verify'
 */
    const storee14f937c080aac4401cb7da2d9a9febbForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storee14f937c080aac4401cb7da2d9a9febb.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\VoiceVerificationController::store
 * @see app/Http/Controllers/Api/VoiceVerificationController.php:16
 * @route '/api/v1/voice/verify'
 */
        storee14f937c080aac4401cb7da2d9a9febbForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storee14f937c080aac4401cb7da2d9a9febb.url(options),
            method: 'post',
        })
    
    storee14f937c080aac4401cb7da2d9a9febb.form = storee14f937c080aac4401cb7da2d9a9febbForm
    /**
* @see \App\Http\Controllers\Api\VoiceVerificationController::store
 * @see app/Http/Controllers/Api/VoiceVerificationController.php:16
 * @route '/api/voice/verify'
 */
const store0a105c6948ad2f8d872644bcb5b8c81e = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store0a105c6948ad2f8d872644bcb5b8c81e.url(options),
    method: 'post',
})

store0a105c6948ad2f8d872644bcb5b8c81e.definition = {
    methods: ["post"],
    url: '/api/voice/verify',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\VoiceVerificationController::store
 * @see app/Http/Controllers/Api/VoiceVerificationController.php:16
 * @route '/api/voice/verify'
 */
store0a105c6948ad2f8d872644bcb5b8c81e.url = (options?: RouteQueryOptions) => {
    return store0a105c6948ad2f8d872644bcb5b8c81e.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\VoiceVerificationController::store
 * @see app/Http/Controllers/Api/VoiceVerificationController.php:16
 * @route '/api/voice/verify'
 */
store0a105c6948ad2f8d872644bcb5b8c81e.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store0a105c6948ad2f8d872644bcb5b8c81e.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\VoiceVerificationController::store
 * @see app/Http/Controllers/Api/VoiceVerificationController.php:16
 * @route '/api/voice/verify'
 */
    const store0a105c6948ad2f8d872644bcb5b8c81eForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store0a105c6948ad2f8d872644bcb5b8c81e.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\VoiceVerificationController::store
 * @see app/Http/Controllers/Api/VoiceVerificationController.php:16
 * @route '/api/voice/verify'
 */
        store0a105c6948ad2f8d872644bcb5b8c81eForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store0a105c6948ad2f8d872644bcb5b8c81e.url(options),
            method: 'post',
        })
    
    store0a105c6948ad2f8d872644bcb5b8c81e.form = store0a105c6948ad2f8d872644bcb5b8c81eForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\VoiceVerificationController::store, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `store['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const store = {
    '/api/v1/voice/verify': storee14f937c080aac4401cb7da2d9a9febb,
    '/api/voice/verify': store0a105c6948ad2f8d872644bcb5b8c81e,
}

const VoiceVerificationController = { store }

export default VoiceVerificationController