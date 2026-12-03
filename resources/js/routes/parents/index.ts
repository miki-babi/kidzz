import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import controls from './controls'
/**
* @see \App\Http\Controllers\ParentsController::index
 * @see app/Http/Controllers/ParentsController.php:15
 * @route '/parents'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/parents',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ParentsController::index
 * @see app/Http/Controllers/ParentsController.php:15
 * @route '/parents'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ParentsController::index
 * @see app/Http/Controllers/ParentsController.php:15
 * @route '/parents'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ParentsController::index
 * @see app/Http/Controllers/ParentsController.php:15
 * @route '/parents'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ParentsController::index
 * @see app/Http/Controllers/ParentsController.php:15
 * @route '/parents'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ParentsController::index
 * @see app/Http/Controllers/ParentsController.php:15
 * @route '/parents'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ParentsController::index
 * @see app/Http/Controllers/ParentsController.php:15
 * @route '/parents'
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
const parents = {
    index: Object.assign(index, index),
controls: Object.assign(controls, controls),
}

export default parents