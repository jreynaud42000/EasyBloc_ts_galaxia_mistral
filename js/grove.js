/* EasyBloc Galaxia — grove.js
 * Catégorie Grove + couche de compatibilité micro:bit sur la Galaxia.
 */
"use strict";

// Broches Grove (format pin0, pin1... pour la compat micro:bit)
const GROVE_BROCHES = ['pin0', 'pin1', 'pin2', 'pin6', 'pin7', 'pin8', 'pin12', 'pin13', 'pin14', 'pin15', 'pin16', 'pin19', 'pin20'];

function groveBrocheDropdown() {
    return GROVE_BROCHES.map(function(b) { return [b.replace('pin', 'P'), b]; });
}

// ============================================================
// Pilote de compatibilité micro:bit (grove_compat)
// ============================================================

Blockly.Python.definitions_['grove_compat'] =
    "# Couche de compatibilite : broches et fonctions de la micro:bit, sur la Galaxia.\n" +
    "class _BrocheMB:\n" +
    "    NO_PULL = 0\n" +
    "    PULL_UP = 1\n" +
    "    PULL_DOWN = 2\n" +
    "    def __init__(self, n):\n" +
    "        self.n = n\n" +
    "        self._mode = None\n" +
    "        self._obj = None\n" +
    "    def _passer(self, mode):\n" +
    "        if self._mode == mode:\n" +
    "            return self._obj\n" +
    "        if self._mode == \"mli\":\n" +
    "            self._obj.deinit()\n" +
    "        if mode == \"sortie\":\n" +
    "            self._obj = machine.Pin(self.n, machine.Pin.OUT)\n" +
    "        elif mode == \"entree\":\n" +
    "            self._obj = machine.Pin(self.n, machine.Pin.IN)\n" +
    "        elif mode == \"mli\":\n" +
    "            self._obj = machine.PWM(machine.Pin(self.n), freq=1000)\n" +
    "        else:\n" +
    "            self._obj = machine.ADC(machine.Pin(self.n), atten=machine.ADC.ATTN_11DB)\n" +
    "        self._mode = mode\n" +
    "        return self._obj\n" +
    "    def write_digital(self, v):\n" +
    "        self._passer(\"sortie\").value(1 if v else 0)\n" +
    "    def read_digital(self):\n" +
    "        return self._passer(\"entree\").value()\n" +
    "    def write_analog(self, v):\n" +
    "        self._passer(\"mli\").duty_u16(int(max(0, min(1023, v)) * 64))\n" +
    "    def set_analog_period(self, ms):\n" +
    "        self._passer(\"mli\").freq(int(1000 / max(1, ms)))\n" +
    "    def read_analog(self):\n" +
    "        return self._passer(\"analogique\").read() * 1023 // 4095\n" +
    "    def set_pull(self, mode):\n" +
    "        self._passer(\"entree\")\n" +
    "\n" +
    "pin0 = _BrocheMB(machine.Pin.P0)\n" +
    "pin1 = _BrocheMB(machine.Pin.P1)\n" +
    "pin2 = _BrocheMB(machine.Pin.P2)\n" +
    "pin6 = _BrocheMB(machine.Pin.P6)\n" +
    "pin7 = _BrocheMB(machine.Pin.P7)\n" +
    "pin8 = _BrocheMB(machine.Pin.P8)\n" +
    "pin12 = _BrocheMB(machine.Pin.P12)\n" +
    "pin13 = _BrocheMB(machine.Pin.P13)\n" +
    "pin14 = _BrocheMB(machine.Pin.P14)\n" +
    "pin15 = _BrocheMB(machine.Pin.P15)\n" +
    "pin16 = _BrocheMB(machine.Pin.P16)\n" +
    "pin19 = _BrocheMB(machine.Pin.P19)\n" +
    "pin20 = _BrocheMB(machine.Pin.P20)\n" +
    "\n" +
    "def sleep(ms):\n" +
    "    time.sleep_ms(int(ms))\n" +
    "\n" +
    "def running_time():\n" +
    "    return time.ticks_ms()\n" +
    "\n" +
    "# Bus I2C au format micro:bit : port Grove 1, SCL = P19, SDA = P20.\n" +
    "class _I2cMB:\n" +
    "    def __init__(self):\n" +
    "        self._bus = None\n" +
    "    def init(self, freq=100000, sda=None, scl=None):\n" +
    "        if self._bus is None or sda is not None or scl is not None:\n" +
    "            scl = scl or pin19\n" +
    "            sda = sda or pin20\n" +
    "            self._bus = machine.SoftI2C(scl=machine.Pin(scl.n), sda=machine.Pin(sda.n), freq=freq)\n" +
    "    def _b(self):\n" +
    "        if self._bus is None:\n" +
    "            self.init()\n" +
    "        return self._bus\n" +
    "    def write(self, adr, tampon, repeat=False):\n" +
    "        self._b().writeto(adr, tampon, not repeat)\n" +
    "    def read(self, adr, n, repeat=False):\n" +
    "        return self._b().readfrom(adr, n, not repeat)\n" +
    "    def scan(self):\n" +
    "        return self._b().scan()\n" +
    "\n" +
    "i2c = _I2cMB()";

