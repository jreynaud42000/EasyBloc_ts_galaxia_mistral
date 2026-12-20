/* EasyBloc Galaxia — tuto.js
 * Visites guidées : bulles ancrées sur des cibles avec mise en évidence.
 */
"use strict";

(function() {

    // ========================================================
    // Définitions des visites
    // ========================================================
    var VISITES = {
        generale: [
            { titre: 'Bienvenue !', texte: 'Cette visite vous montre les principales parties de EasyBloc Galaxia.', cible: null },
            { titre: 'La boîte à outils', texte: 'À gauche, retrouvez tous les blocs classés par catégorie. Cliquez sur une catégorie pour la déplier.', cible: '.blocklyToolboxDiv' },
            { titre: 'L\'espace de travail', texte: 'Glissez-déposez les blocs ici pour construire votre programme.', cible: '#blocklyDiv' },
            { titre: 'Le simulateur', texte: 'Voici la carte Galaxia simulée. Lancez la simulation pour voir votre programme en action.', cible: '#simulator-container' },
            { titre: 'Le code MicroPython', texte: 'Chaque bloc que vous assemblez est transcrit en MicroPython en temps réel.', cible: '#code-container' },
            { titre: 'La console', texte: 'En bas, la console affiche les messages de votre programme (simulation ou carte réelle).', cible: '#console-container' },
            { titre: 'Téléverser sur la carte', texte: 'Quand votre programme est prêt, connectez votre carte en USB et cliquez sur « Téléverser ».', cible: '#btn-televerser' },
            { titre: 'C\'est à vous !', texte: 'Vous connaissez maintenant l\'essentiel. Bon courage pour vos projets !', cible: null }
        ],
        console: [
            { titre: 'La console', texte: 'La console affiche les sorties de votre programme.', cible: '#console-container' },
            { titre: 'Connecter la carte', texte: 'Cliquez sur « Connecter » pour lire les messages de votre carte réelle (Chrome/Edge requis).', cible: '#console-connecter' },
            { titre: 'Le REPL', texte: 'Vous pouvez aussi envoyer des commandes directement à la carte via cette ligne.', cible: '#console-saisie' },
            { titre: 'Le graphique', texte: 'L\'onglet « Graphique » trace automatiquement les mesures (nombres, paires nom=valeur).', cible: '.console-tabs' }
        ],
        transfert: [
            { titre: 'Préparer la carte', texte: 'Votre carte Galaxia doit avoir le firmware MicroPython. Branchez-la en USB.', cible: null },
            { titre: 'Connecter', texte: 'Cliquez sur « Connecter » pour ouvrir la liaison série avec la carte.', cible: '#btn-connecter' },
            { titre: 'Téléverser', texte: 'Cliquez sur « Téléverser » pour envoyer votre programme (code.py) sur la carte.', cible: '#btn-televerser' },
            { titre: 'C\'est parti !', texte: 'La carte redémarre et exécute votre programme. Vous pouvez rouvrir la console pour voir ses messages.', cible: null }
        ]
    };

    // ========================================================
    // Moteur de visite
    // ============================================================
    var etatVisite = { active: false, index: 0, visite: null };
    var bulle = null;
    var overlay = null;

    function demarrerVisite(nomVisite) {
        var steps = VISITES[nomVisite];
        if (!steps) return;
        etatVisite = { active: true, index: 0, visite: nomVisite };
        creerOverlay();
        afficherEtape();
    }

    function creerOverlay() {
        overlay = document.createElement('div');
        overlay.id = 'tuto-overlay';
        overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:9998;';
        document.body.appendChild(overlay);

        bulle = document.createElement('div');
        bulle.id = 'tuto-bulle';
        bulle.style.cssText = 'position:fixed;background:#fff;color:#303030;padding:16px;border-radius:8px;box-shadow:0 4px 20px rgba(0,0,0,0.3);z-index:9999;max-width:320px;font-family:Inter,sans-serif;';
        document.body.appendChild(bulle);
    }

    function afficherEtape() {
        var steps = VISITES[etatVisite.visite];
        var step = steps[etatVisite.index];

        var html = '<h3 style="margin:0 0 8px;color:#6a2c91">' + step.titre + '</h3>' +
                   '<p style="margin:0 0 12px;font-size:14px;line-height:1.5">' + step.texte + '</p>' +
                   '<div style="display:flex;justify-content:space-between;align-items:center">' +
                   '<span style="font-size:12px;color:#888">' + (etatVisite.index + 1) + ' / ' + steps.length + '</span>' +
                   '<div>' +
                   (etatVisite.index > 0 ? '<button id="tuto-prev" style="padding:4px 12px;margin-right:8px;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer">Précédent</button>' : '') +
                   '<button id="tuto-next" style="padding:4px 12px;border:none;background:#6a2c91;color:#fff;border-radius:4px;cursor:pointer">' +
                   (etatVisite.index === steps.length - 1 ? 'Terminer' : 'Suivant') + '</button>' +
                   '<button id="tuto-quitter" style="padding:4px 8px;margin-left:8px;border:none;background:transparent;color:#888;cursor:pointer">✕</button>' +
                   '</div></div>';
        bulle.innerHTML = html;

        // Positionne la bulle près de la cible
        if (step.cible) {
            var cible = document.querySelector(step.cible);
            if (cible) {
                var rect = cible.getBoundingClientRect();
                // Met en évidence la cible
                cible.style.position = 'relative';
                cible.style.zIndex = '9999';
                cible.style.boxShadow = '0 0 0 3px #ff5501';

                var bulleW = 320;
                var left = rect.left;
                var top = rect.bottom + 10;
                if (left + bulleW > window.innerWidth) left = window.innerWidth - bulleW - 10;
                if (top + 200 > window.innerHeight) top = rect.top - 210;
                if (top < 10) top = 10;
                bulle.style.left = left + 'px';
                bulle.style.top = top + 'px';
            } else {
                centrerBulle();
            }
        } else {
            centrerBulle();
        }

        // Événements
        document.getElementById('tuto-next').addEventListener('click', function() {
            if (etatVisite.index === steps.length - 1) {
                terminerVisite();
            } else {
                etatVisite.index++;
                afficherEtape();
            }
        });
        var prev = document.getElementById('tuto-prev');
        if (prev) prev.addEventListener('click', function() {
            etatVisite.index--;
            afficherEtape();
        });
        document.getElementById('tuto-quitter').addEventListener('click', terminerVisite);
    }

    function centrerBulle() {
        bulle.style.left = ((window.innerWidth - 320) / 2) + 'px';
        bulle.style.top = ((window.innerHeight - 200) / 2) + 'px';
    }

    function terminerVisite() {
        if (overlay) { overlay.remove(); overlay = null; }
        if (bulle) { bulle.remove(); bulle = null; }
        // Retire la mise en évidence
        document.querySelectorAll('[style*="9999"]').forEach(function(el) {
            el.style.boxShadow = '';
            el.style.zIndex = '';
        });
        etatVisite.active = false;
    }

    // ========================================================
    // Accueil au premier lancement
    // ============================================================
    function afficherAccueil() {
        try {
            if (localStorage.getItem('eb_accueil_vu')) return;
        } catch (e) { return; }

        var win = document.createElement('div');
        win.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.6);z-index:10001;display:flex;align-items:center;justify-content:center;';
        win.innerHTML =
            '<div style="background:#fff;padding:32px;border-radius:12px;max-width:400px;text-align:center;font-family:Inter,sans-serif">' +
            '<h2 style="color:#6a2c91;margin:0 0 12px">Bienvenue dans EasyBloc Galaxia !</h2>' +
            '<p style="color:#555;line-height:1.6">Programmez la carte Galaxia avec des blocs,.simulez vos idées et téléversez sur votre carte réelle.</p>' +
            '<p style="color:#555;margin:16px 0">Voulez-vous la visite guidée ?</p>' +
            '<div style="display:flex;gap:8px;justify-content:center;margin-top:16px">' +
            '<button id="accueil-visite" style="padding:8px 20px;background:#6a2c91;color:#fff;border:none;border-radius:4px;cursor:pointer">Ouvrir la visite</button>' +
            '<button id="accueil-plus-tard" style="padding:8px 20px;background:#fff;color:#555;border:1px solid #ccc;border-radius:4px;cursor:pointer">Plus tard</button>' +
            '</div>' +
            '<button id="accueil-jamais" style="margin-top:12px;background:none;border:none;color:#999;font-size:12px;cursor:pointer">Ne plus afficher ce message</button>' +
            '</div>';
        document.body.appendChild(win);

        document.getElementById('accueil-visite').addEventListener('click', function() {
            win.remove();
            try { localStorage.setItem('eb_accueil_vu', '1'); } catch (e) {}
            demarrerVisite('generale');
        });
        document.getElementById('accueil-plus-tard').addEventListener('click', function() {
            win.remove();
            try { localStorage.setItem('eb_accueil_vu', '1'); } catch (e) {}
        });
        document.getElementById('accueil-jamais').addEventListener('click', function() {
            win.remove();
            try { localStorage.setItem('eb_accueil_vu', 'jamais'); } catch (e) {}
        });
    }

    // ============================================================
    // Initialisation
    // ============================================================
    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(afficherAccueil, 800);
    });

    window.EB_tuto = {
        demarrerVisite: demarrerVisite,
        terminer: terminerVisite
    };
})();
