import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:14
 * @route '/federations/{federation}/documents/{document}'
 */
export const show = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/documents/{document}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:14
 * @route '/federations/{federation}/documents/{document}'
 */
show.url = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            document: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        document:
            typeof args.document === 'object'
                ? args.document.id
                : args.document,
    };

    return (
        show.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:14
 * @route '/federations/{federation}/documents/{document}'
 */
show.get = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:14
 * @route '/federations/{federation}/documents/{document}'
 */
show.head = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:14
 * @route '/federations/{federation}/documents/{document}'
 */
const showForm = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:14
 * @route '/federations/{federation}/documents/{document}'
 */
showForm.get = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:14
 * @route '/federations/{federation}/documents/{document}'
 */
showForm.head = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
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
    show: Object.assign(show, show),
};

export default documents;
