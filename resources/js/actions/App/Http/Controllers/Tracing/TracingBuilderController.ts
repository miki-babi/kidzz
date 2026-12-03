import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::edit
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:16
 * @route '/game-builder/tracing/{game}'
 */
export const edit = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/game-builder/tracing/{game}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::edit
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:16
 * @route '/game-builder/tracing/{game}'
 */
edit.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return edit.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::edit
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:16
 * @route '/game-builder/tracing/{game}'
 */
edit.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::edit
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:16
 * @route '/game-builder/tracing/{game}'
 */
edit.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::edit
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:16
 * @route '/game-builder/tracing/{game}'
 */
    const editForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::edit
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:16
 * @route '/game-builder/tracing/{game}'
 */
        editForm.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::edit
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:16
 * @route '/game-builder/tracing/{game}'
 */
        editForm.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    edit.form = editForm
/**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::preview
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:29
 * @route '/game-builder/tracing/{game}/preview'
 */
export const preview = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: preview.url(args, options),
    method: 'get',
})

preview.definition = {
    methods: ["get","head"],
    url: '/game-builder/tracing/{game}/preview',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::preview
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:29
 * @route '/game-builder/tracing/{game}/preview'
 */
preview.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return preview.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::preview
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:29
 * @route '/game-builder/tracing/{game}/preview'
 */
preview.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: preview.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::preview
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:29
 * @route '/game-builder/tracing/{game}/preview'
 */
preview.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: preview.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::preview
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:29
 * @route '/game-builder/tracing/{game}/preview'
 */
    const previewForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: preview.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::preview
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:29
 * @route '/game-builder/tracing/{game}/preview'
 */
        previewForm.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: preview.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Tracing\TracingBuilderController::preview
 * @see app/Http/Controllers/Tracing/TracingBuilderController.php:29
 * @route '/game-builder/tracing/{game}/preview'
 */
        previewForm.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: preview.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    preview.form = previewForm
const TracingBuilderController = { edit, preview }

export default TracingBuilderController