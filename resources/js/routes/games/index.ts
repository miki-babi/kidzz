import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import result from './result'
/**
* @see \App\Http\Controllers\GameController::results
 * @see app/Http/Controllers/GameController.php:169
 * @route '/games/results'
 */
export const results = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: results.url(options),
    method: 'get',
})

results.definition = {
    methods: ["get","head"],
    url: '/games/results',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\GameController::results
 * @see app/Http/Controllers/GameController.php:169
 * @route '/games/results'
 */
results.url = (options?: RouteQueryOptions) => {
    return results.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\GameController::results
 * @see app/Http/Controllers/GameController.php:169
 * @route '/games/results'
 */
results.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: results.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\GameController::results
 * @see app/Http/Controllers/GameController.php:169
 * @route '/games/results'
 */
results.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: results.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\GameController::results
 * @see app/Http/Controllers/GameController.php:169
 * @route '/games/results'
 */
    const resultsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: results.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\GameController::results
 * @see app/Http/Controllers/GameController.php:169
 * @route '/games/results'
 */
        resultsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: results.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\GameController::results
 * @see app/Http/Controllers/GameController.php:169
 * @route '/games/results'
 */
        resultsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: results.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    results.form = resultsForm
/**
* @see \App\Http\Controllers\GameController::show
 * @see app/Http/Controllers/GameController.php:79
 * @route '/games/{game}'
 */
export const show = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/games/{game}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\GameController::show
 * @see app/Http/Controllers/GameController.php:79
 * @route '/games/{game}'
 */
show.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return show.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\GameController::show
 * @see app/Http/Controllers/GameController.php:79
 * @route '/games/{game}'
 */
show.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\GameController::show
 * @see app/Http/Controllers/GameController.php:79
 * @route '/games/{game}'
 */
show.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\GameController::show
 * @see app/Http/Controllers/GameController.php:79
 * @route '/games/{game}'
 */
    const showForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\GameController::show
 * @see app/Http/Controllers/GameController.php:79
 * @route '/games/{game}'
 */
        showForm.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\GameController::show
 * @see app/Http/Controllers/GameController.php:79
 * @route '/games/{game}'
 */
        showForm.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\GameController::hintUsed
 * @see app/Http/Controllers/GameController.php:103
 * @route '/games/{game}/hint-used'
 */
export const hintUsed = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: hintUsed.url(args, options),
    method: 'post',
})

hintUsed.definition = {
    methods: ["post"],
    url: '/games/{game}/hint-used',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\GameController::hintUsed
 * @see app/Http/Controllers/GameController.php:103
 * @route '/games/{game}/hint-used'
 */
hintUsed.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return hintUsed.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\GameController::hintUsed
 * @see app/Http/Controllers/GameController.php:103
 * @route '/games/{game}/hint-used'
 */
hintUsed.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: hintUsed.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\GameController::hintUsed
 * @see app/Http/Controllers/GameController.php:103
 * @route '/games/{game}/hint-used'
 */
    const hintUsedForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: hintUsed.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\GameController::hintUsed
 * @see app/Http/Controllers/GameController.php:103
 * @route '/games/{game}/hint-used'
 */
        hintUsedForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: hintUsed.url(args, options),
            method: 'post',
        })
    
    hintUsed.form = hintUsedForm
const games = {
    results: Object.assign(results, results),
show: Object.assign(show, show),
result: Object.assign(result, result),
hintUsed: Object.assign(hintUsed, hintUsed),
}

export default games