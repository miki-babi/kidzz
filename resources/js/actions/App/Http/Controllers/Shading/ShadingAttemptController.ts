import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/api/v1/games/{game}/shading-attempts'
 */
const storef68d2ea772e978c16d78837baa75aa7c = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storef68d2ea772e978c16d78837baa75aa7c.url(args, options),
    method: 'post',
})

storef68d2ea772e978c16d78837baa75aa7c.definition = {
    methods: ["post"],
    url: '/api/v1/games/{game}/shading-attempts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/api/v1/games/{game}/shading-attempts'
 */
storef68d2ea772e978c16d78837baa75aa7c.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return storef68d2ea772e978c16d78837baa75aa7c.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/api/v1/games/{game}/shading-attempts'
 */
storef68d2ea772e978c16d78837baa75aa7c.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storef68d2ea772e978c16d78837baa75aa7c.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/api/v1/games/{game}/shading-attempts'
 */
    const storef68d2ea772e978c16d78837baa75aa7cForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storef68d2ea772e978c16d78837baa75aa7c.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/api/v1/games/{game}/shading-attempts'
 */
        storef68d2ea772e978c16d78837baa75aa7cForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storef68d2ea772e978c16d78837baa75aa7c.url(args, options),
            method: 'post',
        })
    
    storef68d2ea772e978c16d78837baa75aa7c.form = storef68d2ea772e978c16d78837baa75aa7cForm
    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/games/{game}/shading-attempts'
 */
const store8850fe5f6c8f6ddf3f18285ac3d03f89 = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store8850fe5f6c8f6ddf3f18285ac3d03f89.url(args, options),
    method: 'post',
})

store8850fe5f6c8f6ddf3f18285ac3d03f89.definition = {
    methods: ["post"],
    url: '/games/{game}/shading-attempts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/games/{game}/shading-attempts'
 */
store8850fe5f6c8f6ddf3f18285ac3d03f89.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return store8850fe5f6c8f6ddf3f18285ac3d03f89.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/games/{game}/shading-attempts'
 */
store8850fe5f6c8f6ddf3f18285ac3d03f89.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store8850fe5f6c8f6ddf3f18285ac3d03f89.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/games/{game}/shading-attempts'
 */
    const store8850fe5f6c8f6ddf3f18285ac3d03f89Form = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store8850fe5f6c8f6ddf3f18285ac3d03f89.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/games/{game}/shading-attempts'
 */
        store8850fe5f6c8f6ddf3f18285ac3d03f89Form.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store8850fe5f6c8f6ddf3f18285ac3d03f89.url(args, options),
            method: 'post',
        })
    
    store8850fe5f6c8f6ddf3f18285ac3d03f89.form = store8850fe5f6c8f6ddf3f18285ac3d03f89Form
    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/api/games/{game}/shading-attempts'
 */
const store806cf15b89cc132b5bd8fe488ed171e9 = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store806cf15b89cc132b5bd8fe488ed171e9.url(args, options),
    method: 'post',
})

store806cf15b89cc132b5bd8fe488ed171e9.definition = {
    methods: ["post"],
    url: '/api/games/{game}/shading-attempts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/api/games/{game}/shading-attempts'
 */
store806cf15b89cc132b5bd8fe488ed171e9.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return store806cf15b89cc132b5bd8fe488ed171e9.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/api/games/{game}/shading-attempts'
 */
store806cf15b89cc132b5bd8fe488ed171e9.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store806cf15b89cc132b5bd8fe488ed171e9.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/api/games/{game}/shading-attempts'
 */
    const store806cf15b89cc132b5bd8fe488ed171e9Form = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store806cf15b89cc132b5bd8fe488ed171e9.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::store
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:23
 * @route '/api/games/{game}/shading-attempts'
 */
        store806cf15b89cc132b5bd8fe488ed171e9Form.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store806cf15b89cc132b5bd8fe488ed171e9.url(args, options),
            method: 'post',
        })
    
    store806cf15b89cc132b5bd8fe488ed171e9.form = store806cf15b89cc132b5bd8fe488ed171e9Form

/**
* Multiple routes resolve to \App\Http\Controllers\Shading\ShadingAttemptController::store, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `store['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const store = {
    '/api/v1/games/{game}/shading-attempts': storef68d2ea772e978c16d78837baa75aa7c,
    '/games/{game}/shading-attempts': store8850fe5f6c8f6ddf3f18285ac3d03f89,
    '/api/games/{game}/shading-attempts': store806cf15b89cc132b5bd8fe488ed171e9,
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/api/v1/games/{game}/shading-attempts/{attempt}/checks'
 */
const storeCheck9bece7d743c50eb9ede0e500d05a6d77 = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCheck9bece7d743c50eb9ede0e500d05a6d77.url(args, options),
    method: 'post',
})

