/* EasyBloc Galaxia — blocs.js
 * Blocs cœur, couleurs, générateurs MicroPython et simulation.
 */
"use strict";

// ============================================================
// Couleurs des catégories
// ============================================================
window.EB_COULEURS = {
    programme: '#E8590C',
    affichage: '#E03131',
    boutons: '#495057',
    capteurs: '#9C8F1E',
    son: '#622D86',
    radio: '#1864AB',
    temps: '#1098AD',
    broches: '#5C6770',
    grove: '#2B8A3E',
    reseau: '#1864AB',
    logique: '#FCC419',
    boucles: '#FD7E14',
    maths: '#82C91E',
    texte: '#5C6770',
    listes: '#5C6770',
    fonctions: '#995BA5',
    variables: '#995BA5'
};

// ============================================================
// Chapeaux (blocs de tête)
// ============================================================
window.EB_CHAPEAUX = [
    'g_au_demarrage',
    'g_toujours',
    'g_quand_bouton',
    'g_quand_touche',
    'g_quand_geste',
    'g_radio_recu',
    'g_reseau_recu',
    'grove_bouton_lorsque'
];

// Broches disponibles sur la carte Galaxia
const BROCHES = ['P0', 'P1', 'P2', 'P6', 'P7', 'P8', 'P12', 'P13', 'P14', 'P15', 'P16', 'P19', 'P20'];

// Notes de musique (fréquences en Hz)
const NOTES = [262, 277, 294, 311, 330, 349, 370, 392, 415, 440, 466, 494, 523];

// Gestes de l'accéléromètre
const GESTES = ['shake', 'face up', 'face down', 'left', 'right', 'up', 'down', 'freefall'];

// ============================================================
// Utilitaires pour les générateurs
// ============================================================

// Échappe une chaîne pour Python
function pyStr(s) {
    return "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
}

// Convertit une couleur hex en tuple RGB Python
function hexToPyRGB(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.substr(0, 2), 16);
    var g = parseInt(h.substr(2, 2), 16);
    var b = parseInt(h.substr(4, 2), 16);
    return [r, g, b];
}

// Convertit une couleur hex en 0xRRGGBB Python
function hexToPyColor(hex) {
    return '0x' + hex.replace('#', '').toUpperCase();
}

// ============================================================
// Définitions des blocs
// ============================================================

// ---------- Programme (chapeaux) ----------

Blockly.Blocks['g_au_demarrage'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('au démarrage');
        this.appendStatementInput('DO');
        this.setColour(window.EB_COULEURS.programme);
        this.setPreviousStatement(false);
        this.setNextStatement(false);
        this.setTooltip('Exécuté une seule fois, quand la carte démarre.');
    }
};

Blockly.Blocks['g_toujours'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('répéter indéfiniment');
        this.appendStatementInput('DO');
        this.setColour(window.EB_COULEURS.programme);
        this.setPreviousStatement(false);
        this.setNextStatement(false);
        this.setTooltip('Exécuté en boucle, après « au démarrage ».');
    }
};

// ---------- Affichage ----------

Blockly.Blocks['g_afficher'] = {
    init: function() {
        this.appendValueInput('VALUE')
            .setCheck(null)
            .appendField('afficher');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.affichage);
        this.setTooltip('Écrit une ligne sur l\'écran de la carte (mode console).');
    }
};

Blockly.Blocks['g_afficher_texte_valeur'] = {
    init: function() {
        this.appendValueInput('TEXTE')
            .setCheck('String')
            .appendField('afficher');
        this.appendValueInput('VALEUR')
            .setCheck('Number');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.affichage);
        this.setTooltip('Écrit le texte puis la valeur sur une même ligne.');
    }
};

Blockly.Blocks['g_effacer'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('effacer l\'écran');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.affichage);
    }
};

Blockly.Blocks['g_mode_ecran'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('mettre l\'écran en mode')
            .appendField(new Blockly.FieldDropdown([
                ['console (texte)', 'console'],
                ['graphique', 'plot']
            ]), 'MODE');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.affichage);
    }
};

Blockly.Blocks['g_graph_point'] = {
    init: function() {
        this.appendValueInput('VALUE')
            .setCheck('Number')
            .appendField('ajouter le point');
        this.appendDummyInput()
            .appendField('au graphique');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.affichage);
    }
};

Blockly.Blocks['g_graph_echelle'] = {
    init: function() {
        this.appendValueInput('MIN')
            .setCheck('Number')
            .appendField('échelle du graphique de');
        this.appendValueInput('MAX')
            .setCheck('Number')
            .appendField('à');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.affichage);
    }
};

// ---------- Dessin (160 × 128 pixels) ----------

Blockly.Blocks['g_ecran_texte_xy'] = {
    init: function() {
        this.appendValueInput('TEXTE')
            .setCheck('String')
            .appendField('écrire');
        this.appendValueInput('X')
            .setCheck('Number')
            .appendField('en x');
        this.appendValueInput('Y')
            .setCheck('Number')
            .appendField('y');
        this.appendDummyInput()
            .appendField('couleur')
            .appendField(new Blockly.FieldColour('#ff0000'), 'COULEUR');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.affichage);
        this.setTooltip('Écran de 160 × 128 pixels ; (0, 0) en haut à gauche.');
    }
};

Blockly.Blocks['g_ecran_rectangle'] = {
    init: function() {
        this.appendValueInput('X')
            .setCheck('Number')
            .appendField('rectangle x');
        this.appendValueInput('Y')
            .setCheck('Number')
            .appendField('y');
        this.appendValueInput('L')
            .setCheck('Number')
            .appendField('largeur');
        this.appendValueInput('H')
            .setCheck('Number')
            .appendField('hauteur');
        this.appendDummyInput()
            .appendField('couleur')
            .appendField(new Blockly.FieldColour('#ff0000'), 'COULEUR');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.affichage);
        this.setTooltip('Rectangle plein sur l\'écran de 160 × 128 pixels.');
    }
};

// ---------- LED couleur ----------

Blockly.Blocks['g_led_couleur'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('allumer la LED en')
            .appendField(new Blockly.FieldColour('#ff0000'), 'COULEUR');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.affichage);
    }
};

Blockly.Blocks['g_led_rvb'] = {
    init: function() {
        this.appendValueInput('R')
            .setCheck('Number')
            .appendField('allumer la LED rouge');
        this.appendValueInput('G')
            .setCheck('Number')
            .appendField('vert');
        this.appendValueInput('B')
            .setCheck('Number')
            .appendField('bleu');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.affichage);
        this.setTooltip('Chaque valeur de 0 à 255.');
    }
};

Blockly.Blocks['g_led_composante'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('régler la composante')
            .appendField(new Blockly.FieldDropdown([
                ['rouge', 'red'],
                ['verte', 'green'],
                ['bleue', 'blue']
            ]), 'COMP');
        this.appendValueInput('VALEUR')
            .setCheck('Number')
            .appendField('à');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.affichage);
    }
};

