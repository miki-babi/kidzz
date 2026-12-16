import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Shading\ShadingBuilderController::edit
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:16
 * @route '/game-builder/shading/{game}'
 */
export const edit = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/game-builder/shading/{game}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Shading\ShadingBuilderController::edit
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:16
 * @route '/game-builder/shading/{game}'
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
* @see \App\Http\Controllers\Shading\ShadingBuilderController::edit
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:16
 * @route '/game-builder/shading/{game}'
 */
edit.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Shading\ShadingBuilderController::edit
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:16
 * @route '/game-builder/shading/{game}'
 */
edit.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingBuilderController::edit
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:16
 * @route '/game-builder/shading/{game}'
 */
    const editForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingBuilderController::edit
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:16
 * @route '/game-builder/shading/{game}'
 */
        editForm.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Shading\ShadingBuilderController::edit
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:16
 * @route '/game-builder/shading/{game}'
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
* @see \App\Http\Controllers\Shading\ShadingBuilderController::preview
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:29
 * @route '/game-builder/shading/{game}/preview'
 */
export const preview = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: preview.url(args, options),
    method: 'get',
})

preview.definition = {
    methods: ["get","head"],
    url: '/game-builder/shading/{game}/preview',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Shading\ShadingBuilderController::preview
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:29
 * @route '/game-builder/shading/{game}/preview'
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
* @see \App\Http\Controllers\Shading\ShadingBuilderController::preview
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:29
 * @route '/game-builder/shading/{game}/preview'
 */
preview.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: preview.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Shading\ShadingBuilderController::preview
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:29
 * @route '/game-builder/shading/{game}/preview'
 */
preview.head = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: preview.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingBuilderController::preview
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:29
 * @route '/game-builder/shading/{game}/preview'
 */
    const previewForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: preview.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingBuilderController::preview
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:29
 * @route '/game-builder/shading/{game}/preview'
 */
        previewForm.get = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: preview.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Shading\ShadingBuilderController::preview
 * @see app/Http/Controllers/Shading/ShadingBuilderController.php:29
 * @route '/game-builder/shading/{game}/preview'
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
/**
* @see \App\Http\Controllers\Shading\ShadingArtworkController::artwork
 * @see app/Http/Controllers/Shading/ShadingArtworkController.php:14
 * @route '/game-builder/shading/{game}/artwork'
 */
export const artwork = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: artwork.url(args, options),
    method: 'post',
})

artwork.definition = {
    methods: ["post"],
    url: '/game-builder/shading/{game}/artwork',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingArtworkController::artwork
 * @see app/Http/Controllers/Shading/ShadingArtworkController.php:14
 * @route '/game-builder/shading/{game}/artwork'
 */
artwork.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return artwork.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingArtworkController::artwork
 * @see app/Http/Controllers/Shading/ShadingArtworkController.php:14
 * @route '/game-builder/shading/{game}/artwork'
 */
artwork.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: artwork.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingArtworkController::artwork
 * @see app/Http/Controllers/Shading/ShadingArtworkController.php:14
 * @route '/game-builder/shading/{game}/artwork'
 */
    const artworkForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: artwork.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingArtworkController::artwork
 * @see app/Http/Controllers/Shading/ShadingArtworkController.php:14
 * @route '/game-builder/shading/{game}/artwork'
 */
        artworkForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: artwork.url(args, options),
            method: 'post',
        })
    
    artwork.form = artworkForm
/**
* @see \App\Http\Controllers\Shading\ShadingReferenceController::reference
 * @see app/Http/Controllers/Shading/ShadingReferenceController.php:14
 * @route '/game-builder/shading/{game}/reference'
 */
export const reference = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reference.url(args, options),
    method: 'post',
})

reference.definition = {
    methods: ["post"],
    url: '/game-builder/shading/{game}/reference',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingReferenceController::reference
 * @see app/Http/Controllers/Shading/ShadingReferenceController.php:14
 * @route '/game-builder/shading/{game}/reference'
 */
reference.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return reference.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingReferenceController::reference
 * @see app/Http/Controllers/Shading/ShadingReferenceController.php:14
 * @route '/game-builder/shading/{game}/reference'
 */
reference.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reference.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingReferenceController::reference
 * @see app/Http/Controllers/Shading/ShadingReferenceController.php:14
 * @route '/game-builder/shading/{game}/reference'
 */
    const referenceForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: reference.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingReferenceController::reference
 * @see app/Http/Controllers/Shading/ShadingReferenceController.php:14
 * @route '/game-builder/shading/{game}/reference'
 */
        referenceForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: reference.url(args, options),
            method: 'post',
        })
    
    reference.form = referenceForm
