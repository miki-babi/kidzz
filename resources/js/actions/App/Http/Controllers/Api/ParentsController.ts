import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/v1/parents'
 */
const index3e82270151b0b2e7249d9c3265644741 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index3e82270151b0b2e7249d9c3265644741.url(options),
    method: 'get',
})

index3e82270151b0b2e7249d9c3265644741.definition = {
    methods: ["get","head"],
    url: '/api/v1/parents',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/v1/parents'
 */
index3e82270151b0b2e7249d9c3265644741.url = (options?: RouteQueryOptions) => {
    return index3e82270151b0b2e7249d9c3265644741.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/v1/parents'
 */
index3e82270151b0b2e7249d9c3265644741.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index3e82270151b0b2e7249d9c3265644741.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/v1/parents'
 */
index3e82270151b0b2e7249d9c3265644741.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index3e82270151b0b2e7249d9c3265644741.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/v1/parents'
 */
    const index3e82270151b0b2e7249d9c3265644741Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index3e82270151b0b2e7249d9c3265644741.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/v1/parents'
 */
        index3e82270151b0b2e7249d9c3265644741Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index3e82270151b0b2e7249d9c3265644741.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/v1/parents'
 */
        index3e82270151b0b2e7249d9c3265644741Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index3e82270151b0b2e7249d9c3265644741.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index3e82270151b0b2e7249d9c3265644741.form = index3e82270151b0b2e7249d9c3265644741Form
    /**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/parents'
 */
const indexb17ed4781ad60e4fe3d4255d2555bb50 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexb17ed4781ad60e4fe3d4255d2555bb50.url(options),
    method: 'get',
})

indexb17ed4781ad60e4fe3d4255d2555bb50.definition = {
    methods: ["get","head"],
    url: '/api/parents',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/parents'
 */
indexb17ed4781ad60e4fe3d4255d2555bb50.url = (options?: RouteQueryOptions) => {
    return indexb17ed4781ad60e4fe3d4255d2555bb50.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/parents'
 */
indexb17ed4781ad60e4fe3d4255d2555bb50.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexb17ed4781ad60e4fe3d4255d2555bb50.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/parents'
 */
indexb17ed4781ad60e4fe3d4255d2555bb50.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: indexb17ed4781ad60e4fe3d4255d2555bb50.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/parents'
 */
    const indexb17ed4781ad60e4fe3d4255d2555bb50Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: indexb17ed4781ad60e4fe3d4255d2555bb50.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/parents'
 */
        indexb17ed4781ad60e4fe3d4255d2555bb50Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexb17ed4781ad60e4fe3d4255d2555bb50.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\ParentsController::index
 * @see app/Http/Controllers/Api/ParentsController.php:17
 * @route '/api/parents'
 */
        indexb17ed4781ad60e4fe3d4255d2555bb50Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexb17ed4781ad60e4fe3d4255d2555bb50.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    indexb17ed4781ad60e4fe3d4255d2555bb50.form = indexb17ed4781ad60e4fe3d4255d2555bb50Form

/**
* Multiple routes resolve to \App\Http\Controllers\Api\ParentsController::index, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `index['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const index = {
    '/api/v1/parents': index3e82270151b0b2e7249d9c3265644741,
    '/api/parents': indexb17ed4781ad60e4fe3d4255d2555bb50,
}

const ParentsController = { index }

export default ParentsController