Blockly.Blocks['g_led_eteindre'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('éteindre la LED');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.affichage);
    }
};

Blockly.Blocks['g_led_lire'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('composante')
            .appendField(new Blockly.FieldDropdown([
                ['rouge', 'red'],
                ['verte', 'green'],
                ['bleue', 'blue']
            ]), 'COMP')
            .appendField('de la LED');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.affichage);
    }
};

// ---------- Boutons A et B ----------

Blockly.Blocks['g_quand_bouton'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('quand le bouton')
            .appendField(new Blockly.FieldDropdown([
                ['A', 'a'],
                ['B', 'b']
            ]), 'BOUTON')
            .appendField('est appuyé ?');
        this.appendStatementInput('DO');
        this.setColour(window.EB_COULEURS.boutons);
        this.setPreviousStatement(false);
        this.setNextStatement(false);
    }
};

Blockly.Blocks['g_bouton_est'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('bouton')
            .appendField(new Blockly.FieldDropdown([
                ['A', 'a'],
                ['B', 'b'],
                ['A et B', 'ab']
            ]), 'BOUTON')
            .appendField(new Blockly.FieldDropdown([
                ['est appuyé', 'is_'],
                ['a été appuyé', 'was_']
            ]), 'ETAT');
        this.setOutput(true, 'Boolean');
        this.setColour(window.EB_COULEURS.boutons);
        this.setTooltip('« a été appuyé » : vrai une seule fois après chaque appui.');
    }
};

Blockly.Blocks['g_nb_appuis'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('nombre d\'appuis sur le bouton')
            .appendField(new Blockly.FieldDropdown([
                ['A', 'a'],
                ['B', 'b']
            ]), 'BOUTON');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.boutons);
        this.setTooltip('Nombre d\'appuis depuis la dernière lecture.');
    }
};

// ---------- Touches sensitives ----------

Blockly.Blocks['g_quand_touche'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('quand la touche')
            .appendField(new Blockly.FieldDropdown([
                ['haut (N)', 'n'],
                ['bas (S)', 's'],
                ['est (E)', 'e'],
                ['ouest (O)', 'w']
            ]), 'TOUCHE')
            .appendField('est touchée ?');
        this.appendStatementInput('DO');
        this.setColour(window.EB_COULEURS.boutons);
        this.setPreviousStatement(false);
        this.setNextStatement(false);
    }
};

Blockly.Blocks['g_touche_est'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('touche')
            .appendField(new Blockly.FieldDropdown([
                ['haut (N)', 'n'],
                ['bas (S)', 's'],
                ['est (E)', 'e'],
                ['ouest (O)', 'w']
            ]), 'TOUCHE')
            .appendField(new Blockly.FieldDropdown([
                ['est touchée', 'is_'],
                ['a été touchée', 'was_']
            ]), 'ETAT');
        this.setOutput(true, 'Boolean');
        this.setColour(window.EB_COULEURS.boutons);
    }
};

Blockly.Blocks['g_nb_touches'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('nombre de contacts sur la touche')
            .appendField(new Blockly.FieldDropdown([
                ['haut (N)', 'n'],
                ['bas (S)', 's'],
                ['est (E)', 'e'],
                ['ouest (O)', 'w']
            ]), 'TOUCHE');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.boutons);
    }
};

// ---------- Capteurs ----------

Blockly.Blocks['g_acceleration'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('accélération selon')
            .appendField(new Blockly.FieldDropdown([
                ['x', 'x'],
                ['y', 'y'],
                ['z', 'z']
            ]), 'AXE');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.capteurs);
    }
};

Blockly.Blocks['g_inclinaison'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('inclinaison')
            .appendField(new Blockly.FieldDropdown([
                ['avant-arrière (tangage)', 'pitch'],
                ['gauche-droite (roulis)', 'roll']
            ]), 'AXE')
            .appendField('(°)');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.capteurs);
        this.setTooltip('Angle calculé à partir de l\'accéléromètre.');
    }
};

Blockly.Blocks['g_quand_geste'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('quand la carte est')
            .appendField(new Blockly.FieldDropdown(GESTES.map(function(g) {
                var labels = {
                    'shake': 'secouée',
                    'face up': 'face vers le haut',
                    'face down': 'face vers le bas',
                    'left': 'inclinée à gauche',
                    'right': 'inclinée à droite',
                    'up': 'inclinée vers le haut',
                    'down': 'inclinée vers le bas',
                    'freefall': 'en chute libre'
                };
                return [labels[g] || g, g];
            })), 'GESTE');
        this.appendStatementInput('DO');
        this.setColour(window.EB_COULEURS.capteurs);
        this.setPreviousStatement(false);
        this.setNextStatement(false);
    }
};

Blockly.Blocks['g_geste_est'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('la carte est')
            .appendField(new Blockly.FieldDropdown(GESTES.map(function(g) {
                var labels = {
                    'shake': 'secouée',
                    'face up': 'face vers le haut',
                    'face down': 'face vers le bas',
                    'left': 'inclinée à gauche',
                    'right': 'inclinée à droite',
                    'up': 'inclinée vers le haut',
                    'down': 'inclinée vers le bas',
                    'freefall': 'en chute libre'
                };
                return [labels[g] || g, g];
            })), 'GESTE');
        this.setOutput(true, 'Boolean');
        this.setColour(window.EB_COULEURS.capteurs);
    }
};

Blockly.Blocks['g_champ_magnetique'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('champ magnétique selon')
            .appendField(new Blockly.FieldDropdown([
                ['x', 'x'],
                ['y', 'y'],
                ['z', 'z']
            ]), 'AXE');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.capteurs);
    }
};

Blockly.Blocks['g_cap'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('cap de la boussole (°)');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.capteurs);
    }
};

Blockly.Blocks['g_boussole_calibrer'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('calibrer la boussole');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.capteurs);
    }
};

Blockly.Blocks['g_lumiere'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('niveau de lumière');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.capteurs);
    }
};

Blockly.Blocks['g_temperature'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('température (°C)');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.capteurs);
    }
};

// ---------- Son ----------

Blockly.Blocks['g_son_duree'] = {
    init: function() {
        this.appendValueInput('FREQ')
            .setCheck('Number')
            .appendField('jouer');
        this.appendValueInput('DUREE')
            .setCheck('Number')
            .appendField('Hz pendant');
        this.appendDummyInput()
            .appendField('ms');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.son);
    }
};

Blockly.Blocks['g_son'] = {
    init: function() {
        this.appendValueInput('FREQ')
            .setCheck('Number')
            .appendField('jouer');
        this.appendDummyInput()
            .appendField('Hz en continu');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.son);
    }
};

Blockly.Blocks['g_son_arreter'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('arrêter le son');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.son);
    }
};

Blockly.Blocks['g_son_volume'] = {
    init: function() {
        this.appendValueInput('VOLUME')
            .setCheck('Number')
            .appendField('régler le volume à');
        this.appendDummyInput()
            .appendField('%');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.son);
    }
};

