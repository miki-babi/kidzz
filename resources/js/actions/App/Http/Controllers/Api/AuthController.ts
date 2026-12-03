import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\AuthController::login
 * @see app/Http/Controllers/Api/AuthController.php:65
 * @route '/api/v1/auth/login'
 */
const loginf08cf5b8e17f0259f48ac6f91cb5fd93 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: loginf08cf5b8e17f0259f48ac6f91cb5fd93.url(options),
    method: 'post',
})

loginf08cf5b8e17f0259f48ac6f91cb5fd93.definition = {
    methods: ["post"],
    url: '/api/v1/auth/login',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::login
 * @see app/Http/Controllers/Api/AuthController.php:65
 * @route '/api/v1/auth/login'
 */
loginf08cf5b8e17f0259f48ac6f91cb5fd93.url = (options?: RouteQueryOptions) => {
    return loginf08cf5b8e17f0259f48ac6f91cb5fd93.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::login
 * @see app/Http/Controllers/Api/AuthController.php:65
 * @route '/api/v1/auth/login'
 */
loginf08cf5b8e17f0259f48ac6f91cb5fd93.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: loginf08cf5b8e17f0259f48ac6f91cb5fd93.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::login
 * @see app/Http/Controllers/Api/AuthController.php:65
 * @route '/api/v1/auth/login'
 */
    const loginf08cf5b8e17f0259f48ac6f91cb5fd93Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: loginf08cf5b8e17f0259f48ac6f91cb5fd93.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::login
 * @see app/Http/Controllers/Api/AuthController.php:65
 * @route '/api/v1/auth/login'
 */
        loginf08cf5b8e17f0259f48ac6f91cb5fd93Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: loginf08cf5b8e17f0259f48ac6f91cb5fd93.url(options),
            method: 'post',
        })
    
    loginf08cf5b8e17f0259f48ac6f91cb5fd93.form = loginf08cf5b8e17f0259f48ac6f91cb5fd93Form
    /**
* @see \App\Http\Controllers\Api\AuthController::login
 * @see app/Http/Controllers/Api/AuthController.php:65
 * @route '/api/auth/login'
 */
const login5896f8980de89c6267eebea1c6ada80b = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: login5896f8980de89c6267eebea1c6ada80b.url(options),
    method: 'post',
})

