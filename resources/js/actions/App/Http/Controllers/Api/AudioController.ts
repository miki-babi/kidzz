import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/v1/audio'
 */
const showa6733de519026227780b451bffc057b2 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showa6733de519026227780b451bffc057b2.url(options),
    method: 'get',
})

showa6733de519026227780b451bffc057b2.definition = {
    methods: ["get","head"],
    url: '/api/v1/audio',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/v1/audio'
 */
showa6733de519026227780b451bffc057b2.url = (options?: RouteQueryOptions) => {
    return showa6733de519026227780b451bffc057b2.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/v1/audio'
 */
showa6733de519026227780b451bffc057b2.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showa6733de519026227780b451bffc057b2.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/v1/audio'
 */
showa6733de519026227780b451bffc057b2.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showa6733de519026227780b451bffc057b2.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/v1/audio'
 */
    const showa6733de519026227780b451bffc057b2Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showa6733de519026227780b451bffc057b2.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/v1/audio'
 */
        showa6733de519026227780b451bffc057b2Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showa6733de519026227780b451bffc057b2.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/v1/audio'
 */
        showa6733de519026227780b451bffc057b2Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showa6733de519026227780b451bffc057b2.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showa6733de519026227780b451bffc057b2.form = showa6733de519026227780b451bffc057b2Form
    /**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/audio'
 */
const show2020003951d85b8d2356948d42f87b1c = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show2020003951d85b8d2356948d42f87b1c.url(options),
    method: 'get',
})

show2020003951d85b8d2356948d42f87b1c.definition = {
    methods: ["get","head"],
    url: '/api/audio',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/audio'
 */
show2020003951d85b8d2356948d42f87b1c.url = (options?: RouteQueryOptions) => {
    return show2020003951d85b8d2356948d42f87b1c.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/audio'
 */
show2020003951d85b8d2356948d42f87b1c.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show2020003951d85b8d2356948d42f87b1c.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/audio'
 */
show2020003951d85b8d2356948d42f87b1c.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show2020003951d85b8d2356948d42f87b1c.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/audio'
 */
    const show2020003951d85b8d2356948d42f87b1cForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show2020003951d85b8d2356948d42f87b1c.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/audio'
 */
        show2020003951d85b8d2356948d42f87b1cForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show2020003951d85b8d2356948d42f87b1c.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\AudioController::show
 * @see app/Http/Controllers/Api/AudioController.php:12
 * @route '/api/audio'
 */
        show2020003951d85b8d2356948d42f87b1cForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show2020003951d85b8d2356948d42f87b1c.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show2020003951d85b8d2356948d42f87b1c.form = show2020003951d85b8d2356948d42f87b1cForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\AudioController::show, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `show['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const show = {
    '/api/v1/audio': showa6733de519026227780b451bffc057b2,
    '/api/audio': show2020003951d85b8d2356948d42f87b1c,
}

const AudioController = { show }

export default AudioController