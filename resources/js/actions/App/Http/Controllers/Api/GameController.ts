import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/v1/games'
 */
const index2c93c9876a7e3c12f6ebbdbc6aca91bd = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index2c93c9876a7e3c12f6ebbdbc6aca91bd.url(options),
    method: 'get',
})

index2c93c9876a7e3c12f6ebbdbc6aca91bd.definition = {
    methods: ["get","head"],
    url: '/api/v1/games',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/v1/games'
 */
index2c93c9876a7e3c12f6ebbdbc6aca91bd.url = (options?: RouteQueryOptions) => {
    return index2c93c9876a7e3c12f6ebbdbc6aca91bd.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/v1/games'
 */
index2c93c9876a7e3c12f6ebbdbc6aca91bd.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index2c93c9876a7e3c12f6ebbdbc6aca91bd.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/v1/games'
 */
index2c93c9876a7e3c12f6ebbdbc6aca91bd.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index2c93c9876a7e3c12f6ebbdbc6aca91bd.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/v1/games'
 */
    const index2c93c9876a7e3c12f6ebbdbc6aca91bdForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index2c93c9876a7e3c12f6ebbdbc6aca91bd.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/v1/games'
 */
        index2c93c9876a7e3c12f6ebbdbc6aca91bdForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index2c93c9876a7e3c12f6ebbdbc6aca91bd.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/v1/games'
 */
        index2c93c9876a7e3c12f6ebbdbc6aca91bdForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index2c93c9876a7e3c12f6ebbdbc6aca91bd.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index2c93c9876a7e3c12f6ebbdbc6aca91bd.form = index2c93c9876a7e3c12f6ebbdbc6aca91bdForm
    /**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/games'
 */
const index68ca144bf2c9030b49d1c4c4219e9628 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index68ca144bf2c9030b49d1c4c4219e9628.url(options),
    method: 'get',
})

index68ca144bf2c9030b49d1c4c4219e9628.definition = {
    methods: ["get","head"],
    url: '/api/games',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/games'
 */
index68ca144bf2c9030b49d1c4c4219e9628.url = (options?: RouteQueryOptions) => {
    return index68ca144bf2c9030b49d1c4c4219e9628.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/games'
 */
index68ca144bf2c9030b49d1c4c4219e9628.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index68ca144bf2c9030b49d1c4c4219e9628.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/games'
 */
index68ca144bf2c9030b49d1c4c4219e9628.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index68ca144bf2c9030b49d1c4c4219e9628.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/games'
 */
    const index68ca144bf2c9030b49d1c4c4219e9628Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index68ca144bf2c9030b49d1c4c4219e9628.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/games'
 */
        index68ca144bf2c9030b49d1c4c4219e9628Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index68ca144bf2c9030b49d1c4c4219e9628.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\GameController::index
 * @see app/Http/Controllers/Api/GameController.php:31
 * @route '/api/games'
 */
        index68ca144bf2c9030b49d1c4c4219e9628Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index68ca144bf2c9030b49d1c4c4219e9628.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index68ca144bf2c9030b49d1c4c4219e9628.form = index68ca144bf2c9030b49d1c4c4219e9628Form

/**
* Multiple routes resolve to \App\Http\Controllers\Api\GameController::index, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `index['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const index = {
    '/api/v1/games': index2c93c9876a7e3c12f6ebbdbc6aca91bd,
    '/api/games': index68ca144bf2c9030b49d1c4c4219e9628,
}

/**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/v1/games/results'
 */
const results3ba8f7088886335e2ba44d0a05e6d10b = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: results3ba8f7088886335e2ba44d0a05e6d10b.url(options),
    method: 'get',
})

results3ba8f7088886335e2ba44d0a05e6d10b.definition = {
    methods: ["get","head"],
    url: '/api/v1/games/results',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/v1/games/results'
 */
results3ba8f7088886335e2ba44d0a05e6d10b.url = (options?: RouteQueryOptions) => {
    return results3ba8f7088886335e2ba44d0a05e6d10b.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/v1/games/results'
 */
results3ba8f7088886335e2ba44d0a05e6d10b.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: results3ba8f7088886335e2ba44d0a05e6d10b.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/v1/games/results'
 */
results3ba8f7088886335e2ba44d0a05e6d10b.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: results3ba8f7088886335e2ba44d0a05e6d10b.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/v1/games/results'
 */
    const results3ba8f7088886335e2ba44d0a05e6d10bForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: results3ba8f7088886335e2ba44d0a05e6d10b.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/v1/games/results'
 */
        results3ba8f7088886335e2ba44d0a05e6d10bForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: results3ba8f7088886335e2ba44d0a05e6d10b.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/v1/games/results'
 */
        results3ba8f7088886335e2ba44d0a05e6d10bForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: results3ba8f7088886335e2ba44d0a05e6d10b.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    results3ba8f7088886335e2ba44d0a05e6d10b.form = results3ba8f7088886335e2ba44d0a05e6d10bForm
    /**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/games/results'
 */
const resultsb33a4383173d404e7be02cce1064895a = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: resultsb33a4383173d404e7be02cce1064895a.url(options),
    method: 'get',
})

