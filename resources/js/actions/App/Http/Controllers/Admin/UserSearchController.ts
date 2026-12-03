import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\UserSearchController::__invoke
 * @see app/Http/Controllers/Admin/UserSearchController.php:12
 * @route '/admin/users/search'
 */
const UserSearchController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: UserSearchController.url(options),
    method: 'get',
})

UserSearchController.definition = {
    methods: ["get","head"],
    url: '/admin/users/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\UserSearchController::__invoke
 * @see app/Http/Controllers/Admin/UserSearchController.php:12
 * @route '/admin/users/search'
 */
UserSearchController.url = (options?: RouteQueryOptions) => {
    return UserSearchController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\UserSearchController::__invoke
 * @see app/Http/Controllers/Admin/UserSearchController.php:12
 * @route '/admin/users/search'
 */
UserSearchController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: UserSearchController.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\UserSearchController::__invoke
 * @see app/Http/Controllers/Admin/UserSearchController.php:12
 * @route '/admin/users/search'
 */
UserSearchController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: UserSearchController.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\UserSearchController::__invoke
 * @see app/Http/Controllers/Admin/UserSearchController.php:12
 * @route '/admin/users/search'
 */
    const UserSearchControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: UserSearchController.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\UserSearchController::__invoke
 * @see app/Http/Controllers/Admin/UserSearchController.php:12
 * @route '/admin/users/search'
 */
        UserSearchControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: UserSearchController.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\UserSearchController::__invoke
 * @see app/Http/Controllers/Admin/UserSearchController.php:12
 * @route '/admin/users/search'
 */
        UserSearchControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: UserSearchController.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    UserSearchController.form = UserSearchControllerForm
export default UserSearchController