import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\PaymentTrackingController::index
 * @see app/Http/Controllers/PaymentTrackingController.php:12
 * @route '/payment-trackings'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/payment-trackings',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PaymentTrackingController::index
 * @see app/Http/Controllers/PaymentTrackingController.php:12
 * @route '/payment-trackings'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PaymentTrackingController::index
 * @see app/Http/Controllers/PaymentTrackingController.php:12
 * @route '/payment-trackings'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PaymentTrackingController::index
 * @see app/Http/Controllers/PaymentTrackingController.php:12
 * @route '/payment-trackings'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PaymentTrackingController::index
 * @see app/Http/Controllers/PaymentTrackingController.php:12
 * @route '/payment-trackings'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PaymentTrackingController::index
 * @see app/Http/Controllers/PaymentTrackingController.php:12
 * @route '/payment-trackings'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PaymentTrackingController::index
 * @see app/Http/Controllers/PaymentTrackingController.php:12
 * @route '/payment-trackings'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\PaymentTrackingController::store
 * @see app/Http/Controllers/PaymentTrackingController.php:24
 * @route '/payment-trackings'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/payment-trackings',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PaymentTrackingController::store
 * @see app/Http/Controllers/PaymentTrackingController.php:24
 * @route '/payment-trackings'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PaymentTrackingController::store
 * @see app/Http/Controllers/PaymentTrackingController.php:24
 * @route '/payment-trackings'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\PaymentTrackingController::store
 * @see app/Http/Controllers/PaymentTrackingController.php:24
 * @route '/payment-trackings'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\PaymentTrackingController::store
 * @see app/Http/Controllers/PaymentTrackingController.php:24
 * @route '/payment-trackings'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\PaymentTrackingController::update
 * @see app/Http/Controllers/PaymentTrackingController.php:44
 * @route '/payment-trackings/{paymentTracking}'
 */
export const update = (args: { paymentTracking: string | number | { id: string | number } } | [paymentTracking: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/payment-trackings/{paymentTracking}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PaymentTrackingController::update
 * @see app/Http/Controllers/PaymentTrackingController.php:44
 * @route '/payment-trackings/{paymentTracking}'
 */
update.url = (args: { paymentTracking: string | number | { id: string | number } } | [paymentTracking: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { paymentTracking: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { paymentTracking: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    paymentTracking: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        paymentTracking: typeof args.paymentTracking === 'object'
                ? args.paymentTracking.id
                : args.paymentTracking,
                }

    return update.definition.url
            .replace('{paymentTracking}', parsedArgs.paymentTracking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PaymentTrackingController::update
 * @see app/Http/Controllers/PaymentTrackingController.php:44
 * @route '/payment-trackings/{paymentTracking}'
 */
update.patch = (args: { paymentTracking: string | number | { id: string | number } } | [paymentTracking: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\PaymentTrackingController::update
 * @see app/Http/Controllers/PaymentTrackingController.php:44
 * @route '/payment-trackings/{paymentTracking}'
 */
    const updateForm = (args: { paymentTracking: string | number | { id: string | number } } | [paymentTracking: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\PaymentTrackingController::update
 * @see app/Http/Controllers/PaymentTrackingController.php:44
 * @route '/payment-trackings/{paymentTracking}'
 */
        updateForm.patch = (args: { paymentTracking: string | number | { id: string | number } } | [paymentTracking: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const paymentTrackings = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
update: Object.assign(update, update),
}

export default paymentTrackings