resultsb33a4383173d404e7be02cce1064895a.definition = {
    methods: ["get","head"],
    url: '/api/games/results',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/games/results'
 */
resultsb33a4383173d404e7be02cce1064895a.url = (options?: RouteQueryOptions) => {
    return resultsb33a4383173d404e7be02cce1064895a.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/games/results'
 */
resultsb33a4383173d404e7be02cce1064895a.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: resultsb33a4383173d404e7be02cce1064895a.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/games/results'
 */
resultsb33a4383173d404e7be02cce1064895a.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: resultsb33a4383173d404e7be02cce1064895a.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/games/results'
 */
    const resultsb33a4383173d404e7be02cce1064895aForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: resultsb33a4383173d404e7be02cce1064895a.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/games/results'
 */
        resultsb33a4383173d404e7be02cce1064895aForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: resultsb33a4383173d404e7be02cce1064895a.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\GameController::results
 * @see app/Http/Controllers/Api/GameController.php:91
 * @route '/api/games/results'
 */
        resultsb33a4383173d404e7be02cce1064895aForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: resultsb33a4383173d404e7be02cce1064895a.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    resultsb33a4383173d404e7be02cce1064895a.form = resultsb33a4383173d404e7be02cce1064895aForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\GameController::results, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `results['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const results = {
    '/api/v1/games/results': results3ba8f7088886335e2ba44d0a05e6d10b,
    '/api/games/results': resultsb33a4383173d404e7be02cce1064895a,
}

/**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/v1/games/{game}'
 */
const showc7270f2622903016f9c1f06120eefb07 = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showc7270f2622903016f9c1f06120eefb07.url(args, options),
    method: 'get',
})

showc7270f2622903016f9c1f06120eefb07.definition = {
    methods: ["get","head"],
    url: '/api/v1/games/{game}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/v1/games/{game}'
 */
showc7270f2622903016f9c1f06120eefb07.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return showc7270f2622903016f9c1f06120eefb07.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/v1/games/{game}'
 */
showc7270f2622903016f9c1f06120eefb07.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showc7270f2622903016f9c1f06120eefb07.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/v1/games/{game}'
 */
showc7270f2622903016f9c1f06120eefb07.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showc7270f2622903016f9c1f06120eefb07.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/v1/games/{game}'
 */
    const showc7270f2622903016f9c1f06120eefb07Form = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showc7270f2622903016f9c1f06120eefb07.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/v1/games/{game}'
 */
        showc7270f2622903016f9c1f06120eefb07Form.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showc7270f2622903016f9c1f06120eefb07.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/v1/games/{game}'
 */
        showc7270f2622903016f9c1f06120eefb07Form.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showc7270f2622903016f9c1f06120eefb07.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showc7270f2622903016f9c1f06120eefb07.form = showc7270f2622903016f9c1f06120eefb07Form
    /**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/games/{game}'
 */
const show23650a124bfc6c2420b18ff039c53a6b = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show23650a124bfc6c2420b18ff039c53a6b.url(args, options),
    method: 'get',
})

show23650a124bfc6c2420b18ff039c53a6b.definition = {
    methods: ["get","head"],
    url: '/api/games/{game}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/games/{game}'
 */
show23650a124bfc6c2420b18ff039c53a6b.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return show23650a124bfc6c2420b18ff039c53a6b.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/games/{game}'
 */
show23650a124bfc6c2420b18ff039c53a6b.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show23650a124bfc6c2420b18ff039c53a6b.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/games/{game}'
 */
show23650a124bfc6c2420b18ff039c53a6b.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show23650a124bfc6c2420b18ff039c53a6b.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/games/{game}'
 */
    const show23650a124bfc6c2420b18ff039c53a6bForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show23650a124bfc6c2420b18ff039c53a6b.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/games/{game}'
 */
        show23650a124bfc6c2420b18ff039c53a6bForm.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show23650a124bfc6c2420b18ff039c53a6b.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\GameController::show
 * @see app/Http/Controllers/Api/GameController.php:98
 * @route '/api/games/{game}'
 */
        show23650a124bfc6c2420b18ff039c53a6bForm.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show23650a124bfc6c2420b18ff039c53a6b.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show23650a124bfc6c2420b18ff039c53a6b.form = show23650a124bfc6c2420b18ff039c53a6bForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\GameController::show, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `show['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const show = {
    '/api/v1/games/{game}': showc7270f2622903016f9c1f06120eefb07,
    '/api/games/{game}': show23650a124bfc6c2420b18ff039c53a6b,
}

/**
* @see \App\Http\Controllers\Api\GameController::storeResult
 * @see app/Http/Controllers/Api/GameController.php:138
 * @route '/api/v1/games/{game}/result'
 */
const storeResult953ebd5f6d48fda9b1a5845a85e7f585 = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeResult953ebd5f6d48fda9b1a5845a85e7f585.url(args, options),
    method: 'post',
})