// Pilote de gestion des objets Grove
Blockly.Python.definitions_['grove_objets'] =
    "_grove_objets = {}\n" +
    "\n" +
    "def _grove_obj(nom, fabrique):\n" +
    "    if nom not in _grove_objets:\n" +
    "        _grove_objets[nom] = fabrique()\n" +
    "    return _grove_objets[nom]";

// ============================================================
// Pilotes des modules Grove
// ============================================================

// Afficheur 4 digits (TM1637)
Blockly.Python.definitions_['grove_tm1637'] =
    "_TM_SEG = (0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F)\n" +
    "\n" +
    "class _Afficheur4:\n" +
    "    def __init__(self, clk, dio):\n" +
    "        self.clk = clk\n" +
    "        self.dio = dio\n" +
    "        self.lum = 7\n" +
    "        self.pts = False\n" +
    "        self.tampon = [0, 0, 0, 0]\n" +
    "    def _debut(self):\n" +
    "        self.dio.write_digital(1); self.clk.write_digital(1)\n" +
    "        self.dio.write_digital(0); self.clk.write_digital(0)\n" +
    "    def _fin(self):\n" +
    "        self.clk.write_digital(0); self.dio.write_digital(0)\n" +
    "        self.clk.write_digital(1); self.dio.write_digital(1)\n" +
    "    def _octet(self, valeur):\n" +
    "        for i in range(8):\n" +
    "            self.clk.write_digital(0)\n" +
    "            self.dio.write_digital((valeur >> i) & 1)\n" +
    "            self.clk.write_digital(1)\n" +
    "        self.clk.write_digital(0); self.dio.write_digital(1)\n" +
    "        self.clk.write_digital(1); self.clk.write_digital(0)\n" +
    "    def _envoyer(self):\n" +
    "        self._debut(); self._octet(0x40); self._fin()\n" +
    "        self._debut(); self._octet(0xC0)\n" +
    "        for i in range(4):\n" +
    "            v = self.tampon[i]\n" +
    "            if i == 1 and self.pts: v = v | 0x80\n" +
    "            self._octet(v)\n" +
    "        self._fin()\n" +
    "        self._debut(); self._octet(0x88 | (self.lum & 7)); self._fin()\n" +
    "    def effacer(self):\n" +
    "        self.tampon = [0, 0, 0, 0]; self._envoyer()\n" +
    "    def chiffre(self, position, valeur):\n" +
    "        position = max(0, min(3, int(position)))\n" +
    "        valeur = int(valeur)\n" +
    "        self.tampon[position] = _TM_SEG[valeur % 10] if 0 <= valeur <= 9 else 0\n" +
    "        self._envoyer()\n" +
    "    def nombre(self, valeur):\n" +
    "        valeur = int(valeur)\n" +
    "        negatif = valeur < 0\n" +
    "        valeur = abs(valeur) % 10000\n" +
    "        for i in range(3, -1, -1):\n" +
    "            self.tampon[i] = _TM_SEG[valeur % 10]\n" +
    "            valeur = valeur // 10\n" +
    "        if negatif: self.tampon[0] = 0x40\n" +
    "        self._envoyer()\n" +
    "    def points(self, actif):\n" +
    "        self.pts = bool(actif); self._envoyer()\n" +
    "    def luminosite(self, niveau):\n" +
    "        self.lum = max(0, min(7, int(niveau))); self._envoyer()\n" +
    "\n" +
    "def _grove_afficheur():\n" +
    "    return _grove_obj(\"afficheur\", lambda: _Afficheur4(pin0, pin1))";

// LCD 16x2
Blockly.Python.definitions_['grove_lcd1602'] =
    "class _EcranLCD:\n" +
    "    ADR = 0x3E\n" +
    "    def __init__(self):\n" +
    "        i2c.init()\n" +
    "        self.controle = 0x04\n" +
    "        sleep(50)\n" +
    "        self._commande(0x28)\n" +
    "        self._commande(0x08 | self.controle)\n" +
    "        self._commande(0x06)\n" +
    "        self.effacer()\n" +
    "    def _commande(self, valeur):\n" +
    "        i2c.write(self.ADR, bytes([0x80, valeur]))\n" +
    "    def _donnee(self, valeur):\n" +
    "        i2c.write(self.ADR, bytes([0x40, valeur]))\n" +
    "    def effacer(self):\n" +
    "        self._commande(0x01); sleep(2)\n" +
    "    def allumer(self):\n" +
    "        self.controle = self.controle | 0x04\n" +
    "        self._commande(0x08 | self.controle)\n" +
    "    def eteindre(self):\n" +
    "        self.controle = self.controle & 0xFB\n" +
    "        self._commande(0x08 | self.controle)\n" +
    "    def texte(self, message, x, y):\n" +
    "        x = max(0, min(15, int(x)))\n" +
    "        y = max(0, min(1, int(y)))\n" +
    "        self._commande((x | 0x80) if y == 0 else (x | 0xC0))\n" +
    "        for c in str(message)[:16 - x]:\n" +
    "            self._donnee(ord(c))\n" +
    "\n" +
    "def _grove_lcd():\n" +
    "    return _grove_obj(\"lcd\", _EcranLCD)";

