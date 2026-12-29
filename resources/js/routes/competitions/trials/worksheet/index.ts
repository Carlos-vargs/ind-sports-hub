import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\CompetitionTrialWorksheetController::index
 * @see app/Http/Controllers/CompetitionTrialWorksheetController.php:16
 * @route '/competitions/{competition}/trials/{trial}/worksheet'
 */
export const index = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/competitions/{competition}/trials/{trial}/worksheet',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CompetitionTrialWorksheetController::index
 * @see app/Http/Controllers/CompetitionTrialWorksheetController.php:16
 * @route '/competitions/{competition}/trials/{trial}/worksheet'
 */
index.url = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            trial: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        trial: typeof args.trial === 'object' ? args.trial.id : args.trial,
    };

    return (
        index.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{trial}', parsedArgs.trial.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionTrialWorksheetController::index
 * @see app/Http/Controllers/CompetitionTrialWorksheetController.php:16
 * @route '/competitions/{competition}/trials/{trial}/worksheet'
 */
index.get = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionTrialWorksheetController::index
 * @see app/Http/Controllers/CompetitionTrialWorksheetController.php:16
 * @route '/competitions/{competition}/trials/{trial}/worksheet'
 */
index.head = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CompetitionTrialWorksheetController::index
 * @see app/Http/Controllers/CompetitionTrialWorksheetController.php:16
 * @route '/competitions/{competition}/trials/{trial}/worksheet'
 */
const indexForm = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionTrialWorksheetController::index
 * @see app/Http/Controllers/CompetitionTrialWorksheetController.php:16
 * @route '/competitions/{competition}/trials/{trial}/worksheet'
 */
indexForm.get = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionTrialWorksheetController::index
 * @see app/Http/Controllers/CompetitionTrialWorksheetController.php:16
 * @route '/competitions/{competition}/trials/{trial}/worksheet'
 */
indexForm.head = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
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
 * @see \App\Http\Controllers\CompetitionTrialWorksheetController::update
 * @see app/Http/Controllers/CompetitionTrialWorksheetController.php:26
 * @route '/competitions/{competition}/trials/{trial}/worksheet'
 */
export const update = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/trials/{trial}/worksheet',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionTrialWorksheetController::update
 * @see app/Http/Controllers/CompetitionTrialWorksheetController.php:26
 * @route '/competitions/{competition}/trials/{trial}/worksheet'
 */
update.url = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            trial: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        trial: typeof args.trial === 'object' ? args.trial.id : args.trial,
    };

    return (
        update.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{trial}', parsedArgs.trial.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionTrialWorksheetController::update
 * @see app/Http/Controllers/CompetitionTrialWorksheetController.php:26
 * @route '/competitions/{competition}/trials/{trial}/worksheet'
 */
update.patch = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionTrialWorksheetController::update
 * @see app/Http/Controllers/CompetitionTrialWorksheetController.php:26
 * @route '/competitions/{competition}/trials/{trial}/worksheet'
 */
const updateForm = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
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
 * @see \App\Http\Controllers\CompetitionTrialWorksheetController::update
 * @see app/Http/Controllers/CompetitionTrialWorksheetController.php:26
 * @route '/competitions/{competition}/trials/{trial}/worksheet'
 */
updateForm.patch = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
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