/**
* @see \App\Http\Controllers\Shading\ShadingVoiceController::voice
 * @see app/Http/Controllers/Shading/ShadingVoiceController.php:14
 * @route '/game-builder/shading/{game}/voice'
 */
export const voice = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: voice.url(args, options),
    method: 'post',
})

voice.definition = {
    methods: ["post"],
    url: '/game-builder/shading/{game}/voice',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingVoiceController::voice
 * @see app/Http/Controllers/Shading/ShadingVoiceController.php:14
 * @route '/game-builder/shading/{game}/voice'
 */
voice.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return voice.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingVoiceController::voice
 * @see app/Http/Controllers/Shading/ShadingVoiceController.php:14
 * @route '/game-builder/shading/{game}/voice'
 */
voice.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: voice.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingVoiceController::voice
 * @see app/Http/Controllers/Shading/ShadingVoiceController.php:14
 * @route '/game-builder/shading/{game}/voice'
 */
    const voiceForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: voice.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingVoiceController::voice
 * @see app/Http/Controllers/Shading/ShadingVoiceController.php:14
 * @route '/game-builder/shading/{game}/voice'
 */
        voiceForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: voice.url(args, options),
            method: 'post',
        })
    
    voice.form = voiceForm
/**
* @see \App\Http\Controllers\Shading\ShadingDraftController::draft
 * @see app/Http/Controllers/Shading/ShadingDraftController.php:14
 * @route '/game-builder/shading/{game}/draft'
 */
export const draft = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: draft.url(args, options),
    method: 'post',
})

draft.definition = {
    methods: ["post"],
    url: '/game-builder/shading/{game}/draft',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingDraftController::draft
 * @see app/Http/Controllers/Shading/ShadingDraftController.php:14
 * @route '/game-builder/shading/{game}/draft'
 */
draft.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return draft.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingDraftController::draft
 * @see app/Http/Controllers/Shading/ShadingDraftController.php:14
 * @route '/game-builder/shading/{game}/draft'
 */
draft.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: draft.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingDraftController::draft
 * @see app/Http/Controllers/Shading/ShadingDraftController.php:14
 * @route '/game-builder/shading/{game}/draft'
 */
    const draftForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: draft.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingDraftController::draft
 * @see app/Http/Controllers/Shading/ShadingDraftController.php:14
 * @route '/game-builder/shading/{game}/draft'
 */
        draftForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: draft.url(args, options),
            method: 'post',
        })
    
    draft.form = draftForm
/**
* @see \App\Http\Controllers\Shading\ShadingPublishController::publish
 * @see app/Http/Controllers/Shading/ShadingPublishController.php:14
 * @route '/game-builder/shading/{game}/publish'
 */
export const publish = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publish.url(args, options),
    method: 'post',
})

publish.definition = {
    methods: ["post"],
    url: '/game-builder/shading/{game}/publish',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Shading\ShadingPublishController::publish
 * @see app/Http/Controllers/Shading/ShadingPublishController.php:14
 * @route '/game-builder/shading/{game}/publish'
 */
publish.url = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions) => {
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

    return publish.definition.url
            .replace('{game}', parsedArgs.game.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Shading\ShadingPublishController::publish
 * @see app/Http/Controllers/Shading/ShadingPublishController.php:14
 * @route '/game-builder/shading/{game}/publish'
 */
publish.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publish.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Shading\ShadingPublishController::publish
 * @see app/Http/Controllers/Shading/ShadingPublishController.php:14
 * @route '/game-builder/shading/{game}/publish'
 */
    const publishForm = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: publish.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Shading\ShadingPublishController::publish
 * @see app/Http/Controllers/Shading/ShadingPublishController.php:14
 * @route '/game-builder/shading/{game}/publish'
 */
        publishForm.post = (args: { game: string | number | { routePath: string | number } } | [game: string | number | { routePath: string | number } ] | string | number | { routePath: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: publish.url(args, options),
            method: 'post',
        })
    
    publish.form = publishForm
const builder = {
    edit: Object.assign(edit, edit),
preview: Object.assign(preview, preview),
artwork: Object.assign(artwork, artwork),
reference: Object.assign(reference, reference),
voice: Object.assign(voice, voice),
draft: Object.assign(draft, draft),
publish: Object.assign(publish, publish),
}

export default builder