import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\AdminUploadController::store
 * @see app/Http/Controllers/Admin/AdminUploadController.php:12
 * @route '/admin/uploads'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/uploads',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\AdminUploadController::store
 * @see app/Http/Controllers/Admin/AdminUploadController.php:12
 * @route '/admin/uploads'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\AdminUploadController::store
 * @see app/Http/Controllers/Admin/AdminUploadController.php:12
 * @route '/admin/uploads'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\AdminUploadController::store
 * @see app/Http/Controllers/Admin/AdminUploadController.php:12
 * @route '/admin/uploads'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\AdminUploadController::store
 * @see app/Http/Controllers/Admin/AdminUploadController.php:12
 * @route '/admin/uploads'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const AdminUploadController = { store }

export default AdminUploadController