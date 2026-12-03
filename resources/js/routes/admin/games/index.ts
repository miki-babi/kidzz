import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\GameController::bulk
 * @see app/Http/Controllers/Admin/GameController.php:174
 * @route '/admin/games/bulk'
 */
export const bulk = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulk.url(options),
    method: 'post',
})

bulk.definition = {
    methods: ["post"],
    url: '/admin/games/bulk',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\GameController::bulk
 * @see app/Http/Controllers/Admin/GameController.php:174
 * @route '/admin/games/bulk'
 */
bulk.url = (options?: RouteQueryOptions) => {
    return bulk.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GameController::bulk
 * @see app/Http/Controllers/Admin/GameController.php:174
 * @route '/admin/games/bulk'
 */
bulk.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulk.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\GameController::bulk
 * @see app/Http/Controllers/Admin/GameController.php:174
 * @route '/admin/games/bulk'
 */
    const bulkForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: bulk.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GameController::bulk
 * @see app/Http/Controllers/Admin/GameController.php:174
 * @route '/admin/games/bulk'
 */
        bulkForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: bulk.url(options),
            method: 'post',
        })
    
    bulk.form = bulkForm
/**
* @see \App\Http\Controllers\Admin\GameController::duplicate
 * @see app/Http/Controllers/Admin/GameController.php:225
 * @route '/admin/games/{game}/duplicate'
 */
export const duplicate = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: duplicate.url(args, options),
    method: 'post',
})

duplicate.definition = {
    methods: ["post"],
    url: '/admin/games/{game}/duplicate',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\GameController::duplicate
 * @see app/Http/Controllers/Admin/GameController.php:225
 * @route '/admin/games/{game}/duplicate'
 */
duplicate.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return duplicate.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GameController::duplicate
 * @see app/Http/Controllers/Admin/GameController.php:225
 * @route '/admin/games/{game}/duplicate'
 */
duplicate.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: duplicate.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\GameController::duplicate
 * @see app/Http/Controllers/Admin/GameController.php:225
 * @route '/admin/games/{game}/duplicate'
 */
    const duplicateForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: duplicate.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GameController::duplicate
 * @see app/Http/Controllers/Admin/GameController.php:225
 * @route '/admin/games/{game}/duplicate'
 */
        duplicateForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: duplicate.url(args, options),
            method: 'post',
        })
    
    duplicate.form = duplicateForm
/**
* @see \App\Http\Controllers\Admin\GameController::index
 * @see app/Http/Controllers/Admin/GameController.php:22
 * @route '/admin/games'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/games',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\GameController::index
 * @see app/Http/Controllers/Admin/GameController.php:22
 * @route '/admin/games'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GameController::index
 * @see app/Http/Controllers/Admin/GameController.php:22
 * @route '/admin/games'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GameController::index
 * @see app/Http/Controllers/Admin/GameController.php:22
 * @route '/admin/games'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GameController::index
 * @see app/Http/Controllers/Admin/GameController.php:22
 * @route '/admin/games'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GameController::index
 * @see app/Http/Controllers/Admin/GameController.php:22
 * @route '/admin/games'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GameController::index
 * @see app/Http/Controllers/Admin/GameController.php:22
 * @route '/admin/games'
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
* @see \App\Http\Controllers\Admin\GameController::create
 * @see app/Http/Controllers/Admin/GameController.php:118
 * @route '/admin/games/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/admin/games/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\GameController::create
 * @see app/Http/Controllers/Admin/GameController.php:118
 * @route '/admin/games/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GameController::create
 * @see app/Http/Controllers/Admin/GameController.php:118
 * @route '/admin/games/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GameController::create
 * @see app/Http/Controllers/Admin/GameController.php:118
 * @route '/admin/games/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GameController::create
 * @see app/Http/Controllers/Admin/GameController.php:118
 * @route '/admin/games/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GameController::create
 * @see app/Http/Controllers/Admin/GameController.php:118
 * @route '/admin/games/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GameController::create
 * @see app/Http/Controllers/Admin/GameController.php:118
 * @route '/admin/games/create'
 */
        createForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    create.form = createForm
