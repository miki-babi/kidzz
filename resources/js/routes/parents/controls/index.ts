import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\ParentalControlsController::edit
 * @see app/Http/Controllers/ParentalControlsController.php:17
 * @route '/parents/controls'
 */
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/parents/controls',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ParentalControlsController::edit
 * @see app/Http/Controllers/ParentalControlsController.php:17
 * @route '/parents/controls'
 */
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ParentalControlsController::edit
 * @see app/Http/Controllers/ParentalControlsController.php:17
 * @route '/parents/controls'
 */
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ParentalControlsController::edit
 * @see app/Http/Controllers/ParentalControlsController.php:17
 * @route '/parents/controls'
 */
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ParentalControlsController::edit
 * @see app/Http/Controllers/ParentalControlsController.php:17
 * @route '/parents/controls'
 */
    const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ParentalControlsController::edit
 * @see app/Http/Controllers/ParentalControlsController.php:17
 * @route '/parents/controls'
 */
        editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ParentalControlsController::edit
 * @see app/Http/Controllers/ParentalControlsController.php:17
 * @route '/parents/controls'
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
* @see \App\Http\Controllers\ParentalControlsController::update
 * @see app/Http/Controllers/ParentalControlsController.php:22
 * @route '/parents/controls'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/parents/controls',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\ParentalControlsController::update
 * @see app/Http/Controllers/ParentalControlsController.php:22
 * @route '/parents/controls'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ParentalControlsController::update
 * @see app/Http/Controllers/ParentalControlsController.php:22
 * @route '/parents/controls'
 */
update.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\ParentalControlsController::update
 * @see app/Http/Controllers/ParentalControlsController.php:22
 * @route '/parents/controls'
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
* @see \App\Http\Controllers\ParentalControlsController::update
 * @see app/Http/Controllers/ParentalControlsController.php:22
 * @route '/parents/controls'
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
const controls = {
    edit: Object.assign(edit, edit),
update: Object.assign(update, update),
}

export default controls