login5896f8980de89c6267eebea1c6ada80b.definition = {
    methods: ["post"],
    url: '/api/auth/login',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::login
 * @see app/Http/Controllers/Api/AuthController.php:65
 * @route '/api/auth/login'
 */
login5896f8980de89c6267eebea1c6ada80b.url = (options?: RouteQueryOptions) => {
    return login5896f8980de89c6267eebea1c6ada80b.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::login
 * @see app/Http/Controllers/Api/AuthController.php:65
 * @route '/api/auth/login'
 */
login5896f8980de89c6267eebea1c6ada80b.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: login5896f8980de89c6267eebea1c6ada80b.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::login
 * @see app/Http/Controllers/Api/AuthController.php:65
 * @route '/api/auth/login'
 */
    const login5896f8980de89c6267eebea1c6ada80bForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: login5896f8980de89c6267eebea1c6ada80b.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::login
 * @see app/Http/Controllers/Api/AuthController.php:65
 * @route '/api/auth/login'
 */
        login5896f8980de89c6267eebea1c6ada80bForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: login5896f8980de89c6267eebea1c6ada80b.url(options),
            method: 'post',
        })
    
    login5896f8980de89c6267eebea1c6ada80b.form = login5896f8980de89c6267eebea1c6ada80bForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\AuthController::login, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `login['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const login = {
    '/api/v1/auth/login': loginf08cf5b8e17f0259f48ac6f91cb5fd93,
    '/api/auth/login': login5896f8980de89c6267eebea1c6ada80b,
}

/**
* @see \App\Http\Controllers\Api\AuthController::google
 * @see app/Http/Controllers/Api/AuthController.php:42
 * @route '/api/v1/auth/google'
 */
const google7729ad084e4965bd67b86522b36d3c87 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: google7729ad084e4965bd67b86522b36d3c87.url(options),
    method: 'post',
})

google7729ad084e4965bd67b86522b36d3c87.definition = {
    methods: ["post"],
    url: '/api/v1/auth/google',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::google
 * @see app/Http/Controllers/Api/AuthController.php:42
 * @route '/api/v1/auth/google'
 */
google7729ad084e4965bd67b86522b36d3c87.url = (options?: RouteQueryOptions) => {
    return google7729ad084e4965bd67b86522b36d3c87.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::google
 * @see app/Http/Controllers/Api/AuthController.php:42
 * @route '/api/v1/auth/google'
 */
google7729ad084e4965bd67b86522b36d3c87.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: google7729ad084e4965bd67b86522b36d3c87.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::google
 * @see app/Http/Controllers/Api/AuthController.php:42
 * @route '/api/v1/auth/google'
 */
    const google7729ad084e4965bd67b86522b36d3c87Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: google7729ad084e4965bd67b86522b36d3c87.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::google
 * @see app/Http/Controllers/Api/AuthController.php:42
 * @route '/api/v1/auth/google'
 */
        google7729ad084e4965bd67b86522b36d3c87Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: google7729ad084e4965bd67b86522b36d3c87.url(options),
            method: 'post',
        })
    
    google7729ad084e4965bd67b86522b36d3c87.form = google7729ad084e4965bd67b86522b36d3c87Form
    /**
* @see \App\Http\Controllers\Api\AuthController::google
 * @see app/Http/Controllers/Api/AuthController.php:42
 * @route '/api/auth/google'
 */
const google9f29d53c7dfa0e9930922859d1f5862a = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: google9f29d53c7dfa0e9930922859d1f5862a.url(options),
    method: 'post',
})

google9f29d53c7dfa0e9930922859d1f5862a.definition = {
    methods: ["post"],
    url: '/api/auth/google',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::google
 * @see app/Http/Controllers/Api/AuthController.php:42
 * @route '/api/auth/google'
 */
google9f29d53c7dfa0e9930922859d1f5862a.url = (options?: RouteQueryOptions) => {
    return google9f29d53c7dfa0e9930922859d1f5862a.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::google
 * @see app/Http/Controllers/Api/AuthController.php:42
 * @route '/api/auth/google'
 */
google9f29d53c7dfa0e9930922859d1f5862a.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: google9f29d53c7dfa0e9930922859d1f5862a.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::google
 * @see app/Http/Controllers/Api/AuthController.php:42
 * @route '/api/auth/google'
 */
    const google9f29d53c7dfa0e9930922859d1f5862aForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: google9f29d53c7dfa0e9930922859d1f5862a.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::google
 * @see app/Http/Controllers/Api/AuthController.php:42
 * @route '/api/auth/google'
 */
        google9f29d53c7dfa0e9930922859d1f5862aForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: google9f29d53c7dfa0e9930922859d1f5862a.url(options),
            method: 'post',
        })
    
    google9f29d53c7dfa0e9930922859d1f5862a.form = google9f29d53c7dfa0e9930922859d1f5862aForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\AuthController::google, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `google['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const google = {
    '/api/v1/auth/google': google7729ad084e4965bd67b86522b36d3c87,
    '/api/auth/google': google9f29d53c7dfa0e9930922859d1f5862a,
}

/**
* @see \App\Http\Controllers\Api\AuthController::register
 * @see app/Http/Controllers/Api/AuthController.php:27
 * @route '/api/v1/auth/register'
 */
const register2e61e4480c9d993ac4312ac9dd755931 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: register2e61e4480c9d993ac4312ac9dd755931.url(options),
    method: 'post',
})

register2e61e4480c9d993ac4312ac9dd755931.definition = {
    methods: ["post"],
    url: '/api/v1/auth/register',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::register
 * @see app/Http/Controllers/Api/AuthController.php:27
 * @route '/api/v1/auth/register'
 */
register2e61e4480c9d993ac4312ac9dd755931.url = (options?: RouteQueryOptions) => {
    return register2e61e4480c9d993ac4312ac9dd755931.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::register
 * @see app/Http/Controllers/Api/AuthController.php:27
 * @route '/api/v1/auth/register'
 */
register2e61e4480c9d993ac4312ac9dd755931.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: register2e61e4480c9d993ac4312ac9dd755931.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::register
 * @see app/Http/Controllers/Api/AuthController.php:27
 * @route '/api/v1/auth/register'
 */
    const register2e61e4480c9d993ac4312ac9dd755931Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: register2e61e4480c9d993ac4312ac9dd755931.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::register
 * @see app/Http/Controllers/Api/AuthController.php:27
 * @route '/api/v1/auth/register'
 */
        register2e61e4480c9d993ac4312ac9dd755931Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: register2e61e4480c9d993ac4312ac9dd755931.url(options),
            method: 'post',
        })
    
    register2e61e4480c9d993ac4312ac9dd755931.form = register2e61e4480c9d993ac4312ac9dd755931Form
    /**
* @see \App\Http\Controllers\Api\AuthController::register
 * @see app/Http/Controllers/Api/AuthController.php:27
 * @route '/api/auth/register'
 */