/**
* @see \App\Http\Controllers\Admin\GameController::store
 * @see app/Http/Controllers/Admin/GameController.php:126
 * @route '/admin/games'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/games',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\GameController::store
 * @see app/Http/Controllers/Admin/GameController.php:126
 * @route '/admin/games'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GameController::store
 * @see app/Http/Controllers/Admin/GameController.php:126
 * @route '/admin/games'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\GameController::store
 * @see app/Http/Controllers/Admin/GameController.php:126
 * @route '/admin/games'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GameController::store
 * @see app/Http/Controllers/Admin/GameController.php:126
 * @route '/admin/games'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\GameController::edit
 * @see app/Http/Controllers/Admin/GameController.php:146
 * @route '/admin/games/{game}/edit'
 */
export const edit = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/games/{game}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\GameController::edit
 * @see app/Http/Controllers/Admin/GameController.php:146
 * @route '/admin/games/{game}/edit'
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
* @see \App\Http\Controllers\Admin\GameController::edit
 * @see app/Http/Controllers/Admin/GameController.php:146
 * @route '/admin/games/{game}/edit'
 */
edit.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GameController::edit
 * @see app/Http/Controllers/Admin/GameController.php:146
 * @route '/admin/games/{game}/edit'
 */
edit.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GameController::edit
 * @see app/Http/Controllers/Admin/GameController.php:146
 * @route '/admin/games/{game}/edit'
 */
    const editForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GameController::edit
 * @see app/Http/Controllers/Admin/GameController.php:146
 * @route '/admin/games/{game}/edit'
 */
        editForm.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GameController::edit
 * @see app/Http/Controllers/Admin/GameController.php:146
 * @route '/admin/games/{game}/edit'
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
* @see \App\Http\Controllers\Admin\GameController::update
 * @see app/Http/Controllers/Admin/GameController.php:154
 * @route '/admin/games/{game}'
 */
export const update = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put","patch"],
    url: '/admin/games/{game}',
} satisfies RouteDefinition<["put","patch"]>

/**
* @see \App\Http\Controllers\Admin\GameController::update
 * @see app/Http/Controllers/Admin/GameController.php:154
 * @route '/admin/games/{game}'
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
* @see \App\Http\Controllers\Admin\GameController::update
 * @see app/Http/Controllers/Admin/GameController.php:154
 * @route '/admin/games/{game}'
 */
update.put = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})
/**
* @see \App\Http\Controllers\Admin\GameController::update
 * @see app/Http/Controllers/Admin/GameController.php:154
 * @route '/admin/games/{game}'
 */
update.patch = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Admin\GameController::update
 * @see app/Http/Controllers/Admin/GameController.php:154
 * @route '/admin/games/{game}'
 */
    const updateForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GameController::update
 * @see app/Http/Controllers/Admin/GameController.php:154
 * @route '/admin/games/{game}'
 */
        updateForm.put = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
            /**
* @see \App\Http\Controllers\Admin\GameController::update
 * @see app/Http/Controllers/Admin/GameController.php:154
 * @route '/admin/games/{game}'
 */
        updateForm.patch = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\Admin\GameController::destroy
 * @see app/Http/Controllers/Admin/GameController.php:165
 * @route '/admin/games/{game}'
 */
export const destroy = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/admin/games/{game}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Admin\GameController::destroy
 * @see app/Http/Controllers/Admin/GameController.php:165
 * @route '/admin/games/{game}'
 */
destroy.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GameController::destroy
 * @see app/Http/Controllers/Admin/GameController.php:165
 * @route '/admin/games/{game}'
 */
destroy.delete = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Admin\GameController::destroy
 * @see app/Http/Controllers/Admin/GameController.php:165
 * @route '/admin/games/{game}'
 */
    const destroyForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GameController::destroy
 * @see app/Http/Controllers/Admin/GameController.php:165
 * @route '/admin/games/{game}'
 */
        destroyForm.delete = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const games = {
    bulk: Object.assign(bulk, bulk),
duplicate: Object.assign(duplicate, duplicate),
index: Object.assign(index, index),
create: Object.assign(create, create),
store: Object.assign(store, store),
edit: Object.assign(edit, edit),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
}

export default games