Blockly.Blocks['g_note'] = {
    init: function() {
        this.appendDummyInput()
            .appendField(new Blockly.FieldDropdown(NOTES.map(function(n) {
                var noms = ['do', 'do#', 'ré', 'ré#', 'mi', 'fa', 'fa#', 'sol', 'sol#', 'la', 'la#', 'si', 'do'];
                return [noms[NOTES.indexOf(n)] + ' (' + n + ' Hz)', n];
            })), 'NOTE');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.son);
        this.setTooltip('Fréquence de la note, en hertz.');
    }
};

// ---------- Radio ----------

Blockly.Blocks['g_radio_envoyer'] = {
    init: function() {
        this.appendValueInput('VALUE')
            .setCheck(null)
            .appendField('envoyer par radio');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.radio);
    }
};

Blockly.Blocks['g_radio_recu'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('quand un message radio est reçu ?');
        this.appendStatementInput('DO');
        this.setColour(window.EB_COULEURS.radio);
        this.setPreviousStatement(false);
        this.setNextStatement(false);
        this.setTooltip('Le texte reçu est donné par le bloc « message radio reçu ».');
    }
};

Blockly.Blocks['g_radio_message'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('message radio reçu');
        this.setOutput(true, 'String');
        this.setColour(window.EB_COULEURS.radio);
    }
};

Blockly.Blocks['g_radio_canal'] = {
    init: function() {
        this.appendValueInput('CANAL')
            .setCheck('Number')
            .appendField('choisir le canal radio');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.radio);
    }
};

Blockly.Blocks['g_radio_lire_canal'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('canal radio');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.radio);
    }
};

// ---------- Broches ----------

function brocheDropdown() {
    return BROCHES.map(function(b) { return [b, b]; });
}

Blockly.Blocks['g_broche_ecrire'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('mettre la broche')
            .appendField(new Blockly.FieldDropdown(brocheDropdown()), 'BROCHE')
            .appendField('à');
        this.appendValueInput('ETAT')
            .setCheck('Boolean');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.broches);
    }
};

Blockly.Blocks['g_broche_lire'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('état logique de la broche')
            .appendField(new Blockly.FieldDropdown(brocheDropdown()), 'BROCHE');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.broches);
    }
};

Blockly.Blocks['g_broche_analogique'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('valeur analogique de la broche')
            .appendField(new Blockly.FieldDropdown(brocheDropdown()), 'BROCHE');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.broches);
        this.setTooltip('Nombre entre 0 et 4095.');
    }
};

Blockly.Blocks['g_tension'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('tension sur la broche')
            .appendField(new Blockly.FieldDropdown(brocheDropdown()), 'BROCHE')
            .appendField('(V)');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.broches);
    }
};

Blockly.Blocks['g_broche_pwm'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('MLI sur la broche')
            .appendField(new Blockly.FieldDropdown(brocheDropdown()), 'BROCHE');
        this.appendValueInput('RAPPORT')
            .setCheck('Number')
            .appendField('rapport cyclique');
        this.appendDummyInput()
            .appendField('%');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.broches);
        this.setTooltip('Modulation de largeur d\'impulsion à 50 Hz, rapport cyclique de 0 à 100 %.');
    }
};

Blockly.Blocks['g_mli_arreter'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('arrêter la MLI sur la broche')
            .appendField(new Blockly.FieldDropdown(brocheDropdown()), 'BROCHE');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.broches);
    }
};

// ---------- Temps ----------

Blockly.Blocks['g_attendre'] = {
    init: function() {
        this.appendValueInput('TEMPS')
            .setCheck('Number')
            .appendField('attendre');
        this.appendDummyInput()
            .appendField(new Blockly.FieldDropdown([
                ['secondes', 's'],
                ['millisecondes', 'ms']
            ]), 'UNITE');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.temps);
    }
};

Blockly.Blocks['g_attendre_jusqua'] = {
    init: function() {
        this.appendValueInput('COND')
            .setCheck('Boolean')
            .appendField('attendre jusqu\'à');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.temps);
    }
};

Blockly.Blocks['g_chrono_demarrer'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('remettre le chronomètre à zéro');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.temps);
    }
};

Blockly.Blocks['g_chrono_lire'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('temps du chronomètre en')
            .appendField(new Blockly.FieldDropdown([
                ['secondes', 's'],
                ['millisecondes', 'ms']
            ]), 'UNITE');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.temps);
    }
};

// ============================================================
// Pilotes MicroPython (definitions_)
// ============================================================

Blockly.Python.definitions_['def_effacer'] = "def effacer_ecran():\n    print('\\x1b[2J', end='')";

Blockly.Python.definitions_['message_radio'] = "message_radio = ''";

Blockly.Python.definitions_['mli_base'] = "_sorties_mli = {}";

Blockly.Python.definitions_['def_pwm'] =
    "def regler_mli(broche, rapport, frequence=50):\n" +
    "    sortie = _sorties_mli.get(broche)\n" +
    "    if sortie is None:\n" +
    "        sortie = machine.PWM(machine.Pin(broche), freq=frequence)\n" +
    "        _sorties_mli[broche] = sortie\n" +
    "    sortie.duty_u16(int(65535 * max(0, min(100, rapport)) / 100))";

Blockly.Python.definitions_['chrono'] = "_chrono = [time.ticks_ms()]";

Blockly.Python.definitions_['def_servo'] =
    "def regler_servo(broche, largeur_ms):\n" +
    "    sortie = _sorties_mli.get(broche)\n" +
    "    if sortie is None or sortie.freq() != 50:\n" +
    "        sortie = machine.PWM(machine.Pin(broche), freq=50)\n" +
    "        _sorties_mli[broche] = sortie\n" +
    "    sortie.duty_u16(int(65535 * largeur_ms / 20))";

// ============================================================
// Générateurs Python
// ============================================================

// ---------- Programme ----------

Blockly.Python['g_au_demarrage'] = function(block) {
    // Les chapeaux sont assemblés par genererPython, pas de code propre
    return ['', Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['g_toujours'] = function(block) {
    return ['', Blockly.Python.ORDER_ATOMIC];
};

// ---------- Affichage ----------

Blockly.Python['g_afficher'] = function(block) {
    var value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_NONE) || "''";
    return 'print(' + value + ')\n';
};

Blockly.Python['g_afficher_texte_valeur'] = function(block) {
    var texte = Blockly.Python.valueToCode(block, 'TEXTE', Blockly.Python.ORDER_NONE) || "''";
    var valeur = Blockly.Python.valueToCode(block, 'VALEUR', Blockly.Python.ORDER_NONE) || '0';
    return 'print(str(' + texte + ') + \' \' + str(' + valeur + '))\n';
};

Blockly.Python['g_effacer'] = function(block) {
    Blockly.Python.definitions_['def_effacer'] = Blockly.Python.definitions_['def_effacer'];
    return 'effacer_ecran()\n';
};

Blockly.Python['g_mode_ecran'] = function(block) {
    var mode = block.getFieldValue('MODE');
    Blockly.Python.definitions_['import_display'] = 'from thingz import display';
    if (mode === 'plot') {
        return 'display.plot.show()\n';
    }
    return 'display.console.show()\n';
};

Blockly.Python['g_graph_point'] = function(block) {
    var value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_NONE) || '0';
    Blockly.Python.definitions_['import_display'] = 'from thingz import display';
    return 'display.plot.add_point(' + value + ')\n';
};