const register0a96eaed59352c615f22baea987c8293 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: register0a96eaed59352c615f22baea987c8293.url(options),
    method: 'post',
})

register0a96eaed59352c615f22baea987c8293.definition = {
    methods: ["post"],
    url: '/api/auth/register',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::register
 * @see app/Http/Controllers/Api/AuthController.php:27
 * @route '/api/auth/register'
 */
register0a96eaed59352c615f22baea987c8293.url = (options?: RouteQueryOptions) => {
    return register0a96eaed59352c615f22baea987c8293.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::register
 * @see app/Http/Controllers/Api/AuthController.php:27
 * @route '/api/auth/register'
 */
register0a96eaed59352c615f22baea987c8293.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: register0a96eaed59352c615f22baea987c8293.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::register
 * @see app/Http/Controllers/Api/AuthController.php:27
 * @route '/api/auth/register'
 */
    const register0a96eaed59352c615f22baea987c8293Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: register0a96eaed59352c615f22baea987c8293.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::register
 * @see app/Http/Controllers/Api/AuthController.php:27
 * @route '/api/auth/register'
 */
        register0a96eaed59352c615f22baea987c8293Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: register0a96eaed59352c615f22baea987c8293.url(options),
            method: 'post',
        })
    
    register0a96eaed59352c615f22baea987c8293.form = register0a96eaed59352c615f22baea987c8293Form

/**
* Multiple routes resolve to \App\Http\Controllers\Api\AuthController::register, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `register['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const register = {
    '/api/v1/auth/register': register2e61e4480c9d993ac4312ac9dd755931,
    '/api/auth/register': register0a96eaed59352c615f22baea987c8293,
}

/**
* @see \App\Http\Controllers\Api\AuthController::twoFactorChallenge
 * @see app/Http/Controllers/Api/AuthController.php:93
 * @route '/api/v1/auth/two-factor-challenge'
 */
const twoFactorChallenge831fcc16d099201d69961bcc40e66713 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: twoFactorChallenge831fcc16d099201d69961bcc40e66713.url(options),
    method: 'post',
})

twoFactorChallenge831fcc16d099201d69961bcc40e66713.definition = {
    methods: ["post"],
    url: '/api/v1/auth/two-factor-challenge',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::twoFactorChallenge
 * @see app/Http/Controllers/Api/AuthController.php:93
 * @route '/api/v1/auth/two-factor-challenge'
 */
twoFactorChallenge831fcc16d099201d69961bcc40e66713.url = (options?: RouteQueryOptions) => {
    return twoFactorChallenge831fcc16d099201d69961bcc40e66713.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::twoFactorChallenge
 * @see app/Http/Controllers/Api/AuthController.php:93
 * @route '/api/v1/auth/two-factor-challenge'
 */
twoFactorChallenge831fcc16d099201d69961bcc40e66713.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: twoFactorChallenge831fcc16d099201d69961bcc40e66713.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::twoFactorChallenge
 * @see app/Http/Controllers/Api/AuthController.php:93
 * @route '/api/v1/auth/two-factor-challenge'
 */
    const twoFactorChallenge831fcc16d099201d69961bcc40e66713Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: twoFactorChallenge831fcc16d099201d69961bcc40e66713.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::twoFactorChallenge
 * @see app/Http/Controllers/Api/AuthController.php:93
 * @route '/api/v1/auth/two-factor-challenge'
 */
        twoFactorChallenge831fcc16d099201d69961bcc40e66713Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: twoFactorChallenge831fcc16d099201d69961bcc40e66713.url(options),
            method: 'post',
        })
    
    twoFactorChallenge831fcc16d099201d69961bcc40e66713.form = twoFactorChallenge831fcc16d099201d69961bcc40e66713Form
    /**
* @see \App\Http\Controllers\Api\AuthController::twoFactorChallenge
 * @see app/Http/Controllers/Api/AuthController.php:93
 * @route '/api/auth/two-factor-challenge'
 */
