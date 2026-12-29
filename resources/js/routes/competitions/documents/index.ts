import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\SportsDocumentController::store
 * @see app/Http/Controllers/SportsDocumentController.php:42
 * @route '/competitions/{competition}/documents'
 */
export const store = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/documents',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\SportsDocumentController::store
 * @see app/Http/Controllers/SportsDocumentController.php:42
 * @route '/competitions/{competition}/documents'
 */
store.url = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { competition: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { competition: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            competition: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
    };

    return (
        store.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\SportsDocumentController::store
 * @see app/Http/Controllers/SportsDocumentController.php:42
 * @route '/competitions/{competition}/documents'
 */
store.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::store
 * @see app/Http/Controllers/SportsDocumentController.php:42
 * @route '/competitions/{competition}/documents'
 */
const storeForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::store
 * @see app/Http/Controllers/SportsDocumentController.php:42
 * @route '/competitions/{competition}/documents'
 */
storeForm.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
export const show = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/competitions/{competition}/documents/{document}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
show.url = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            document: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        document:
            typeof args.document === 'object'
                ? args.document.id
                : args.document,
    };

    return (
        show.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
show.get = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
show.head = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
const showForm = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
showForm.get = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
showForm.head = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

show.form = showForm;

const documents = {
    store: Object.assign(store, store),
    show: Object.assign(show, show),
};

export default documents;