// LCD RGB
Blockly.Python.definitions_['grove_lcdrgb'] =
    "class _EcranLCDRGB:\n" +
    "    ADR = 0x3E\n" +
    "    RGB = 0x62\n" +
    "    def __init__(self):\n" +
    "        i2c.init()\n" +
    "        self.controle = 0x04\n" +
    "        self.couleur = (255, 255, 255)\n" +
    "        self.fond_actif = True\n" +
    "        sleep(50)\n" +
    "        self._commande(0x28); sleep(5)\n" +
    "        self._commande(0x28); sleep(1)\n" +
    "        self._commande(0x28)\n" +
    "        self._commande(0x08 | self.controle)\n" +
    "        self.effacer()\n" +
    "        self._commande(0x06)\n" +
    "        self._rgb(0x00, 0x00)\n" +
    "        self._rgb(0x01, 0x00)\n" +
    "        self._rgb(0x08, 0xAA)\n" +
    "        self.fond(255, 255, 255)\n" +
    "    def _commande(self, valeur):\n" +
    "        i2c.write(self.ADR, bytes([0x80, valeur]))\n" +
    "    def _donnee(self, valeur):\n" +
    "        i2c.write(self.ADR, bytes([0x40, valeur]))\n" +
    "    def _rgb(self, registre, valeur):\n" +
    "        i2c.write(self.RGB, bytes([registre, valeur]))\n" +
    "    def effacer(self):\n" +
    "        self._commande(0x01); sleep(2)\n" +
    "    def allumer(self):\n" +
    "        self.controle = self.controle | 0x04\n" +
    "        self._commande(0x08 | self.controle)\n" +
    "    def eteindre(self):\n" +
    "        self.controle = self.controle & 0xFB\n" +
    "        self._commande(0x08 | self.controle)\n" +
    "    def texte(self, message, x, y):\n" +
    "        x = max(0, min(15, int(x)))\n" +
    "        y = max(0, min(1, int(y)))\n" +
    "        self._commande((x | 0x80) if y == 0 else (x | 0xC0))\n" +
    "        for c in str(message)[:16 - x]:\n" +
    "            self._donnee(ord(c))\n" +
    "    def _ecrire_fond(self, r, v, b):\n" +
    "        self._rgb(0x04, r); self._rgb(0x03, v); self._rgb(0x02, b)\n" +
    "    def fond(self, r, v, b):\n" +
    "        r = max(0, min(255, int(r))); v = max(0, min(255, int(v))); b = max(0, min(255, int(b)))\n" +
    "        self.couleur = (r, v, b)\n" +
    "        if self.fond_actif: self._ecrire_fond(r, v, b)\n" +
    "    def retro(self, actif):\n" +
    "        self.fond_actif = actif\n" +
    "        if actif: self._ecrire_fond(self.couleur[0], self.couleur[1], self.couleur[2])\n" +
    "        else: self._ecrire_fond(0, 0, 0)\n" +
    "\n" +
    "def _grove_lcdrgb():\n" +
    "    return _grove_obj(\"lcdrgb\", _EcranLCDRGB)";

// Bouton poussoir Grove
Blockly.Python.definitions_['grove_bouton'] =
    "_grove_bouton_avant = {}\n" +
    "\n" +
    "def _grove_bouton(broche):\n" +
    "    return broche.read_digital() == 1\n" +
    "\n" +
    "def _grove_bouton_front(broche):\n" +
    "    etat = broche.read_digital() == 1\n" +
    "    avant = _grove_bouton_avant.get(id(broche), False)\n" +
    "    _grove_bouton_avant[id(broche)] = etat\n" +
    "    return etat and not avant";

// Buzzer Grove
Blockly.Python.definitions_['grove_buzzer'] =
    "def _grove_buzzer(broche, etat):\n" +
    "    broche.write_digital(1 if etat else 0)\n" +
    "\n" +
    "def _grove_buzzer_bip(broche, duree):\n" +
    "    broche.write_digital(1)\n" +
    "    sleep(int(duree))\n" +
    "    broche.write_digital(0)";