const twoFactorChallenge2ee6736521120647e7426868d31d3e77 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: twoFactorChallenge2ee6736521120647e7426868d31d3e77.url(options),
    method: 'post',
})

twoFactorChallenge2ee6736521120647e7426868d31d3e77.definition = {
    methods: ["post"],
    url: '/api/auth/two-factor-challenge',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::twoFactorChallenge
 * @see app/Http/Controllers/Api/AuthController.php:93
 * @route '/api/auth/two-factor-challenge'
 */
twoFactorChallenge2ee6736521120647e7426868d31d3e77.url = (options?: RouteQueryOptions) => {
    return twoFactorChallenge2ee6736521120647e7426868d31d3e77.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::twoFactorChallenge
 * @see app/Http/Controllers/Api/AuthController.php:93
 * @route '/api/auth/two-factor-challenge'
 */
twoFactorChallenge2ee6736521120647e7426868d31d3e77.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: twoFactorChallenge2ee6736521120647e7426868d31d3e77.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::twoFactorChallenge
 * @see app/Http/Controllers/Api/AuthController.php:93
 * @route '/api/auth/two-factor-challenge'
 */
    const twoFactorChallenge2ee6736521120647e7426868d31d3e77Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: twoFactorChallenge2ee6736521120647e7426868d31d3e77.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::twoFactorChallenge
 * @see app/Http/Controllers/Api/AuthController.php:93
 * @route '/api/auth/two-factor-challenge'
 */
        twoFactorChallenge2ee6736521120647e7426868d31d3e77Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: twoFactorChallenge2ee6736521120647e7426868d31d3e77.url(options),
            method: 'post',
        })
    
    twoFactorChallenge2ee6736521120647e7426868d31d3e77.form = twoFactorChallenge2ee6736521120647e7426868d31d3e77Form

/**
* Multiple routes resolve to \App\Http\Controllers\Api\AuthController::twoFactorChallenge, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `twoFactorChallenge['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const twoFactorChallenge = {
    '/api/v1/auth/two-factor-challenge': twoFactorChallenge831fcc16d099201d69961bcc40e66713,
    '/api/auth/two-factor-challenge': twoFactorChallenge2ee6736521120647e7426868d31d3e77,
}

/**
* @see \App\Http\Controllers\Api\AuthController::forgotPassword
 * @see app/Http/Controllers/Api/AuthController.php:140
 * @route '/api/v1/auth/forgot-password'
 */
const forgotPasswordbd03a2ad28e2514295e3a2fd6dea298e = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: forgotPasswordbd03a2ad28e2514295e3a2fd6dea298e.url(options),
    method: 'post',
})

forgotPasswordbd03a2ad28e2514295e3a2fd6dea298e.definition = {
    methods: ["post"],
    url: '/api/v1/auth/forgot-password',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::forgotPassword
 * @see app/Http/Controllers/Api/AuthController.php:140
 * @route '/api/v1/auth/forgot-password'
 */
forgotPasswordbd03a2ad28e2514295e3a2fd6dea298e.url = (options?: RouteQueryOptions) => {
    return forgotPasswordbd03a2ad28e2514295e3a2fd6dea298e.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::forgotPassword
 * @see app/Http/Controllers/Api/AuthController.php:140
 * @route '/api/v1/auth/forgot-password'
 */
forgotPasswordbd03a2ad28e2514295e3a2fd6dea298e.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: forgotPasswordbd03a2ad28e2514295e3a2fd6dea298e.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::forgotPassword
 * @see app/Http/Controllers/Api/AuthController.php:140
 * @route '/api/v1/auth/forgot-password'
 */
    const forgotPasswordbd03a2ad28e2514295e3a2fd6dea298eForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: forgotPasswordbd03a2ad28e2514295e3a2fd6dea298e.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::forgotPassword
 * @see app/Http/Controllers/Api/AuthController.php:140
 * @route '/api/v1/auth/forgot-password'
 */
        forgotPasswordbd03a2ad28e2514295e3a2fd6dea298eForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: forgotPasswordbd03a2ad28e2514295e3a2fd6dea298e.url(options),
            method: 'post',
        })
    
    forgotPasswordbd03a2ad28e2514295e3a2fd6dea298e.form = forgotPasswordbd03a2ad28e2514295e3a2fd6dea298eForm
    /**
* @see \App\Http\Controllers\Api\AuthController::forgotPassword
 * @see app/Http/Controllers/Api/AuthController.php:140
 * @route '/api/auth/forgot-password'
 */
