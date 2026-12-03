import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\AppAudioController::edit
 * @see app/Http/Controllers/Admin/AppAudioController.php:14
 * @route '/admin/app-audio'
 */
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/app-audio',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\AppAudioController::edit
 * @see app/Http/Controllers/Admin/AppAudioController.php:14
 * @route '/admin/app-audio'
 */
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\AppAudioController::edit
 * @see app/Http/Controllers/Admin/AppAudioController.php:14
 * @route '/admin/app-audio'
 */
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\AppAudioController::edit
 * @see app/Http/Controllers/Admin/AppAudioController.php:14
 * @route '/admin/app-audio'
 */
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\AppAudioController::edit
 * @see app/Http/Controllers/Admin/AppAudioController.php:14
 * @route '/admin/app-audio'
 */
    const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\AppAudioController::edit
 * @see app/Http/Controllers/Admin/AppAudioController.php:14
 * @route '/admin/app-audio'
 */
        editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\AppAudioController::edit
 * @see app/Http/Controllers/Admin/AppAudioController.php:14
 * @route '/admin/app-audio'
 */
        editForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    edit.form = editForm
/**
* @see \App\Http\Controllers\Admin\AppAudioController::update
 * @see app/Http/Controllers/Admin/AppAudioController.php:27
 * @route '/admin/app-audio'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/admin/app-audio',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\AppAudioController::update
 * @see app/Http/Controllers/Admin/AppAudioController.php:27
 * @route '/admin/app-audio'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\AppAudioController::update
 * @see app/Http/Controllers/Admin/AppAudioController.php:27
 * @route '/admin/app-audio'
 */
update.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Admin\AppAudioController::update
 * @see app/Http/Controllers/Admin/AppAudioController.php:27
 * @route '/admin/app-audio'
 */
    const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\AppAudioController::update
 * @see app/Http/Controllers/Admin/AppAudioController.php:27
 * @route '/admin/app-audio'
 */
        updateForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const appAudio = {
    edit: Object.assign(edit, edit),
update: Object.assign(update, update),
}

export default appAudio