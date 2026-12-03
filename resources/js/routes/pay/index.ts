import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\DemoPaymentController::create
 * @see app/Http/Controllers/DemoPaymentController.php:12
 * @route '/pay'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/pay',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DemoPaymentController::create
 * @see app/Http/Controllers/DemoPaymentController.php:12
 * @route '/pay'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DemoPaymentController::create
 * @see app/Http/Controllers/DemoPaymentController.php:12
 * @route '/pay'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DemoPaymentController::create
 * @see app/Http/Controllers/DemoPaymentController.php:12
 * @route '/pay'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DemoPaymentController::create
 * @see app/Http/Controllers/DemoPaymentController.php:12
 * @route '/pay'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DemoPaymentController::create
 * @see app/Http/Controllers/DemoPaymentController.php:12
 * @route '/pay'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DemoPaymentController::create
 * @see app/Http/Controllers/DemoPaymentController.php:12
 * @route '/pay'
 */
        createForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    create.form = createForm
/**
* @see \App\Http\Controllers\DemoPaymentController::store
 * @see app/Http/Controllers/DemoPaymentController.php:25
 * @route '/pay'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/pay',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DemoPaymentController::store
 * @see app/Http/Controllers/DemoPaymentController.php:25
 * @route '/pay'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DemoPaymentController::store
 * @see app/Http/Controllers/DemoPaymentController.php:25
 * @route '/pay'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\DemoPaymentController::store
 * @see app/Http/Controllers/DemoPaymentController.php:25
 * @route '/pay'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DemoPaymentController::store
 * @see app/Http/Controllers/DemoPaymentController.php:25
 * @route '/pay'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const pay = {
    create: Object.assign(create, create),
store: Object.assign(store, store),
}

export default pay