const forgotPassword652c3650e4e1aac120fcc7376465e38d = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: forgotPassword652c3650e4e1aac120fcc7376465e38d.url(options),
    method: 'post',
})

forgotPassword652c3650e4e1aac120fcc7376465e38d.definition = {
    methods: ["post"],
    url: '/api/auth/forgot-password',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::forgotPassword
 * @see app/Http/Controllers/Api/AuthController.php:140
 * @route '/api/auth/forgot-password'
 */
forgotPassword652c3650e4e1aac120fcc7376465e38d.url = (options?: RouteQueryOptions) => {
    return forgotPassword652c3650e4e1aac120fcc7376465e38d.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::forgotPassword
 * @see app/Http/Controllers/Api/AuthController.php:140
 * @route '/api/auth/forgot-password'
 */
forgotPassword652c3650e4e1aac120fcc7376465e38d.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: forgotPassword652c3650e4e1aac120fcc7376465e38d.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::forgotPassword
 * @see app/Http/Controllers/Api/AuthController.php:140
 * @route '/api/auth/forgot-password'
 */
    const forgotPassword652c3650e4e1aac120fcc7376465e38dForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: forgotPassword652c3650e4e1aac120fcc7376465e38d.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::forgotPassword
 * @see app/Http/Controllers/Api/AuthController.php:140
 * @route '/api/auth/forgot-password'
 */
        forgotPassword652c3650e4e1aac120fcc7376465e38dForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: forgotPassword652c3650e4e1aac120fcc7376465e38d.url(options),
            method: 'post',
        })
    
    forgotPassword652c3650e4e1aac120fcc7376465e38d.form = forgotPassword652c3650e4e1aac120fcc7376465e38dForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\AuthController::forgotPassword, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `forgotPassword['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const forgotPassword = {
    '/api/v1/auth/forgot-password': forgotPasswordbd03a2ad28e2514295e3a2fd6dea298e,
    '/api/auth/forgot-password': forgotPassword652c3650e4e1aac120fcc7376465e38d,
}

/**
* @see \App\Http\Controllers\Api\AuthController::resetPassword
 * @see app/Http/Controllers/Api/AuthController.php:165
 * @route '/api/v1/auth/reset-password'
 */
const resetPasswordbe9f6cb296ae110fa5bd9dfc6788911c = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resetPasswordbe9f6cb296ae110fa5bd9dfc6788911c.url(options),
    method: 'post',
})

resetPasswordbe9f6cb296ae110fa5bd9dfc6788911c.definition = {
    methods: ["post"],
    url: '/api/v1/auth/reset-password',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::resetPassword
 * @see app/Http/Controllers/Api/AuthController.php:165
 * @route '/api/v1/auth/reset-password'
 */
resetPasswordbe9f6cb296ae110fa5bd9dfc6788911c.url = (options?: RouteQueryOptions) => {
    return resetPasswordbe9f6cb296ae110fa5bd9dfc6788911c.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::resetPassword
 * @see app/Http/Controllers/Api/AuthController.php:165
 * @route '/api/v1/auth/reset-password'
 */
resetPasswordbe9f6cb296ae110fa5bd9dfc6788911c.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resetPasswordbe9f6cb296ae110fa5bd9dfc6788911c.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::resetPassword
 * @see app/Http/Controllers/Api/AuthController.php:165
 * @route '/api/v1/auth/reset-password'
 */
    const resetPasswordbe9f6cb296ae110fa5bd9dfc6788911cForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: resetPasswordbe9f6cb296ae110fa5bd9dfc6788911c.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::resetPassword
 * @see app/Http/Controllers/Api/AuthController.php:165
 * @route '/api/v1/auth/reset-password'
 */
        resetPasswordbe9f6cb296ae110fa5bd9dfc6788911cForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: resetPasswordbe9f6cb296ae110fa5bd9dfc6788911c.url(options),
            method: 'post',
        })
    
    resetPasswordbe9f6cb296ae110fa5bd9dfc6788911c.form = resetPasswordbe9f6cb296ae110fa5bd9dfc6788911cForm
    /**
* @see \App\Http\Controllers\Api\AuthController::resetPassword
 * @see app/Http/Controllers/Api/AuthController.php:165
 * @route '/api/auth/reset-password'
 */
const resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cf = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cf.url(options),
    method: 'post',
})

resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cf.definition = {
    methods: ["post"],
    url: '/api/auth/reset-password',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::resetPassword
 * @see app/Http/Controllers/Api/AuthController.php:165
 * @route '/api/auth/reset-password'
 */
resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cf.url = (options?: RouteQueryOptions) => {
    return resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cf.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::resetPassword
 * @see app/Http/Controllers/Api/AuthController.php:165
 * @route '/api/auth/reset-password'
 */
resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cf.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cf.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::resetPassword
 * @see app/Http/Controllers/Api/AuthController.php:165
 * @route '/api/auth/reset-password'
 */
    const resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cfForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cf.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::resetPassword
 * @see app/Http/Controllers/Api/AuthController.php:165
 * @route '/api/auth/reset-password'
 */
        resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cfForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cf.url(options),
            method: 'post',
        })
    
    resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cf.form = resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cfForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\AuthController::resetPassword, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `resetPassword['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const resetPassword = {
    '/api/v1/auth/reset-password': resetPasswordbe9f6cb296ae110fa5bd9dfc6788911c,
    '/api/auth/reset-password': resetPasswordab46ba3b17f7905a2b0ddd508fc8c6cf,
}

