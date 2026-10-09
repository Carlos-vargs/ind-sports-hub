import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries'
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
    url: '/competitions/{competition}/entries',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries'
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
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries'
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
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries'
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
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries'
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
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries/{entry}'
 */
export const update = (
    args:
        | {
              competition: number | { id: number };
              entry: number | { id: number };
          }
        | [
              competition: number | { id: number },
              entry: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/entries/{entry}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries/{entry}'
 */
update.url = (
    args:
        | {
              competition: number | { id: number };
              entry: number | { id: number };
          }
        | [
              competition: number | { id: number },
              entry: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            entry: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        entry: typeof args.entry === 'object' ? args.entry.id : args.entry,
    };

    return (
        update.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{entry}', parsedArgs.entry.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries/{entry}'
 */
update.patch = (
    args:
        | {
              competition: number | { id: number };
              entry: number | { id: number };
          }
        | [
              competition: number | { id: number },
              entry: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries/{entry}'
 */
const updateForm = (
    args:
        | {
              competition: number | { id: number };
              entry: number | { id: number };
          }
        | [
              competition: number | { id: number },
              entry: number | { id: number },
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
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries/{entry}'
 */
updateForm.patch = (
    args:
        | {
              competition: number | { id: number };
              entry: number | { id: number };
          }
        | [
              competition: number | { id: number },
              entry: number | { id: number },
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

const entries = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
};

export default entries;
