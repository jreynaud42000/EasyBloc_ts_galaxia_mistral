/* EasyBloc Galaxia — simulateur.js
 * Simulateur visuel : carte dessinée, état des capteurs, exécution du programme.
 * Fournit l'objet global S utilisé par les générateurs de simulation.
 */
"use strict";

// ============================================================
// Objet S — État et API du simulateur
// ============================================================
window.S = {
    // État d'exécution
    enCours: false,

    // État de la carte
    etat: {
        led: { r: 0, v: 0, b: 0 },
        ecran: {
            mode: 'console',
            lignes: [],
            points: [],
            echelle: { min: 0, max: 100 },
            dessin: []  // éléments dessinés (texte, rectangles)
        },
        boutons: {
            a: { pressed: false, wasPressed: false, presses: 0 },
            b: { pressed: false, wasPressed: false, presses: 0 }
        },
        touches: {
            n: { touched: false, wasTouched: false, touches: 0 },
            s: { touched: false, wasTouched: false, touches: 0 },
            e: { touched: false, wasTouched: false, touches: 0 },
            w: { touched: false, wasTouched: false, touches: 0 }
        },
        capteurs: {
            acc_x: 0, acc_y: 0, acc_z: 0,
            mag_x: 0, mag_y: 0, mag_z: 0,
            cap: 0,
            lumiere: 512,
            temperature: 21.5
        },
        geste: 'freefall',
        gesturesQualifs: [],
        radio: {
            canal: 1,
            message: '',
            file: []
        },
        broches: {},  // P0..P20 : { mode, value, analog, pwm }
        son: { frequence: 0, volume: 50 },
        chrono: { debut: Date.now() },
        modules: {}   // État des modules connectés
    },

    // ---------- Conversion ----------
    texte: function(v) {
        if (v === true) return 'True';
        if (v === false) return 'False';
        if (v === null || v === undefined) return 'None';
        return String(v);
    },

    // ---------- Affichage ----------
    afficher: function(texte) {
        var ligne = this.texte(texte);
        this.etat.ecran.lignes.push(ligne);
        if (this.etat.ecran.lignes.length > 100) this.etat.ecran.lignes.shift();
        this._majEcran();
        if (window.EBApp_consoleLog) window.EBApp_consoleLog(ligne, 'sim');
    },

    afficherInfo: function(texte) {
        if (window.EBApp_consoleLog) window.EBApp_consoleLog(texte, 'info');
    },

    effacer: function() {
        this.etat.ecran.lignes = [];
        this.etat.ecran.dessin = [];
        this.etat.ecran.points = [];
        this._majEcran();
    },

    mode: function(mode) {
        this.etat.ecran.mode = mode;
        this._majEcran();
    },

    point: function(valeur) {
        this.etat.ecran.points.push(Number(valeur) || 0);
        if (this.etat.ecran.points.length > 200) this.etat.ecran.points.shift();
        this._majEcran();
    },

    echelle: function(min, max) {
        this.etat.ecran.echelle = { min: Number(min) || 0, max: Number(max) || 100 };
        this._majEcran();
    },

    ecranTexte: function(texte, x, y, couleur) {
        this.etat.ecran.dessin.push({ type: 'texte', texte: this.texte(texte), x: Number(x) || 0, y: Number(y) || 0, couleur: couleur });
        this._majEcran();
    },

    ecranRect: function(x, y, l, h, couleur) {
        this.etat.ecran.dessin.push({ type: 'rect', x: Number(x) || 0, y: Number(y) || 0, l: Number(l) || 0, h: Number(h) || 0, couleur: couleur });
        this._majEcran();
    },

    // ---------- LED ----------
    led: function(r, v, b) {
        this.etat.led = { r: Math.max(0, Math.min(255, Number(r) || 0)),
                          v: Math.max(0, Math.min(255, Number(v) || 0)),
                          b: Math.max(0, Math.min(255, Number(b) || 0)) };
        this._majLed();
    },

    ledComposante: function(comp, valeur) {
        var val = Math.max(0, Math.min(255, Number(valeur) || 0));
        this.etat.led[comp === 'red' ? 'r' : comp === 'green' ? 'v' : 'b'] = val;
        this._majLed();
    },

    ledLire: function(comp) {
        return this.etat.led[comp === 'red' ? 'r' : comp === 'green' ? 'v' : 'b'];
    },

    // ---------- Boutons ----------
    bouton: function(bouton, etat) {
        if (bouton === 'ab') {
            return this.bouton('a', etat) || this.bouton('b', etat);
        }
        var b = this.etat.boutons[bouton];
        if (!b) return false;
        return etat === 'is_' ? b.pressed : b.wasPressed;
    },

    appuis: function(bouton) {
        var b = this.etat.boutons[bouton];
        if (!b) return 0;
        var n = b.presses;
        b.presses = 0;
        return n;
    },

    // ---------- Touches ----------
    touche: function(touche, etat) {
        var t = this.etat.touches[touche];
        if (!t) return false;
        return etat === 'is_' ? t.touched : t.wasTouched;
    },

    contacts: function(touche) {
        var t = this.etat.touches[touche];
        if (!t) return 0;
        var n = t.touches;
        t.touches = 0;
        return n;
    },

    // ---------- Capteurs ----------
    capteur: function(nom) {
        return this.etat.capteurs[nom] !== undefined ? this.etat.capteurs[nom] : 0;
    },

    inclinaison: function(axe) {
        // Calcule l'inclinaison à partir de l'accéléromètre simulé
        var ax = this.etat.capteurs.acc_x;
        var ay = this.etat.capteurs.acc_y;
        var az = this.etat.capteurs.acc_z;
        if (axe === 'pitch') {
            return Math.round(Math.atan2(ay, -az) * 180 / Math.PI * 10) / 10;
        }
        return Math.round(Math.atan2(ax, -az) * 180 / Math.PI * 10) / 10;
    },

    gesteActuel: function() {
        return this.etat.geste;
    },

    // ---------- Son ----------
    son: function(freq) {
        this.etat.son.frequence = Number(freq) || 0;
        this._majSon();
    },

    sonDuree: function(freq, duree) {
        var self = this;
        this.etat.son.frequence = Number(freq) || 0;
        this._majSon();
        return new Promise(function(resolve) {
            setTimeout(function() {
                self.etat.son.frequence = 0;
                self._majSon();
                resolve();
            }, Number(duree) || 500);
        });
    },

    volume: function(v) {
        this.etat.son.volume = Math.max(0, Math.min(100, Number(v) || 0));
    },

    // ---------- Radio ----------
    radioEnvoyer: function(texte) {
        // En simulation, les messages restent dans la file locale
        this.etat.radio.file.push(this.texte(texte));
        this.afficherInfo('Radio : message envoyé sur le canal ' + this.etat.radio.canal);
    },

    radioCanal: function(canal) {
        this.etat.radio.canal = Number(canal) || 1;
    },

    // Getters pour les blocs valeur
    get messageRadio() { return S.etat.radio.message; },
    get canalRadio() { return S.etat.radio.canal; },

    // ---------- Broches ----------
    _broche: function(nom) {
        if (!this.etat.broches[nom]) {
            this.etat.broches[nom] = { mode: 'in', value: 0, analog: 0, pwm: null };
        }
        return this.etat.broches[nom];
    },

    brocheEcrire: function(broche, etat) {
        var b = this._broche(broche);
        b.mode = 'out';
        b.value = etat ? 1 : 0;
        this._majBroche(broche);
    },

    brocheLire: function(broche) {
        return this._broche(broche).value;
    },

    brocheAnalogique: function(broche) {
        return this._broche(broche).analog;
    },

    mli: function(broche, rapport) {
        var b = this._broche(broche);
        b.mode = 'pwm';
        b.pwm = Math.max(0, Math.min(100, Number(rapport) || 0));
        this._majBroche(broche);
    },

    mliArreter: function(broche) {
        var b = this._broche(broche);
        b.mode = 'in';
        b.pwm = null;
        this._majBroche(broche);
    },

    // ---------- Temps ----------
    attendre: function(ms) {
        return new Promise(function(resolve) { setTimeout(resolve, Math.max(0, Number(ms) || 0)); });
    },

   chronoZero: function() {
        this.etat.chrono.debut = Date.now();
    },

    chrono: function(unite) {
        var ms = Date.now() - this.etat.chrono.debut;
        return unite === 'ms' ? ms : Math.round(ms / 100) / 10;
    },

    // ---------- Moteurs ----------
    moteur: function(canal, vitesse) {
        if (!this.etat.modules) this.etat.modules = {};
        var key = 'moteur_' + canal;
        if (!this.etat.modules[key]) {
            this.etat.modules[key] = { type: 'moteur', nom: 'Moteur ' + canal, etat: { vitesse: 0 } };
        }
        this.etat.modules[key].etat.vitesse = Math.max(-100, Math.min(100, Number(vitesse) || 0));
        if (window.EB_simulateur_majModules) window.EB_simulateur_majModules();
    },

    moteurArreter: function(canal) {
        this.moteur(canal, 0);
    },

    // ---------- Boucle de simulation ----------
    boucle: function() {
        // Petite pause pour laisser le navigateur respirer
        return new Promise(function(resolve) { setTimeout(resolve, 1); });
    },

    // ---------- Mise à jour visuelle ----------
    _majEcran: function() {
        if (window.EB_simulateur_majEcran) window.EB_simulateur_majEcran();
    },
    _majLed: function() {
        if (window.EB_simulateur_majLed) window.EB_simulateur_majLed();
    },
    _majSon: function() {
        if (window.EB_simulateur_majSon) window.EB_simulateur_majSon();
    },
    _majBroche: function(nom) {
        if (window.EB_simulateur_majBroche) window.EB_simulateur_majBroche(nom);
    }
};