storeCheck9bece7d743c50eb9ede0e500d05a6d77.definition = {
    methods: ["post"],
    url: '/api/v1/games/{game}/shading-attempts/{attempt}/checks',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/api/v1/games/{game}/shading-attempts/{attempt}/checks'
 */
storeCheck9bece7d743c50eb9ede0e500d05a6d77.url = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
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

    return storeCheck9bece7d743c50eb9ede0e500d05a6d77.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace('{attempt}', parsedArgs.attempt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/api/v1/games/{game}/shading-attempts/{attempt}/checks'
 */
storeCheck9bece7d743c50eb9ede0e500d05a6d77.post = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCheck9bece7d743c50eb9ede0e500d05a6d77.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/api/v1/games/{game}/shading-attempts/{attempt}/checks'
 */
    const storeCheck9bece7d743c50eb9ede0e500d05a6d77Form = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeCheck9bece7d743c50eb9ede0e500d05a6d77.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/api/v1/games/{game}/shading-attempts/{attempt}/checks'
 */
        storeCheck9bece7d743c50eb9ede0e500d05a6d77Form.post = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeCheck9bece7d743c50eb9ede0e500d05a6d77.url(args, options),
            method: 'post',
        })
    
    storeCheck9bece7d743c50eb9ede0e500d05a6d77.form = storeCheck9bece7d743c50eb9ede0e500d05a6d77Form
    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/games/{game}/shading-attempts/{attempt}/checks'
 */
const storeCheck86ef8278e003f57cf1147fdd3b6afb45 = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCheck86ef8278e003f57cf1147fdd3b6afb45.url(args, options),
    method: 'post',
})

storeCheck86ef8278e003f57cf1147fdd3b6afb45.definition = {
    methods: ["post"],
    url: '/games/{game}/shading-attempts/{attempt}/checks',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/games/{game}/shading-attempts/{attempt}/checks'
 */
storeCheck86ef8278e003f57cf1147fdd3b6afb45.url = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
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

    return storeCheck86ef8278e003f57cf1147fdd3b6afb45.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace('{attempt}', parsedArgs.attempt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/games/{game}/shading-attempts/{attempt}/checks'
 */
storeCheck86ef8278e003f57cf1147fdd3b6afb45.post = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCheck86ef8278e003f57cf1147fdd3b6afb45.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/games/{game}/shading-attempts/{attempt}/checks'
 */
    const storeCheck86ef8278e003f57cf1147fdd3b6afb45Form = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeCheck86ef8278e003f57cf1147fdd3b6afb45.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/games/{game}/shading-attempts/{attempt}/checks'
 */
        storeCheck86ef8278e003f57cf1147fdd3b6afb45Form.post = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeCheck86ef8278e003f57cf1147fdd3b6afb45.url(args, options),
            method: 'post',
        })
    
    storeCheck86ef8278e003f57cf1147fdd3b6afb45.form = storeCheck86ef8278e003f57cf1147fdd3b6afb45Form
    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/api/games/{game}/shading-attempts/{attempt}/checks'
 */
const storeCheck280a586d4536f6990ac9660b68578c06 = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCheck280a586d4536f6990ac9660b68578c06.url(args, options),
    method: 'post',
})

storeCheck280a586d4536f6990ac9660b68578c06.definition = {
    methods: ["post"],
    url: '/api/games/{game}/shading-attempts/{attempt}/checks',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/api/games/{game}/shading-attempts/{attempt}/checks'
 */
storeCheck280a586d4536f6990ac9660b68578c06.url = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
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

    return storeCheck280a586d4536f6990ac9660b68578c06.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace('{attempt}', parsedArgs.attempt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/api/games/{game}/shading-attempts/{attempt}/checks'
 */
storeCheck280a586d4536f6990ac9660b68578c06.post = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCheck280a586d4536f6990ac9660b68578c06.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/api/games/{game}/shading-attempts/{attempt}/checks'
 */
    const storeCheck280a586d4536f6990ac9660b68578c06Form = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeCheck280a586d4536f6990ac9660b68578c06.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:40
 * @route '/api/games/{game}/shading-attempts/{attempt}/checks'
 */
        storeCheck280a586d4536f6990ac9660b68578c06Form.post = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeCheck280a586d4536f6990ac9660b68578c06.url(args, options),
            method: 'post',
        })
    
    storeCheck280a586d4536f6990ac9660b68578c06.form = storeCheck280a586d4536f6990ac9660b68578c06Form

/**
* Multiple routes resolve to \App\Http\Controllers\Shading\ShadingAttemptController::storeCheck, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `storeCheck['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const storeCheck = {
    '/api/v1/games/{game}/shading-attempts/{attempt}/checks': storeCheck9bece7d743c50eb9ede0e500d05a6d77,
    '/games/{game}/shading-attempts/{attempt}/checks': storeCheck86ef8278e003f57cf1147fdd3b6afb45,
    '/api/games/{game}/shading-attempts/{attempt}/checks': storeCheck280a586d4536f6990ac9660b68578c06,
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/api/v1/games/{game}/shading-attempts/{attempt}/abandon'
 */
const abandonb85739871583fbc07b49745980ccb8f4 = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: abandonb85739871583fbc07b49745980ccb8f4.url(args, options),
    method: 'patch',
})

