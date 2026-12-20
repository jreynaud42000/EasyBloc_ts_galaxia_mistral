/* EasyBloc Galaxia — fiches.js
 * « Expliquer ce bloc » : menu contextuel et pages d'aide.
 */
"use strict";

(function() {

    // ========================================================
    // Base de connaissance des blocs
    // ============================================================
    var CONNAISSANCES = {
        // Programme
        'g_au_demarrage': {
            nom: 'Au démarrage',
            description: 'Ce bloc s\'exécute une seule fois, quand la carte démarre. Placez ici l\'initialisation de votre programme (connexion Wi-Fi, définition de variables, etc.).',
            exemple: 'Au démarrage : connecter au Wi-Fi « MaBox »'
        },
        'g_toujours': {
            nom: 'Répéter indéfiniment',
            description: 'Ce bloc s\'exécute en boucle sans fin, après « au démarrage ». C\'est le cœur de la plupart des programmes : lire un capteur, afficher une valeur, etc.',
            exemple: 'Répéter indéfiniment : afficher la température, attendre 2 secondes'
        },
        'g_quand_bouton': {
            nom: 'Quand le bouton est appuyé',
            description: 'Ce bloc réagit à un appui sur le bouton A ou B de la carte. Son contenu s\'exécute une fois à chaque appui.',
            exemple: 'Quand le bouton A est appuyé : allumer la LED en rouge'
        },
        'g_quand_touche': {
            nom: 'Quand une touche est touchée',
            description: 'Réagit au contact des touches sensitives N/S/E/O (haut, bas, est, ouest) de la carte.',
            exemple: 'Quand la touche haut est touchée : afficher « Haut »'
        },
        'g_quand_geste': {
            nom: 'Quand un geste est détecté',
            description: 'Réagit aux gestes de l\'accéléromètre : secouer la carte, l\'incliner, la mettre face contre table, etc.',
            exemple: 'Quand la carte est secouée : jouer un son'
        },
        // Affichage
        'g_afficher': {
            nom: 'Afficher',
            description: 'Écrit une ligne de texte sur l\'écran de la carte (mode console). Utile pour deboguer ou afficher des valeurs.',
            exemple: 'Afficher « Bonjour ! »'
        },
        'g_led_couleur': {
            nom: 'Allumer la LED en couleur',
            description: 'Allume la LED RGB de la carte avec la couleur choisie. Cliquez sur le carré de couleur pour en choisir une autre.',
            exemple: 'Allumer la LED en rouge vif'
        },
        'g_led_eteindre': {
            nom: 'Éteindre la LED',
            description: 'Éteint la LED RGB de la carte (met les trois composantes à zéro).',
            exemple: 'Éteindre la LED'
        },
        // Capteurs
        'g_temperature': {
            nom: 'Température',
            description: 'Lit la température interne de la carte en degrés Celsius. La carte chauffe un peu quand elle travaille : comptez environ 25-35 °C.',
            exemple: 'Afficher la température'
        },
        'g_lumiere': {
            nom: 'Niveau de lumière',
            description: 'Mesure la lumière ambiante avec le capteur de la carte. Valeurs de 0 (obscurité) à 1023 (pleine lumière).',
            exemple: 'Si la lumière est faible, allumer la LED'
        },
        'g_acceleration': {
            nom: 'Accélération',
            description: 'Lit l\'accéléromètre selon un axe (x, y ou z). Utile pour détecter l\'inclinaison ou les mouvements.',
            exemple: 'Accélération selon x'
        },
        // Temps
        'g_attendre': {
            nom: 'Attendre',
            description: 'Met le programme en pause pendant la durée indiquée (secondes ou millisecondes). Indispensable pour temporiser.',
            exemple: 'Attendre 1 seconde'
        },
        // Radio
        'g_radio_envoyer': {
            nom: 'Envoyer par radio',
            description: 'Envoie un message texte à toutes les cartes sur le même canal radio. Les cartes thingz sont à portée de quelques mètres.',
            exemple: 'Envoyer par radio « bonjour »'
        },
        'g_radio_recu': {
            nom: 'Quand un message radio est reçu',
            description: 'Ce chapeau s\'active quand une carte envoie un message radio sur le même canal. Le message est accessible avec le bloc « message radio reçu ».',
            exemple: 'Quand un message radio est reçu : afficher le message'
        },
        // Modules
        'g_servo': {
            nom: 'Servomoteur',
            description: 'Contrôle un servomoteur branché sur une broche. L\'angle va de 0° à 180°.',
            exemple: 'Servomoteur sur P0 angle 90°'
        },
        'g_ultrason': {
            nom: 'Distance ultrason',
            description: 'Measure la distance avec un capteur à ultrasons Grove (ex: HC-SR04). Renvoie la distance en cm, ou -1 si pas d\'écho.',
            exemple: 'Distance mesurée : si < 20 cm, arrêter'
        },
        // Grove
        'grove_bouton_appuye': {
            nom: 'Bouton poussoir Grove appuyé',
            description: 'Lit l\'état d\'un bouton poussoir Grove branché sur une broche. Renvoie vrai si enfoncé.',
            exemple: 'Si bouton poussoir sur P0 appuyé'
        },
        'grove_lcd_texte': {
            nom: 'LCD : afficher texte',
            description: 'Affiche du texte sur un écran LCD 16x2 Grove (I²C). x de 0 à 15, y de 0 à 1.',
            exemple: 'LCD : afficher « Bonjour » en x 0 y 0'
        },
        // Réseau
        'g_wifi_connecter': {
            nom: 'Se connecter au Wi-Fi',
            description: 'Connecte la carte au réseau Wi-Fi de votre établissement ou de votre box. À placer dans « au démarrage ».',
            exemple: 'Se connecter au Wi-Fi « Labo-Techno »'
        },
        'g_reseau_envoyer': {
            nom: 'Envoyer à une adresse IP',
            description: 'Envoie un message à une autre carte ou un autre appareil sur le réseau local (UDP port 5005).',
            exemple: 'Envoyer « bonjour » à 192.168.1.20'
        }
    };

    // ========================================================
    // Menu contextuel « Expliquer ce bloc »
    // ============================================================
    function initMenuContextuel() {
        if (typeof Blockly === 'undefined') return;

        var ancienMenu = Blockly.Block.prototype.customContextMenu;
        Blockly.Block.prototype.customContextMenu = function(options) {
            if (ancienMenu) ancienMenu.call(this, options);

            var connais = CONNAISSANCES[this.type];
            if (connais) {
                options.push({
                    enabled: true,
                    text: 'Expliquer ce bloc',
                    callback: function() { expliquerBloc(this.type); }.bind(this)
                });
            }

            // « Câbler automatiquement » pour les blocs modules
            if (this.type.indexOf('g_') === 0 || this.type.indexOf('grove_') === 0) {
                options.push({
                    enabled: true,
                    text: 'Câbler automatiquement',
                    callback: function() { cablerAutomatiquement(this); }.bind(this)
                });
            }
        };
    }

    // ========================================================
    // Explication d'un bloc
    // ============================================================
    function expliquerBloc(type) {
        var connais = CONNAISSANCES[type];
        if (!connais) {
            alert('Pas d\'explication disponible pour ce bloc.');
            return;
        }

        var win = window.open('', 'Explication', 'width=500,height=400');
        if (!win) {
            alert(connais.nom + '\n\n' + connais.description + (connais.exemple ? '\n\nExemple : ' + connais.exemple : ''));
            return;
        }

        win.document.write(
            '<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8">' +
            '<title>' + connais.nom + ' — Aide</title>' +
            '<style>' +
            'body{font-family:Inter,sans-serif;padding:24px;max-width:500px;margin:0 auto;color:#303030;line-height:1.6}' +
            'h1{color:#6a2c91;font-size:22px;border-bottom:2px solid #6a2c91;padding-bottom:8px}' +
            '.exemple{background:#f0f0f0;padding:12px;border-radius:6px;margin-top:16px;font-family:monospace;font-size:13px}' +
            '.footer{margin-top:24px;padding-top:12px;border-top:1px solid #ddd;font-size:12px;color:#888}' +
            '</style></head><body>' +
            '<h1>' + connais.nom + '</h1>' +
            '<p>' + connais.description + '</p>' +
            (connais.exemple ? '<div class="exemple">Exemple : ' + connais.exemple + '</div>' : '') +
            '<div class="footer">EasyBloc Galaxia V0.9 — Technologie Services</div>' +
            '</body></html>'
        );
        win.document.close();
    }

    // ========================================================
    // Câblage automatique d'un module
    // ============================================================
    function cablerAutomatiquement(block) {
        // Détecte le type de module à partir du bloc
        var typeModule = null;
        if (block.type.indexOf('servo') >= 0) typeModule = 'servo';
        else if (block.type.indexOf('neopixel') >= 0 || block.type.indexOf('np_') >= 0) typeModule = 'neopixel';
        else if (block.type.indexOf('buzzer') >= 0) typeModule = 'buzzer';
        else if (block.type.indexOf('ultrason') >= 0) typeModule = 'ultrason';
        else if (block.type.indexOf('dht') >= 0) typeModule = 'dht';
        else if (block.type.indexOf('lcdrgb') >= 0) typeModule = 'lcd';
        else if (block.type.indexOf('lcd') >= 0) typeModule = 'lcd';
        else if (block.type.indexOf('oled') >= 0) typeModule = 'oled';
        else if (block.type.indexOf('4d') >= 0) typeModule = 'afficheur4';
        else if (block.type.indexOf('pir') >= 0) typeModule = 'pir';
        else if (block.type.indexOf('joystick') >= 0) typeModule = 'joystick';
        else if (block.type.indexOf('bouton') >= 0) typeModule = 'bouton';
        else if (block.type.indexOf('led') >= 0) typeModule = 'led';

        if (!typeModule) {
            alert('Câblage automatique non disponible pour ce bloc.');
            return;
        }

        var broche = block.getFieldValue('BROCHE') || 'P0';
        if (window.EB_montage && window.EB_montage.placer) {
            window.EB_montage.placer(typeModule, broche.replace('pin', 'P'), typeModule);
            alert('Module « ' + typeModule + ' » câblé sur ' + broche.replace('pin', 'P') + '.\nOuvrez « Voir le montage » pour le voir.');
        } else {
            alert('Module « ' + typeModule + ' » sur ' + broche + '.');
        }
    }

    // ========================================================
    // Initialisation
    // ============================================================
    document.addEventListener('DOMContentLoaded', function() {
        // Attend que Blockly soit chargé
        setTimeout(initMenuContextuel, 500);
    });

    window.EB_fiches = {
        expliquer: expliquerBloc,
        connaitures: CONNAISSANCES
    };
})();