// ============================================================
// Rendu visuel de la carte Galaxia
// ============================================================
window.EB_simulateur = {
    container: null,

    init: function(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        this._rendreCarte();
        this._rendreCapteurs();
    },

    _rendreCarte: function() {
        var html = `
        <div id="carte-zones">
        <div id="carte-galaxia">
            <div class="carte-label">GALAXIA</div>
            <div class="carte-label-right">160×128</div>
            <div class="carte-ecran-principal" id="carte-ecran"></div>
            <div class="carte-led" id="carte-led"></div>
            <div class="carte-bouton-label a">A</div>
            <div class="carte-bouton-label b">B</div>
            <div class="carte-bouton a" id="btn-sim-a" data-label="A" title="Bouton A"></div>
            <div class="carte-bouton b" id="btn-sim-b" data-label="B" title="Bouton B"></div>
            <div class="carte-grille">
                <div class="touche" data-touche="n" title="Haut">▲</div>
                <div class="touche" data-touche="w" title="Ouest">◀</div>
                <div class="touche" data-touche="s" title="Bas">▼</div>
                <div class="touche" data-touche="e" title="Est">▶</div>
            </div>
            <div class="carte-grove g1" title="Grove 1 (P19/P20)">G1</div>
            <div class="carte-grove g2" title="Grove 2 (P7/P6)">G2</div>
            <div class="carte-connecteur">
                <div class="trou"></div><div class="trou"></div><div class="trou"></div>
                <div class="trou"></div><div class="trou"></div>
            </div>
        </div>
        <svg id="carte-cables" style="position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:5"></svg>
        <div id="sim-modules-zones"></div>
        </div>
        <div class="sim-legend">
            <span>Ecran 160×128</span>
            <span id="sim-son-etat"></span>
        </div>`;
        this.container.innerHTML = html;
        this._attacherEvenements();
        this.majEcran();
        this.majLed();
        this._rendreModulesConnectes();
    },

    // Rend les modules connectés à la carte avec leurs câbles
    _rendreModulesConnectes: function() {
        var zones = document.getElementById('sim-modules-zones');
        var cablesSvg = document.getElementById('carte-cables');
        if (!zones || !cablesSvg) return;

        var modules = (window.S && window.S.etat && window.S.etat.modules) || {};
        var broches = Object.keys(modules);
        if (broches.length === 0) {
            zones.innerHTML = '';
            cablesSvg.innerHTML = '';
            return;
        }

        var html = '';
        var cables = '';
        var carteRect = document.getElementById('carte-galaxia');
        if (!carteRect) return;
        var cw = carteRect.offsetWidth || 340;
        var ch = carteRect.offsetHeight || 280;

        broches.forEach(function(broche, idx) {
            var mod = modules[broche];
            var top = 20 + idx * 90;
            // Position du port Grove correspondant
            var portGauche = ['P7', 'P6', 'P0', 'P1', 'P2'].indexOf(broche) >= 0;
            var portY = ch / 2 + (idx % 2 === 0 ? -15 : 15);
            var portX = portGauche ? 0 : cw;
            var modX = portGauche ? -80 : cw + 20;

            html += '<div class="module-slot" style="top:' + top + 'px;left:' + (portGauche ? '0' : 'auto') + ';right:' + (portGauche ? 'auto' : '0') + '">' +
                '<div class="module-svg">' + (window.EB_montage_dessin ? window.EB_montage_dessin(mod.type) : '') + '</div>' +
                '<div class="module-name">' + (mod.nom || mod.type) + '</div>' +
                '</div>';

            // Câble courbe du port vers le module
            var endX = portGauche ? -60 : cw + 60;
            var endY = top + 25;
            var ctrlX1 = portX + (portGauche ? -30 : 30);
            var ctrlY1 = portY;
            var ctrlX2 = endX + (portGauche ? 30 : -30);
            var ctrlY2 = endY;
            cables += '<path d="M ' + portX + ' ' + portY +
                ' C ' + ctrlX1 + ' ' + ctrlY1 + ', ' + ctrlX2 + ' ' + ctrlY2 + ', ' + endX + ' ' + endY + '"/>';
        });

        zones.innerHTML = html;
        cablesSvg.innerHTML = cables;
    },

    _attacherEvenements: function() {
        var self = this;

        // Boutons A et B
        ['a', 'b'].forEach(function(b) {
            var el = document.getElementById('btn-sim-' + b);
            if (!el) return;
            el.addEventListener('mousedown', function() {
                S.etat.boutons[b].pressed = true;
                S.etat.boutons[b].wasPressed = true;
                S.etat.boutons[b].presses++;
                el.classList.add('appuye');
                self._declencherEvents('bouton', b);
            });
            el.addEventListener('mouseup', function() {
                S.etat.boutons[b].pressed = false;
                el.classList.remove('appuye');
            });
            el.addEventListener('mouseleave', function() {
                S.etat.boutons[b].pressed = false;
                el.classList.remove('appuye');
            });
        });

        // Touches sensitives
        document.querySelectorAll('.carte-grille .touche').forEach(function(el) {
            var touche = el.getAttribute('data-touche');
            el.addEventListener('mousedown', function() {
                S.etat.touches[touche].touched = true;
                S.etat.touches[touche].wasTouched = true;
                S.etat.touches[touche].touches++;
                el.classList.add('touchee');
                self._declencherEvents('touche', touche);
            });
            el.addEventListener('mouseup', function() {
                S.etat.touches[touche].touched = false;
                el.classList.remove('touchee');
            });
            el.addEventListener('mouseleave', function() {
                S.etat.touches[touche].touched = false;
                el.classList.remove('touchee');
            });
        });
    },

    _declencherEvents: function(type, id) {
        // Déclenche les handlers d'événements enregistrès par le programme en cours
        if (!S.enCours || !window.EB_simulateur_handlers) return;
        var handlers = window.EB_simulateur_handlers;
        if (type === 'bouton' && handlers['bouton_' + id]) {
            handlers['bouton_' + id].forEach(function(f) { f(id); });
        }
        if (type === 'touche' && handlers['touche_' + id]) {
            handlers['touche_' + id].forEach(function(f) { f(id); });
        }
    },

    _rendreCapteurs: function() {
        var capteurDiv = document.getElementById('capteurs-simules');
        if (!capteurDiv) return;

        function slider(id, label, min, max, step, value, unit) {
            return '<label><span>' + label + '</span>' +
                '<input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + value + '">' +
                '<output id="' + id + '-out">' + value + (unit || '') + '</output></label>';
        }

        var html = '';
        html += slider('cap-lumiere', 'Lumière', 0, 4095, 1, 512);
        html += slider('cap-temp', 'Température', -20, 60, 0.5, 21.5, '°');
        html += slider('cap-accx', 'Accélo X', -2, 2, 0.1, 0);
        html += slider('cap-accy', 'Accélo Y', -2, 2, 0.1, 0);
        html += slider('cap-accz', 'Accélo Z', -2, 2, 0.1, 1);
        html += slider('cap-cap', 'Cap', 0, 359, 1, 0, '°');

        capteurDiv.innerHTML = html;

        function bindSlider(id, setter) {
            var input = document.getElementById(id);
            var out = document.getElementById(id + '-out');
            if (!input) return;
            input.addEventListener('input', function() {
                var v = parseFloat(this.value);
                setter(v);
                if (out) out.textContent = v;
            });
        }

        bindSlider('cap-lumiere', function(v) { S.etat.capteurs.lumiere = v; });
        bindSlider('cap-temp', function(v) { S.etat.capteurs.temperature = v; });
        bindSlider('cap-accx', function(v) { S.etat.capteurs.acc_x = v; });
        bindSlider('cap-accy', function(v) { S.etat.capteurs.acc_y = v; });
        bindSlider('cap-accz', function(v) { S.etat.capteurs.acc_z = v; });
        bindSlider('cap-cap', function(v) { S.etat.capteurs.cap = v; });
    },

    // ---------- Mise à jour visuelle ----------
    majEcran: function() {
        var ecran = document.getElementById('carte-ecran');
        if (!ecran) return;
        var e = S.etat.ecran;
        var html = '';

        if (e.mode === 'console') {
            html = e.lignes.slice(-8).map(function(l) {
                return '<div class="ecran-ligne">' + escapeHtml(l) + '</div>';
            }).join('');
        } else if (e.mode === 'plot') {
            // Graphique simple en barres
            var pts = e.points.slice(-40);
            var min = e.echelle.min, max = e.echelle.max;
            var range = max - min || 1;
            html = '<div class="ecran-graph">' + pts.map(function(p) {
                var h = Math.max(2, Math.min(120, ((p - min) / range) * 120));
                return '<div class="ecran-bar" style="height:' + h + 'px"></div>';
            }).join('') + '</div>';
        }

        // Dessin par-dessus
        e.dessin.forEach(function(d) {
            if (d.type === 'texte') {
                html += '<div class="ecran-texte" style="left:' + d.x + 'px;top:' + d.y + 'px;color:' + d.couleur + '">' + escapeHtml(d.texte) + '</div>';
            } else if (d.type === 'rect') {
                html += '<div class="ecran-rect" style="left:' + d.x + 'px;top:' + d.y + 'px;width:' + d.l + 'px;height:' + d.h + 'px;background:' + d.couleur + '"></div>';
            }
        });

        ecran.innerHTML = html;
    },

    majLed: function() {
        var led = document.getElementById('carte-led');
        if (!led) return;
        var l = S.etat.led;
        if (l.r > 0 || l.v > 0 || l.b > 0) {
            led.style.background = 'rgb(' + l.r + ',' + l.v + ',' + l.b + ')';
            led.style.boxShadow = '0 0 10px rgb(' + l.r + ',' + l.v + ',' + l.b + ')';
            led.classList.add('allumee');
        } else {
            led.style.background = '#333';
            led.style.boxShadow = 'none';
            led.classList.remove('allumee');
        }
    },

    majSon: function() {
        var el = document.getElementById('sim-son-etat');
        if (!el) return;
        el.textContent = S.etat.son.frequence > 0 ? 'Son : ' + S.etat.son.frequence + ' Hz' : '';
    },

    majBroche: function(nom) {
        // Affichage optionnel de l'état des broches
    }
};