// Capteur de lumière Grove
Blockly.Python.definitions_['grove_lumiere'] =
    "def _grove_lumiere(broche, unite):\n" +
    "    v = broche.read_analog()\n" +
    "    return v if unite == \"brut\" else round(v * 100 / 1023, 1)";

// PIR Grove
Blockly.Python.definitions_['grove_pir'] =
    "def _grove_pir(broche):\n" +
    "    return broche.read_digital() == 1";

// DHT Grove
Blockly.Python.definitions_['grove_dht'] =
    "class _CapteurDHT11:\n" +
    "    def __init__(self, broche):\n" +
    "        self.capteur = dht.DHT11(machine.Pin(broche.n))\n" +
    "    def temperature(self):\n" +
    "        try: self.capteur.measure()\n" +
    "        except OSError: return -1\n" +
    "        return self.capteur.temperature()\n" +
    "    def humidite(self):\n" +
    "        try: self.capteur.measure()\n" +
    "        except OSError: return -1\n" +
    "        return self.capteur.humidity()\n" +
    "\n" +
    "class _CapteurDHT22:\n" +
    "    def __init__(self, broche):\n" +
    "        self.capteur = dht.DHT22(machine.Pin(broche.n))\n" +
    "    def temperature(self):\n" +
    "        try: self.capteur.measure()\n" +
    "        except OSError: return -1\n" +
    "        return self.capteur.temperature()\n" +
    "    def humidite(self):\n" +
    "        try: self.capteur.measure()\n" +
    "        except OSError: return -1\n" +
    "        return self.capteur.humidity()\n" +
    "\n" +
    "def _grove_dht11():\n" +
    "    return _grove_obj(\"dht11\", lambda: _CapteurDHT11(pin1))\n" +
    "\n" +
    "def _grove_dht22():\n" +
    "    return _grove_obj(\"dht22\", lambda: _CapteurDHT22(pin1))";

// ============================================================
// Définitions des blocs Grove
// ============================================================

function groveImports(block, pilotes) {
    Blockly.Python.definitions_['import_machine'] = 'import machine';
    Blockly.Python.definitions_['import_time'] = 'import time';
    Blockly.Python.definitions_['grove_compat'] = Blockly.Python.definitions_['grove_compat'];
    Blockly.Python.definitions_['grove_objets'] = Blockly.Python.definitions_['grove_objets'];
    (pilotes || []).forEach(function(p) {
        if (Blockly.Python.definitions_[p]) {
            Blockly.Python.definitions_[p] = Blockly.Python.definitions_[p];
        }
    });
}

// ---------- Bouton poussoir ----------

Blockly.Blocks['grove_bouton_lorsque'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('lorsque le bouton poussoir sur')
            .appendField(new Blockly.FieldDropdown(groveBrocheDropdown()), 'BROCHE')
            .appendField('est appuyé ?');
        this.appendStatementInput('DO');
        this.setColour(window.EB_COULEURS.grove);
        this.setPreviousStatement(false);
        this.setNextStatement(false);
        this.setTooltip('S\'exécute une fois à chaque appui sur le bouton poussoir Grove.');
    }
};

Blockly.Blocks['grove_bouton_appuye'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('bouton poussoir sur')
            .appendField(new Blockly.FieldDropdown(groveBrocheDropdown()), 'BROCHE')
            .appendField('appuyé');
        this.setOutput(true, 'Boolean');
        this.setColour(window.EB_COULEURS.grove);
        this.setTooltip('Vrai tant que le bouton poussoir Grove est enfoncé.');
    }
};

// ---------- Buzzer ----------

