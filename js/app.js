/* EasyBloc Galaxia — app.js
 * Application principale : espace de travail Blockly, menus, fichiers, panneaux, console.
 */
"use strict";

// ============================================================
// État global de l'application
// ============================================================
var EBApp = {
    workspace: null,
    programmeNom: 'Programme',
    editeur: 1,  // 1 ou 2 pour le multi-éditeur
    simulationEnCours: false
};

// ============================================================
// Initialisation de Blockly
// ============================================================

function initBlockly() {
    // Configuration des générateurs
    Blockly.Python.INDENT = '    ';
    Blockly.JavaScript.INDENT = '  ';

    // Options du workspace
    var options = {
        toolbox: window.EB_BOITE,
        renderer: 'thrasos',
        trashcan: true,
        scrollbars: true,
        sounds: false,
        grid: {
            spacing: 20,
            length: 3,
            colour: '#ccc',
            snap: true
        },
        zoom: {
            controls: true,
            wheel: true,
            startScale: 1.0,
            maxScale: 3,
            minScale: 0.3,
            scaleSpeed: 1.2
        },
        move: {
            scrollbars: true,
            drag: true,
            wheel: false
        }
    };

    // Crée le workspace
    EBApp.workspace = Blockly.inject('blocklyDiv', options);

    // Active la recherche de blocs dans la toolbox
    if (EBApp.workspace.getToolbox()) {
        EBApp.workspace.getToolbox().initSearch();
    }

    // Ajoute les data-category aux lignes de toolbox pour les icônes CSS
    setTimeout(function() {
        var rows = document.querySelectorAll('.blocklyToolboxDiv .blocklyTreeRow');
        rows.forEach(function(row) {
            var label = row.querySelector('.blocklyTreeLabel');
            if (label && !row.hasAttribute('data-category')) {
                row.setAttribute('data-category', label.textContent || '');
            }
        });
    }, 500);

    // Programme de départ : deux chapeaux non reliés
    creerProgrammeDepart(EBApp.workspace);

    // Désactive les blocs orphelins (isolés)
    EBApp.workspace.addChangeListener(function(e) {
        if (e.type === Blockly.Events.BLOCK_CREATE ||
            e.type === Blockly.Events.BLOCK_DELETE ||
            e.type === Blockly.Events.BLOCK_MOVE) {
            Blockly.Events.disableOrphans(e);
        }
        // Mise à jour du code Python à chaque changement
        if (!e.isUiEvent) {
            mettreAJourCode();
            sauvegarderAutomatique();
        }
    });

    // Redimensionne Blockly au chargement
    setTimeout(function() {
        Blockly.svgResize(EBApp.workspace);
    }, 100);
}

// Crée les blocs de départ : « au démarrage » et « répéter indéfiniment »
function creerProgrammeDepart(ws) {
    if (ws.getTopBlocks(false).length > 0) return;  // Ne fait rien si déjà des blocs

    var demarrage = ws.newBlock('g_au_demarrage');
    demarrage.initSvg();
    demarrage.render();
    demarrage.moveBy(30, 30);

    var toujours = ws.newBlock('g_toujours');
    toujours.initSvg();
    toujours.render();
    toujours.moveBy(30, 150);
}

// ============================================================
// Mise à jour du panneau Code (transcription MicroPython)
// ============================================================

function mettreAJourCode() {
    if (!EBApp.workspace) return;
    try {
        var code = window.genererPython(EBApp.workspace);
        var codeElement = document.querySelector('#code-python code');
        if (codeElement) {
            codeElement.textContent = code;
            // Coloration syntaxique simple
            colorerCode(codeElement);
        }
    } catch (e) {
        console.error('Erreur de génération Python:', e);
    }
}