// Handlers d'événements enregistreés par le programme en simulation
window.EB_simulateur_handlers = {};

// ============================================================
// Contrôle de la simulation
// ============================================================
window.EB_simulateur_controler = {
    demarrer: function() {
        if (S.enCours) return;
        S.enCours = true;
        var btn = document.getElementById('btn-lancer-sim');
        if (btn) btn.textContent = 'Arrêter';
        var etat = document.getElementById('sim-etat');
        if (etat) etat.textContent = 'Simulation en cours';

        // Réinitialise les compteurs "was_"
        ['a', 'b'].forEach(function(b) { S.etat.boutons[b].wasPressed = false; });
        ['n', 's', 'e', 'w'].forEach(function(t) { S.etat.touches[t].wasTouched = false; });

        // Exécute le programme de simulation
        try {
            var code = window.genererSimulation(window.EBApp.workspace);
            // Exécute le code généré dans un contexte avec S
            var func = new Function('S', 'await', code);
            // Le code de simulation utilise des await ; on l'enveloppe dans une async function
            var asyncCode = '(async function(S) { ' + code + ' })';
            var fn = eval(asyncCode);
            fn(S).catch(function(err) {
                console.error('Erreur de simulation:', err);
                if (window.EBApp_consoleLog) window.EBApp_consoleLog('Erreur : ' + err.message, 'erreur');
                window.EB_simulateur_controler.arreter();
            });
        } catch (e) {
            console.error('Erreur de génération simulation:', e);
            if (window.EBApp_consoleLog) window.EBApp_consoleLog('Erreur : ' + e.message, 'erreur');
            this.arreter();
        }
    },

    arreter: function() {
        S.enCours = false;
        var btn = document.getElementById('btn-lancer-sim');
        if (btn) btn.textContent = 'Lancer la simulation';
        var etat = document.getElementById('sim-etat');
        if (etat) etat.textContent = 'Simulation arrêtée';
    },

    basculer: function() {
        if (S.enCours) this.arreter();
        else this.demarrer();
    },

    reinitialiser: function() {
        this.arreter();
        // Réinitialise l'état
        S.etat.led = { r: 0, v: 0, b: 0 };
        S.etat.ecran.lignes = [];
        S.etat.ecran.dessin = [];
        S.etat.ecran.points = [];
        S.etat.son.frequence = 0;
        S.etat.radio.message = '';
        S.etat.radio.file = [];
        S.etat.broches = {};
        window.EB_simulateur.majEcran();
        window.EB_simulateur.majLed();
        window.EB_simulateur.majSon();
    }
};

