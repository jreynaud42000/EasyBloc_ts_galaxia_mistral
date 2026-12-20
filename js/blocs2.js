/* EasyBloc Galaxia — blocs2.js
 * Blocs complémentaires : modules (servos, buzzer, Neopixel, ultrason, DHT,
 * modules numériques/analogiques/sortie).
 */
"use strict";

// Broches disponibles
const BROCHES2 = ['P0', 'P1', 'P2', 'P6', 'P7', 'P8', 'P12', 'P13', 'P14', 'P15', 'P16', 'P19', 'P20'];

function brocheDropdown2() {
    return BROCHES2.map(function(b) { return [b, b]; });
}

function hexToPyRGB2(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
}

// ============================================================
// Pilotes MicroPython
// ============================================================

Blockly.Python.definitions_['def_buzzer'] =
    "def jouer_buzzer(broche, frequence, duree_ms):\n" +
    "    if frequence <= 0:\n" +
    "        time.sleep_ms(int(duree_ms))\n" +
    "        return\n" +
    "    sortie = machine.PWM(machine.Pin(broche))\n" +
    "    sortie.freq(int(frequence))\n" +
    "    sortie.duty_u16(32768)\n" +
    "    time.sleep_ms(int(duree_ms))\n" +
    "    sortie.deinit()";

Blockly.Python.definitions_['def_ultrason'] =
    "def distance_ultrason(broche):\n" +
    "    signal = machine.Pin(broche, machine.Pin.OUT)\n" +
    "    signal.value(0)\n" +
    "    time.sleep_us(2)\n" +
    "    signal.value(1)\n" +
    "    time.sleep_us(10)\n" +
    "    signal.value(0)\n" +
    "    signal = machine.Pin(broche, machine.Pin.IN)\n" +
    "    duree = machine.time_pulse_us(signal, 1, 30000)\n" +
    "    return round(duree / 58, 1) if duree > 0 else -1";

Blockly.Python.definitions_['def_dht'] =
    "def mesure_dht(capteur, grandeur):\n" +
    "    try:\n" +
    "        capteur.measure()\n" +
    "    except OSError:\n" +
    "        return -999\n" +
    "    return capteur.temperature() if grandeur == 't' else capteur.humidity()";

// ============================================================
// Blocs : Moteurs (canal I2C)
// ============================================================

Blockly.Blocks['g_moteur_canal'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('moteur canal')
            .appendField(new Blockly.FieldDropdown([['1', '1'], ['2', '2']]), 'CANAL');
        this.appendValueInput('VITESSE')
            .setCheck('Number')
            .appendField('vitesse');
        this.appendDummyInput()
            .appendField('%');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour('#E8590C');
        this.setTooltip('Contrôle un moteur sur la plaque de moteur I2C. Vitesse de -100 % à 100 %.');
    }
};

Blockly.Blocks['g_moteur_arreter'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('arrêter le moteur canal')
            .appendField(new Blockly.FieldDropdown([['1', '1'], ['2', '2']]), 'CANAL');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour('#E8590C');
    }
};

// ============================================================
// Blocs : Moteurs et son
// ============================================================

Blockly.Blocks['g_servo'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('servomoteur sur')
            .appendField(new Blockly.FieldDropdown(brocheDropdown2()), 'BROCHE');
        this.appendValueInput('ANGLE')
            .setCheck('Number')
            .appendField('angle');
        this.appendDummyInput()
            .appendField('°');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour('#E8590C');
        this.setTooltip('Angle de 0 à 180°.');
    }
};

Blockly.Blocks['g_servo_continu'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('servomoteur à rotation continue sur')
            .appendField(new Blockly.FieldDropdown(brocheDropdown2()), 'BROCHE');
        this.appendValueInput('VITESSE')
            .setCheck('Number')
            .appendField('vitesse');
        this.appendDummyInput()
            .appendField('%');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour('#E8590C');
        this.setTooltip('Vitesse de -100 % à 100 % ; 0 arrête le moteur.');
    }
};

Blockly.Blocks['g_buzzer'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('buzzer sur')
            .appendField(new Blockly.FieldDropdown(brocheDropdown2()), 'BROCHE');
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
        this.setColour('#E8590C');
    }
};

