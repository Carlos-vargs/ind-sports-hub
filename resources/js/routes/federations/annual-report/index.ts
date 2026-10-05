import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:53
 * @route '/federations/{federation}/annual-report/excel'
 */
export const excel = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: excel.url(args, options),
    method: 'get',
});

excel.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/annual-report/excel',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:53
 * @route '/federations/{federation}/annual-report/excel'
 */
excel.url = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { federation: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { federation: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            federation: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
    };

    return (
        excel.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:53
 * @route '/federations/{federation}/annual-report/excel'
 */
excel.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: excel.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:53
 * @route '/federations/{federation}/annual-report/excel'
 */
excel.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: excel.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:53
 * @route '/federations/{federation}/annual-report/excel'
 */
const excelForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: excel.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:53
 * @route '/federations/{federation}/annual-report/excel'
 */
excelForm.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: excel.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:53
 * @route '/federations/{federation}/annual-report/excel'
 */
excelForm.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: excel.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

excel.form = excelForm;

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:65
 * @route '/federations/{federation}/annual-report/pdf'
 */
export const pdf = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: pdf.url(args, options),
    method: 'get',
});

pdf.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/annual-report/pdf',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:65
 * @route '/federations/{federation}/annual-report/pdf'
 */
pdf.url = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { federation: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { federation: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            federation: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
    };

    return (
        pdf.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:65
 * @route '/federations/{federation}/annual-report/pdf'
 */
pdf.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: pdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:65
 * @route '/federations/{federation}/annual-report/pdf'
 */
pdf.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: pdf.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:65
 * @route '/federations/{federation}/annual-report/pdf'
 */
const pdfForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:65
 * @route '/federations/{federation}/annual-report/pdf'
 */
pdfForm.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:65
 * @route '/federations/{federation}/annual-report/pdf'
 */
pdfForm.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

pdf.form = pdfForm;
