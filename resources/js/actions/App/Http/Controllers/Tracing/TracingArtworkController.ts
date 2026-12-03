import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Tracing\TracingArtworkController::store
 * @see app/Http/Controllers/Tracing/TracingArtworkController.php:14
 * @route '/game-builder/tracing/{game}/artwork'
 */
export const store = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/game-builder/tracing/{game}/artwork',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Tracing\TracingArtworkController::store
 * @see app/Http/Controllers/Tracing/TracingArtworkController.php:14
 * @route '/game-builder/tracing/{game}/artwork'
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
* @see \App\Http\Controllers\Tracing\TracingArtworkController::store
 * @see app/Http/Controllers/Tracing/TracingArtworkController.php:14
 * @route '/game-builder/tracing/{game}/artwork'
 */
store.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Tracing\TracingArtworkController::store
 * @see app/Http/Controllers/Tracing/TracingArtworkController.php:14
 * @route '/game-builder/tracing/{game}/artwork'
 */
    const storeForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Tracing\TracingArtworkController::store
 * @see app/Http/Controllers/Tracing/TracingArtworkController.php:14
 * @route '/game-builder/tracing/{game}/artwork'
 */
        storeForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const TracingArtworkController = { store }

export default TracingArtworkController