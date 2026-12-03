import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\GameController::index
 * @see app/Http/Controllers/GameController.php:25
 * @route '/games'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/games',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\GameController::index
 * @see app/Http/Controllers/GameController.php:25
 * @route '/games'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\GameController::index
 * @see app/Http/Controllers/GameController.php:25
 * @route '/games'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\GameController::index
 * @see app/Http/Controllers/GameController.php:25
 * @route '/games'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\GameController::index
 * @see app/Http/Controllers/GameController.php:25
 * @route '/games'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\GameController::index
 * @see app/Http/Controllers/GameController.php:25
 * @route '/games'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\GameController::index
 * @see app/Http/Controllers/GameController.php:25
 * @route '/games'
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
* @see \App\Http\Controllers\GameController::storeResult
 * @see app/Http/Controllers/GameController.php:130
 * @route '/games/{game}/result'
 */
export const storeResult = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeResult.url(args, options),
    method: 'post',
})

storeResult.definition = {
    methods: ["post"],
    url: '/games/{game}/result',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\GameController::storeResult
 * @see app/Http/Controllers/GameController.php:130
 * @route '/games/{game}/result'
 */
storeResult.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return storeResult.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\GameController::storeResult
 * @see app/Http/Controllers/GameController.php:130
 * @route '/games/{game}/result'
 */
storeResult.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeResult.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\GameController::storeResult
 * @see app/Http/Controllers/GameController.php:130
 * @route '/games/{game}/result'
 */
    const storeResultForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeResult.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\GameController::storeResult
 * @see app/Http/Controllers/GameController.php:130
 * @route '/games/{game}/result'
 */
        storeResultForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeResult.url(args, options),
            method: 'post',
        })
    
    storeResult.form = storeResultForm
/**
* @see \App\Http\Controllers\GameController::markHintUsed
 * @see app/Http/Controllers/GameController.php:103
 * @route '/games/{game}/hint-used'
 */
export const markHintUsed = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: markHintUsed.url(args, options),
    method: 'post',
})

markHintUsed.definition = {
    methods: ["post"],
    url: '/games/{game}/hint-used',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\GameController::markHintUsed
 * @see app/Http/Controllers/GameController.php:103
 * @route '/games/{game}/hint-used'
 */
markHintUsed.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return markHintUsed.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\GameController::markHintUsed
 * @see app/Http/Controllers/GameController.php:103
 * @route '/games/{game}/hint-used'
 */
markHintUsed.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: markHintUsed.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\GameController::markHintUsed
 * @see app/Http/Controllers/GameController.php:103
 * @route '/games/{game}/hint-used'
 */
    const markHintUsedForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: markHintUsed.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\GameController::markHintUsed
 * @see app/Http/Controllers/GameController.php:103
 * @route '/games/{game}/hint-used'
 */
        markHintUsedForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: markHintUsed.url(args, options),
            method: 'post',
        })
    
    markHintUsed.form = markHintUsedForm
const GameController = { index, results, show, storeResult, markHintUsed }

export default GameController