// Coloration syntaxique simple du code Python
function colorerCode(element) {
    var code = element.textContent;
    code = code
        .replace(/(#[^\n]*)/g, '<span class="py-comment">$1</span>')
        .replace(/(\b(?:def|class|if|elif|else|for|while|import|from|return|pass|break|continue|and|or|not|in|is|None|True|False|global|try|except)\b)/g, '<span class="py-mot-cle">$1</span>')
        .replace(/('[^'\n]*'|"[^"\n]*")/g, '<span class="py-texte">$1</span>')
        .replace(/(\b\d+\.?\d*\b)/g, '<span class="py-nombre">$1</span>');
    element.innerHTML = code;
}

// ============================================================
// Sauvegarde automatique
// ============================================================

var sauvegardeTimer = null;

function sauvegarderAutomatique() {
    if (sauvegardeTimer) clearTimeout(sauvegardeTimer);
    sauvegardeTimer = setTimeout(function() {
        try {
            var state = Blockly.serialization.workspaces.save(EBApp.workspace);
            var donnees = {
                application: 'EasyBloc Galaxia',
                version: 1,
                nom: EBApp.programmeNom,
                montage: null,
                reseau: null,
                blocks: state
            };
            var cle = 'eb_galaxia_programme';
            if (EBApp.editeur > 1) cle += '_ed' + EBApp.editeur;
            localStorage.setItem(cle, JSON.stringify(donnees));
        } catch (e) {
            console.error('Erreur de sauvegarde:', e);
        }
    }, 150);
}

// Charge la sauvegarde automatique au démarrage
function chargerSauvegarde() {
    try {
        var cle = 'eb_galaxia_programme';
        if (EBApp.editeur > 1) cle += '_ed' + EBApp.editeur;
        var donnees = localStorage.getItem(cle);
        if (!donnees) return false;
        var parsed = JSON.parse(donnees);
        if (parsed.application !== 'EasyBloc Galaxia') return false;
        if (parsed.nom) EBApp.programmeNom = parsed.nom;
        var nomElement = document.getElementById('nom-programme');
        if (nomElement) nomElement.textContent = EBApp.programmeNom;
        if (parsed.blocks) {
            Blockly.serialization.workspaces.load(parsed.blocks, EBApp.workspace);
        }
        return true;
    } catch (e) {
        console.error('Erreur de chargement:', e);
        return false;
    }
}

// ============================================================
// Console
// ============================================================

function consoleLog(message, source) {
    source = source || 'info';
    var container = document.getElementById('console-lignes');
    if (!container) return;
    var ligne = document.createElement('div');
    ligne.className = 'console-ligne';
    ligne.setAttribute('data-src', source);
    ligne.setAttribute('data-t', new Date().toLocaleTimeString('fr-FR'));
    ligne.textContent = message;
    container.appendChild(ligne);
    container.scrollTop = container.scrollHeight;
}

// ============================================================
// Panneaux (bascules Console / Simulation / Code)
// ============================================================

function initPanneaux() {
    // Bascule Console
    var btnConsole = document.getElementById('btn-console');
    if (btnConsole) {
        btnConsole.addEventListener('click', function() {
            this.classList.toggle('active');
            var console_ = document.getElementById('console-container');
            if (console_) console_.classList.toggle('hidden');
            redimensionner();
        });
    }

    // Bascule Simulation
    var btnSim = document.getElementById('btn-simulation');
    if (btnSim) {
        btnSim.addEventListener('click', function() {
            this.classList.toggle('active');
            var sim = document.getElementById('simulator-container');
            if (sim) sim.classList.toggle('hidden');
            redimensionner();
        });
    }

    // Bascule Code
    var btnCode = document.getElementById('btn-code');
    if (btnCode) {
        btnCode.addEventListener('click', function() {
            this.classList.toggle('active');
            var code = document.getElementById('code-container');
            if (code) code.classList.toggle('hidden');
            redimensionner();
        });
    }

    // Réduction de la console
    var btnReduire = document.getElementById('console-reduire');
    if (btnReduire) {
        btnReduire.addEventListener('click', function() {
            var console_ = document.getElementById('console-container');
            if (console_) console_.classList.toggle('replie');
            redimensionner();
        });
    }

    // Onglets de la console
    var tabs = document.querySelectorAll('.console-tabs button');
    tabs.forEach(function(tab) {
        tab.addEventListener('click', function() {
            tabs.forEach(function(t) { t.classList.remove('tab-active'); });
            this.classList.add('tab-active');
            var nom = this.getAttribute('data-tab');
            document.getElementById('console-lignes').style.display = nom === 'console' ? '' : 'none';
            document.getElementById('graphique-content').style.display = nom === 'graphique' ? '' : 'none';
        });
    });
}

// Redimensionne Blockly après un changement de layout
function redimensionner() {
    if (EBApp.workspace) {
        setTimeout(function() { Blockly.svgResize(EBApp.workspace); }, 50);
    }
}

// ============================================================
// Démarrage de l'application
// ============================================================

function demarrerApp() {
    // Détecte le mode multi-éditeur
    var params = new URLSearchParams(window.location.search);
    var ed = params.get('editeur');
    if (ed) EBApp.editeur = parseInt(ed, 10) || 1;

    initBlockly();
    initPanneaux();

    // Charge la sauvegarde ou crée le programme de départ
    if (!chargerSauvegarde()) {
        // Le programme de départ est déjà créé par initBlockly
    }

    mettreAJourCode();
    consoleLog('EasyBloc Galaxia V0.9 — Prêt.', 'info');
}

// Lance l'application au chargement de la page
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', demarrerApp);
} else {
    demarrerApp();
}
