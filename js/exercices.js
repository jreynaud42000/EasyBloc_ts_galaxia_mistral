/* EasyBloc Galaxia — exercices.js (module ES)
 * Exercices pas à pas pour le cours de technologie (cycle 4).
 * Charge les exercices depuis exercices.json et valide les productions.
 */
"use strict";

// ============================================================
// Exercices intégrés (fallback si exercices.json est vide)
// ============================================================
var EXERCICES_DEFAUT = [
    {
        id: '2.1',
        titre: 'Clignotant',
        categorie: 'Bases',
        consigne: 'Fais clignoter la LED sans fin : allumée une seconde, éteinte une seconde.',
        indices: [
            'Ce qui doit se répéter sans fin va dans « répéter indéfiniment ».',
            'Il faut allumer, attendre, éteindre, attendre.',
            'Les blocs « allumer la LED » et « éteindre la LED » sont dans « Affichage ».',
            'Le bloc « attendre » est dans « Temps ».'
        ],
        regle: {
            tous: [
                { bloc: 'g_led_couleur', ancetre: 'g_toujours' },
                { bloc: 'g_led_eteindre', ancetre: 'g_toujours' },
                { bloc: 'g_attendre', ancetre: 'g_toujours', min: 2 }
            ]
        }
    },
    {
        id: '2.2',
        titre: 'Afficheur de température',
        categorie: 'Capteurs',
        consigne: 'Affiche la température de la carte sur l\'écran, en continu.',
        indices: [
            'Le bloc « température » est dans « Capteurs ».',
            'Utilise « afficher » pour écrire à l\'écran.',
            'Mets le tout dans « répéter indéfiniment » avec une petite pause.'
        ],
        regle: {
            tous: [
                { bloc: 'g_temperature' },
                { bloc: 'g_afficher', ancetre: 'g_toujours' }
            ]
        }
    },
    {
        id: '3.1',
        titre: 'Réaction au bouton A',
        categorie: 'Événements',
        consigne: 'Quand le bouton A est appuyé, allume la LED en rouge.',
        indices: [
            'Le chapeau « quand le bouton A est appuyé » est dans « Programme ».',
            'Le bloc « allumer la LED en rouge » est dans « Affichage ».'
        ],
        regle: {
            tous: [
                { bloc: 'g_led_couleur', ancetre: 'g_quand_bouton' }
            ]
        }
    },
    {
        id: '4.1',
        titre: 'Message radio',
        categorie: 'Radio',
        consigne: 'Envoie « bonjour » par radio toutes les 2 secondes.',
        indices: [
            'Le bloc « envoyer par radio » est dans « Radio ».',
            'Utilise « attendre » pour espacer les envois.'
        ],
        regle: {
            tous: [
                { bloc: 'g_radio_envoyer', ancetre: 'g_toujours' },
                { bloc: 'g_attendre', ancetre: 'g_toujours' }
            ]
        }
    }
];

// ============================================================
// Chargement des exercices
// ============================================================
let exercices = [];

export async function chargerExercices() {
    try {
        const response = await fetch('js/exercices.json');
        const data = await response.json();
        if (data.exercices && data.exercices.length > 0) {
            exercices = data.exercices;
        } else {
            exercices = EXERCICES_DEFAUT;
        }
    } catch (e) {
        exercices = EXERCICES_DEFAUT;
    }
    return exercices;
}

export function getExercices() {
    return exercices.length ? exercices : EXERCICES_DEFAUT;
}

export function getExercice(id) {
    return getExercices().find(function(e) { return e.id === id; });
}

