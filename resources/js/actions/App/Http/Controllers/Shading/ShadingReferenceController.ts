import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Shading\ShadingReferenceController::store
 * @see app/Http/Controllers/Shading/ShadingReferenceController.php:14
 * @route '/game-builder/shading/{game}/reference'
 */
export const store = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/game-builder/shading/{game}/reference',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingReferenceController::store
 * @see app/Http/Controllers/Shading/ShadingReferenceController.php:14
 * @route '/game-builder/shading/{game}/reference'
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
* @see \App\Http\Controllers\Shading\ShadingReferenceController::store
 * @see app/Http/Controllers/Shading/ShadingReferenceController.php:14
 * @route '/game-builder/shading/{game}/reference'
 */
store.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingReferenceController::store
 * @see app/Http/Controllers/Shading/ShadingReferenceController.php:14
 * @route '/game-builder/shading/{game}/reference'
 */
    const storeForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingReferenceController::store
 * @see app/Http/Controllers/Shading/ShadingReferenceController.php:14
 * @route '/game-builder/shading/{game}/reference'
 */
        storeForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const ShadingReferenceController = { store }

export default ShadingReferenceController