import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import checks from './checks'
/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/games/{game}/shading-attempts'
 */
export const store = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/games/{game}/shading-attempts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/games/{game}/shading-attempts'
 */
store.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { game: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'routePath' in args) {
            args = { game: args.routePath }
        }
    
    if (Array.isArray(args)) {
        args = {
                    game: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        game: typeof args.game === 'object'
                ? args.game.routePath
                : args.game,
                }

    return store.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/games/{game}/shading-attempts'
 */
store.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/games/{game}/shading-attempts'
 */
    const storeForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/games/{game}/shading-attempts'
 */
        storeForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/games/{game}/shading-attempts/{attempt}/abandon'
 */
export const abandon = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: abandon.url(args, options),
    method: 'patch',
})

abandon.definition = {
    methods: ["patch"],
    url: '/games/{game}/shading-attempts/{attempt}/abandon',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/games/{game}/shading-attempts/{attempt}/abandon'
 */
abandon.url = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    game: args[0],
                    attempt: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        game: typeof args.game === 'object'
                ? args.game.routePath
                : args.game,
                                attempt: typeof args.attempt === 'object'
                ? args.attempt.id
                : args.attempt,
                }

    return abandon.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace('{attempt}', parsedArgs.attempt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/games/{game}/shading-attempts/{attempt}/abandon'
 */
abandon.patch = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: abandon.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/games/{game}/shading-attempts/{attempt}/abandon'
 */
    const abandonForm = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: abandon.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/games/{game}/shading-attempts/{attempt}/abandon'
 */
        abandonForm.patch = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: abandon.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    abandon.form = abandonForm
const attempts = {
    store: Object.assign(store, store),
checks: Object.assign(checks, checks),
abandon: Object.assign(abandon, abandon),
}

export default attempts