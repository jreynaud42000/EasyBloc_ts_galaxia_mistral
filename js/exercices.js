/* EasyBloc Galaxia — exercices.js (module ES)
 * Exercices pas à pas
 */

export function chargerExercices() {
    // TODO: Implémentation
    return fetch('js/exercices.json').then(r => r.json());
}