Blockly.Python['g_graph_echelle'] = function(block) {
    var min = Blockly.Python.valueToCode(block, 'MIN', Blockly.Python.ORDER_NONE) || '0';
    var max = Blockly.Python.valueToCode(block, 'MAX', Blockly.Python.ORDER_NONE) || '100';
    Blockly.Python.definitions_['import_display'] = 'from thingz import display';
    return 'display.plot.set_y_scale(' + min + ', ' + max + ')\n';
};

// ---------- Dessin ----------

Blockly.Python['g_ecran_texte_xy'] = function(block) {
    var texte = Blockly.Python.valueToCode(block, 'TEXTE', Blockly.Python.ORDER_NONE) || "''";
    var x = Blockly.Python.valueToCode(block, 'X', Blockly.Python.ORDER_NONE) || '0';
    var y = Blockly.Python.valueToCode(block, 'Y', Blockly.Python.ORDER_NONE) || '0';
    var couleur = block.getFieldValue('COULEUR');
    Blockly.Python.definitions_['import_display'] = 'from thingz import display';
    return 'display.raw.Text(' + x + ', ' + y + ', str(' + texte + '), ' + hexToPyColor(couleur) + ').show(True)\n';
};

Blockly.Python['g_ecran_rectangle'] = function(block) {
    var x = Blockly.Python.valueToCode(block, 'X', Blockly.Python.ORDER_NONE) || '0';
    var y = Blockly.Python.valueToCode(block, 'Y', Blockly.Python.ORDER_NONE) || '0';
    var l = Blockly.Python.valueToCode(block, 'L', Blockly.Python.ORDER_NONE) || '10';
    var h = Blockly.Python.valueToCode(block, 'H', Blockly.Python.ORDER_NONE) || '10';
    var couleur = block.getFieldValue('COULEUR');
    Blockly.Python.definitions_['import_display'] = 'from thingz import display';
    return 'display.raw.Rect(' + x + ', ' + y + ', ' + l + ', ' + h + ', ' + hexToPyColor(couleur) + ').show(True)\n';
};

// ---------- LED ----------

Blockly.Python['g_led_couleur'] = function(block) {
    var rgb = hexToPyRGB(block.getFieldValue('COULEUR'));
    Blockly.Python.definitions_['import_led'] = 'from thingz import led';
    return 'led.set_colors(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ')\n';
};

Blockly.Python['g_led_rvb'] = function(block) {
    var r = Blockly.Python.valueToCode(block, 'R', Blockly.Python.ORDER_NONE) || '0';
    var g = Blockly.Python.valueToCode(block, 'G', Blockly.Python.ORDER_NONE) || '0';
    var b = Blockly.Python.valueToCode(block, 'B', Blockly.Python.ORDER_NONE) || '0';
    Blockly.Python.definitions_['import_led'] = 'from thingz import led';
    return 'led.set_colors(' + r + ', ' + g + ', ' + b + ')\n';
};

Blockly.Python['g_led_composante'] = function(block) {
    var comp = block.getFieldValue('COMP');
    var valeur = Blockly.Python.valueToCode(block, 'VALEUR', Blockly.Python.ORDER_NONE) || '0';
    Blockly.Python.definitions_['import_led'] = 'from thingz import led';
    return 'led.set_' + comp + '(' + valeur + ')\n';
};

Blockly.Python['g_led_eteindre'] = function(block) {
    Blockly.Python.definitions_['import_led'] = 'from thingz import led';
    return 'led.set_colors(0, 0, 0)\n';
};

Blockly.Python['g_led_lire'] = function(block) {
    var comp = block.getFieldValue('COMP');
    Blockly.Python.definitions_['import_led'] = 'from thingz import led';
    return ['led.get_' + comp + '()', Blockly.Python.ORDER_FUNCTION_CALL];
};

// ---------- Boutons ----------