Blockly.Blocks['grove_buzzer_etat'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('buzzer sur')
            .appendField(new Blockly.FieldDropdown(groveBrocheDropdown()), 'BROCHE');
        this.appendDummyInput()
            .appendField(new Blockly.FieldDropdown([['marche', '1'], ['arrêt', '0']]), 'ETAT');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

Blockly.Blocks['grove_buzzer_bip'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('bip du buzzer sur')
            .appendField(new Blockly.FieldDropdown(groveBrocheDropdown()), 'BROCHE');
        this.appendValueInput('DUREE')
            .setCheck('Number')
            .appendField('pendant');
        this.appendDummyInput()
            .appendField('ms');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

// ---------- Afficheur 4 digits ----------

Blockly.Blocks['grove_4d_definir'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('définir l\'afficheur 4 digits : CLK')
            .appendField(new Blockly.FieldDropdown(groveBrocheDropdown()), 'CLK')
            .appendField('DIO')
            .appendField(new Blockly.FieldDropdown(groveBrocheDropdown()), 'DIO');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
        this.setTooltip('Facultatif : sans ce bloc, CLK est pris sur P0 et DIO sur P1.');
    }
};

Blockly.Blocks['grove_4d_nombre'] = {
    init: function() {
        this.appendValueInput('VALEUR')
            .setCheck('Number')
            .appendField('afficher le nombre');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

Blockly.Blocks['grove_4d_chiffre'] = {
    init: function() {
        this.appendValueInput('VALEUR')
            .setCheck('Number')
            .appendField('afficher le chiffre');
        this.appendValueInput('POSITION')
            .setCheck('Number')
            .appendField('à la position');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

Blockly.Blocks['grove_4d_points'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('allumer les deux points')
            .appendField(new Blockly.FieldDropdown([['oui', 'True'], ['non', 'False']]), 'ETAT');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

Blockly.Blocks['grove_4d_luminosite'] = {
    init: function() {
        this.appendValueInput('NIVEAU')
            .setCheck('Number')
            .appendField('luminosité de l\'afficheur à');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
        this.setTooltip('De 0 (le plus faible) à 7 (le plus fort).');
    }
};

Blockly.Blocks['grove_4d_effacer'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('effacer l\'afficheur');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

// ---------- LCD 16x2 ----------

Blockly.Blocks['grove_lcd_init'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('initialiser l\'écran LCD 16x2');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
        this.setTooltip('Adresse I²C 0x3E. Facultatif : l\'écran s\'initialise à la première utilisation.');
    }
};

Blockly.Blocks['grove_lcd_texte'] = {
    init: function() {
        this.appendValueInput('TEXTE')
            .setCheck('String')
            .appendField('LCD : afficher');
        this.appendValueInput('X')
            .setCheck('Number')
            .appendField('en x');
        this.appendValueInput('Y')
            .setCheck('Number')
            .appendField('y');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
        this.setTooltip('x de 0 à 15, y de 0 à 1.');
    }
};

Blockly.Blocks['grove_lcd_effacer'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('LCD : effacer');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

// ---------- LCD RGB ----------

Blockly.Blocks['grove_lcdrgb_init'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('initialiser l\'écran LCD RGB (V4.0)');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

Blockly.Blocks['grove_lcdrgb_texte'] = {
    init: function() {
        this.appendValueInput('TEXTE')
            .setCheck('String')
            .appendField('LCD RGB : afficher');
        this.appendValueInput('X')
            .setCheck('Number')
            .appendField('en x');
        this.appendValueInput('Y')
            .setCheck('Number')
            .appendField('y');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

Blockly.Blocks['grove_lcdrgb_fond_couleur'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('LCD RGB : rétroéclairage')
            .appendField(new Blockly.FieldDropdown([
                ['rouge', '0xFF0000'],
                ['orange', '0xFF7F00'],
                ['jaune', '0xFFFF00'],
                ['vert', '0x00FF00'],
                ['bleu', '0x0000FF'],
                ['violet', '0x8B00FF'],
                ['blanc', '0xFFFFFF'],
                ['noir (éteint)', '0x000000']
            ]), 'COULEUR');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

// ---------- OLED ----------

Blockly.Blocks['grove_oled_init'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('initialiser l\'écran OLED 0,96"');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

Blockly.Blocks['grove_oled_texte'] = {
    init: function() {
        this.appendValueInput('TEXTE')
            .setCheck('String')
            .appendField('OLED : afficher');
        this.appendValueInput('X')
            .setCheck('Number')
            .appendField('colonne');
        this.appendValueInput('Y')
            .setCheck('Number')
            .appendField('ligne');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
        this.setTooltip('Colonne de 0 à 20, ligne de 0 à 7.');
    }
};

Blockly.Blocks['grove_oled_effacer'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('OLED : effacer l\'écran');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

// ---------- Capteur de lumière ----------

Blockly.Blocks['grove_lumiere'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('luminosité sur')
            .appendField(new Blockly.FieldDropdown(groveBrocheDropdown()), 'BROCHE');
        this.appendDummyInput()
            .appendField(new Blockly.FieldDropdown([
                ['brut (0-1023)', 'brut'],
                ['pourcent', 'pourcent']
            ]), 'UNITE');
        this.setInputsInline(true);
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.grove);
    }
};

// ---------- PIR ----------

Blockly.Blocks['grove_pir'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('mouvement détecté sur')
            .appendField(new Blockly.FieldDropdown(groveBrocheDropdown()), 'BROCHE');
        this.setOutput(true, 'Boolean');
        this.setColour(window.EB_COULEURS.grove);
        this.setTooltip('Vrai quand le détecteur PIR voit bouger.');
    }
};

// ---------- DHT11 / DHT22 ----------

Blockly.Blocks['grove_dht11_definir'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('définir le DHT11 sur')
            .appendField(new Blockly.FieldDropdown(groveBrocheDropdown()), 'BROCHE');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
        this.setTooltip('Facultatif : sans ce bloc, le DHT11 est pris sur P1.');
    }
};

Blockly.Blocks['grove_dht11_mesure'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('DHT11 :')
            .appendField(new Blockly.FieldDropdown([
                ['température (°C)', 'c'],
                ['humidité (%)', 'h']
            ]), 'GRANDEUR');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.grove);
    }
};

Blockly.Blocks['grove_dht22_definir'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('définir le DHT22 sur')
            .appendField(new Blockly.FieldDropdown(groveBrocheDropdown()), 'BROCHE');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.grove);
    }
};

Blockly.Blocks['grove_dht22_mesure'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('DHT22 :')
            .appendField(new Blockly.FieldDropdown([
                ['température (°C)', 'c'],
                ['humidité (%)', 'h']
            ]), 'GRANDEUR');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.grove);
    }
};

// ---------- Joystick ----------

Blockly.Blocks['grove_joystick_valeur'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('valeur du joystick sur')
            .appendField(new Blockly.FieldDropdown(groveBrocheDropdown()), 'BROCHE');
        this.setOutput(true, 'Number');
        this.setColour(window.EB_COULEURS.grove);
        this.setTooltip('De 0 à 1023. Un axe par broche.');
    }
};

// ============================================================
// Générateurs Python
// ============================================================

Blockly.Python['grove_bouton_lorsque'] = function(block) {
    return ['', Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['grove_bouton_appuye'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    groveImports(block, ['grove_bouton']);
    return ['_grove_bouton(' + broche + ')', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['grove_buzzer_etat'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var etat = block.getFieldValue('ETAT');
    groveImports(block, ['grove_buzzer']);
    return '_grove_buzzer(' + broche + ', ' + etat + ')\n';
};

Blockly.Python['grove_buzzer_bip'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var duree = Blockly.Python.valueToCode(block, 'DUREE', Blockly.Python.ORDER_NONE) || '200';
    groveImports(block, ['grove_buzzer']);
    return '_grove_buzzer_bip(' + broche + ', ' + duree + ')\n';
};

Blockly.Python['grove_4d_definir'] = function(block) {
    var clk = block.getFieldValue('CLK');
    var dio = block.getFieldValue('DIO');
    groveImports(block, ['grove_tm1637']);
    return '_grove_objets["afficheur"] = _Afficheur4(' + clk + ', ' + dio + ')\n';
};

Blockly.Python['grove_4d_nombre'] = function(block) {
    var v = Blockly.Python.valueToCode(block, 'VALEUR', Blockly.Python.ORDER_NONE) || '0';
    groveImports(block, ['grove_tm1637']);
    return '_grove_afficheur().nombre(' + v + ')\n';
};

Blockly.Python['grove_4d_chiffre'] = function(block) {
    var v = Blockly.Python.valueToCode(block, 'VALEUR', Blockly.Python.ORDER_NONE) || '0';
    var p = Blockly.Python.valueToCode(block, 'POSITION', Blockly.Python.ORDER_NONE) || '0';
    groveImports(block, ['grove_tm1637']);
    return '_grove_afficheur().chiffre(' + v + ', ' + p + ')\n';
};

Blockly.Python['grove_4d_points'] = function(block) {
    var etat = block.getFieldValue('ETAT');
    groveImports(block, ['grove_tm1637']);
    return '_grove_afficheur().points(' + etat + ')\n';
};

Blockly.Python['grove_4d_luminosite'] = function(block) {
    var n = Blockly.Python.valueToCode(block, 'NIVEAU', Blockly.Python.ORDER_NONE) || '7';
    groveImports(block, ['grove_tm1637']);
    return '_grove_afficheur().luminosite(' + n + ')\n';
};

Blockly.Python['grove_4d_effacer'] = function(block) {
    groveImports(block, ['grove_tm1637']);
    return '_grove_afficheur().effacer()\n';
};

Blockly.Python['grove_lcd_init'] = function(block) {
    groveImports(block, ['grove_lcd1602']);
    return '_grove_objets["lcd"] = _EcranLCD()\n';
};

Blockly.Python['grove_lcd_texte'] = function(block) {
    var t = Blockly.Python.valueToCode(block, 'TEXTE', Blockly.Python.ORDER_NONE) || "''";
    var x = Blockly.Python.valueToCode(block, 'X', Blockly.Python.ORDER_NONE) || '0';
    var y = Blockly.Python.valueToCode(block, 'Y', Blockly.Python.ORDER_NONE) || '0';
    groveImports(block, ['grove_lcd1602']);
    return '_grove_lcd().texte(str(' + t + '), ' + x + ', ' + y + ')\n';
};

Blockly.Python['grove_lcd_effacer'] = function(block) {
    groveImports(block, ['grove_lcd1602']);
    return '_grove_lcd().effacer()\n';
};

Blockly.Python['grove_lcdrgb_init'] = function(block) {
    groveImports(block, ['grove_lcdrgb']);
    return '_grove_objets["lcdrgb"] = _EcranLCDRGB()\n';
};

Blockly.Python['grove_lcdrgb_texte'] = function(block) {
    var t = Blockly.Python.valueToCode(block, 'TEXTE', Blockly.Python.ORDER_NONE) || "''";
    var x = Blockly.Python.valueToCode(block, 'X', Blockly.Python.ORDER_NONE) || '0';
    var y = Blockly.Python.valueToCode(block, 'Y', Blockly.Python.ORDER_NONE) || '0';
    groveImports(block, ['grove_lcdrgb']);
    return '_grove_lcdrgb().texte(str(' + t + '), ' + x + ', ' + y + ')\n';
};

Blockly.Python['grove_lcdrgb_fond_couleur'] = function(block) {
    var c = block.getFieldValue('COULEUR');
    var r = parseInt(c.substr(2, 2), 16);
    var v = parseInt(c.substr(4, 2), 16);
    var b = parseInt(c.substr(6, 2), 16);
    groveImports(block, ['grove_lcdrgb']);
    return '_grove_lcdrgb().fond(' + r + ', ' + v + ', ' + b + ')\n';
};

Blockly.Python['grove_oled_init'] = function(block) {
    groveImports(block, ['grove_oled']);
    return '_grove_objets["oled"] = _EcranOLED()\n';
};

Blockly.Python['grove_oled_texte'] = function(block) {
    var t = Blockly.Python.valueToCode(block, 'TEXTE', Blockly.Python.ORDER_NONE) || "''";
    var x = Blockly.Python.valueToCode(block, 'X', Blockly.Python.ORDER_NONE) || '0';
    var y = Blockly.Python.valueToCode(block, 'Y', Blockly.Python.ORDER_NONE) || '0';
    groveImports(block, ['grove_oled']);
    return '_grove_oled().texte(str(' + t + '), ' + x + ', ' + y + ')\n';
};

Blockly.Python['grove_oled_effacer'] = function(block) {
    groveImports(block, ['grove_oled']);
    return '_grove_oled().effacer()\n';
};

Blockly.Python['grove_lumiere'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    var unite = block.getFieldValue('UNITE');
    groveImports(block, ['grove_lumiere']);
    return ['_grove_lumiere(' + broche + ', "' + unite + '")', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['grove_pir'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    groveImports(block, ['grove_pir']);
    return ['_grove_pir(' + broche + ')', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['grove_dht11_definir'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    groveImports(block, ['grove_dht']);
    Blockly.Python.definitions_['import_dht'] = 'import dht';
    return '_grove_objets["dht11"] = _CapteurDHT11(' + broche + ')\n';
};

Blockly.Python['grove_dht11_mesure'] = function(block) {
    var g = block.getFieldValue('GRANDEUR');
    groveImports(block, ['grove_dht']);
    Blockly.Python.definitions_['import_dht'] = 'import dht';
    var fn = g === 'c' ? 'temperature' : 'humidite';
    return ['_grove_dht11().' + fn + '()', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['grove_dht22_definir'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    groveImports(block, ['grove_dht']);
    Blockly.Python.definitions_['import_dht'] = 'import dht';
    return '_grove_objets["dht22"] = _CapteurDHT22(' + broche + ')\n';
};

Blockly.Python['grove_dht22_mesure'] = function(block) {
    var g = block.getFieldValue('GRANDEUR');
    groveImports(block, ['grove_dht']);
    Blockly.Python.definitions_['import_dht'] = 'import dht';
    var fn = g === 'c' ? 'temperature' : 'humidite';
    return ['_grove_dht22().' + fn + '()', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['grove_joystick_valeur'] = function(block) {
    var broche = block.getFieldValue('BROCHE');
    groveImports(block, []);
    return [broche + '.read_analog()', Blockly.Python.ORDER_FUNCTION_CALL];
};

// ============================================================
// Générateurs de simulation
// ============================================================

window.EB_SIM_GENERATEURS = window.EB_SIM_GENERATEURS || {};

window.EB_SIM_GENERATEURS['grove_bouton_appuye'] = function(block) {
    var broche = block.getFieldValue('BROCHE').replace('pin', 'P');
    return "(S.brocheLire('" + broche + "') === 1)";
};

window.EB_SIM_GENERATEURS['grove_buzzer_etat'] = function(block) {
    var broche = block.getFieldValue('BROCHE').replace('pin', 'P');
    var etat = block.getFieldValue('ETAT');
    return "S.buzzerGrove('" + broche + "', " + etat + ');';
};

window.EB_SIM_GENERATEURS['grove_buzzer_bip'] = function(block) {
    var broche = block.getFieldValue('BROCHE').replace('pin', 'P');
    var d = block.getInputTargetBlock('DUREE');
    var dv = d && window.EB_simValue ? window.EB_simValue(d) : '200';
    return "S.buzzerGrove('" + broche + "', 1);\nawait S.attendre(" + dv + ');\nS.buzzerGrove(\'' + broche + "', 0);";
};

window.EB_SIM_GENERATEURS['grove_4d_nombre'] = function(block) {
    var v = block.getInputTargetBlock('VALEUR');
    var vv = v && window.EB_simValue ? window.EB_simValue(v) : '0';
    return "S.d4('nombre', " + vv + ');';
};

window.EB_SIM_GENERATEURS['grove_4d_chiffre'] = function(block) {
    var v = block.getInputTargetBlock('VALEUR');
    var p = block.getInputTargetBlock('POSITION');
    var vv = v && window.EB_simValue ? window.EB_simValue(v) : '0';
    var pv = p && window.EB_simValue ? window.EB_simValue(p) : '0';
    return "S.d4('chiffre', " + vv + ', ' + pv + ');';
};

window.EB_SIM_GENERATEURS['grove_4d_effacer'] = function(block) {
    return "S.d4('effacer');";
};

window.EB_SIM_GENERATEURS['grove_4d_luminosite'] = function(block) {
    var n = block.getInputTargetBlock('NIVEAU');
    var nv = n && window.EB_simValue ? window.EB_simValue(n) : '7';
    return "S.d4('luminosite', " + nv + ');';
};

window.EB_SIM_GENERATEURS['grove_lcd_texte'] = function(block) {
    var t = block.getInputTargetBlock('TEXTE');
    var x = block.getInputTargetBlock('X');
    var y = block.getInputTargetBlock('Y');
    var tv = t && window.EB_simValue ? window.EB_simValue(t) : "''";
    var xv = x && window.EB_simValue ? window.EB_simValue(x) : '0';
    var yv = y && window.EB_simValue ? window.EB_simValue(y) : '0';
    return "S.ecran('lcd', 'texte', S.texte(" + tv + '), ' + xv + ', ' + yv + ');';
};

window.EB_SIM_GENERATEURS['grove_lcd_effacer'] = function(block) {
    return "S.ecran('lcd', 'effacer');";
};

window.EB_SIM_GENERATEURS['grove_lcdrgb_texte'] = function(block) {
    var t = block.getInputTargetBlock('TEXTE');
    var x = block.getInputTargetBlock('X');
    var y = block.getInputTargetBlock('Y');
    var tv = t && window.EB_simValue ? window.EB_simValue(t) : "''";
    var xv = x && window.EB_simValue ? window.EB_simValue(x) : '0';
    var yv = y && window.EB_simValue ? window.EB_simValue(y) : '0';
    return "S.ecran('lcdrgb', 'texte', S.texte(" + tv + '), ' + xv + ', ' + yv + ');';
};

window.EB_SIM_GENERATEURS['grove_lcdrgb_fond_couleur'] = function(block) {
    var c = block.getFieldValue('COULEUR');
    var r = parseInt(c.substr(2, 2), 16);
    var v = parseInt(c.substr(4, 2), 16);
    var b = parseInt(c.substr(6, 2), 16);
    return "S.ecran('lcdrgb', 'fond', " + r + ', ' + v + ', ' + b + ');';
};

window.EB_SIM_GENERATEURS['grove_oled_texte'] = function(block) {
    var t = block.getInputTargetBlock('TEXTE');
    var x = block.getInputTargetBlock('X');
    var y = block.getInputTargetBlock('Y');
    var tv = t && window.EB_simValue ? window.EB_simValue(t) : "''";
    var xv = x && window.EB_simValue ? window.EB_simValue(x) : '0';
    var yv = y && window.EB_simValue ? window.EB_simValue(y) : '0';
    return "S.ecran('oled', 'texte', S.texte(" + tv + '), ' + xv + ', ' + yv + ');';
};

window.EB_SIM_GENERATEURS['grove_oled_effacer'] = function(block) {
    return "S.ecran('oled', 'effacer');";
};

window.EB_SIM_GENERATEURS['grove_lumiere'] = function(block) {
    return "S.unite(S.brocheAnalogique('P0') * 1023 / 4095, 'brut', 300)";
};

window.EB_SIM_GENERATEURS['grove_pir'] = function(block) {
    var broche = block.getFieldValue('BROCHE').replace('pin', 'P');
    return "(S.brocheLire('" + broche + "') === 1)";
};

window.EB_SIM_GENERATEURS['grove_dht11_mesure'] = function(block) {
    var g = block.getFieldValue('GRANDEUR');
    return g === 'c' ? "S.capteur('temperature')" : "S.capteur('humidite')";
};

window.EB_SIM_GENERATEURS['grove_dht22_mesure'] = function(block) {
    var g = block.getFieldValue('GRANDEUR');
    return g === 'c' ? "S.capteur('temperature')" : "S.capteur('humidite')";
};

window.EB_SIM_GENERATEURS['grove_joystick_valeur'] = function(block) {
    var broche = block.getFieldValue('BROCHE').replace('pin', 'P');
    return "S.joystick('" + broche + "')";
};
