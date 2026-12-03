import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/v1/onboarding'
 */
const show078c4464f4e72a2345ca92f7d524092f = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show078c4464f4e72a2345ca92f7d524092f.url(options),
    method: 'get',
})

show078c4464f4e72a2345ca92f7d524092f.definition = {
    methods: ["get","head"],
    url: '/api/v1/onboarding',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/v1/onboarding'
 */
show078c4464f4e72a2345ca92f7d524092f.url = (options?: RouteQueryOptions) => {
    return show078c4464f4e72a2345ca92f7d524092f.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/v1/onboarding'
 */
show078c4464f4e72a2345ca92f7d524092f.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show078c4464f4e72a2345ca92f7d524092f.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/v1/onboarding'
 */
show078c4464f4e72a2345ca92f7d524092f.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show078c4464f4e72a2345ca92f7d524092f.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/v1/onboarding'
 */
    const show078c4464f4e72a2345ca92f7d524092fForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show078c4464f4e72a2345ca92f7d524092f.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/v1/onboarding'
 */
        show078c4464f4e72a2345ca92f7d524092fForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show078c4464f4e72a2345ca92f7d524092f.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/v1/onboarding'
 */
        show078c4464f4e72a2345ca92f7d524092fForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show078c4464f4e72a2345ca92f7d524092f.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show078c4464f4e72a2345ca92f7d524092f.form = show078c4464f4e72a2345ca92f7d524092fForm
    /**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/onboarding'
 */
const show3dd2f292ee1a2c7e8b0d6a704f6e0fd3 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show3dd2f292ee1a2c7e8b0d6a704f6e0fd3.url(options),
    method: 'get',
})

show3dd2f292ee1a2c7e8b0d6a704f6e0fd3.definition = {
    methods: ["get","head"],
    url: '/api/onboarding',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/onboarding'
 */
show3dd2f292ee1a2c7e8b0d6a704f6e0fd3.url = (options?: RouteQueryOptions) => {
    return show3dd2f292ee1a2c7e8b0d6a704f6e0fd3.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/onboarding'
 */
show3dd2f292ee1a2c7e8b0d6a704f6e0fd3.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show3dd2f292ee1a2c7e8b0d6a704f6e0fd3.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/onboarding'
 */
show3dd2f292ee1a2c7e8b0d6a704f6e0fd3.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show3dd2f292ee1a2c7e8b0d6a704f6e0fd3.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/onboarding'
 */
    const show3dd2f292ee1a2c7e8b0d6a704f6e0fd3Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show3dd2f292ee1a2c7e8b0d6a704f6e0fd3.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/onboarding'
 */
        show3dd2f292ee1a2c7e8b0d6a704f6e0fd3Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show3dd2f292ee1a2c7e8b0d6a704f6e0fd3.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\OnboardingController::show
 * @see app/Http/Controllers/Api/OnboardingController.php:19
 * @route '/api/onboarding'
 */
        show3dd2f292ee1a2c7e8b0d6a704f6e0fd3Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show3dd2f292ee1a2c7e8b0d6a704f6e0fd3.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show3dd2f292ee1a2c7e8b0d6a704f6e0fd3.form = show3dd2f292ee1a2c7e8b0d6a704f6e0fd3Form

/**
* Multiple routes resolve to \App\Http\Controllers\Api\OnboardingController::show, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `show['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const show = {
    '/api/v1/onboarding': show078c4464f4e72a2345ca92f7d524092f,
    '/api/onboarding': show3dd2f292ee1a2c7e8b0d6a704f6e0fd3,
}

/**
* @see \App\Http\Controllers\Api\OnboardingController::store
 * @see app/Http/Controllers/Api/OnboardingController.php:33
 * @route '/api/v1/onboarding'
 */
const store078c4464f4e72a2345ca92f7d524092f = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store078c4464f4e72a2345ca92f7d524092f.url(options),
    method: 'post',
})

store078c4464f4e72a2345ca92f7d524092f.definition = {
    methods: ["post"],
    url: '/api/v1/onboarding',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\OnboardingController::store
 * @see app/Http/Controllers/Api/OnboardingController.php:33
 * @route '/api/v1/onboarding'
 */
store078c4464f4e72a2345ca92f7d524092f.url = (options?: RouteQueryOptions) => {
    return store078c4464f4e72a2345ca92f7d524092f.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\OnboardingController::store
 * @see app/Http/Controllers/Api/OnboardingController.php:33
 * @route '/api/v1/onboarding'
 */
store078c4464f4e72a2345ca92f7d524092f.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store078c4464f4e72a2345ca92f7d524092f.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\OnboardingController::store
 * @see app/Http/Controllers/Api/OnboardingController.php:33
 * @route '/api/v1/onboarding'
 */
    const store078c4464f4e72a2345ca92f7d524092fForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store078c4464f4e72a2345ca92f7d524092f.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\OnboardingController::store
 * @see app/Http/Controllers/Api/OnboardingController.php:33
 * @route '/api/v1/onboarding'
 */
        store078c4464f4e72a2345ca92f7d524092fForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store078c4464f4e72a2345ca92f7d524092f.url(options),
            method: 'post',
        })
    
    store078c4464f4e72a2345ca92f7d524092f.form = store078c4464f4e72a2345ca92f7d524092fForm
    /**
* @see \App\Http\Controllers\Api\OnboardingController::store
 * @see app/Http/Controllers/Api/OnboardingController.php:33
 * @route '/api/onboarding'
 */
const store3dd2f292ee1a2c7e8b0d6a704f6e0fd3 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store3dd2f292ee1a2c7e8b0d6a704f6e0fd3.url(options),
    method: 'post',
})

store3dd2f292ee1a2c7e8b0d6a704f6e0fd3.definition = {
    methods: ["post"],
    url: '/api/onboarding',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\OnboardingController::store
 * @see app/Http/Controllers/Api/OnboardingController.php:33
 * @route '/api/onboarding'
 */
store3dd2f292ee1a2c7e8b0d6a704f6e0fd3.url = (options?: RouteQueryOptions) => {
    return store3dd2f292ee1a2c7e8b0d6a704f6e0fd3.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\OnboardingController::store
 * @see app/Http/Controllers/Api/OnboardingController.php:33
 * @route '/api/onboarding'
 */
store3dd2f292ee1a2c7e8b0d6a704f6e0fd3.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store3dd2f292ee1a2c7e8b0d6a704f6e0fd3.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\OnboardingController::store
 * @see app/Http/Controllers/Api/OnboardingController.php:33
 * @route '/api/onboarding'
 */
    const store3dd2f292ee1a2c7e8b0d6a704f6e0fd3Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store3dd2f292ee1a2c7e8b0d6a704f6e0fd3.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\OnboardingController::store
 * @see app/Http/Controllers/Api/OnboardingController.php:33
 * @route '/api/onboarding'
 */
        store3dd2f292ee1a2c7e8b0d6a704f6e0fd3Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store3dd2f292ee1a2c7e8b0d6a704f6e0fd3.url(options),
            method: 'post',
        })
    
    store3dd2f292ee1a2c7e8b0d6a704f6e0fd3.form = store3dd2f292ee1a2c7e8b0d6a704f6e0fd3Form

/**
* Multiple routes resolve to \App\Http\Controllers\Api\OnboardingController::store, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `store['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const store = {
    '/api/v1/onboarding': store078c4464f4e72a2345ca92f7d524092f,
    '/api/onboarding': store3dd2f292ee1a2c7e8b0d6a704f6e0fd3,
}

const OnboardingController = { show, store }

export default OnboardingController