Blockly.Python['g_quand_bouton'] = function(block) {
    return ['', Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['g_bouton_est'] = function(block) {
    var bouton = block.getFieldValue('BOUTON');
    var etat = block.getFieldValue('ETAT');
    var target = bouton === 'ab' ? 'button_ab' : 'button_' + bouton;
    Blockly.Python.definitions_['import_' + target] = 'from thingz import ' + target;
    if (bouton === 'ab') {
        // Pas de button_ab dans l'API thingz : on combine A et B
        Blockly.Python.definitions_['import_button_a'] = 'from thingz import button_a';
        Blockly.Python.definitions_['import_button_b'] = 'from thingz import button_b';
        var fn = etat === 'is_' ? 'is_pressed' : 'was_pressed';
        return ['(button_a.' + fn + '() or button_b.' + fn + '())', Blockly.Python.ORDER_LOGICAL_OR];
    }
    var fn = etat === 'is_' ? 'is_pressed' : 'was_pressed';
    return [target + '.' + fn + '()', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_nb_appuis'] = function(block) {
    var bouton = block.getFieldValue('BOUTON');
    Blockly.Python.definitions_['import_button_' + bouton] = 'from thingz import button_' + bouton;
    return ['button_' + bouton + '.get_presses()', Blockly.Python.ORDER_FUNCTION_CALL];
};

// ---------- Touches ----------

Blockly.Python['g_quand_touche'] = function(block) {
    return ['', Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['g_touche_est'] = function(block) {
    var touche = block.getFieldValue('TOUCHE');
    var etat = block.getFieldValue('ETAT');
    Blockly.Python.definitions_['import_touch_' + touche] = 'from thingz import touch_' + touche;
    var fn = etat === 'is_' ? 'is_touched' : 'was_touched';
    return ['touch_' + touche + '.' + fn + '()', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_nb_touches'] = function(block) {
    var touche = block.getFieldValue('TOUCHE');
    Blockly.Python.definitions_['import_touch_' + touche] = 'from thingz import touch_' + touche;
    return ['touch_' + touche + '.get_touches()', Blockly.Python.ORDER_FUNCTION_CALL];
};

// ---------- Capteurs ----------

Blockly.Python['g_acceleration'] = function(block) {
    var axe = block.getFieldValue('AXE');
    Blockly.Python.definitions_['import_accelerometer'] = 'from thingz import accelerometer';
    return ['accelerometer.get_' + axe + '()', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_inclinaison'] = function(block) {
    var axe = block.getFieldValue('AXE');
    Blockly.Python.definitions_['import_accelerometer'] = 'from thingz import accelerometer';
    Blockly.Python.definitions_['import_math'] = 'import math';
    if (axe === 'pitch') {
        return ['math.degrees(math.atan2(accelerometer.get_y(), -accelerometer.get_z()))', Blockly.Python.ORDER_FUNCTION_CALL];
    }
    return ['math.degrees(math.atan2(accelerometer.get_x(), -accelerometer.get_z()))', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_quand_geste'] = function(block) {
    return ['', Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['g_geste_est'] = function(block) {
    var geste = block.getFieldValue('GESTE');
    Blockly.Python.definitions_['import_accelerometer'] = 'from thingz import accelerometer';
    return ["accelerometer.current_gesture() == '" + geste + "'", Blockly.Python.ORDER_EQUALITY];
};

Blockly.Python['g_champ_magnetique'] = function(block) {
    var axe = block.getFieldValue('AXE');
    Blockly.Python.definitions_['import_compass'] = 'from thingz import compass';
    return ['compass.get_' + axe + '()', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_cap'] = function(block) {
    Blockly.Python.definitions_['import_compass'] = 'from thingz import compass';
    return ['compass.heading()', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_boussole_calibrer'] = function(block) {
    Blockly.Python.definitions_['import_compass'] = 'from thingz import compass';
    return 'compass.calibrate()\n';
};

Blockly.Python['g_lumiere'] = function(block) {
    Blockly.Python.definitions_['import_led'] = 'from thingz import led';
    return ['led.read_light_level()', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_temperature'] = function(block) {
    Blockly.Python.definitions_['import_temperature'] = 'from thingz import temperature';
    return ['temperature()', Blockly.Python.ORDER_FUNCTION_CALL];
};

// ---------- Son ----------

Blockly.Python['g_son_duree'] = function(block) {
    var freq = Blockly.Python.valueToCode(block, 'FREQ', Blockly.Python.ORDER_NONE) || '262';
    var duree = Blockly.Python.valueToCode(block, 'DUREE', Blockly.Python.ORDER_NONE) || '500';
    Blockly.Python.definitions_['import_sound'] = 'from thingz import sound';
    Blockly.Python.definitions_['import_time'] = 'import time';
    return 'sound.set_frequency(' + freq + ')\n' +
           'time.sleep((' + duree + ') / 1000)\n' +
           'sound.set_frequency(0)\n';
};

Blockly.Python['g_son'] = function(block) {
    var freq = Blockly.Python.valueToCode(block, 'FREQ', Blockly.Python.ORDER_NONE) || '440';
    Blockly.Python.definitions_['import_sound'] = 'from thingz import sound';
    return 'sound.set_frequency(' + freq + ')\n';
};

Blockly.Python['g_son_arreter'] = function(block) {
    Blockly.Python.definitions_['import_sound'] = 'from thingz import sound';
    return 'sound.set_frequency(0)\n';
};

Blockly.Python['g_son_volume'] = function(block) {
    var volume = Blockly.Python.valueToCode(block, 'VOLUME', Blockly.Python.ORDER_NONE) || '50';
    Blockly.Python.definitions_['import_sound'] = 'from thingz import sound';
    return 'sound.set_volume(' + volume + ')\n';
};

Blockly.Python['g_note'] = function(block) {
    var note = block.getFieldValue('NOTE');
    return [note, Blockly.Python.ORDER_ATOMIC];
};

// ---------- Radio ----------

Blockly.Python['g_radio_envoyer'] = function(block) {
    var value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_NONE) || "''";
    Blockly.Python.definitions_['import_radio'] = 'from thingz import radio';
    return 'radio.send(str(' + value + '))\n';
};

Blockly.Python['g_radio_recu'] = function(block) {
    return ['', Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['g_radio_message'] = function(block) {
    Blockly.Python.definitions_['message_radio'] = "message_radio = ''";
    return ['message_radio', Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['g_radio_canal'] = function(block) {
    var canal = Blockly.Python.valueToCode(block, 'CANAL', Blockly.Python.ORDER_NONE) || '1';
    Blockly.Python.definitions_['import_radio'] = 'from thingz import radio';
    return 'radio.set_channel(' + canal + ')\n';
};

Blockly.Python['g_radio_lire_canal'] = function(block) {
    Blockly.Python.definitions_['import_radio'] = 'from thingz import radio';
    return ['radio.get_channel()', Blockly.Python.ORDER_FUNCTION_CALL];
};

// ---------- Broches ----------

Blockly.Python['g_broche_ecrire'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var etat = Blockly.Python.valueToCode(block, 'ETAT', Blockly.Python.ORDER_NONE) || 'False';
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    return 'machine.Pin(machine.Pin.' + broche + ', machine.Pin.OUT).value(1 if ' + etat + ' else 0)\n';
};

Blockly.Python['g_broche_lire'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    return ['machine.Pin(machine.Pin.' + broche + ', machine.Pin.IN).value()', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_broche_analogique'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    return ['machine.ADC(machine.Pin(machine.Pin.' + broche + '), atten=machine.ADC.ATTN_11DB).read()', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_tension'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    return ['(machine.ADC(machine.Pin(machine.Pin.' + broche + '), atten=machine.ADC.ATTN_11DB).read() * 3.6 / 4095)', Blockly.Python.ORDER_MULTIPLICATION];
};

Blockly.Python['g_broche_pwm'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var rapport = Blockly.Python.valueToCode(block, 'RAPPORT', Blockly.Python.ORDER_NONE) || '50';
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    Blockly.Python.definitions_['mli_base'] = Blockly.Python.definitions_['mli_base'];
    Blockly.Python.definitions_['def_pwm'] = Blockly.Python.definitions_['def_pwm'];
    return 'regler_mli(machine.Pin.' + broche + ', ' + rapport + ')\n';
};

Blockly.Python['g_mli_arreter'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    Blockly.Python.definitions_['mli_base'] = Blockly.Python.definitions_['mli_base'];
    return 'if machine.Pin.' + broche + ' in _sorties_mli:\n' +
           '    _sorties_mli.pop(machine.Pin.' + broche + ').deinit()\n';
};

// ---------- Temps ----------

Blockly.Python['g_attendre'] = function(block) {
    var temps = Blockly.Python.valueToCode(block, 'TEMPS', Blockly.Python.ORDER_NONE) || '1';
    var unite = block.getFieldValue('UNITE');
    Blockly.Python.definitions_['import_time'] = 'import time';
    if (unite === 'ms') {
        return 'time.sleep((' + temps + ') / 1000)\n';
    }
    return 'time.sleep(' + temps + ')\n';
};

Blockly.Python['g_attendre_jusqua'] = function(block) {
    var cond = Blockly.Python.valueToCode(block, 'COND', Blockly.Python.ORDER_NONE) || 'True';
    Blockly.Python.definitions_['import_time'] = 'import time';
    return 'while not (' + cond + '):\n' +
           '    time.sleep(0.01)\n';
};

Blockly.Python['g_chrono_demarrer'] = function(block) {
    Blockly.Python.definitions_['import_time'] = 'import time';
    Blockly.Python.definitions_['chrono'] = Blockly.Python.definitions_['chrono'];
    return '_chrono[0] = time.ticks_ms()\n';
};

Blockly.Python['g_chrono_lire'] = function(block) {
    var unite = block.getFieldValue('UNITE');
    Blockly.Python.definitions_['import_time'] = 'import time';
    Blockly.Python.definitions_['chrono'] = Blockly.Python.definitions_['chrono'];
    if (unite === 'ms') {
        return ['time.ticks_diff(time.ticks_ms(), _chrono[0])', Blockly.Python.ORDER_FUNCTION_CALL];
    }
    return ['(time.ticks_diff(time.ticks_ms(), _chrono[0]) / 1000)', Blockly.Python.ORDER_DIVISION];
};

// ============================================================
// Génération du programme MicroPython complet
// ============================================================

/**
 * Assemble le programme MicroPython complet à partir de l'espace de travail.
 * @param {!Blockly.Workspace} ws
 * @return {string} Code Python
 */
function genererPython(ws) {
    // Réinitialise les definitions_ et les variables d'état
    Blockly.Python.definitions_ = Object.create(null);
    Blockly.Python.finish = '';

    // Pilotes de base toujours présents
    Blockly.Python.definitions_['def_effacer'] = "def effacer_ecran():\n    print('\\x1b[2J', end='')";
    Blockly.Python.definitions_['message_radio'] = "message_radio = ''";
    Blockly.Python.definitions_['mli_base'] = "_sorties_mli = {}";
    Blockly.Python.definitions_['chrono'] = "_chrono = [time.ticks_ms()]";

    var blocks = ws.getTopBlocks(true);
    var demarrage = [];
    var boucle = [];
    var evenements = [];
    var sondage = [];
    var procedures = [];

    // Parcourt les blocs de tête
    for (var i = 0; i < blocks.length; i++) {
        var block = blocks[i];
        if (!block.isEnabled()) continue;
        var type = block.type;

        if (type === 'g_au_demarrage') {
            var code = Blockly.Python.blockToCode(block.getInputTargetBlock('DO'));
            if (code) demarrage.push(code);
        } else if (type === 'g_toujours') {
            var code = Blockly.Python.blockToCode(block.getInputTargetBlock('DO'));
            if (code) boucle.push(code);
        } else if (type === 'g_quand_bouton') {
            var bouton = block.getFieldValue('BOUTON');
            var fnName = 'quand_bouton_' + bouton;
            var body = Blockly.Python.statementToCode(block, 'DO') || '    pass\n';
            // Déclare global les variables utilisées
            var globals = collectorGlobalVars(body);
            var def = 'def ' + fnName + '(button):\n';
            if (globals.length) {
                def += '    global ' + globals.join(', ') + '\n';
            }
            def += body;
            evenements.push(def);
            evenements.push('button_' + bouton + '.on_button_pressed(' + fnName + ')\n');
            Blockly.Python.definitions_['import_button_' + bouton] = 'from thingz import button_' + bouton;
        } else if (type === 'g_quand_touche') {
            var touche = block.getFieldValue('TOUCHE');
            var fnName = 'quand_touche_' + touche;
            var body = Blockly.Python.statementToCode(block, 'DO') || '    pass\n';
            var globals = collectorGlobalVars(body);
            var def = 'def ' + fnName + '(button):\n';
            if (globals.length) {
                def += '    global ' + globals.join(', ') + '\n';
            }
            def += body;
            evenements.push(def);
            evenements.push('touch_' + touche + '.on_touch_touched(' + fnName + ')\n');
            Blockly.Python.definitions_['import_touch_' + touche] = 'from thingz import touch_' + touche;
        } else if (type === 'g_quand_geste') {
            var geste = block.getFieldValue('GESTE');
            var fnName = 'quand_geste_' + geste.replace(/ /g, '_');
            var body = Blockly.Python.statementToCode(block, 'DO') || '    pass\n';
            var globals = collectorGlobalVars(body);
            var def = 'def ' + fnName + '(gesture):\n';
            if (globals.length) {
                def += '    global ' + globals.join(', ') + '\n';
            }
            def += body;
            evenements.push(def);
            evenements.push('accelerometer.on_gesture("' + geste + '", ' + fnName + ')\n');
            Blockly.Python.definitions_['import_accelerometer'] = 'from thingz import accelerometer';
        } else if (type === 'g_radio_recu') {
            // Réception radio en sondage dans la boucle
            Blockly.Python.definitions_['import_radio'] = 'from thingz import radio';
            sondage.push('reception = radio.receive()\n');
            sondage.push("message_radio = reception[1] if type(reception) == list else reception\n");
            var body = Blockly.Python.statementToCode(block, 'DO');
            if (body) {
                sondage.push('if message_radio:\n');
                sondage.push(body.split('\n').map(function(l) { return l ? '    ' + l : l; }).join('\n'));
            }
        }
    }

    // Génère le code des blocs standards (fonctions, variables, etc.)
    for (var j = 0; j < blocks.length; j++) {
        var b = blocks[j];
        if (b.isEnabled() && window.EB_CHAPEAUX.indexOf(b.type) === -1) {
            var c = Blockly.Python.blockToCode(b);
            if (c) procedures.push(c);
        }
    }

    // Assemblage
    var parties = [];

    // Imports et definitions
    var defs = [];
    for (var key in Blockly.Python.definitions_) {
        if (Blockly.Python.definitions_.hasOwnProperty(key)) {
            defs.push(Blockly.Python.definitions_[key]);
        }
    }
    if (defs.length) {
        parties.push(defs.join('\n\n'));
    }

    // Événements
    if (evenements.length) {
        parties.push('# Événements\n' + evenements.join('\n'));
    }

    // Procédures
    if (procedures.length) {
        parties.push(procedures.join('\n'));
    }

    // Au démarrage
    if (demarrage.length) {
        parties.push('# Au démarrage\n' + demarrage.join('\n'));
    }

    // Boucle principale
    var boucleCorps = [];
    if (sondage.length) {
        boucleCorps.push(sondage.join(''));
    }
    if (boucle.length) {
        boucleCorps.push(boucle.join('\n'));
    }
    if (boucleCorps.length) {
        var corps = boucleCorps.join('\n');
        // Indente le corps de la boucle
        var indente = corps.split('\n').map(function(l) {
            return l.trim() ? '    ' + l : l;
        }).join('\n');
        parties.push('# Répéter indéfiniment\nwhile True:\n' + indente);
    } else {
        parties.push('# Répéter indéfiniment\nwhile True:\n    pass');
    }

    // Nettoie les sauts de ligne multiples
    var resultat = parties.join('\n\n\n').replace(/\n{3,}/g, '\n\n');
    return resultat + '\n';
}

// Collecte les noms de variables dans un corps de code pour la déclaration global
function collectorGlobalVars(code) {
    var vars = [];
    // Détecte les assignations simples : nom = ...
    var re = /^\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*=/gm;
    var match;
    while ((match = re.exec(code)) !== null) {
        if (vars.indexOf(match[1]) === -1 &&
            ['if', 'for', 'while', 'def', 'return', 'import', 'from', 'print'].indexOf(match[1]) === -1) {
            vars.push(match[1]);
        }
    }
    return vars;
}

window.genererPython = genererPython;

// ============================================================
// Génération du code de simulation
// ============================================================

/**
 * Génère le code JavaScript de simulation à partir de l'espace de travail.
 * @param {!Blockly.Workspace} ws
 * @return {string} Code JS de simulation
 */
function genererSimulation(ws) {
    var blocks = ws.getTopBlocks(true);
    var code = [];

    for (var i = 0; i < blocks.length; i++) {
        var block = blocks[i];
        if (!block.isEnabled()) continue;

        if (block.type === 'g_au_demarrage') {
            var sub = block.getInputTargetBlock('DO');
            if (sub) code.push(genererSimBloc(sub));
        } else if (block.type === 'g_toujours') {
            var sub = block.getInputTargetBlock('DO');
            if (sub) {
                code.push('// Boucle principale');
                code.push('async function boucle() {');
                code.push(genererSimBloc(sub));
                code.push('}');
                code.push('while (S.enCours) { await boucle(); }');
            }
        }
        // Les autres chapeaux (événements) sont gérés par le simulateur via les callbacks
    }

    return code.join('\n');
}

// Génère le code de simulation pour un bloc et ses suivants
function genererSimBloc(block) {
    if (!block) return '';
    var lines = [];
    var b = block;
    while (b) {
        if (b.isEnabled() && window.EB_SIM_GENERATEURS[b.type]) {
            lines.push(window.EB_SIM_GENERATEURS[b.type](b));
        }
        // Passe au bloc suivant
        var next = b.getNextBlock();
        b = next;
    }
    return lines.filter(Boolean).join('\n');
}

// Registre des générateurs de simulation (rempli par chaque module de blocs)
window.EB_SIM_GENERATEURS = window.EB_SIM_GENERATEURS || {};

// ---------- Générateurs de simulation : Affichage ----------

window.EB_SIM_GENERATEURS['g_afficher'] = function(block) {
    var value = block.getInputTargetBlock('VALUE');
    var v = value ? (window.EB_SIM_VALUE || window.EB_simValue)(value) : "''";
    return "S.afficher(" + v + ");";
};

window.EB_SIM_GENERATEURS['g_afficher_texte_valeur'] = function(block) {
    var t = block.getInputTargetBlock('TEXTE');
    var v = block.getInputTargetBlock('VALEUR');
    var tv = t ? (window.EB_simValue ? window.EB_simValue(t) : "''") : "''";
    var vv = v ? (window.EB_simValue ? window.EB_simValue(v) : '0') : '0';
    return "S.afficher(S.texte(" + tv + ") + ' ' + S.texte(" + vv + "));";
};

window.EB_SIM_GENERATEURS['g_effacer'] = function(block) {
    return 'S.effacer();';
};

window.EB_SIM_GENERATEURS['g_mode_ecran'] = function(block) {
    var mode = block.getFieldValue('MODE');
    return "S.mode('" + mode + "');";
};

window.EB_SIM_GENERATEURS['g_graph_point'] = function(block) {
    var v = block.getInputTargetBlock('VALUE');
    var val = v ? (window.EB_simValue ? window.EB_simValue(v) : '0') : '0';
    return 'S.point(' + val + ');';
};

window.EB_SIM_GENERATEURS['g_graph_echelle'] = function(block) {
    var min = block.getInputTargetBlock('MIN');
    var max = block.getInputTargetBlock('MAX');
    var mn = min ? (window.EB_simValue ? window.EB_simValue(min) : '0') : '0';
    var mx = max ? (window.EB_simValue ? window.EB_simValue(max) : '100') : '100';
    return 'S.echelle(' + mn + ', ' + mx + ');';
};

// ---------- Générateurs de simulation : Dessin ----------

window.EB_SIM_GENERATEURS['g_ecran_texte_xy'] = function(block) {
    var t = block.getInputTargetBlock('TEXTE');
    var x = block.getInputTargetBlock('X');
    var y = block.getInputTargetBlock('Y');
    var tv = t ? (window.EB_simValue ? window.EB_simValue(t) : "''") : "''";
    var xv = x ? (window.EB_simValue ? window.EB_simValue(x) : '0') : '0';
    var yv = y ? (window.EB_simValue ? window.EB_simValue(y) : '0') : '0';
    var couleur = block.getFieldValue('COULEUR');
    return "S.ecranTexte(S.texte(" + tv + "), " + xv + ', ' + yv + ", '" + couleur + "');";
};

window.EB_SIM_GENERATEURS['g_ecran_rectangle'] = function(block) {
    var x = block.getInputTargetBlock('X');
    var y = block.getInputTargetBlock('Y');
    var l = block.getInputTargetBlock('L');
    var h = block.getInputTargetBlock('H');
    var xv = x ? (window.EB_simValue ? window.EB_simValue(x) : '0') : '0';
    var yv = y ? (window.EB_simValue ? window.EB_simValue(y) : '0') : '0';
    var lv = l ? (window.EB_simValue ? window.EB_simValue(l) : '10') : '10';
    var hv = h ? (window.EB_simValue ? window.EB_simValue(h) : '10') : '10';
    var couleur = block.getFieldValue('COULEUR');
    return 'S.ecranRect(' + xv + ', ' + yv + ', ' + lv + ', ' + hv + ", '" + couleur + "');";
};

// ---------- Générateurs de simulation : LED ----------

window.EB_SIM_GENERATEURS['g_led_couleur'] = function(block) {
    var rgb = hexToPyRGB(block.getFieldValue('COULEUR'));
    return 'S.led(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ');';
};

window.EB_SIM_GENERATEURS['g_led_rvb'] = function(block) {
    var r = block.getInputTargetBlock('R');
    var g = block.getInputTargetBlock('G');
    var b = block.getInputTargetBlock('B');
    var rv = r ? (window.EB_simValue ? window.EB_simValue(r) : '0') : '0';
    var gv = g ? (window.EB_simValue ? window.EB_simValue(g) : '0') : '0';
    var bv = b ? (window.EB_simValue ? window.EB_simValue(b) : '0') : '0';
    return 'S.led(' + rv + ', ' + gv + ', ' + bv + ');';
};

window.EB_SIM_GENERATEURS['g_led_composante'] = function(block) {
    var comp = block.getFieldValue('COMP');
    var v = block.getInputTargetBlock('VALEUR');
    var vv = v ? (window.EB_simValue ? window.EB_simValue(v) : '0') : '0';
    return "S.ledComposante('" + comp + "', " + vv + ');';
};

window.EB_SIM_GENERATEURS['g_led_eteindre'] = function(block) {
    return 'S.led(0, 0, 0);';
};

// ---------- Générateurs de simulation : Boutons ----------

window.EB_SIM_GENERATEURS['g_bouton_est'] = function(block) {
    var bouton = block.getFieldValue('BOUTON');
    var etat = block.getFieldValue('ETAT');
    if (bouton === 'ab') {
        return "(S.bouton('a', '" + etat + "') || S.bouton('b', '" + etat + "'))";
    }
    return "S.bouton('" + bouton + "', '" + etat + "')";
};

window.EB_SIM_GENERATEURS['g_nb_appuis'] = function(block) {
    var bouton = block.getFieldValue('BOUTON');
    return "S.appuis('" + bouton + "')";
};

// ---------- Générateurs de simulation : Touches ----------

window.EB_SIM_GENERATEURS['g_touche_est'] = function(block) {
    var touche = block.getFieldValue('TOUCHE');
    var etat = block.getFieldValue('ETAT');
    return "S.touche('" + touche + "', '" + etat + "')";
};

window.EB_SIM_GENERATEURS['g_nb_touches'] = function(block) {
    var touche = block.getFieldValue('TOUCHE');
    return "S.contacts('" + touche + "')";
};

// ---------- Générateurs de simulation : Capteurs ----------

window.EB_SIM_GENERATEURS['g_acceleration'] = function(block) {
    var axe = block.getFieldValue('AXE');
    return "S.capteur('acc_" + axe + "')";
};

window.EB_SIM_GENERATEURS['g_inclinaison'] = function(block) {
    var axe = block.getFieldValue('AXE');
    return "S.inclinaison('" + axe + "')";
};

window.EB_SIM_GENERATEURS['g_geste_est'] = function(block) {
    var geste = block.getFieldValue('GESTE');
    return "(S.gesteActuel() === '" + geste + "')";
};

window.EB_SIM_GENERATEURS['g_champ_magnetique'] = function(block) {
    var axe = block.getFieldValue('AXE');
    return "S.capteur('mag_" + axe + "')";
};

window.EB_SIM_GENERATEURS['g_cap'] = function(block) {
    return "S.capteur('cap')";
};

window.EB_SIM_GENERATEURS['g_boussole_calibrer'] = function(block) {
    return "S.afficherInfo('Calibration de la boussole (simulée).');";
};

window.EB_SIM_GENERATEURS['g_lumiere'] = function(block) {
    return "S.capteur('lumiere')";
};

window.EB_SIM_GENERATEURS['g_temperature'] = function(block) {
    return "S.capteur('temperature')";
};

// ---------- Générateurs de simulation : Son ----------

window.EB_SIM_GENERATEURS['g_son_duree'] = function(block) {
    var f = block.getInputTargetBlock('FREQ');
    var d = block.getInputTargetBlock('DUREE');
    var fv = f ? (window.EB_simValue ? window.EB_simValue(f) : '262') : '262';
    var dv = d ? (window.EB_simValue ? window.EB_simValue(d) : '500') : '500';
    return 'await S.sonDuree(' + fv + ', ' + dv + ');';
};

window.EB_SIM_GENERATEURS['g_son'] = function(block) {
    var f = block.getInputTargetBlock('FREQ');
    var fv = f ? (window.EB_simValue ? window.EB_simValue(f) : '440') : '440';
    return 'S.son(' + fv + ');';
};

window.EB_SIM_GENERATEURS['g_son_arreter'] = function(block) {
    return 'S.son(0);';
};

window.EB_SIM_GENERATEURS['g_son_volume'] = function(block) {
    var v = block.getInputTargetBlock('VOLUME');
    var vv = v ? (window.EB_simValue ? window.EB_simValue(v) : '50') : '50';
    return 'S.volume(' + vv + ');';
};

// ---------- Générateurs de simulation : Radio ----------

window.EB_SIM_GENERATEURS['g_radio_envoyer'] = function(block) {
    var v = block.getInputTargetBlock('VALUE');
    var vv = v ? (window.EB_simValue ? window.EB_simValue(v) : "''") : "''";
    return 'S.radioEnvoyer(' + vv + ');';
};

window.EB_SIM_GENERATEURS['g_radio_canal'] = function(block) {
    var c = block.getInputTargetBlock('CANAL');
    var cv = c ? (window.EB_simValue ? window.EB_simValue(c) : '1') : '1';
    return 'S.radioCanal(' + cv + ');';
};

// ---------- Générateurs de simulation : Broches ----------

window.EB_SIM_GENERATEURS['g_broche_ecrire'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var e = block.getInputTargetBlock('ETAT');
    var ev = e ? (window.EB_simValue ? window.EB_simValue(e) : 'false') : 'false';
    return "S.brocheEcrire('" + broche + "', " + ev + ');';
};

window.EB_SIM_GENERATEURS['g_broche_lire'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    return "S.brocheLire('" + broche + "')";
};

window.EB_SIM_GENERATEURS['g_broche_analogique'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    return "S.brocheAnalogique('" + broche + "')";
};

window.EB_SIM_GENERATEURS['g_tension'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    return "(S.brocheAnalogique('" + broche + "') * 3.6 / 4095)";
};

window.EB_SIM_GENERATEURS['g_broche_pwm'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var r = block.getInputTargetBlock('RAPPORT');
    var rv = r ? (window.EB_simValue ? window.EB_simValue(r) : '50') : '50';
    return "S.mli('" + broche + "', " + rv + ');';
};

window.EB_SIM_GENERATEURS['g_mli_arreter'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    return "S.mliArreter('" + broche + "');";
};

// ---------- Générateurs de simulation : Temps ----------

window.EB_SIM_GENERATEURS['g_attendre'] = function(block) {
    var t = block.getInputTargetBlock('TEMPS');
    var unite = block.getFieldValue('UNITE');
    var tv = t ? (window.EB_simValue ? window.EB_simValue(t) : '1') : '1';
    if (unite === 'ms') {
        return 'await S.attendre(' + tv + ');';
    }
    return 'await S.attendre((' + tv + ') * 1000);';
};

window.EB_SIM_GENERATEURS['g_attendre_jusqua'] = function(block) {
    var c = block.getInputTargetBlock('COND');
    var cv = c ? (window.EB_simValue ? window.EB_simValue(c) : 'true') : 'true';
    return 'while (!(' + cv + ')) {\n  await S.attendre(10);\n}';
};

window.EB_SIM_GENERATEURS['g_chrono_demarrer'] = function(block) {
    return 'S.chronoZero();';
};

// ---------- Générateurs de simulation : Valeurs ----------

window.EB_SIM_GENERATEURS['g_led_lire'] = function(block) {
    var comp = block.getFieldValue('COMP');
    return "S.ledLire('" + comp + "')";
};

window.EB_SIM_GENERATEURS['g_radio_message'] = function(block) {
    return 'S.messageRadio';
};

window.EB_SIM_GENERATEURS['g_radio_lire_canal'] = function(block) {
    return 'S.canalRadio';
};

window.EB_SIM_GENERATEURS['g_chrono_lire'] = function(block) {
    var unite = block.getFieldValue('UNITE');
    return "S.chrono('" + unite + "')";
};

window.EB_SIM_GENERATEURS['g_note'] = function(block) {
    return block.getFieldValue('NOTE');
};

window.genererSimulation = genererSimulation;
