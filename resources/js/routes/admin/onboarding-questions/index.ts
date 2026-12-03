import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::index
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:21
 * @route '/admin/onboarding-questions'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/onboarding-questions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::index
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:21
 * @route '/admin/onboarding-questions'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::index
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:21
 * @route '/admin/onboarding-questions'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::index
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:21
 * @route '/admin/onboarding-questions'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::index
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:21
 * @route '/admin/onboarding-questions'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::index
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:21
 * @route '/admin/onboarding-questions'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::index
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:21
 * @route '/admin/onboarding-questions'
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
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::create
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:65
 * @route '/admin/onboarding-questions/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/admin/onboarding-questions/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::create
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:65
 * @route '/admin/onboarding-questions/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::create
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:65
 * @route '/admin/onboarding-questions/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::create
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:65
 * @route '/admin/onboarding-questions/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::create
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:65
 * @route '/admin/onboarding-questions/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::create
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:65
 * @route '/admin/onboarding-questions/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::create
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:65
 * @route '/admin/onboarding-questions/create'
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
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::store
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:73
 * @route '/admin/onboarding-questions'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/onboarding-questions',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::store
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:73
 * @route '/admin/onboarding-questions'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::store
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:73
 * @route '/admin/onboarding-questions'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::store
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:73
 * @route '/admin/onboarding-questions'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::store
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:73
 * @route '/admin/onboarding-questions'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::edit
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:100
 * @route '/admin/onboarding-questions/{onboardingQuestion}/edit'
 */
export const edit = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/onboarding-questions/{onboardingQuestion}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::edit
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:100
 * @route '/admin/onboarding-questions/{onboardingQuestion}/edit'
 */
edit.url = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { onboardingQuestion: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { onboardingQuestion: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    onboardingQuestion: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        onboardingQuestion: typeof args.onboardingQuestion === 'object'
                ? args.onboardingQuestion.id
                : args.onboardingQuestion,
                }

    return edit.definition.url
            .replace('{onboardingQuestion}', parsedArgs.onboardingQuestion.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::edit
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:100
 * @route '/admin/onboarding-questions/{onboardingQuestion}/edit'
 */
edit.get = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::edit
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:100
 * @route '/admin/onboarding-questions/{onboardingQuestion}/edit'
 */
edit.head = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::edit
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:100
 * @route '/admin/onboarding-questions/{onboardingQuestion}/edit'
 */
    const editForm = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::edit
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:100
 * @route '/admin/onboarding-questions/{onboardingQuestion}/edit'
 */
        editForm.get = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::edit
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:100
 * @route '/admin/onboarding-questions/{onboardingQuestion}/edit'
 */
        editForm.head = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::update
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:141
 * @route '/admin/onboarding-questions/{onboardingQuestion}'
 */
export const update = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put","patch"],
    url: '/admin/onboarding-questions/{onboardingQuestion}',
} satisfies RouteDefinition<["put","patch"]>

/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::update
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:141
 * @route '/admin/onboarding-questions/{onboardingQuestion}'
 */
update.url = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { onboardingQuestion: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { onboardingQuestion: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    onboardingQuestion: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        onboardingQuestion: typeof args.onboardingQuestion === 'object'
                ? args.onboardingQuestion.id
                : args.onboardingQuestion,
                }

    return update.definition.url
            .replace('{onboardingQuestion}', parsedArgs.onboardingQuestion.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::update
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:141
 * @route '/admin/onboarding-questions/{onboardingQuestion}'
 */
update.put = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})
/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::update
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:141
 * @route '/admin/onboarding-questions/{onboardingQuestion}'
 */
update.patch = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::update
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:141
 * @route '/admin/onboarding-questions/{onboardingQuestion}'
 */
    const updateForm = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::update
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:141
 * @route '/admin/onboarding-questions/{onboardingQuestion}'
 */
        updateForm.put = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
            /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::update
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:141
 * @route '/admin/onboarding-questions/{onboardingQuestion}'
 */
        updateForm.patch = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::destroy
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:169
 * @route '/admin/onboarding-questions/{onboardingQuestion}'
 */
export const destroy = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/admin/onboarding-questions/{onboardingQuestion}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::destroy
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:169
 * @route '/admin/onboarding-questions/{onboardingQuestion}'
 */
destroy.url = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { onboardingQuestion: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { onboardingQuestion: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    onboardingQuestion: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        onboardingQuestion: typeof args.onboardingQuestion === 'object'
                ? args.onboardingQuestion.id
                : args.onboardingQuestion,
                }

    return destroy.definition.url
            .replace('{onboardingQuestion}', parsedArgs.onboardingQuestion.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::destroy
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:169
 * @route '/admin/onboarding-questions/{onboardingQuestion}'
 */
destroy.delete = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::destroy
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:169
 * @route '/admin/onboarding-questions/{onboardingQuestion}'
 */
    const destroyForm = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\OnboardingQuestionController::destroy
 * @see app/Http/Controllers/Admin/OnboardingQuestionController.php:169
 * @route '/admin/onboarding-questions/{onboardingQuestion}'
 */
        destroyForm.delete = (args: { onboardingQuestion: string | number | { id: string | number } } | [onboardingQuestion: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const onboardingQuestions = {
    index: Object.assign(index, index),
create: Object.assign(create, create),
store: Object.assign(store, store),
edit: Object.assign(edit, edit),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
}

export default onboardingQuestions