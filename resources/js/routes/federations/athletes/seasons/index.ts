import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\AthleteSeasonController::store
 * @see app/Http/Controllers/AthleteSeasonController.php:12
 * @route '/federations/{federation}/athletes/{athlete}/seasons'
 */
export const store = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/federations/{federation}/athletes/{athlete}/seasons',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AthleteSeasonController::store
 * @see app/Http/Controllers/AthleteSeasonController.php:12
 * @route '/federations/{federation}/athletes/{athlete}/seasons'
 */
store.url = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            athlete: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        athlete:
            typeof args.athlete === 'object' ? args.athlete.id : args.athlete,
    };

    return (
        store.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{athlete}', parsedArgs.athlete.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AthleteSeasonController::store
 * @see app/Http/Controllers/AthleteSeasonController.php:12
 * @route '/federations/{federation}/athletes/{athlete}/seasons'
 */
store.post = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AthleteSeasonController::store
 * @see app/Http/Controllers/AthleteSeasonController.php:12
 * @route '/federations/{federation}/athletes/{athlete}/seasons'
 */
const storeForm = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AthleteSeasonController::store
 * @see app/Http/Controllers/AthleteSeasonController.php:12
 * @route '/federations/{federation}/athletes/{athlete}/seasons'
 */
storeForm.post = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

store.form = storeForm;

const seasons = {
    store: Object.assign(store, store),
};

export default seasons;
