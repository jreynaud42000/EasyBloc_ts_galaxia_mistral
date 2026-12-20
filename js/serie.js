/* EasyBloc Galaxia — serie.js
 * Web Serial : connexion à la carte Galaxia, console série, téléversement.
 * Compatible Chrome / Edge uniquement.
 */
"use strict";

(function() {

    var port = null;
    var reader = null;
    var writer = null;
    var connecte = false;
    var lectureActive = false;

    // ========================================================
    // Vérification de compatibilité
    // ========================================================
    function serialSupporte() {
        return 'serial' in navigator;
    }

    // ========================================================
    // Connexion
    // ========================================================
    async function connecter() {
        if (!serialSupporte()) {
            alert('Web Serial n\'est pas supporté par ce navigateur.\nUtilisez Chrome ou Edge.');
            return false;
        }
        if (connecte) {
            deconnecter();
            return true;
        }
        try {
            port = await navigator.serial.requestPort();
            await port.open({ baudRate: 115200 });
            connecte = true;
            lectureActive = true;
            majBoutonConnexion(true);
            consoleLog('Carte connectée (115200 baud).', 'info');
            lireSerie();
            return true;
        } catch (e) {
            consoleLog('Erreur de connexion : ' + e.message, 'erreur');
            return false;
        }
    }

    async function deconnecter() {
        lectureActive = false;
        if (reader) {
            try { await reader.cancel(); } catch (e) {}
            reader = null;
        }
        if (port) {
            try { await port.close(); } catch (e) {}
            port = null;
        }
        connecte = false;
        majBoutonConnexion(false);
        consoleLog('Carte déconnectée.', 'info');
    }

    function majBoutonConnexion(état) {
        var btn = document.getElementById('btn-connecter');
        var btnConsole = document.getElementById('console-connecter');
        if (btn) btn.textContent = état ? 'Déconnecter' : 'Connecter';
        if (btnConsole) btnConsole.textContent = état ? 'Déconnecter' : 'Connecter';
    }

    // ========================================================
    // Lecture continue vers la console
    // ========================================================
    async function lireSerie() {
        const decoder = new TextDecoder('utf-8');
        while (lectureActive && port) {
            try {
                reader = port.readable.getReader();
                while (lectureActive) {
                    const { value, done } = await reader.read();
                    if (done) break;
                    if (value) {
                        var texte = decoder.decode(value);
                        // Découpe en lignes
                        var lignes = texte.split('\n');
                        lignes.forEach(function(ligne) {
                            ligne = ligne.replace('\r', '');
                            if (ligne.trim()) consoleLog(ligne, 'carte');
                        });
                    }
                }
            } catch (e) {
                if (lectureActive) {
                    consoleLog('Erreur de lecture : ' + e.message, 'erreur');
                }
                break;
            } finally {
                if (reader) {
                    try { reader.releaseLock(); } catch (e) {}
                    reader = null;
                }
            }
        }
    }

    // ========================================================
    // Envoi de données à la carte
    // ========================================================
    async function envoyer(texte) {
        if (!connecte || !port || !port.writable) return false;
        try {
            const writer = port.writable.getWriter();
            await writer.write(new TextEncoder().encode(texte));
            writer.releaseLock();
            return true;
        } catch (e) {
            consoleLog('Erreur d\'envoi : ' + e.message, 'erreur');
            return false;
        }
    }

    // ========================================================
    // Téléversement du programme (code.py)
    // ========================================================
    async function televerser() {
        if (!serialSupporte()) {
            alert('Web Serial n\'est pas supporté. Utilisez Chrome ou Edge.');
            return;
        }
        if (!connecte) {
            var ok = await connecter();
            if (!ok) return;
        }
        if (!window.EBApp.workspace || !window.genererPython) {
            alert('Aucun programme à téléverser.');
            return;
        }

        try {
            var code = window.genererPython(window.EBApp.workspace);
            consoleLog('Téléversement en cours...', 'info');

            // 1. Interrompre le programme en cours
            await envoyer('\r\x03');
            await pause(300);
            await envoyer('\r\x03');
            await pause(300);

            // 2. Entrer en REPL brut
            await envoyer('\r\x01');
            await pause(500);

            // 3. Écrire code.py par morceaux
            varnomFichier = 'code.py';
            await envoyer('f = open(\'' + nomFichier + '\', \'w\')\n');
            await pause(200);

            var morceaux = [];
            for (var i = 0; i < code.length; i += 200) {
                morceaux.push(code.substr(i, 200));
            }
            for (var j = 0; j < morceaux.length; j++) {
                var cmd = 'f.write(' + JSON.stringify(morceaux[j]) + ')\n';
                await envoyer(cmd);
                await pause(50);
            }

            await envoyer('f.close()\n');
            await pause(200);

            // 4. Quitter le REPL brut et redémarrer
            await envoyer('\r\x02');  // Ctrl-B : REPL friendly
            await pause(300);
            await envoyer('\r');       // Entrée pour exécuter
            await pause(500);

            consoleLog('Téléversement terminé. La carte redémarre.', 'info');
        } catch (e) {
            consoleLog('Erreur de téléversement : ' + e.message, 'erreur');
        }
    }

    function pause(ms) {
        return new Promise(function(resolve) { setTimeout(resolve, ms); });
    }

    // ========================================================
    // Interrompre (Ctrl-C)
    // ========================================================
    async function interrompre() {
        await envoyer('\r\x03');
        consoleLog('Interruption envoyée (Ctrl-C).', 'info');
    }

    // ========================================================
    // REPL : envoyer une ligne
    // ========================================================
    async function replEnvoyer(ligne) {
        await envoyer(ligne + '\r');
    }

    // ========================================================
    // Initialisation
    // ========================================================
    document.addEventListener('DOMContentLoaded', function() {
        // Bouton Connecter (bandeau)
        var btnConnecter = document.getElementById('btn-connecter');
        if (btnConnecter) {
            btnConnecter.addEventListener('click', connecter);
            if (!serialSupporte()) {
                btnConnecter.title = 'Web Serial nécessite Chrome ou Edge';
                btnConnecter.disabled = true;
            }
        }

        // Bouton Téléverser
        var btnTeleverser = document.getElementById('btn-televerser');
        if (btnTeleverser) {
            btnTeleverser.addEventListener('click', televerser);
            if (!serialSupporte()) {
                btnTeleverser.title = 'Web Serial nécessite Chrome ou Edge';
                btnTeleverser.disabled = true;
            }
        }

        // Console : connecter
        var btnConsoleConnecter = document.getElementById('console-connecter');
        if (btnConsoleConnecter) btnConsoleConnecter.addEventListener('click', connecter);

        // Console : interrompre
        var btnInterrompre = document.getElementById('console-interrompre');
        if (btnInterrompre) btnInterrompre.addEventListener('click', interrompre);

        // Console : effacer
        var btnEffacer = document.getElementById('console-effacer');
        if (btnEffacer) btnEffacer.addEventListener('click', function() {
            var lignes = document.getElementById('console-lignes');
            if (lignes) lignes.innerHTML = '';
        });

        // Console : REPL
        var input = document.getElementById('console-saisie');
        var btnEnvoyer = document.getElementById('console-envoyer');
        function envoyerRepl() {
            if (!input || !input.value.trim()) return;
            replEnvoyer(input.value);
            input.value = '';
        }
        if (btnEnvoyer) btnEnvoyer.addEventListener('click', envoyerRepl);
        if (input) input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') envoyerRepl();
        });
    });

    // Expose l'API
    window.EB_serie = {
        connecter: connecter,
        deconnecter: deconnecter,
        televerser: televerser,
        interrompre: interrompre,
        envoyer: envoyer,
        estConnecte: function() { return connecte; }
    };
})();