// ============================================================
// Utilitaires
// ============================================================
function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Expose la fonction de log console pour le simulateur
window.EBApp_consoleLog = function(msg, src) {
    if (typeof consoleLog === 'function') consoleLog(msg, src);
};

// Callbacks de mise à jour globale
window.EB_simulateur_majEcran = function() { window.EB_simulateur.majEcran(); };
window.EB_simulateur_majLed = function() { window.EB_simulateur.majLed(); };
window.EB_simulateur_majSon = function() { window.EB_simulateur.majSon(); };
window.EB_simulateur_majBroche = function(nom) { window.EB_simulateur.majBroche(nom); };
window.EB_simulateur_majModules = function() {
    if (window.EB_simulateur && window.EB_simulateur._rendreModulesConnectes) {
        window.EB_simulateur._rendreModulesConnectes();
    }
};

// ============================================================
// Initialisation au chargement
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
    window.EB_simulateur.init('sim-carte-container');

    // Bouton lancer/arrêter simulation
    var btnLancer = document.getElementById('btn-lancer-sim');
    if (btnLancer) {
        btnLancer.addEventListener('click', function() {
            window.EB_simulateur_controler.basculer();
        });
    }

    // Bouton réinitialiser
    var btnReinit = document.getElementById('sim-reinit');
    if (btnReinit) {
        btnReinit.addEventListener('click', function() {
            window.EB_simulateur_controler.reinitialiser();
        });
    }

    // Bouton secouer la carte
    var btnSecouer = document.getElementById('btn-secoue');
    if (btnSecouer) {
        btnSecouer.addEventListener('click', function() {
            S.etat.geste = 'shake';
            if (window.EB_simulateur_handlers) {
                Object.keys(window.EB_simulateur_handlers).forEach(function(k) {
                    if (k.indexOf('geste_') === 0) {
                        window.EB_simulateur_handlers[k].forEach(function(f) { f('shake'); });
                    }
                });
            }
            setTimeout(function() { S.etat.geste = 'freefall'; }, 500);
        });
    }
});