// ============================================================
// Validation d'un programme contre la règle d'un exercice
// ============================================================
export function validerExercice(exerciceId, workspace) {
    var exercice = getExercice(exerciceId);
    if (!exercice || !workspace) return { ok: false, message: 'Exercice ou espace de travail introuvable.' };

    var regle = exercice.regle;
    if (!regle || !regle.tous) return { ok: true, message: 'Validation non configurée.' };

    var blocsPresent = [];
    workspace.getAllBlocks(false).forEach(function(b) {
        if (b.isEnabled()) blocsPresent.push(b);
    });

    var manquants = [];
    regle.tous.forEach(function(r) {
        var trouve = blocsPresent.some(function(b) {
            if (b.type !== r.bloc) return false;
            if (r.ancetre) {
                // Vérifie que le bloc a l'ancêtre attendu
                var ancetre = b.getSurroundParent();
                while (ancetre) {
                    if (ancetre.type === r.ancetre) return true;
                    ancetre = ancetre.getSurroundParent();
                }
                return false;
            }
            return true;
        });
        if (!trouve) manquants.push(r.bloc);
    });

    if (manquants.length === 0) {
        return { ok: true, message: 'Bravo ! Exercice réussi.' };
    }
    return { ok: false, message: 'Il manque : ' + manquants.join(', ') };
}

// ============================================================
// Interface utilisateur des exercices
// ============================================================
export function ouvrirExercices() {
    chargerExercices().then(function() {
        var win = window.open('', 'EasyBloc Exercices', 'width=600,height=700');
        if (!win) return;

        var listeHtml = getExercices().map(function(ex) {
            return '<div class="exercice-card" data-id="' + ex.id + '">' +
                '<h3>' + ex.id + ' — ' + ex.titre + '</h3>' +
                '<span class="categorie">' + ex.categorie + '</span>' +
                '<p>' + ex.consigne + '</p>' +
                '<button class="btn-indices">Indices</button>' +
                '<button class="btn-valider">Vérifier mon programme</button>' +
                '<div class="indices" style="display:none">' +
                ex.indices.map(function(ind) { return '<p>' + ind + '</p>'; }).join('') +
                '</div>' +
                '<div class="resultat"></div>' +
                '</div>';
        }).join('');

        win.document.write(
            '<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8">' +
            '<title>Exercices — EasyBloc Galaxia</title>' +
            '<style>' +
            'body{margin:0;font-family:Inter,sans-serif;background:#f5f5f5;padding:16px}' +
            'h1{color:#6a2c91;font-size:20px}' +
            '.exercice-card{background:#fff;border:1px solid #ddd;border-radius:8px;padding:16px;margin-bottom:16px}' +
            '.exercice-card h3{margin:0 0 4px;color:#303030}' +
            '.categorie{display:inline-block;background:#e8f0fe;color:#1864ab;padding:2px 8px;border-radius:12px;font-size:11px;margin-bottom:8px}' +
            '.exercice-card p{color:#555;font-size:14px;line-height:1.5}' +
            'button{padding:6px 12px;margin-right:8px;border:none;border-radius:4px;cursor:pointer;font-size:13px;min-height:32px}' +
            '.btn-indices{background:#6c757d;color:#fff}' +
            '.btn-valider{background:#4caa3c;color:#fff}' +
            '.indices{margin-top:8px;padding:8px;background:#fff8e1;border-radius:4px}' +
            '.resultat{margin-top:8px;font-weight:600}' +
            '.resultat.ok{color:#2B8A3E}.resultat.erreur{color:#E03131}' +
            '</style></head><body>' +
            '<h1>Exercices pas à pas</h1>' + listeHtml +
            '<script>' +
            'document.querySelectorAll(".btn-indices").forEach(function(btn){' +
            '  btn.addEventListener("click",function(){' +
            '    var ind=btn.parentElement.querySelector(".indices");' +
            '    ind.style.display=ind.style.display==="none"?"block":"none";' +
            '  });' +
            '});' +
            'document.querySelectorAll(".btn-valider").forEach(function(btn){' +
            '  btn.addEventListener("click",function(){' +
            '    var card=btn.parentElement;' +
            '    var id=card.getAttribute("data-id");' +
            '    var res=window.opener.EB_exercices.valider(id,window.opener.EBApp.workspace);' +
            '    var div=card.querySelector(".resultat");' +
            '    div.textContent=res.message;' +
            '    div.className="resultat "+(res.ok?"ok":"erreur");' +
            '  });' +
            '});' +
            '<\/script></body></html>'
        );
        win.document.close();
    });
}

// Expose sur window pour la compatibilité avec bandeau.js
window.EB_exercices = {
    charger: chargerExercices,
    getExercices: getExercices,
    getExercice: getExercice,
    valider: validerExercice,
    ouvrir: ouvrirExercices
};
