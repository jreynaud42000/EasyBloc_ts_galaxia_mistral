/* EasyBloc Galaxia — montage-galaxia.js
 * État en direct des modules connectés au montage, lu par le simulateur.
 * Maintient la correspondance broche → module et expose l'état au simulateur.
 */
"use strict";

(function() {

    // Montage : { broche: { type, nom, etat } }
    var montage = {};

    // Types de modules qui occupent une broche
    var typesModules = ['bouton', 'led', 'buzzer', 'ultrason', 'dht', 'lcd', 'oled',
                        'afficheur4', 'servo', 'neopixel', 'pir', 'joystick'];

    // ========================================================
    // Gestion du montage
    // ========================================================

    function definirModule(broche, type, nom) {
        montage[broche] = { type: type, nom: nom || type, etat: etatInitial(type) };
        if (window.S && window.S.etat) {
            window.S.etat.modules = window.S.etat.modules || {};
            window.S.etat.modules[broche] = montage[broche];
        }
    }

    function etatInitial(type) {
        switch (type) {
            case 'led': return { couleur: '#000000' };
            case 'neopixel': return { leds: [] };
            case 'servo': return { angle: 90 };
            case 'buzzer': return { actif: false };
            case 'lcd': return { lignes: ['', ''] };
            case 'oled': return { lignes: [] };
            case 'afficheur4': return { valeur: '0000' };
            default: return {};
        }
    }

    function retirerModule(broche) {
        delete montage[broche];
        if (window.S && window.S.etat && window.S.etat.modules) {
            delete window.S.etat.modules[broche];
        }
    }

    function getModule(broche) {
        return montage[broche] || null;
    }

    function getMontage() {
        return JSON.parse(JSON.stringify(montage));
    }

    function setMontage(m) {
        montage = m || {};
        if (window.S && window.S.etat) {
            window.S.etat.modules = montage;
        }
    }

    function modulesSurBroche(broche) {
        // Un module sur une broche Grove utilise la paire (ex: P0/P1 pour I2C)
        return Object.keys(montage).filter(function(b) { return b === broche; });
    }

    // ========================================================
    // Interface avec le simulateur
    // ========================================================

    // Appelé par les générateurs de simulation des blocs modules
    function appliquerAction(broche, action, params) {
        var module = montage[broche];
        if (!module) {
            // Crée un module implicite selon l'action
            if (action === 'servo') module = { type: 'servo', nom: 'Servo', etat: { angle: 90 } };
            else if (action === 'neopixel') module = { type: 'neopixel', nom: 'Neopixel', etat: { leds: [] } };
            else if (action === 'buzzer') module = { type: 'buzzer', nom: 'Buzzer', etat: { actif: false } };
            else module = { type: 'inconnu', nom: broche, etat: {} };
            montage[broche] = module;
        }

        switch (action) {
            case 'servo':
                module.etat.angle = params.angle;
                break;
            case 'neopixelLed':
                module.etat.leds[params.index] = params.couleur;
                break;
            case 'neopixelTout':
                module.etat.leds = module.etat.leds.map(function() { return params.couleur; });
                if (module.etat.leds.length === 0) {
                    module.etat.leds = [params.couleur, params.couleur, params.couleur, params.couleur];
                }
                break;
            case 'buzzer':
                module.etat.actif = params.actif;
                break;
            case 'lcdTexte':
                if (!module.etat.lignes) module.etat.lignes = ['', ''];
                module.etat.lignes[params.y] = params.texte;
                break;
        }

        if (window.S && window.S.etat) {
            window.S.etat.modules = montage;
        }
        if (window.EB_simulateur_majModules) window.EB_simulateur_majModules();
    }

    // ========================================================
    // API publique
    // ========================================================
    window.EB_montageGalaxia = {
        definirModule: definirModule,
        retirerModule: retirerModule,
        getModule: getModule,
        getMontage: getMontage,
        setMontage: setMontage,
        appliquerAction: appliquerAction,
        typesModules: typesModules
    };

    // Initialise l'état modules du simulateur
    if (window.S && window.S.etat) {
        window.S.etat.modules = montage;
    }
})();