// ============================================================
// Blocs : Ruban de LED Neopixel
// ============================================================

Blockly.Blocks['g_np_definir'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('ruban Neopixel sur')
            .appendField(new Blockly.FieldDropdown(brocheDropdown2()), 'BROCHE');
        this.appendValueInput('N')
            .setCheck('Number')
            .appendField('de');
        this.appendDummyInput()
            .appendField('LED');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour('#E8590C');
        this.setTooltip('À placer dans « au démarrage », avant les autres blocs Neopixel.');
    }
};

Blockly.Blocks['g_np_led'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('Neopixel sur')
            .appendField(new Blockly.FieldDropdown(brocheDropdown2()), 'BROCHE');
        this.appendValueInput('INDEX')
            .setCheck('Number')
            .appendField('allumer la LED n°');
        this.appendDummyInput()
            .appendField('en')
            .appendField(new Blockly.FieldColour('#ff0000'), 'COULEUR');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour('#E8590C');
        this.setTooltip('Les LED sont numérotées à partir de 0.');
    }
};

Blockly.Blocks['g_np_tout'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('Neopixel sur')
            .appendField(new Blockly.FieldDropdown(brocheDropdown2()), 'BROCHE')
            .appendField('allumer tout en')
            .appendField(new Blockly.FieldColour('#ff0000'), 'COULEUR');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour('#E8590C');
    }
};

Blockly.Blocks['g_np_eteindre'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('Neopixel sur')
            .appendField(new Blockly.FieldDropdown(brocheDropdown2()), 'BROCHE')
            .appendField('tout éteindre');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour('#E8590C');
    }
};

// ============================================================
// Blocs : Capteurs modules
// ============================================================

Blockly.Blocks['g_ultrason'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('distance mesurée par le capteur à ultrasons sur')
            .appendField(new Blockly.FieldDropdown(brocheDropdown2()), 'BROCHE')
            .appendField('(cm)');
        this.setOutput(true, 'Number');
        this.setColour('#9C8F1E');
        this.setTooltip('Capteur Grove à une broche ; -1 si aucun écho.');
    }
};

Blockly.Blocks['g_dht'] = {
    init: function() {
        this.appendDummyInput()
            .appendField(new Blockly.FieldDropdown([
                ['température (°C)', 't'],
                ['humidité (%)', 'h']
            ]), 'GRANDEUR')
            .appendField('du capteur')
            .appendField(new Blockly.FieldDropdown([
                ['DHT11', 'DHT11'],
                ['DHT22', 'DHT22']
            ]), 'MODELE')
            .appendField('sur')
            .appendField(new Blockly.FieldDropdown(brocheDropdown2()), 'BROCHE');
        this.setOutput(true, 'Number');
        this.setColour('#9C8F1E');
        this.setTooltip('Une mesure au plus par seconde (DHT11) ou toutes les 2 s (DHT22).');
    }
};

Blockly.Blocks['g_module_numerique'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('état du module')
            .appendField(new Blockly.FieldDropdown([
                ['bouton', 'bouton'],
                ['interrupteur', 'interrupteur'],
                ['mouvement', 'mouvement'],
                ['inclinaison', 'inclinaison'],
                ['ligne', 'ligne']
            ]), 'MODULE')
            .appendField('sur')
            .appendField(new Blockly.FieldDropdown(brocheDropdown2()), 'BROCHE');
        this.setOutput(true, 'Number');
        this.setColour('#9C8F1E');
        this.setTooltip('0 ou 1.');
    }
};

Blockly.Blocks['g_module_analogique'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('valeur du module')
            .appendField(new Blockly.FieldDropdown([
                ['potentiomètre', 'potentiometre'],
                ['lumière', 'lumiere'],
                ['son', 'son'],
                ['sol', 'sol']
            ]), 'MODULE')
            .appendField('sur')
            .appendField(new Blockly.FieldDropdown(brocheDropdown2()), 'BROCHE');
        this.setOutput(true, 'Number');
        this.setColour('#9C8F1E');
        this.setTooltip('Nombre entre 0 et 4095.');
    }
};