abandonb85739871583fbc07b49745980ccb8f4.definition = {
    methods: ["patch"],
    url: '/api/v1/games/{game}/shading-attempts/{attempt}/abandon',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/api/v1/games/{game}/shading-attempts/{attempt}/abandon'
 */
abandonb85739871583fbc07b49745980ccb8f4.url = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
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

    return abandonb85739871583fbc07b49745980ccb8f4.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace('{attempt}', parsedArgs.attempt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/api/v1/games/{game}/shading-attempts/{attempt}/abandon'
 */
abandonb85739871583fbc07b49745980ccb8f4.patch = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: abandonb85739871583fbc07b49745980ccb8f4.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/api/v1/games/{game}/shading-attempts/{attempt}/abandon'
 */
    const abandonb85739871583fbc07b49745980ccb8f4Form = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: abandonb85739871583fbc07b49745980ccb8f4.url(args, {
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
 * @route '/api/v1/games/{game}/shading-attempts/{attempt}/abandon'
 */
        abandonb85739871583fbc07b49745980ccb8f4Form.patch = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: abandonb85739871583fbc07b49745980ccb8f4.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    abandonb85739871583fbc07b49745980ccb8f4.form = abandonb85739871583fbc07b49745980ccb8f4Form
    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/games/{game}/shading-attempts/{attempt}/abandon'
 */
const abandonb482d9a958d3210b5ede213f07337121 = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: abandonb482d9a958d3210b5ede213f07337121.url(args, options),
    method: 'patch',
})

abandonb482d9a958d3210b5ede213f07337121.definition = {
    methods: ["patch"],
    url: '/games/{game}/shading-attempts/{attempt}/abandon',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/games/{game}/shading-attempts/{attempt}/abandon'
 */
abandonb482d9a958d3210b5ede213f07337121.url = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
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

    return abandonb482d9a958d3210b5ede213f07337121.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace('{attempt}', parsedArgs.attempt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/games/{game}/shading-attempts/{attempt}/abandon'
 */
abandonb482d9a958d3210b5ede213f07337121.patch = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: abandonb482d9a958d3210b5ede213f07337121.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/games/{game}/shading-attempts/{attempt}/abandon'
 */
    const abandonb482d9a958d3210b5ede213f07337121Form = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: abandonb482d9a958d3210b5ede213f07337121.url(args, {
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
        abandonb482d9a958d3210b5ede213f07337121Form.patch = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: abandonb482d9a958d3210b5ede213f07337121.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    abandonb482d9a958d3210b5ede213f07337121.form = abandonb482d9a958d3210b5ede213f07337121Form
    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/api/games/{game}/shading-attempts/{attempt}/abandon'
 */
const abandone45abfcf7111a8c1d5f08695e28af165 = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: abandone45abfcf7111a8c1d5f08695e28af165.url(args, options),
    method: 'patch',
})

abandone45abfcf7111a8c1d5f08695e28af165.definition = {
    methods: ["patch"],
    url: '/api/games/{game}/shading-attempts/{attempt}/abandon',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/api/games/{game}/shading-attempts/{attempt}/abandon'
 */
abandone45abfcf7111a8c1d5f08695e28af165.url = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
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

    return abandone45abfcf7111a8c1d5f08695e28af165.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace('{attempt}', parsedArgs.attempt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/api/games/{game}/shading-attempts/{attempt}/abandon'
 */
abandone45abfcf7111a8c1d5f08695e28af165.patch = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: abandone45abfcf7111a8c1d5f08695e28af165.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingAttemptController::abandon
 * @see app/Http/Controllers/Shading/ShadingAttemptController.php:68
 * @route '/api/games/{game}/shading-attempts/{attempt}/abandon'
 */
    const abandone45abfcf7111a8c1d5f08695e28af165Form = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: abandone45abfcf7111a8c1d5f08695e28af165.url(args, {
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
 * @route '/api/games/{game}/shading-attempts/{attempt}/abandon'
 */
        abandone45abfcf7111a8c1d5f08695e28af165Form.patch = (args: { game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } } | [game: string | number | { routePath: string | number }, attempt: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: abandone45abfcf7111a8c1d5f08695e28af165.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    abandone45abfcf7111a8c1d5f08695e28af165.form = abandone45abfcf7111a8c1d5f08695e28af165Form

/**
* Multiple routes resolve to \App\Http\Controllers\Shading\ShadingAttemptController::abandon, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `abandon['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const abandon = {
    '/api/v1/games/{game}/shading-attempts/{attempt}/abandon': abandonb85739871583fbc07b49745980ccb8f4,
    '/games/{game}/shading-attempts/{attempt}/abandon': abandonb482d9a958d3210b5ede213f07337121,
    '/api/games/{game}/shading-attempts/{attempt}/abandon': abandone45abfcf7111a8c1d5f08695e28af165,
}

const ShadingAttemptController = { store, storeCheck, abandon }

export default ShadingAttemptController