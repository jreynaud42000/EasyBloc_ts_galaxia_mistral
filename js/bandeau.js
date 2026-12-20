/* EasyBloc Galaxia — bandeau.js
 * Comportements du bandeau : menus Affichage, Fichier, Aide, boutons.
 */
"use strict";

(function() {

    // ========================================================
    // Création d'un menu déroulant
    // ========================================================
    function creerMenu(ancre, items) {
        // Ferme les autres menus
        fermerMenus();

        var menu = document.createElement('div');
        menu.className = 'menu-deroulant';
        menu.id = 'menu-actif';

        items.forEach(function(item) {
            if (item.separateur) {
                var sep = document.createElement('div');
                sep.className = 'menu-separateur';
                menu.appendChild(sep);
                return;
            }
            var entree = document.createElement('button');
            entree.className = 'menu-entree';
            if (item.coche) entree.classList.add('coche');
            var iconeHtml = item.icone && window.icone ? window.icone(item.icone, 16) : '';
            entree.innerHTML = iconeHtml + '<span>' + item.label + '</span>' +
                (item.raccourci ? '<span class="raccourci">' + item.raccourci + '</span>' : '');
            entree.addEventListener('click', function() {
                fermerMenus();
                if (item.action) item.action();
            });
            menu.appendChild(entree);
        });

        document.body.appendChild(menu);

        // Positionne le menu sous le bouton
        var rect = ancre.getBoundingClientRect();
        menu.style.left = rect.left + 'px';
        menu.style.top = (rect.bottom + 2) + 'px';

        // Fermeture au clic extérieur
        setTimeout(function() {
            document.addEventListener('click', fermerMenus, { once: true });
        }, 0);
    }

    function fermerMenus() {
        var menu = document.getElementById('menu-actif');
        if (menu) menu.remove();
    }

    // ========================================================
    // Actions Fichier
    // ========================================================
    function actionNouveau() {
        if (!window.EBApp.workspace) return;
        if (confirm('Créer un nouveau projet ? Le programme actuel sera remplacé (une sauvegarde automatique existe).')) {
            window.EBApp.workspace.clear();
            window.EBApp.programmeNom = 'Programme';
            var nomEl = document.getElementById('nom-programme');
            if (nomEl) nomEl.textContent = 'Programme';
            // Recrée les blocs de départ
            var demarrage = window.EBApp.workspace.newBlock('g_au_demarrage');
            demarrage.initSvg(); demarrage.render(); demarrage.moveBy(30, 30);
            var toujours = window.EBApp.workspace.newBlock('g_toujours');
            toujours.initSvg(); toujours.render(); toujours.moveBy(30, 150);
            if (window.mettreAJourCode) window.mettreAJourCode();
        }
    }

    function actionOuvrir() {
        var input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.addEventListener('change', function() {
            var fichier = this.files[0];
            if (!fichier) return;
            var reader = new FileReader();
            reader.onload = function(e) {
                try {
                    var donnees = JSON.parse(e.target.result);
                    if (donnees.application !== 'EasyBloc Galaxia') {
                        alert('Ce fichier ne belongs pas à EasyBloc Galaxia.');
                        return;
                    }
                    if (donnees.nom) {
                        window.EBApp.programmeNom = donnees.nom;
                        var nomEl = document.getElementById('nom-programme');
                        if (nomEl) nomEl.textContent = donnees.nom;
                    }
                    if (donnees.blocks && window.EBApp.workspace) {
                        window.EBApp.workspace.clear();
                        Blockly.serialization.workspaces.load(donnees.blocks, window.EBApp.workspace);
                        if (window.mettreAJourCode) window.mettreAJourCode();
                    }
                } catch (err) {
                    alert('Erreur de lecture du fichier : ' + err.message);
                }
            };
            reader.readAsText(fichier);
        });
        input.click();
    }

    function actionEnregistrer() {
        if (!window.EBApp.workspace) return;
        try {
            var state = Blockly.serialization.workspaces.save(window.EBApp.workspace);
            var donnees = {
                application: 'EasyBloc Galaxia',
                version: 1,
                nom: window.EBApp.programmeNom || 'Programme',
                montage: null,
                reseau: null,
                blocks: state
            };
            telechargerFichier(JSON.stringify(donnees, null, 1),
                (window.EBApp.programmeNom || 'programme') + '.json', 'application/json');
        } catch (e) {
            alert('Erreur d\'enregistrement : ' + e.message);
        }
    }

    function actionTelechargerPy() {
        if (!window.EBApp.workspace || !window.genererPython) return;
        try {
            var code = window.genererPython(window.EBApp.workspace);
            telechargerFichier(code, 'code.py', 'text/x-python');
        } catch (e) {
            alert('Erreur de génération : ' + e.message);
        }
    }

    function telechargerFichier(contenu, nom, type) {
        var blob = new Blob([contenu], { type: type });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = nom;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // ========================================================
    // Actions Affichage
    // ========================================================
    function menuAffichage(ancre) {
        var theme = 'light', contraste = 'normal', saison = 'aucune';
        try {
            theme = localStorage.getItem('eb_theme') || 'light';
            contraste = localStorage.getItem('eb_contraste') || 'normal';
            saison = localStorage.getItem('eb_saison') || 'aucune';
        } catch (e) {}

        creerMenu(ancre, [
            { label: 'Thème', separateur: false, icone: null, action: null, labelHeader: true },
            { label: 'Clair', coche: theme === 'light', action: function() { window.EB_themes.changerTheme('light'); } },
            { label: 'Sombre', coche: theme === 'dark', action: function() { window.EB_themes.changerTheme('dark'); } },
            { separateur: true },
            { label: 'Contraste', labelHeader: true },
            { label: 'Normal', coche: contraste === 'normal', action: function() { window.EB_themes.changerContraste('normal'); } },
            { label: 'Élevé', coche: contraste === 'high', action: function() { window.EB_themes.changerContraste('high'); } },
            { separateur: true },
            { label: 'Saison', labelHeader: true },
            { label: 'Aucune', coche: saison === 'aucune', action: function() { window.EB_themes.changerSaison('aucune'); } },
            { label: 'Printemps', coche: saison === 'printemps', action: function() { window.EB_themes.changerSaison('printemps'); } },
            { label: 'Été', coche: saison === 'ete', action: function() { window.EB_themes.changerSaison('ete'); } },
            { label: 'Automne', coche: saison === 'automne', action: function() { window.EB_themes.changerSaison('automne'); } },
            { label: 'Noël', coche: saison === 'noel', action: function() { window.EB_themes.changerSaison('noel'); } }
        ]);
    }

    // ========================================================
    // Actions Aide
    // ========================================================
    function menuAide(ancre) {
        creerMenu(ancre, [
            { label: 'Bien démarrer', icone: 'aide', action: function() {
                alert('Bienvenue dans EasyBloc Galaxia !\n\n1. Choisissez des blocs dans la boîte à outils à gauche.\n2. Assemblez-les pour former votre programme.\n3. Lancez la simulation pour voir le résultat.\n4. Téléversez sur votre carte Galaxia avec le bouton Téléverser.');
            }},
            { label: 'Visite guidée', icone: ' simulation', action: function() {
                if (window.EB_tuto && window.EB_tuto.demarrerVisite) window.EB_tuto.demarrerVisite('generale');
                else alert('Les visites guidées seront disponibles prochainement.');
            }},
            { separateur: true },
            { label: 'Tutoriel : flasher MicroPython', icone: 'televerser', action: function() {
                alert('Pour flasher MicroPython sur votre carte Galaxia :\n\n1. Téléchargez le firmware MicroPython depuis le site de Thingz.\n2. Branchez la carte en USB.\n3. Utilisez un outil de flashage (thony, mptool...).\n4. Revenez ici et cliquez sur Connecter puis Téléverser.');
            }},
            { separateur: true },
            { label: 'Galaxia V0.9', action: function() {} }
        ]);
    }

    // ========================================================
    // Actions Fichier (menu)
    // ========================================================
    function menuFichier(ancre) {
        creerMenu(ancre, [
            { label: 'Nouveau projet', icone: 'nouveau', action: actionNouveau },
            { label: 'Ouvrir un programme (.json)', icone: 'ouvrir', action: actionOuvrir },
            { label: 'Enregistrer le programme (.json)', icone: 'enregistrer', raccourci: 'Ctrl+S', action: actionEnregistrer },
            { separateur: true },
            { label: 'Télécharger le code (.py)', icone: 'telecharger', action: actionTelechargerPy },
            { separateur: true },
            { label: 'Exercices pas à pas', icone: 'aide', action: function() {
                if (window.EB_exercices && window.EB_exercices.ouvrir) window.EB_exercices.ouvrir();
                else alert('Les exercices seront disponibles prochainement.');
            }},
            { label: 'Simulation de réseau', icone: 'montage', action: function() {
                if (window.EB_reseauVue && window.EB_reseauVue.ouvrir) window.EB_reseauVue.ouvrir();
                else alert('La vue Réseau sera disponible prochainement.');
            }},
            { separateur: true },
            { label: 'Multi-éditeur radio (2 cartes)', icone: 'radio', action: function() {
                window.open('multi.html', '_blank');
            }}
        ]);
    }

    // ========================================================
    // Renommage du programme
    // ========================================================
    function initNomProgramme() {
        var nomEl = document.getElementById('nom-programme');
        if (!nomEl) return;
        nomEl.addEventListener('click', function() {
            var nouveau = prompt('Nom du programme :', window.EBApp.programmeNom || 'Programme');
            if (nouveau && nouveau.trim()) {
                window.EBApp.programmeNom = nouveau.trim();
                nomEl.textContent = window.EBApp.programmeNom;
                document.title = 'EasyBloc Galaxia — ' + window.EBApp.programmeNom;
            }
        });
    }

    // ========================================================
    // Capture PNG des blocs
    // ========================================================
    function actionCapture() {
        if (!window.EBApp.workspace) return;
        // Utilise l'API Blockly pour exporter en PNG
        if (Blockly.JavaScript && Blockly.JavaScript.workspaceToCode) {
            // Fallback : copie le XML dans un fichier texte si PNG non disponible
            try {
                var xml = Blockly.Xml.workspaceToDom(window.EBApp.workspace);
                var texte = Blockly.Xml.domToText(xml);
                telechargerFichier(texte, (window.EBApp.programmeNom || 'programme') + '.xml', 'text/xml');
            } catch (e) {
                alert('Capture non disponible : ' + e.message);
            }
        }
    }

    // ========================================================
    // Raccourcis clavier
    // ========================================================
    function initRaccourcis() {
        document.addEventListener('keydown', function(e) {
            // Ctrl+Z / Ctrl+Maj+Z : défaire/refaire
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                if (!window.EBApp.workspace) return;
                if (e.shiftKey) window.EBApp.workspace.undo(true);
                else window.EBApp.workspace.undo(false);
            }
            // Ctrl+S : enregistrer
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                actionEnregistrer();
            }
            // Ctrl+Alt+Maj+A : afficher/masquer le bouton Options
            if (e.ctrlKey && e.altKey && e.shiftKey && e.key === 'A') {
                e.preventDefault();
                var btn = document.getElementById('btn-options');
                if (btn) btn.style.display = btn.style.display === 'none' ? '' : 'none';
            }
        });
    }

    // ========================================================
    // Initialisation
    // ========================================================
    document.addEventListener('DOMContentLoaded', function() {
        // Menu Affichage
        var btnAffichage = document.getElementById('menu-affichage');
        if (btnAffichage) {
            btnAffichage.addEventListener('click', function(e) {
                e.stopPropagation();
                menuAffichage(this);
            });
        }

        // Menu Fichier
        var btnFichier = document.getElementById('menu-fichier');
        if (btnFichier) {
            btnFichier.addEventListener('click', function(e) {
                e.stopPropagation();
                menuFichier(this);
            });
        }

        // Menu Aide
        var btnAide = document.getElementById('menu-aide');
        if (btnAide) {
            btnAide.addEventListener('click', function(e) {
                e.stopPropagation();
                menuAide(this);
            });
        }

        // Bouton capture
        var btnCapture = document.getElementById('btn-capture');
        if (btnCapture) btnCapture.addEventListener('click', actionCapture);

        // Bouton défaire / refaire
        var btnDefaire = document.getElementById('btn-defaire');
        if (btnDefaire) btnDefaire.addEventListener('click', function() {
            if (window.EBApp.workspace) window.EBApp.workspace.undo(false);
        });
        var btnRefaire = document.getElementById('btn-refaire');
        if (btnRefaire) btnRefaire.addEventListener('click', function() {
            if (window.EBApp.workspace) window.EBApp.workspace.undo(true);
        });

        // Bouton radio → multi-éditeur
        var btnRadio = document.getElementById('btn-radio');
        if (btnRadio) btnRadio.addEventListener('click', function() {
            window.open('multi.html', '_blank');
        });

        // Copier le code
        var btnCopier = document.getElementById('btn-copier-code');
        if (btnCopier) btnCopier.addEventListener('click', function() {
            var code = document.querySelector('#code-python code');
            if (!code) return;
            navigator.clipboard.writeText(code.textContent).then(function() {
                btnCopier.textContent = 'Copié !';
                setTimeout(function() { btnCopier.textContent = 'Copier'; }, 1500);
            }).catch(function() {
                alert('Copie impossible.');
            });
        });

        initNomProgramme();
        initRaccourcis();
    });

    // Expose les fonctions pour les autres modules
    window.EB_bandeau = {
        actionNouveau: actionNouveau,
        actionOuvrir: actionOuvrir,
        actionEnregistrer: actionEnregistrer,
        actionTelechargerPy: actionTelechargerPy
    };
})();