// ============================================================
// Blocs : Sorties modules
// ============================================================

Blockly.Blocks['g_module_sortie'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('mettre le module')
            .appendField(new Blockly.FieldDropdown([
                ['LED', 'led'],
                ['relais', 'relais'],
                ['vibreur', 'vibreur']
            ]), 'MODULE')
            .appendField('sur')
            .appendField(new Blockly.FieldDropdown(brocheDropdown2()), 'BROCHE')
            .appendField('à');
        this.appendValueInput('ETAT')
            .setCheck('Boolean');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour('#E8590C');
    }
};

// ============================================================
// Générateurs Python : Moteurs
// ============================================================

Blockly.Python['g_moteur_canal'] = function(block) {
    var canal = block.getFieldValue('CANAL');
    var vitesse = Blockly.Python.valueToCode(block, 'VITESSE', Blockly.Python.ORDER_NONE) || '50';
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    Blockly.Python.definitions_['import_time'] = 'import time';
    Blockly.Python.definitions_['grove_compat'] = Blockly.Python.definitions_['grove_compat'];
    Blockly.Python.definitions_['grove_moteur'] =
        "_moteurs = {}\n" +
        "def _moteur(canal):\n" +
        "    if canal not in _moteurs:\n" +
        "        # Plaque de moteur I2C (TCA9554 + driver TB6612)\n" +
        "        _moteurs[canal] = {'canal': canal, 'vitesse': 0}\n" +
        "    return _moteurs[canal]\n" +
        "def regler_moteur(canal, vitesse):\n" +
    "    m = _moteur(canal)\n" +
    "    m['vitesse'] = max(-100, min(100, int(vitesse)))\n" +
    "    # Envoi I2C vers la plaque de moteur\n" +
    "    i2c.init()\n" +
    "    dir_pin = 0x01 if m['vitesse'] >= 0 else 0x02\n" +
    "    pwm_val = abs(m['vitesse']) * 255 // 100\n" +
    "    i2c.write(0x10, bytes([canal, dir_pin, pwm_val]))";
    return 'regler_moteur(' + canal + ', ' + vitesse + ')\n';
};

Blockly.Python['g_moteur_arreter'] = function(block) {
    var canal = block.getFieldValue('CANAL');
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    Blockly.Python.definitions_['import_time'] = 'import time';
    Blockly.Python.definitions_['grove_compat'] = Blockly.Python.definitions_['grove_compat'];
    Blockly.Python.definitions_['grove_moteur'] =
        "_moteurs = {}\n" +
        "def _moteur(canal):\n" +
        "    if canal not in _moteurs:\n" +
        "        _moteurs[canal] = {'canal': canal, 'vitesse': 0}\n" +
    "    return _moteurs[canal]\n" +
    "def regler_moteur(canal, vitesse):\n" +
    "    m = _moteur(canal)\n" +
    "    m['vitesse'] = max(-100, min(100, int(vitesse)))\n" +
    "    i2c.init()\n" +
    "    dir_pin = 0x01 if m['vitesse'] >= 0 else 0x02\n" +
    "    pwm_val = abs(m['vitesse']) * 255 // 100\n" +
    "    i2c.write(0x10, bytes([canal, dir_pin, pwm_val]))";
    return 'regler_moteur(' + canal + ', 0)\n';
};

// ============================================================
// Générateurs Python
// ============================================================

Blockly.Python['g_servo'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var angle = Blockly.Python.valueToCode(block, 'ANGLE', Blockly.Python.ORDER_NONE) || '90';
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    Blockly.Python.definitions_['mli_base'] = "_sorties_mli = {}";
    Blockly.Python.definitions_['def_servo'] =
        "def regler_servo(broche, largeur_ms):\n" +
        "    sortie = _sorties_mli.get(broche)\n" +
        "    if sortie is None or sortie.freq() != 50:\n" +
        "        sortie = machine.PWM(machine.Pin(broche), freq=50)\n" +
        "        _sorties_mli[broche] = sortie\n" +
        "    sortie.duty_u16(int(65535 * largeur_ms / 20))";
    return 'regler_servo(machine.Pin.' + broche + ', 0.5 + max(0, min(180, ' + angle + ')) / 90)\n';
};

