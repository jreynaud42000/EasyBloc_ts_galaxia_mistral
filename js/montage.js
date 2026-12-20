/* EasyBloc Galaxia — montage.js (module ES)
 * Vue montage : représentation graphique des modules connectés à la carte.
 * Importé comme module ES par index.html.
 */
"use strict";

import { dessinsModules, getDessinModule } from './modules-dessins.js';

// ============================================================
// État du montage
// ============================================================
var modulesPlaces = [];  // [{ id, type, broche, x, y }]

// Positions des ports Grove sur la carte (en % du conteneur)
var portsGrove = {
    'P19': { x: 95, y: 50, cote: 'droit' },  // Grove 1 haut
    'P20': { x: 95, y: 55, cote: 'droit' },  // Grove 1 bas
    'P7':  { x: 5,  y: 50, cote: 'gauche' }, // Grove 2 haut
    'P6':  { x: 5,  y: 55, cote: 'gauche' }  // Grove 2 bas
};

// ============================================================
// Rendu de la vue montage
// ============================================================
export function rendreMontage(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;

    var html = '<div class="montage-carte">';
    html += getDessinModule('galaxia');
    html += '</div>';
    html += '<div class="montage-modules">';

    modulesPlaces.forEach(function(m) {
        html += '<div class="montage-module" data-broche="' + m.broche + '" style="left:' + m.x + '%;top:' + m.y + '%">';
        html += getDessinModule(m.type);
        html += '<span class="montage-module-nom">' + m.nom + '</span>';
        html += '</div>';
    });

    html += '</div>';
    container.innerHTML = html;
}

// ============================================================
// Placement d'un module
// ============================================================
export function placerModule(type, broche, nom) {
    var port = portsGrove[broche] || { x: 50, y: 50 };
    var module = {
        id: 'mod_' + Date.now(),
        type: type,
        broche: broche,
        nom: nom || type,
        x: port.x + (Math.random() * 10 - 5),
        y: port.y + (Math.random() * 10 - 5)
    };
    modulesPlaces.push(module);

    // Synchronise avec l'état global
    if (window.EB_montageGalaxia) {
        window.EB_montageGalaxia.definirModule(broche, type, nom);
    }
    return module;
}

export function retirerModule(id) {
    var idx = modulesPlaces.findIndex(function(m) { return m.id === id; });
    if (idx >= 0) {
        var m = modulesPlaces[idx];
        if (window.EB_montageGalaxia) {
            window.EB_montageGalaxia.retirerModule(m.broche);
        }
        modulesPlaces.splice(idx, 1);
    }
}

export function getModules() {
    return modulesPlaces;
}

// ============================================================
// Ouverture de la vue montage dans une fenêtre
// ============================================================
export function ouvrirVueMontage() {
    var win = window.open('', 'EasyBloc Montage', 'width=700,height=500');
    if (!win) return;

    win.document.write(
        '<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8">' +
        '<title>Montage — EasyBloc Galaxia</title>' +
        '<style>' +
        'body{margin:0;font-family:Inter,sans-serif;background:#f0f0f0}' +
        'header{background:#6a2c91;color:#fff;padding:10px 16px}' +
        'header h1{font-size:16px;margin:0}' +
        '#montage-zone{display:flex;align-items:center;justify-content:center;padding:20px;min-height:400px}' +
        '.montage-carte{width:320px}' +
        '.montage-carte svg{width:100%;height:auto}' +
        '.montage-modules{position:relative;width:100%;height:400px}' +
        '.montage-module{position:absolute;width:60px;text-align:center;transform:translate(-50%,-50%)}' +
        '.montage-module svg{width:50px;height:50px}' +
        '.montage-module-nom{display:block;font-size:10px;margin-top:2px}' +
        '</style></head><body>' +
        '<header><h1>Vue Montage — Modules connectés</h1></header>' +
        '<div id="montage-zone"></div>' +
        '<script type="module">' +
        'import { rendreMontage, getModules } from "' + location.origin + '/js/montage.js";' +
        'rendreMontage("montage-zone");' +
        'const mods = getModules();' +
        'if(mods.length===0){' +
        '  document.getElementById("montage-zone").innerHTML += "<p style=text-align:center;color:#888>Aucun module placé. Utilisez le menu contextuel d\'un bloc pour « Câbler automatiquement »."</p>";' +
        '}' +
        '<\/script></body></html>'
    );
    win.document.close();
}

// Expose aussi sur window pour la compatibilité
window.EB_montage = {
    rendre: rendreMontage,
    placer: placerModule,
    retirer: retirerModule,
    getModules: getModules,
    ouvrir: ouvrirVueMontage
};