storeResult953ebd5f6d48fda9b1a5845a85e7f585.definition = {
    methods: ["post"],
    url: '/api/v1/games/{game}/result',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\GameController::storeResult
 * @see app/Http/Controllers/Api/GameController.php:138
 * @route '/api/v1/games/{game}/result'
 */
storeResult953ebd5f6d48fda9b1a5845a85e7f585.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return storeResult953ebd5f6d48fda9b1a5845a85e7f585.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GameController::storeResult
 * @see app/Http/Controllers/Api/GameController.php:138
 * @route '/api/v1/games/{game}/result'
 */
storeResult953ebd5f6d48fda9b1a5845a85e7f585.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeResult953ebd5f6d48fda9b1a5845a85e7f585.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\GameController::storeResult
 * @see app/Http/Controllers/Api/GameController.php:138
 * @route '/api/v1/games/{game}/result'
 */
    const storeResult953ebd5f6d48fda9b1a5845a85e7f585Form = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeResult953ebd5f6d48fda9b1a5845a85e7f585.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\GameController::storeResult
 * @see app/Http/Controllers/Api/GameController.php:138
 * @route '/api/v1/games/{game}/result'
 */
        storeResult953ebd5f6d48fda9b1a5845a85e7f585Form.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeResult953ebd5f6d48fda9b1a5845a85e7f585.url(args, options),
            method: 'post',
        })
    
    storeResult953ebd5f6d48fda9b1a5845a85e7f585.form = storeResult953ebd5f6d48fda9b1a5845a85e7f585Form
    /**
* @see \App\Http\Controllers\Api\GameController::storeResult
 * @see app/Http/Controllers/Api/GameController.php:138
 * @route '/api/games/{game}/result'
 */
const storeResultcc0102561b1625b05755deaff0b8d7bb = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeResultcc0102561b1625b05755deaff0b8d7bb.url(args, options),
    method: 'post',
})