Blockly.Python['g_servo_continu'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var vitesse = Blockly.Python.valueToCode(block, 'VITESSE', Blockly.Python.ORDER_NONE) || '50';
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    Blockly.Python.definitions_['mli_base'] = "_sorties_mli = {}";
    Blockly.Python.definitions_['def_servo'] =
        "def regler_servo(broche, largeur_ms):\n" +
        "    sortie = _sorties_mli.get(broche)\n" +
        "    if sortie is None or sortie.freq() != 50:\n" +
        "        sortie = machine.PWM(machine.Pin(broche), freq=50)\n" +
        "        _sorties_mli[broche] = sortie\n" +
        "    sortie.duty_u16(int(65535 * largeur_ms / 20))";
    return 'regler_servo(machine.Pin.' + broche + ', 1.5 + max(-100, min(100, ' + vitesse + ')) / 200)\n';
};

Blockly.Python['g_buzzer'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var freq = Blockly.Python.valueToCode(block, 'FREQ', Blockly.Python.ORDER_NONE) || '262';
    var duree = Blockly.Python.valueToCode(block, 'DUREE', Blockly.Python.ORDER_NONE) || '500';
    Blockly.Python.definitions_['import_time'] = 'import time';
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    Blockly.Python.definitions_['def_buzzer'] = Blockly.Python.definitions_['def_buzzer'];
    return 'jouer_buzzer(machine.Pin.' + broche + ', ' + freq + ', ' + duree + ')\n';
};

Blockly.Python['g_np_definir'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var n = Blockly.Python.valueToCode(block, 'N', Blockly.Python.ORDER_NONE) || '8';
    Blockly.Python.definitions_['import_neopixel'] = 'import neopixel';
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    Blockly.Python.definitions_['np_ruban_' + broche] = 'ruban_' + broche + ' = None';
    return 'ruban_' + broche + ' = neopixel.NeoPixel(machine.Pin(machine.Pin.' + broche + '), int(' + n + '))\n';
};

Blockly.Python['g_np_led'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var index = Blockly.Python.valueToCode(block, 'INDEX', Blockly.Python.ORDER_NONE) || '0';
    var rgb = hexToPyRGB2(block.getFieldValue('COULEUR'));
    Blockly.Python.definitions_['import_neopixel'] = 'import neopixel';
    return 'ruban_' + broche + '[int(' + index + ')] = (' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ')\n' +
           'ruban_' + broche + '.write()\n';
};

Blockly.Python['g_np_tout'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var rgb = hexToPyRGB2(block.getFieldValue('COULEUR'));
    Blockly.Python.definitions_['import_neopixel'] = 'import neopixel';
    return 'ruban_' + broche + '.fill((' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + '))\n' +
           'ruban_' + broche + '.write()\n';
};

Blockly.Python['g_np_eteindre'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    Blockly.Python.definitions_['import_neopixel'] = 'import neopixel';
    return 'ruban_' + broche + '.fill((0, 0, 0))\n' +
           'ruban_' + broche + '.write()\n';
};

