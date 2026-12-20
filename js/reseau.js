/* EasyBloc Galaxia — reseau.js
 * Catégorie Réseau : Wi-Fi, messages entre cartes (UDP), HTTP, chiffrement.
 */
"use strict";

// ============================================================
// Pilotes MicroPython
// ============================================================

Blockly.Python.definitions_['def_wifi'] =
    "_wifi = network.WLAN(network.STA_IF)\n" +
    "def connecter_wifi(ssid, mot_de_passe, delai=10):\n" +
    "    _wifi.active(True)\n" +
    "    if not _wifi.isconnected():\n" +
    "        _wifi.connect(ssid, mot_de_passe)\n" +
    "        debut = time.time()\n" +
    "        while not _wifi.isconnected() and time.time() - debut < delai:\n" +
    "            time.sleep(0.2)\n" +
    "    return _wifi.isconnected()\n" +
    "\n" +
    "_point_acces = None\n" +
    "def interface_active():\n" +
    "    if _point_acces and not _wifi.isconnected():\n" +
    "        return _point_acces\n" +
    "    return _wifi\n" +
    "def creer_point_acces(ssid, mot_de_passe):\n" +
    "    global _point_acces\n" +
    "    _point_acces = network.WLAN(network.AP_IF)\n" +
    "    _point_acces.active(True)\n" +
    "    _point_acces.config(essid=ssid, password=mot_de_passe, authmode=3)\n" +
    "def info_reseau(quoi):\n" +
    "    i = interface_active()\n" +
    "    if quoi == \"mac\":\n" +
    "        return \":\".join(\"%02X\" % o for o in i.config(\"mac\"))\n" +
    "    return i.ifconfig()[1 if quoi == \"masque\" else 2]";

Blockly.Python.definitions_['def_reseau'] = '';

Blockly.Python.definitions_['def_udp'] =
    "message_reseau = \"\"\n" +
    "expediteur_reseau = \"\"\n" +
    "_udp = None\n" +
    "def prise_udp():\n" +
    "    global _udp\n" +
    "    if _udp is None:\n" +
    "        _udp = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)\n" +
    "        _udp.bind((\"0.0.0.0\", 5005))\n" +
    "        _udp.setblocking(False)\n" +
    "    return _udp\n" +
    "def envoyer_reseau(message, ip):\n" +
    "    prise_udp().sendto(str(message).encode(), (str(ip), 5005))\n" +
    "def recevoir_reseau():\n" +
    "    global message_reseau, expediteur_reseau\n" +
    "    try:\n" +
    "        donnees, origine = prise_udp().recvfrom(256)\n" +
    "    except OSError:\n" +
    "        return False\n" +
    "    message_reseau = donnees.decode()\n" +
    "    expediteur_reseau = origine[0]\n" +
    "    return True";

Blockly.Python.definitions_['def_http'] =
    "try:\n" +
    "    import urequests as requests\n" +
    "except ImportError:\n" +
    "    import requests\n" +
    "def lire_page(url):\n" +
    "    reponse = requests.get(url)\n" +
    "    texte = reponse.text\n" +
    "    reponse.close()\n" +
    "    return texte";

Blockly.Python.definitions_['def_cesar'] =
    "def cesar(texte, cle):\n" +
    "    resultat = \"\"\n" +
    "    for c in str(texte):\n" +
    "        if \"a\" <= c <= \"z\":\n" +
    "            c = chr((ord(c) - 97 + cle) % 26 + 97)\n" +
    "        elif \"A\" <= c <= \"Z\":\n" +
    "            c = chr((ord(c) - 65 + cle) % 26 + 65)\n" +
    "        resultat += c\n" +
    "    return resultat";

function reseauImports(block,avecSocket) {
    Blockly.Python.definitions_['import_network'] = 'import network';
    Blockly.Python.definitions_['import_time'] = 'import time';
    if (avecSocket) Blockly.Python.definitions_['import_socket'] = 'import socket';
    Blockly.Python.definitions_['def_wifi'] = Blockly.Python.definitions_['def_wifi'];
    Blockly.Python.definitions_['def_reseau'] = Blockly.Python.definitions_['def_reseau'];
}