storeResultcc0102561b1625b05755deaff0b8d7bb.definition = {
    methods: ["post"],
    url: '/api/games/{game}/result',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\GameController::storeResult
 * @see app/Http/Controllers/Api/GameController.php:138
 * @route '/api/games/{game}/result'
 */
storeResultcc0102561b1625b05755deaff0b8d7bb.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return storeResultcc0102561b1625b05755deaff0b8d7bb.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GameController::storeResult
 * @see app/Http/Controllers/Api/GameController.php:138
 * @route '/api/games/{game}/result'
 */
storeResultcc0102561b1625b05755deaff0b8d7bb.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeResultcc0102561b1625b05755deaff0b8d7bb.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\GameController::storeResult
 * @see app/Http/Controllers/Api/GameController.php:138
 * @route '/api/games/{game}/result'
 */
    const storeResultcc0102561b1625b05755deaff0b8d7bbForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeResultcc0102561b1625b05755deaff0b8d7bb.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\GameController::storeResult
 * @see app/Http/Controllers/Api/GameController.php:138
 * @route '/api/games/{game}/result'
 */
        storeResultcc0102561b1625b05755deaff0b8d7bbForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeResultcc0102561b1625b05755deaff0b8d7bb.url(args, options),
            method: 'post',
        })
    
    storeResultcc0102561b1625b05755deaff0b8d7bb.form = storeResultcc0102561b1625b05755deaff0b8d7bbForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\GameController::storeResult, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `storeResult['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const storeResult = {
    '/api/v1/games/{game}/result': storeResult953ebd5f6d48fda9b1a5845a85e7f585,
    '/api/games/{game}/result': storeResultcc0102561b1625b05755deaff0b8d7bb,
}

/**
* @see \App\Http\Controllers\Api\GameController::markHintUsed
 * @see app/Http/Controllers/Api/GameController.php:111
 * @route '/api/v1/games/{game}/hint-used'
 */
const markHintUsed0208a1c3450d63950d815f1c012c1a41 = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: markHintUsed0208a1c3450d63950d815f1c012c1a41.url(args, options),
    method: 'post',
})

markHintUsed0208a1c3450d63950d815f1c012c1a41.definition = {
    methods: ["post"],
    url: '/api/v1/games/{game}/hint-used',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\GameController::markHintUsed
 * @see app/Http/Controllers/Api/GameController.php:111
 * @route '/api/v1/games/{game}/hint-used'
 */
markHintUsed0208a1c3450d63950d815f1c012c1a41.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return markHintUsed0208a1c3450d63950d815f1c012c1a41.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GameController::markHintUsed
 * @see app/Http/Controllers/Api/GameController.php:111
 * @route '/api/v1/games/{game}/hint-used'
 */
markHintUsed0208a1c3450d63950d815f1c012c1a41.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: markHintUsed0208a1c3450d63950d815f1c012c1a41.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\GameController::markHintUsed
 * @see app/Http/Controllers/Api/GameController.php:111
 * @route '/api/v1/games/{game}/hint-used'
 */
    const markHintUsed0208a1c3450d63950d815f1c012c1a41Form = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: markHintUsed0208a1c3450d63950d815f1c012c1a41.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\GameController::markHintUsed
 * @see app/Http/Controllers/Api/GameController.php:111
 * @route '/api/v1/games/{game}/hint-used'
 */
        markHintUsed0208a1c3450d63950d815f1c012c1a41Form.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: markHintUsed0208a1c3450d63950d815f1c012c1a41.url(args, options),
            method: 'post',
        })
    
    markHintUsed0208a1c3450d63950d815f1c012c1a41.form = markHintUsed0208a1c3450d63950d815f1c012c1a41Form
    /**
* @see \App\Http\Controllers\Api\GameController::markHintUsed
 * @see app/Http/Controllers/Api/GameController.php:111
 * @route '/api/games/{game}/hint-used'
 */
const markHintUsed6598b731b71dc95caec24a212d65e10e = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: markHintUsed6598b731b71dc95caec24a212d65e10e.url(args, options),
    method: 'post',
})

markHintUsed6598b731b71dc95caec24a212d65e10e.definition = {
    methods: ["post"],
    url: '/api/games/{game}/hint-used',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\GameController::markHintUsed
 * @see app/Http/Controllers/Api/GameController.php:111
 * @route '/api/games/{game}/hint-used'
 */
markHintUsed6598b731b71dc95caec24a212d65e10e.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return markHintUsed6598b731b71dc95caec24a212d65e10e.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GameController::markHintUsed
 * @see app/Http/Controllers/Api/GameController.php:111
 * @route '/api/games/{game}/hint-used'
 */
markHintUsed6598b731b71dc95caec24a212d65e10e.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: markHintUsed6598b731b71dc95caec24a212d65e10e.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\GameController::markHintUsed
 * @see app/Http/Controllers/Api/GameController.php:111
 * @route '/api/games/{game}/hint-used'
 */
    const markHintUsed6598b731b71dc95caec24a212d65e10eForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: markHintUsed6598b731b71dc95caec24a212d65e10e.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\GameController::markHintUsed
 * @see app/Http/Controllers/Api/GameController.php:111
 * @route '/api/games/{game}/hint-used'
 */
        markHintUsed6598b731b71dc95caec24a212d65e10eForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: markHintUsed6598b731b71dc95caec24a212d65e10e.url(args, options),
            method: 'post',
        })
    
    markHintUsed6598b731b71dc95caec24a212d65e10e.form = markHintUsed6598b731b71dc95caec24a212d65e10eForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\GameController::markHintUsed, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `markHintUsed['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const markHintUsed = {
    '/api/v1/games/{game}/hint-used': markHintUsed0208a1c3450d63950d815f1c012c1a41,
    '/api/games/{game}/hint-used': markHintUsed6598b731b71dc95caec24a212d65e10e,
}

const GameController = { index, results, show, storeResult, markHintUsed }

export default GameController