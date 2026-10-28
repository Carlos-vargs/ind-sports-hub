import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\CompetitionWorksheetController::index
 * @see app/Http/Controllers/CompetitionWorksheetController.php:15
 * @route '/competitions/{competition}/participants/{participant}/worksheet'
 */
export const index = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/competitions/{competition}/participants/{participant}/worksheet',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CompetitionWorksheetController::index
 * @see app/Http/Controllers/CompetitionWorksheetController.php:15
 * @route '/competitions/{competition}/participants/{participant}/worksheet'
 */
index.url = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            participant: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        participant:
            typeof args.participant === 'object'
                ? args.participant.id
                : args.participant,
    };

    return (
        index.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{participant}', parsedArgs.participant.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionWorksheetController::index
 * @see app/Http/Controllers/CompetitionWorksheetController.php:15
 * @route '/competitions/{competition}/participants/{participant}/worksheet'
 */
index.get = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionWorksheetController::index
 * @see app/Http/Controllers/CompetitionWorksheetController.php:15
 * @route '/competitions/{competition}/participants/{participant}/worksheet'
 */
index.head = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CompetitionWorksheetController::index
 * @see app/Http/Controllers/CompetitionWorksheetController.php:15
 * @route '/competitions/{competition}/participants/{participant}/worksheet'
 */
const indexForm = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionWorksheetController::index
 * @see app/Http/Controllers/CompetitionWorksheetController.php:15
 * @route '/competitions/{competition}/participants/{participant}/worksheet'
 */
indexForm.get = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionWorksheetController::index
 * @see app/Http/Controllers/CompetitionWorksheetController.php:15
 * @route '/competitions/{competition}/participants/{participant}/worksheet'
 */
indexForm.head = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

index.form = indexForm;

/**
 * @see \App\Http\Controllers\CompetitionWorksheetController::update
 * @see app/Http/Controllers/CompetitionWorksheetController.php:41
 * @route '/competitions/{competition}/participants/{participant}/worksheet'
 */
export const update = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/participants/{participant}/worksheet',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionWorksheetController::update
 * @see app/Http/Controllers/CompetitionWorksheetController.php:41
 * @route '/competitions/{competition}/participants/{participant}/worksheet'
 */
update.url = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            participant: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        participant:
            typeof args.participant === 'object'
                ? args.participant.id
                : args.participant,
    };

    return (
        update.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{participant}', parsedArgs.participant.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionWorksheetController::update
 * @see app/Http/Controllers/CompetitionWorksheetController.php:41
 * @route '/competitions/{competition}/participants/{participant}/worksheet'
 */
update.patch = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionWorksheetController::update
 * @see app/Http/Controllers/CompetitionWorksheetController.php:41
 * @route '/competitions/{competition}/participants/{participant}/worksheet'
 */
const updateForm = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionWorksheetController::update
 * @see app/Http/Controllers/CompetitionWorksheetController.php:41
 * @route '/competitions/{competition}/participants/{participant}/worksheet'
 */
updateForm.patch = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

update.form = updateForm;

const worksheet = {
    index: Object.assign(index, index),
    update: Object.assign(update, update),
};

export default worksheet;