/**
* @see \App\Http\Controllers\Api\AuthController::logout
 * @see app/Http/Controllers/Api/AuthController.php:199
 * @route '/api/v1/auth/logout'
 */
const logoute86dac8ced8597adf893a7f400807b67 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: logoute86dac8ced8597adf893a7f400807b67.url(options),
    method: 'post',
})

logoute86dac8ced8597adf893a7f400807b67.definition = {
    methods: ["post"],
    url: '/api/v1/auth/logout',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::logout
 * @see app/Http/Controllers/Api/AuthController.php:199
 * @route '/api/v1/auth/logout'
 */
logoute86dac8ced8597adf893a7f400807b67.url = (options?: RouteQueryOptions) => {
    return logoute86dac8ced8597adf893a7f400807b67.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::logout
 * @see app/Http/Controllers/Api/AuthController.php:199
 * @route '/api/v1/auth/logout'
 */
logoute86dac8ced8597adf893a7f400807b67.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: logoute86dac8ced8597adf893a7f400807b67.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::logout
 * @see app/Http/Controllers/Api/AuthController.php:199
 * @route '/api/v1/auth/logout'
 */
    const logoute86dac8ced8597adf893a7f400807b67Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: logoute86dac8ced8597adf893a7f400807b67.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::logout
 * @see app/Http/Controllers/Api/AuthController.php:199
 * @route '/api/v1/auth/logout'
 */
        logoute86dac8ced8597adf893a7f400807b67Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: logoute86dac8ced8597adf893a7f400807b67.url(options),
            method: 'post',
        })
    
    logoute86dac8ced8597adf893a7f400807b67.form = logoute86dac8ced8597adf893a7f400807b67Form
    /**
* @see \App\Http\Controllers\Api\AuthController::logout
 * @see app/Http/Controllers/Api/AuthController.php:199
 * @route '/api/auth/logout'
 */
const logout028457b752b2e7db1fe4736d8c51831d = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: logout028457b752b2e7db1fe4736d8c51831d.url(options),
    method: 'post',
})

