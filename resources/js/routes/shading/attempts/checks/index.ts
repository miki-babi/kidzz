import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/games/{game}/shading-attempts/{attempt}/checks'
 */
export const store = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/games/{game}/shading-attempts/{attempt}/checks',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/games/{game}/shading-attempts/{attempt}/checks'
 */
store.url = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace('{attempt}', parsedArgs.attempt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/games/{game}/shading-attempts/{attempt}/checks'
 */
store.post = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/games/{game}/shading-attempts/{attempt}/checks'
 */
    const storeForm = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/games/{game}/shading-attempts/{attempt}/checks'
 */
        storeForm.post = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const checks = {
    store: Object.assign(store, store),
}

export default checks