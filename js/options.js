/* EasyBloc Galaxia — options.js
 * Panneau enseignant : réorganisation des catégories, masquage, renommage,
 * recoloration. Réglages sauvegardés dans localStorage.
 */
"use strict";

(function() {

    // ========================================================
    // Réglages sauvegardés
    // ============================================================
    var reglages = {
        categories: []  // [{ id, nom, couleur, visible, ordre }]
    };

    function chargerReglages() {
        try {
            var data = localStorage.getItem('eb_options_categories');
            if (data) reglages.categories = JSON.parse(data);
        } catch (e) {}
    }

    function sauvegarderReglages() {
        try {
            localStorage.setItem('eb_options_categories', JSON.stringify(reglages.categories));
        } catch (e) {}
    }

    // ========================================================
    // Application des réglages à la toolbox
    // ============================================================
    function appliquerReglages(ws) {
        if (!ws || reglages.categories.length === 0) return;

        var toolbox = ws.getToolbox();
        if (!toolbox) return;

        // Reconstruit la toolbox à partir de l'original
        var nouvelleBoite = JSON.parse(JSON.stringify(window.EB_BOITE));

        reglages.categories.forEach(function(reglage) {
            var cat = nouvelleBoite.contents.find(function(c) {
                return c.kind === 'category' && c.name === reglage.nomOriginal;
            });
            if (!cat) return;
            if (reglage.visible === false) {
                cat.kind = 'sep';  // Remplace par un séparateur (masqué)
            } else {
                if (reglage.nom) cat.name = reglage.nom;
                if (reglage.couleur) cat.colour = reglage.couleur;
            }
        });

        // Réordonne
        reglages.categories.slice().sort(function(a, b) { return a.ordre - b.ordre; }).forEach(function(reglage, idx) {
            var cat = nouvelleBoite.contents.find(function(c) {
                return c.kind === 'category' && (c.name === reglage.nom || c.name === reglage.nomOriginal);
            });
            if (cat) {
                nouvelleBoite.contents.splice(nouvelleBoite.contents.indexOf(cat), 1);
                nouvelleBoite.contents.splice(idx, 0, cat);
            }
        });

        ws.updateToolbox(nouvelleBoite);
    }

    // Initialise les réglages à partir de la toolbox actuelle
    function initialiserReglages() {
        if (reglages.categories.length > 0) return;
        var boite = window.EB_BOITE;
        if (!boite) return;
        reglages.categories = boite.contents
            .filter(function(c) { return c.kind === 'category'; })
            .map(function(c, idx) {
                return {
                    nomOriginal: c.name,
                    nom: c.name,
                    couleur: c.colour,
                    visible: true,
                    ordre: idx
                };
            });
    }

    // ========================================================
    // Interface du panneau Options
    // ============================================================
    function ouvrirPanneau() {
        initialiserReglages();
        chargerReglages();

        var win = window.open('', 'EasyBloc Options', 'width=500,height=600');
        if (!win) return;

        var listeHtml = reglages.categories.map(function(cat, idx) {
            return '<div class="cat-row" data-idx="' + idx + '" draggable="true">' +
                '<span class="drag-handle">⋮⋮</span>' +
                '<span class="cat-couleur" style="background:' + cat.couleur + '"></span>' +
                '<input type="text" class="cat-nom" value="' + cat.nom + '">' +
                '<input type="color" class="cat-couleur-input" value="' + cat.couleur + '">' +
                '<button class="cat-visible" title="Masquer/afficher">' + (cat.visible ? '👁' : '👁‍🗨') + '</button>' +
                '</div>';
        }).join('');

        win.document.write(
            '<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8">' +
            '<title>Options enseignant — EasyBloc Galaxia</title>' +
            '<style>' +
            'body{margin:0;font-family:Inter,sans-serif;padding:16px;background:#f5f5f5}' +
            'h1{font-size:18px;color:#6a2c91}' +
            '.cat-row{display:flex;align-items:center;gap:8px;background:#fff;padding:8px;border:1px solid #ddd;border-radius:4px;margin-bottom:4px}' +
            '.drag-handle{cursor:grab;color:#999}' +
            '.cat-couleur{width:20px;height:20px;border-radius:4px;flex-shrink:0}' +
            '.cat-nom{flex:1;border:1px solid #ccc;padding:4px 8px;border-radius:4px;font-size:13px}' +
            '.cat-couleur-input{width:32px;height:32px;border:none;cursor:pointer}' +
            '.cat-visible{background:none;border:none;cursor:pointer;font-size:16px}' +
            '.actions{margin-top:16px;display:flex;gap:8px}' +
            'button{padding:8px 16px;border:none;border-radius:4px;cursor:pointer;font-size:13px;min-height:36px}' +
            '.btn-sauvegarder{background:#4caa3c;color:#fff}' +
            '.btn-reinitialiser{background:#6c757d;color:#fff}' +
            'p.note{font-size:12px;color:#888;margin-top:16px}' +
            '</style></head><body>' +
            '<h1>Panneau enseignant</h1>' +
            '<p style="font-size:13px;color:#555">Réorganisez, renommez, masquez ou recolorisez les catégories de la boîte à outils.</p>' +
            '<div id="categories">' + listeHtml + '</div>' +
            '<div class="actions">' +
            '<button class="btn-sauvegarder" onclick="sauvegarder()">Sauvegarder</button>' +
            '<button class="btn-reinitialiser" onclick="reinitialiser()">Réinitialiser</button>' +
            '</div>' +
            '<p class="note">Astuce : Ctrl+Alt+Maj+A dans l\'application affiche/masque ce panneau (simple dissuasion, pas un mot de passe).</p>' +
            '<script>' +
            'function sauvegarder(){' +
            '  var rows=document.querySelectorAll(".cat-row");' +
            '  var data=[];' +
            '  rows.forEach(function(row,idx){' +
            '    data.push({' +
            '      nomOriginal: window.opener.EB_options.reglages.categories[idx].nomOriginal,' +
            '      nom: row.querySelector(".cat-nom").value,' +
            '      couleur: row.querySelector(".cat-couleur-input").value,' +
            '      visible: row.querySelector(".cat-visible").getAttribute("data-visible")!=="false",' +
            '      ordre: idx' +
            '    });' +
            '  });' +
            '  window.opener.EB_options.appliquer(data);' +
            '  alert("Réglages sauvegardés.");' +
            '  window.close();' +
            '}' +
            'function reinitialiser(){' +
            '  localStorage.removeItem("eb_options_categories");' +
            '  window.opener.EB_options.reinitialiser();' +
            '  alert("Réglages réinitialisés.");' +
            '  window.close();' +
            '}' +
            'document.querySelectorAll(".cat-visible").forEach(function(btn){' +
            '  btn.setAttribute("data-visible", "true");' +
            '  btn.addEventListener("click",function(){' +
            '    var v=this.getAttribute("data-visible")==="true"?' +
            '      (this.setAttribute("data-visible","false"),this.textContent="👁‍🗨")?' +
            '      (this.setAttribute("data-visible","true"),this.textContent="👁")?' +
            '  });' +
            '});' +
            '<\/script></body></html>'
        );
        win.document.close();
    }

    // ========================================================
    // API publique
    // ============================================================
    window.EB_options = {
        ouvrir: ouvrirPanneau,
        appliquer: function(nouvelleData) {
            reglages.categories = nouvelleData;
            sauvegarderReglages();
            if (window.EBApp.workspace) appliquerReglages(window.EBApp.workspace);
        },
        reinitialiser: function() {
            reglages.categories = [];
            try { localStorage.removeItem('eb_options_categories'); } catch (e) {}
            if (window.EBApp.workspace && window.EB_BOITE) {
                window.EBApp.workspace.updateToolbox(window.EB_BOITE);
            }
        }
    };

    // Raccourci Ctrl+Alt+Maj+A pour afficher/masquer le bouton Options
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.altKey && e.shiftKey && e.key === 'A') {
            var btn = document.getElementById('btn-options');
            if (btn) {
                btn.style.display = btn.style.display === 'none' ? '' : 'none';
                if (btn.style.display !== 'none' && !btn.dataset.init) {
                    btn.dataset.init = '1';
                    btn.addEventListener('click', ouvrirPanneau);
                }
            }
        }
    });
})();