// ============================================================
// Blocs : Wi-Fi
// ============================================================

Blockly.Blocks['g_wifi_connecter'] = {
    init: function() {
        this.appendValueInput('SSID')
            .setCheck('String')
            .appendField('se connecter au Wi-Fi');
        this.appendValueInput('MDP')
            .setCheck('String')
            .appendField('mot de passe');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.reseau);
    }
};

Blockly.Blocks['g_wifi_scanner'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('liste des réseaux Wi-Fi visibles');
        this.setOutput(true, 'Array');
        this.setColour(window.EB_COULEURS.reseau);
    }
};

Blockly.Blocks['g_wifi_point_acces'] = {
    init: function() {
        this.appendValueInput('SSID')
            .setCheck('String')
            .appendField('créer le point d\'accès Wi-Fi');
        this.appendValueInput('MDP')
            .setCheck('String')
            .appendField('mot de passe');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.reseau);
        this.setTooltip('La carte crée son propre réseau Wi-Fi (adresse 192.168.4.1). Mot de passe : 8 caractères au moins.');
    }
};

Blockly.Blocks['g_wifi_ip'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('adresse IP de la carte');
        this.setOutput(true, 'String');
        this.setColour(window.EB_COULEURS.reseau);
    }
};

Blockly.Blocks['g_wifi_info'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('paramètres réseau :')
            .appendField(new Blockly.FieldDropdown([
                ['masque de sous-réseau', 'masque'],
                ['passerelle', 'passerelle'],
                ['adresse MAC', 'mac']
            ]), 'INFO');
        this.setOutput(true, 'String');
        this.setColour(window.EB_COULEURS.reseau);
    }
};

Blockly.Blocks['g_wifi_ip_fixe'] = {
    init: function() {
        this.appendValueInput('IP')
            .setCheck('String')
            .appendField('fixer l\'adresse IP');
        this.appendValueInput('MASQUE')
            .setCheck('String')
            .appendField('masque');
        this.appendValueInput('PASSERELLE')
            .setCheck('String')
            .appendField('passerelle');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.reseau);
        this.setTooltip('À placer avant « se connecter au Wi-Fi ».');
    }
};

// ============================================================
// Blocs : Messages entre cartes
// ============================================================

Blockly.Blocks['g_reseau_envoyer'] = {
    init: function() {
        this.appendValueInput('VALUE')
            .setCheck(null)
            .appendField('envoyer');
        this.appendValueInput('IP')
            .setCheck('String')
            .appendField('à l\'adresse IP');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(window.EB_COULEURS.reseau);
        this.setTooltip('Envoie un message à une autre carte du même réseau (UDP, port 5005).');
    }
};

Blockly.Blocks['g_reseau_recu'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('quand un message réseau est reçu ?');
        this.appendStatementInput('DO');
        this.setColour(window.EB_COULEURS.reseau);
        this.setPreviousStatement(false);
        this.setNextStatement(false);
    }
};

Blockly.Blocks['g_reseau_message'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('message réseau reçu');
        this.setOutput(true, 'String');
        this.setColour(window.EB_COULEURS.reseau);
    }
};

Blockly.Blocks['g_reseau_expediteur'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('adresse IP de l\'expéditeur');
        this.setOutput(true, 'String');
        this.setColour(window.EB_COULEURS.reseau);
    }
};

// ============================================================
// Blocs : Internet
// ============================================================

Blockly.Blocks['g_http_get'] = {
    init: function() {
        this.appendValueInput('URL')
            .setCheck('String')
            .appendField('contenu de la page web');
        this.setInputsInline(true);
        this.setOutput(true, 'String');
        this.setColour(window.EB_COULEURS.reseau);
        this.setTooltip('Requête HTTP GET ; nécessite une connexion Wi-Fi.');
    }
};

// ============================================================
// Blocs : Chiffrement
// ============================================================

