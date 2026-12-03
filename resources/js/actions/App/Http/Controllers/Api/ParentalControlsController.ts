import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/v1/parents/controls'
 */
const show003b7b463023899a9a21cdd426eca35b = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show003b7b463023899a9a21cdd426eca35b.url(options),
    method: 'get',
})

show003b7b463023899a9a21cdd426eca35b.definition = {
    methods: ["get","head"],
    url: '/api/v1/parents/controls',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/v1/parents/controls'
 */
show003b7b463023899a9a21cdd426eca35b.url = (options?: RouteQueryOptions) => {
    return show003b7b463023899a9a21cdd426eca35b.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/v1/parents/controls'
 */
show003b7b463023899a9a21cdd426eca35b.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show003b7b463023899a9a21cdd426eca35b.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/v1/parents/controls'
 */
show003b7b463023899a9a21cdd426eca35b.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show003b7b463023899a9a21cdd426eca35b.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/v1/parents/controls'
 */
    const show003b7b463023899a9a21cdd426eca35bForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show003b7b463023899a9a21cdd426eca35b.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/v1/parents/controls'
 */
        show003b7b463023899a9a21cdd426eca35bForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show003b7b463023899a9a21cdd426eca35b.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/v1/parents/controls'
 */
        show003b7b463023899a9a21cdd426eca35bForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show003b7b463023899a9a21cdd426eca35b.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show003b7b463023899a9a21cdd426eca35b.form = show003b7b463023899a9a21cdd426eca35bForm
    /**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/parents/controls'
 */
const showd2d2cc8b6da97ad54daee6b9bebe2c4b = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showd2d2cc8b6da97ad54daee6b9bebe2c4b.url(options),
    method: 'get',
})

showd2d2cc8b6da97ad54daee6b9bebe2c4b.definition = {
    methods: ["get","head"],
    url: '/api/parents/controls',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/parents/controls'
 */
showd2d2cc8b6da97ad54daee6b9bebe2c4b.url = (options?: RouteQueryOptions) => {
    return showd2d2cc8b6da97ad54daee6b9bebe2c4b.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/parents/controls'
 */
showd2d2cc8b6da97ad54daee6b9bebe2c4b.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showd2d2cc8b6da97ad54daee6b9bebe2c4b.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/parents/controls'
 */
showd2d2cc8b6da97ad54daee6b9bebe2c4b.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showd2d2cc8b6da97ad54daee6b9bebe2c4b.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/parents/controls'
 */
    const showd2d2cc8b6da97ad54daee6b9bebe2c4bForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showd2d2cc8b6da97ad54daee6b9bebe2c4b.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/parents/controls'
 */
        showd2d2cc8b6da97ad54daee6b9bebe2c4bForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showd2d2cc8b6da97ad54daee6b9bebe2c4b.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\ParentalControlsController::show
 * @see app/Http/Controllers/Api/ParentalControlsController.php:18
 * @route '/api/parents/controls'
 */
        showd2d2cc8b6da97ad54daee6b9bebe2c4bForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showd2d2cc8b6da97ad54daee6b9bebe2c4b.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showd2d2cc8b6da97ad54daee6b9bebe2c4b.form = showd2d2cc8b6da97ad54daee6b9bebe2c4bForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\ParentalControlsController::show, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `show['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const show = {
    '/api/v1/parents/controls': show003b7b463023899a9a21cdd426eca35b,
    '/api/parents/controls': showd2d2cc8b6da97ad54daee6b9bebe2c4b,
}

/**
* @see \App\Http\Controllers\Api\ParentalControlsController::update
 * @see app/Http/Controllers/Api/ParentalControlsController.php:25
 * @route '/api/v1/parents/controls'
 */
const update003b7b463023899a9a21cdd426eca35b = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update003b7b463023899a9a21cdd426eca35b.url(options),
    method: 'put',
})

update003b7b463023899a9a21cdd426eca35b.definition = {
    methods: ["put"],
    url: '/api/v1/parents/controls',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Api\ParentalControlsController::update
 * @see app/Http/Controllers/Api/ParentalControlsController.php:25
 * @route '/api/v1/parents/controls'
 */
update003b7b463023899a9a21cdd426eca35b.url = (options?: RouteQueryOptions) => {
    return update003b7b463023899a9a21cdd426eca35b.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\ParentalControlsController::update
 * @see app/Http/Controllers/Api/ParentalControlsController.php:25
 * @route '/api/v1/parents/controls'
 */
update003b7b463023899a9a21cdd426eca35b.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update003b7b463023899a9a21cdd426eca35b.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Api\ParentalControlsController::update
 * @see app/Http/Controllers/Api/ParentalControlsController.php:25
 * @route '/api/v1/parents/controls'
 */
    const update003b7b463023899a9a21cdd426eca35bForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update003b7b463023899a9a21cdd426eca35b.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\ParentalControlsController::update
 * @see app/Http/Controllers/Api/ParentalControlsController.php:25
 * @route '/api/v1/parents/controls'
 */
        update003b7b463023899a9a21cdd426eca35bForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update003b7b463023899a9a21cdd426eca35b.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update003b7b463023899a9a21cdd426eca35b.form = update003b7b463023899a9a21cdd426eca35bForm
    /**
* @see \App\Http\Controllers\Api\ParentalControlsController::update
 * @see app/Http/Controllers/Api/ParentalControlsController.php:25
 * @route '/api/parents/controls'
 */
const updated2d2cc8b6da97ad54daee6b9bebe2c4b = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updated2d2cc8b6da97ad54daee6b9bebe2c4b.url(options),
    method: 'put',
})

updated2d2cc8b6da97ad54daee6b9bebe2c4b.definition = {
    methods: ["put"],
    url: '/api/parents/controls',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Api\ParentalControlsController::update
 * @see app/Http/Controllers/Api/ParentalControlsController.php:25
 * @route '/api/parents/controls'
 */
updated2d2cc8b6da97ad54daee6b9bebe2c4b.url = (options?: RouteQueryOptions) => {
    return updated2d2cc8b6da97ad54daee6b9bebe2c4b.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\ParentalControlsController::update
 * @see app/Http/Controllers/Api/ParentalControlsController.php:25
 * @route '/api/parents/controls'
 */
updated2d2cc8b6da97ad54daee6b9bebe2c4b.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updated2d2cc8b6da97ad54daee6b9bebe2c4b.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Api\ParentalControlsController::update
 * @see app/Http/Controllers/Api/ParentalControlsController.php:25
 * @route '/api/parents/controls'
 */
    const updated2d2cc8b6da97ad54daee6b9bebe2c4bForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updated2d2cc8b6da97ad54daee6b9bebe2c4b.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\ParentalControlsController::update
 * @see app/Http/Controllers/Api/ParentalControlsController.php:25
 * @route '/api/parents/controls'
 */
        updated2d2cc8b6da97ad54daee6b9bebe2c4bForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updated2d2cc8b6da97ad54daee6b9bebe2c4b.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updated2d2cc8b6da97ad54daee6b9bebe2c4b.form = updated2d2cc8b6da97ad54daee6b9bebe2c4bForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\ParentalControlsController::update, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `update['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const update = {
    '/api/v1/parents/controls': update003b7b463023899a9a21cdd426eca35b,
    '/api/parents/controls': updated2d2cc8b6da97ad54daee6b9bebe2c4b,
}

const ParentalControlsController = { show, update }

export default ParentalControlsController