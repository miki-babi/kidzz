import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Tracing\TracingDraftController::update
 * @see app/Http/Controllers/Tracing/TracingDraftController.php:14
 * @route '/game-builder/tracing/{game}/draft'
 */
export const update = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/game-builder/tracing/{game}/draft',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Tracing\TracingDraftController::update
 * @see app/Http/Controllers/Tracing/TracingDraftController.php:14
 * @route '/game-builder/tracing/{game}/draft'
 */
update.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Tracing\TracingDraftController::update
 * @see app/Http/Controllers/Tracing/TracingDraftController.php:14
 * @route '/game-builder/tracing/{game}/draft'
 */
update.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Tracing\TracingDraftController::update
 * @see app/Http/Controllers/Tracing/TracingDraftController.php:14
 * @route '/game-builder/tracing/{game}/draft'
 */
    const updateForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Tracing\TracingDraftController::update
 * @see app/Http/Controllers/Tracing/TracingDraftController.php:14
 * @route '/game-builder/tracing/{game}/draft'
 */
        updateForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, options),
            method: 'post',
        })
    
    update.form = updateForm
const TracingDraftController = { update }

export default TracingDraftController