Blockly.Python['g_ultrason'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    Blockly.Python.definitions_['import_time'] = 'import time';
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    Blockly.Python.definitions_['def_ultrason'] = Blockly.Python.definitions_['def_ultrason'];
    return ['distance_ultrason(machine.Pin.' + broche + ')', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_dht'] = function(block) {
    var grandeur = block.getFieldValue('GRANDEUR');
    var modele = block.getFieldValue('MODELE');
    var broche = block.getFieldValue('BROCHE');
    Blockly.Python.definitions_['import_dht'] = 'import dht';
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    Blockly.Python.definitions_['obj_dht_' + modele + '_' + broche] =
        'dht' + '_' + modele.toLowerCase() + '_' + broche + ' = dht.' + modele + '(machine.Pin(machine.Pin.' + broche + '))';
    Blockly.Python.definitions_['def_dht'] = Blockly.Python.definitions_['def_dht'];
    var objName = 'dht_' + modele.toLowerCase() + '_' + broche;
    return ['mesure_dht(' + objName + ', \'' + grandeur + '\')', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_module_numerique'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    return ['machine.Pin(machine.Pin.' + broche + ', machine.Pin.IN).value()', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_module_analogique'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    return ['machine.ADC(machine.Pin(machine.Pin.' + broche + '), atten=machine.ADC.ATTN_11DB).read()', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_module_sortie'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var etat = Blockly.Python.valueToCode(block, 'ETAT', Blockly.Python.ORDER_NONE) || 'False';
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    return 'machine.Pin(machine.Pin.' + broche + ', machine.Pin.OUT).value(1 if ' + etat + ' else 0)\n';
};

// ============================================================
// Générateurs de simulation
// ============================================================

window.EB_SIM_GENERATEURS = window.EB_SIM_GENERATEURS || {};

// ============================================================
// Générateurs de simulation : Moteurs
// ============================================================

window.EB_SIM_GENERATEURS['g_moteur_canal'] = function(block) {
    var canal = block.getFieldValue('CANAL');
    var v = block.getInputTargetBlock('VITESSE');
    var vv = v && window.EB_simValue ? window.EB_simValue(v) : '50';
    return "S.moteur('" + canal + "', " + vv + ');';
};

window.EB_SIM_GENERATEURS['g_moteur_arreter'] = function(block) {
    var canal = block.getFieldValue('CANAL');
    return "S.moteurArreter('" + canal + "');";
};

window.EB_SIM_GENERATEURS['g_servo'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var a = block.getInputTargetBlock('ANGLE');
    var av = a && window.EB_simValue ? window.EB_simValue(a) : '90';
    return "S.servo('" + broche + "', " + av + ');';
};

window.EB_SIM_GENERATEURS['g_servo_continu'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var v = block.getInputTargetBlock('VITESSE');
    var vv = v && window.EB_simValue ? window.EB_simValue(v) : '50';
    return "S.servoContinu('" + broche + "', " + vv + ');';
};

window.EB_SIM_GENERATEURS['g_buzzer'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var f = block.getInputTargetBlock('FREQ');
    var d = block.getInputTargetBlock('DUREE');
    var fv = f && window.EB_simValue ? window.EB_simValue(f) : '262';
    var dv = d && window.EB_simValue ? window.EB_simValue(d) : '500';
    return "await S.buzzer('" + broche + "', " + fv + ', ' + dv + ');';
};

window.EB_SIM_GENERATEURS['g_np_definir'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var n = block.getInputTargetBlock('N');
    var nv = n && window.EB_simValue ? window.EB_simValue(n) : '8';
    return "S.npDefinir('" + broche + "', " + nv + ');';
};

window.EB_SIM_GENERATEURS['g_np_led'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var i = block.getInputTargetBlock('INDEX');
    var iv = i && window.EB_simValue ? window.EB_simValue(i) : '0';
    return "S.npLed('" + broche + "', " + iv + ", '" + block.getFieldValue('COULEUR') + "');";
};

window.EB_SIM_GENERATEURS['g_np_tout'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    return "S.npTout('" + broche + "', '" + block.getFieldValue('COULEUR') + "');";
};

window.EB_SIM_GENERATEURS['g_np_eteindre'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    return "S.npTout('" + broche + "', '#000000');";
};

window.EB_SIM_GENERATEURS['g_ultrason'] = function(block) {
    return "S.capteur('distance')";
};

window.EB_SIM_GENERATEURS['g_dht'] = function(block) {
    var g = block.getFieldValue('GRANDEUR');
    return g === 't' ? "S.capteur('temperature')" : "S.capteur('humidite')";
};

window.EB_SIM_GENERATEURS['g_module_numerique'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    return "S.brocheLire('" + broche + "')";
};

window.EB_SIM_GENERATEURS['g_module_analogique'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    return "S.brocheAnalogique('" + broche + "')";
};

window.EB_SIM_GENERATEURS['g_module_sortie'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var e = block.getInputTargetBlock('ETAT');
    var ev = e && window.EB_simValue ? window.EB_simValue(e) : 'false';
    return "S.brocheEcrire('" + broche + "', " + ev + ');';
};