logout028457b752b2e7db1fe4736d8c51831d.definition = {
    methods: ["post"],
    url: '/api/auth/logout',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\AuthController::logout
 * @see app/Http/Controllers/Api/AuthController.php:199
 * @route '/api/auth/logout'
 */
logout028457b752b2e7db1fe4736d8c51831d.url = (options?: RouteQueryOptions) => {
    return logout028457b752b2e7db1fe4736d8c51831d.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::logout
 * @see app/Http/Controllers/Api/AuthController.php:199
 * @route '/api/auth/logout'
 */
logout028457b752b2e7db1fe4736d8c51831d.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: logout028457b752b2e7db1fe4736d8c51831d.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::logout
 * @see app/Http/Controllers/Api/AuthController.php:199
 * @route '/api/auth/logout'
 */
    const logout028457b752b2e7db1fe4736d8c51831dForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: logout028457b752b2e7db1fe4736d8c51831d.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::logout
 * @see app/Http/Controllers/Api/AuthController.php:199
 * @route '/api/auth/logout'
 */
        logout028457b752b2e7db1fe4736d8c51831dForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: logout028457b752b2e7db1fe4736d8c51831d.url(options),
            method: 'post',
        })
    
    logout028457b752b2e7db1fe4736d8c51831d.form = logout028457b752b2e7db1fe4736d8c51831dForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\AuthController::logout, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `logout['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const logout = {
    '/api/v1/auth/logout': logoute86dac8ced8597adf893a7f400807b67,
    '/api/auth/logout': logout028457b752b2e7db1fe4736d8c51831d,
}

/**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/v1/auth/user'
 */
const useree66e6e961edc3572ef624177e759a37 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: useree66e6e961edc3572ef624177e759a37.url(options),
    method: 'get',
})

useree66e6e961edc3572ef624177e759a37.definition = {
    methods: ["get","head"],
    url: '/api/v1/auth/user',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/v1/auth/user'
 */
useree66e6e961edc3572ef624177e759a37.url = (options?: RouteQueryOptions) => {
    return useree66e6e961edc3572ef624177e759a37.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/v1/auth/user'
 */
useree66e6e961edc3572ef624177e759a37.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: useree66e6e961edc3572ef624177e759a37.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/v1/auth/user'
 */
useree66e6e961edc3572ef624177e759a37.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: useree66e6e961edc3572ef624177e759a37.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/v1/auth/user'
 */
    const useree66e6e961edc3572ef624177e759a37Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: useree66e6e961edc3572ef624177e759a37.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/v1/auth/user'
 */
        useree66e6e961edc3572ef624177e759a37Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: useree66e6e961edc3572ef624177e759a37.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/v1/auth/user'
 */
        useree66e6e961edc3572ef624177e759a37Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: useree66e6e961edc3572ef624177e759a37.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    useree66e6e961edc3572ef624177e759a37.form = useree66e6e961edc3572ef624177e759a37Form
    /**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/auth/user'
 */
const user497c869e96901cc7c77b32a51df907ce = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: user497c869e96901cc7c77b32a51df907ce.url(options),
    method: 'get',
})

user497c869e96901cc7c77b32a51df907ce.definition = {
    methods: ["get","head"],
    url: '/api/auth/user',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/auth/user'
 */
user497c869e96901cc7c77b32a51df907ce.url = (options?: RouteQueryOptions) => {
    return user497c869e96901cc7c77b32a51df907ce.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/auth/user'
 */
user497c869e96901cc7c77b32a51df907ce.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: user497c869e96901cc7c77b32a51df907ce.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/auth/user'
 */
user497c869e96901cc7c77b32a51df907ce.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: user497c869e96901cc7c77b32a51df907ce.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/auth/user'
 */
    const user497c869e96901cc7c77b32a51df907ceForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: user497c869e96901cc7c77b32a51df907ce.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/auth/user'
 */
        user497c869e96901cc7c77b32a51df907ceForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: user497c869e96901cc7c77b32a51df907ce.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\AuthController::user
 * @see app/Http/Controllers/Api/AuthController.php:208
 * @route '/api/auth/user'
 */
        user497c869e96901cc7c77b32a51df907ceForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: user497c869e96901cc7c77b32a51df907ce.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    user497c869e96901cc7c77b32a51df907ce.form = user497c869e96901cc7c77b32a51df907ceForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\AuthController::user, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `user['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const user = {
    '/api/v1/auth/user': useree66e6e961edc3572ef624177e759a37,
    '/api/auth/user': user497c869e96901cc7c77b32a51df907ce,
}

const AuthController = { login, google, register, twoFactorChallenge, forgotPassword, resetPassword, logout, user }

export default AuthController