Blockly.Blocks['g_chiffrer'] = {
    init: function() {
        this.appendDummyInput()
            .appendField(new Blockly.FieldDropdown([
                ['chiffrer', 'chiffrer'],
                ['déchiffrer', 'dechiffrer']
            ]), 'MODE');
        this.appendValueInput('TEXTE')
            .setCheck('String');
        this.appendValueInput('CLE')
            .setCheck('Number')
            .appendField('avec la clé');
        this.setInputsInline(true);
        this.setOutput(true, 'String');
        this.setColour(window.EB_COULEURS.reseau);
        this.setTooltip('Chiffrement par décalage (code de César).');
    }
};

// ============================================================
// Générateurs Python
// ============================================================

Blockly.Python['g_wifi_connecter'] = function(block) {
    var ssid = Blockly.Python.valueToCode(block, 'SSID', Blockly.Python.ORDER_NONE) || "''";
    var mdp = Blockly.Python.valueToCode(block, 'MDP', Blockly.Python.ORDER_NONE) || "''";
    reseauImports(block, false);
    return 'connecter_wifi(str(' + ssid + '), str(' + mdp + '))\n';
};

Blockly.Python['g_wifi_scanner'] = function(block) {
    reseauImports(block, false);
    return ['[r[0].decode() for r in (_wifi.active(True), _wifi.scan())[1]]', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_wifi_point_acces'] = function(block) {
    var ssid = Blockly.Python.valueToCode(block, 'SSID', Blockly.Python.ORDER_NONE) || "''";
    var mdp = Blockly.Python.valueToCode(block, 'MDP', Blockly.Python.ORDER_NONE) || "''";
    reseauImports(block, false);
    return 'creer_point_acces(str(' + ssid + '), str(' + mdp + '))\n';
};

Blockly.Python['g_wifi_ip'] = function(block) {
    reseauImports(block, false);
    return ['interface_active().ifconfig()[0]', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_wifi_info'] = function(block) {
    var info = block.getFieldValue('INFO');
    reseauImports(block, false);
    return ['info_reseau("' + info + '")', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_wifi_ip_fixe'] = function(block) {
    var ip = Blockly.Python.valueToCode(block, 'IP', Blockly.Python.ORDER_NONE) || "''";
    var masque = Blockly.Python.valueToCode(block, 'MASQUE', Blockly.Python.ORDER_NONE) || "''";
    var passerelle = Blockly.Python.valueToCode(block, 'PASSERELLE', Blockly.Python.ORDER_NONE) || "''";
    reseauImports(block, false);
    return '_wifi.active(True)\n' +
           '_wifi.ifconfig((str(' + ip + '), str(' + masque + '), str(' + passerelle + '), str(' + passerelle + ')))\n';
};

Blockly.Python['g_reseau_envoyer'] = function(block) {
    var value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_NONE) || "''";
    var ip = Blockly.Python.valueToCode(block, 'IP', Blockly.Python.ORDER_NONE) || "''";
    reseauImports(block, true);
    Blockly.Python.definitions_['def_udp'] = Blockly.Python.definitions_['def_udp'];
    return 'envoyer_reseau(' + value + ', ' + ip + ')\n';
};

Blockly.Python['g_reseau_recu'] = function(block) {
    return ['', Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['g_reseau_message'] = function(block) {
    reseauImports(block, true);
    Blockly.Python.definitions_['def_udp'] = Blockly.Python.definitions_['def_udp'];
    return ['message_reseau', Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['g_reseau_expediteur'] = function(block) {
    reseauImports(block, true);
    Blockly.Python.definitions_['def_udp'] = Blockly.Python.definitions_['def_udp'];
    return ['expediteur_reseau', Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python['g_http_get'] = function(block) {
    var url = Blockly.Python.valueToCode(block, 'URL', Blockly.Python.ORDER_NONE) || "''";
    Blockly.Python.definitions_['def_http'] = Blockly.Python.definitions_['def_http'];
    return ['lire_page(str(' + url + '))', Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['g_chiffrer'] = function(block) {
    var mode = block.getFieldValue('MODE');
    var texte = Blockly.Python.valueToCode(block, 'TEXTE', Blockly.Python.ORDER_NONE) || "''";
    var cle = Blockly.Python.valueToCode(block, 'CLE', Blockly.Python.ORDER_NONE) || '3';
    Blockly.Python.definitions_['def_cesar'] = Blockly.Python.definitions_['def_cesar'];
    if (mode === 'dechiffrer') cle = '(' + cle + ') * -1';
    return ['cesar(' + texte + ', int(' + cle + '))', Blockly.Python.ORDER_FUNCTION_CALL];
};

// ============================================================
// Générateurs de simulation
// ============================================================

window.EB_SIM_GENERATEURS = window.EB_SIM_GENERATEURS || {};

window.EB_SIM_GENERATEURS['g_wifi_connecter'] = function(block) {
    var s = block.getInputTargetBlock('SSID');
    var m = block.getInputTargetBlock('MDP');
    var sv = s && window.EB_simValue ? window.EB_simValue(s) : "''";
    var mv = m && window.EB_simValue ? window.EB_simValue(m) : "''";
    return "await S.wifiConnecter(" + sv + ', ' + mv + ');';
};

window.EB_SIM_GENERATEURS['g_wifi_scanner'] = function(block) {
    return 'S.scannerWifi()';
};

window.EB_SIM_GENERATEURS['g_wifi_point_acces'] = function(block) {
    var s = block.getInputTargetBlock('SSID');
    var m = block.getInputTargetBlock('MDP');
    var sv = s && window.EB_simValue ? window.EB_simValue(s) : "''";
    var mv = m && window.EB_simValue ? window.EB_simValue(m) : "''";
    return "await S.pointAcces(" + sv + ', ' + mv + ');';
};

window.EB_SIM_GENERATEURS['g_wifi_ip'] = function(block) {
    return 'S.wifiIp()';
};

window.EB_SIM_GENERATEURS['g_wifi_info'] = function(block) {
    var info = block.getFieldValue('INFO');
    return "S.infoReseau('" + info + "')";
};

window.EB_SIM_GENERATEURS['g_wifi_ip_fixe'] = function(block) {
    var ip = block.getInputTargetBlock('IP');
    var m = block.getInputTargetBlock('MASQUE');
    var p = block.getInputTargetBlock('PASSERELLE');
    var ipv = ip && window.EB_simValue ? window.EB_simValue(ip) : "''";
    var mv = m && window.EB_simValue ? window.EB_simValue(m) : "''";
    var pv = p && window.EB_simValue ? window.EB_simValue(p) : "''";
    return 'S.ipFixe(' + ipv + ', ' + mv + ', ' + pv + ');';
};

window.EB_SIM_GENERATEURS['g_reseau_envoyer'] = function(block) {
    var v = block.getInputTargetBlock('VALUE');
    var ip = block.getInputTargetBlock('IP');
    var vv = v && window.EB_simValue ? window.EB_simValue(v) : "''";
    var ipv = ip && window.EB_simValue ? window.EB_simValue(ip) : "''";
    return 'await S.envoyerReseau(' + vv + ', ' + ipv + ');';
};

window.EB_SIM_GENERATEURS['g_reseau_message'] = function(block) {
    return 'S.messageReseau';
};

window.EB_SIM_GENERATEURS['g_reseau_expediteur'] = function(block) {
    return 'S.expediteurReseau';
};

window.EB_SIM_GENERATEURS['g_http_get'] = function(block) {
    var url = block.getInputTargetBlock('URL');
    var uv = url && window.EB_simValue ? window.EB_simValue(url) : "''";
    return '(await S.httpGet(' + uv + '))';
};

window.EB_SIM_GENERATEURS['g_chiffrer'] = function(block) {
    var mode = block.getFieldValue('MODE');
    var t = block.getInputTargetBlock('TEXTE');
    var c = block.getInputTargetBlock('CLE');
    var tv = t && window.EB_simValue ? window.EB_simValue(t) : "''";
    var cv = c && window.EB_simValue ? window.EB_simValue(c) : '3';
    if (mode === 'dechiffrer') cv = '(' + cv + ') * -1';
    return "S.cesar(" + tv + ', (' + cv + '))';
};
