/* EasyBloc Galaxia — reseau-vue.js
 * Vue Réseau type Filius : appliances, liens, tables de routage, ping.
 * Module ES non requis ; s'ouvre dans une fenêtre ou un panneau.
 */
"use strict";

(function() {

    // ========================================================
    // Modèle de réseau
    // ========================================================
    var reseau = {
        appareils: [],   // {id, type, nom, x, y, ip, masque, passerelle, ...}
        liens: []        // {id, a, b}
    };

    var TypesAppareil = {
        galaxia: { label: 'Galaxia', couleur: '#2d2d2d', texte: '#fff', aIP: true },
        pc: { label: 'PC', couleur: '#e3f2fd', texte: '#1a1a1a', aIP: true },
        switch: { label: 'Commutateur', couleur: '#fff3e0', texte: '#1a1a1a', aIP: false },
        routeur: { label: 'Routeur', couleur: '#f3e5f5', texte: '#1a1a1a', aIP: true, interfaces: true },
        serveur: { label: 'Serveur', couleur: '#e8f5e9', texte: '#1a1a1a', aIP: true }
    };

    // ========================================================
    // Réseau de démonstration par défaut
    // ========================================================
    function reseauDemo() {
        reseau.appareils = [
            { id: 'g1', type: 'galaxia', nom: 'Galaxia 1', x: 60, y: 40, ip: '192.168.1.10', masque: '255.255.255.0', passerelle: '192.168.1.1' },
            { id: 'g2', type: 'galaxia', nom: 'Galaxia 2', x: 60, y: 160, ip: '192.168.1.11', masque: '255.255.255.0', passerelle: '192.168.1.1' },
            { id: 'pc', type: 'pc', nom: 'PC prof', x: 60, y: 280, ip: '192.168.1.20', masque: '255.255.255.0', passerelle: '192.168.1.1' },
            { id: 'sw', type: 'switch', nom: 'Switch', x: 280, y: 160 },
            { id: 'r1', type: 'routeur', nom: 'Routeur', x: 480, y: 160,
              interfaces: { 'l4': { ip: '192.168.1.1', masque: '255.255.255.0' } },
              routes: [] },
            { id: 'sv', type: 'serveur', nom: 'Serveur', x: 700, y: 160, ip: '10.0.0.5', masque: '255.255.255.0', passerelle: '10.0.0.1', page: 'Météo : soleil, 21 °C' }
        ];
        reseau.liens = [
            { id: 'l1', a: 'g1', b: 'sw' },
            { id: 'l2', a: 'g2', b: 'sw' },
            { id: 'l3', a: 'pc', b: 'sw' },
            { id: 'l4', a: 'sw', b: 'r1' },
            { id: 'l5', a: 'r1', b: 'sv' }
        ];
    }

    // ========================================================
    // Rendu SVG du réseau
    // ========================================================
    function rendre(containerId) {
        var container = document.getElementById(containerId);
        if (!container) return;

        var svgNS = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('width', '100%');
        svg.setAttribute('height', '100%');
        svg.style.background = 'var(--fond-page)';

        // Liens
        reseau.liens.forEach(function(lien) {
            var a = reseau.appareils.find(function(d) { return d.id === lien.a; });
            var b = reseau.appareils.find(function(d) { return d.id === lien.b; });
            if (!a || !b) return;
            var line = document.createElementNS(svgNS, 'line');
            line.setAttribute('x1', a.x + 40);
            line.setAttribute('y1', a.y + 20);
            line.setAttribute('x2', b.x + 40);
            line.setAttribute('y2', b.y + 20);
            line.setAttribute('stroke', '#999');
            line.setAttribute('stroke-width', '2');
            svg.appendChild(line);
        });

        // Appareils
        reseau.appareils.forEach(function(app) {
            var type = TypesAppareil[app.type] || TypesAppareil.pc;
            var g = document.createElementNS(svgNS, 'g');
            g.setAttribute('transform', 'translate(' + app.x + ',' + app.y + ')');
            g.style.cursor = 'move';

            var rect = document.createElementNS(svgNS, 'rect');
            rect.setAttribute('width', '80');
            rect.setAttribute('height', '40');
            rect.setAttribute('rx', '6');
            rect.setAttribute('fill', type.couleur);
            rect.setAttribute('stroke', '#666');
            rect.setAttribute('stroke-width', '1');
            g.appendChild(rect);

            var texte = document.createElementNS(svgNS, 'text');
            texte.setAttribute('x', '40');
            texte.setAttribute('y', '17');
            texte.setAttribute('text-anchor', 'middle');
            texte.setAttribute('font-size', '11');
            texte.setAttribute('fill', type.texte);
            texte.textContent = app.nom;
            g.appendChild(texte);

            if (type.aIP && app.ip) {
                var ipTexte = document.createElementNS(svgNS, 'text');
                ipTexte.setAttribute('x', '40');
                ipTexte.setAttribute('y', '32');
                ipTexte.setAttribute('text-anchor', 'middle');
                ipTexte.setAttribute('font-size', '9');
                ipTexte.setAttribute('fill', type.texte);
                ipTexte.setAttribute('opacity', '0.7');
                ipTexte.textContent = app.ip;
                g.appendChild(ipTexte);
            }

            // Drag
            var offsetX = 0, offsetY = 0;
            g.addEventListener('mousedown', function(e) {
                offsetX = e.clientX - app.x;
                offsetY = e.clientY - app.y;
                function onMove(ev) {
                    app.x = ev.clientX - offsetX;
                    app.y = ev.clientY - offsetY;
                    g.setAttribute('transform', 'translate(' + app.x + ',' + app.y + ')');
                    mettreAJourLiens();
                }
                function onUp() {
                    document.removeEventListener('mousemove', onMove);
                    document.removeEventListener('mouseup', onUp);
                }
                document.addEventListener('mousemove', onMove);
                document.addEventListener('mouseup', onUp);
                e.preventDefault();
            });

            svg.appendChild(g);
        });

        container.innerHTML = '';
        container.appendChild(svg);
    }

    function mettreAJourLiens() {
        // Redessine simplement (les liens sont recalculés au rendu)
        // Pour une version plus fluide, on mettrait à jour les attributs des lignes
    }

    // ========================================================
    // Ping simulé
    // ========================================================
    function ping(deId, versIp) {
        var source = reseau.appareils.find(function(d) { return d.id === deId; });
        if (!source || !source.ip) return { ok: false, message: 'Source introuvable' };

        // Vérifie si la destination est sur le même réseau
        var destination = reseau.appareils.find(function(d) { return d.ip === versIp; });
        if (!destination) {
            return { ok: false, message: 'Destination ' + versIp + ' introuvable sur le réseau' };
        }

        // Vérifie la passerelle si réseaux différents
        var reseauSource = memeReseau(source.ip, source.masque, versIp);
        if (!reseauSource && !source.passerelle) {
            return { ok: false, message: 'Pas de passerelle configurée sur ' + source.nom };
        }

        return { ok: true, message: 'Réponse de ' + versIp + ' : temps < 1 ms' };
    }

    function memeReseau(ip1, masque, ip2) {
        function ipInt(ip) {
            return ip.split('.').reduce(function(acc, o) { return (acc << 8) + parseInt(o, 10); }, 0) >>> 0;
        }
        function masqueInt(m) {
            return m.split('.').reduce(function(acc, o) { return (acc << 8) + parseInt(o, 10); }, 0) >>> 0;
        }
        return (ipInt(ip1) & masqueInt(masque)) === (ipInt(ip2) & masqueInt(masque));
    }

    // ========================================================
    // Fenêtre de la vue Réseau
    // ========================================================
    var fenetreOuverte = false;

    function ouvrir() {
        if (fenetreOuverte) return;
        fenetreOuverte = true;

        if (reseau.appareils.length === 0) reseauDemo();

        var win = window.open('', 'EasyBloc Reseau', 'width=900,height=600');
        if (!win) {
            fenetreOuverte = false;
            alert('Autorisez les popups pour ouvrir la vue Réseau.');
            return;
        }

        win.document.write(
            '<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8">' +
            '<title>EasyBloc Galaxia — Vue Réseau</title>' +
            '<style>' +
            'body{margin:0;font-family:Inter,sans-serif;display:flex;flex-direction:column;height:100vh}' +
            'header{background:#6a2c91;color:#fff;padding:8px 16px;display:flex;justify-content:space-between;align-items:center}' +
            'header h1{font-size:16px}' +
            '.toolbar{padding:8px;background:#f0f0f0;display:flex;gap:8px;align-items:center}' +
            '.toolbar select,.toolbar button{padding:4px 10px;font-size:13px;min-height:32px;border:1px solid #ccc;border-radius:4px;cursor:pointer}' +
            '.toolbar button{background:#4caa3c;color:#fff;border:none}' +
            '#reseau-zone{flex:1;position:relative;overflow:hidden}' +
            '#reseau-svg{width:100%;height:100%}' +
            '#resultat{padding:8px 16px;background:#fff;border-top:1px solid #ccc;font-size:13px;min-height:40px}' +
            '.ok{color:#2B8A3E}.erreur{color:#E03131}' +
            '</style></head><body>' +
            '<header><h1>Vue Réseau — EasyBloc Galaxia</h1><span>Simulation type Filius</span></header>' +
            '<div class="toolbar">' +
            '<label>Ping de <select id="ping-de"></select> vers <input id="ping-vers" placeholder="IP" style="width:120px"></label>' +
            '<button id="btn-ping">Ping</button>' +
            '<button id="btn-demo" style="background:#6c757d">Réseau démo</button>' +
            '</div>' +
            '<div id="reseau-zone"><div id="reseau-svg"></div></div>' +
            '<div id="resultat">Cliquez sur « Ping » pour tester une connexion.</div>' +
            '<script>' +
            'window.addEventListener("load",function(){' +
            '  if(window.opener && window.opener.EB_reseauVue){' +
            '    window.opener.EB_reseauVue.rendreDans("reseau-svg");' +
            '    var apps=window.opener.EB_reseauVue.getAppareils();' +
            '    var sel=document.getElementById("ping-de");' +
            '    apps.forEach(function(a){if(a.ip){var o=document.createElement("option");o.value=a.id;o.textContent=a.nom;sel.appendChild(o);}});' +
            '  }' +
            '  document.getElementById("btn-ping").addEventListener("click",function(){' +
            '    var de=document.getElementById("ping-de").value;' +
            '    var vers=document.getElementById("ping-vers").value;' +
            '    var res=window.opener.EB_reseauVue.ping(de,vers);' +
            '    var div=document.getElementById("resultat");' +
            '    div.innerHTML=(res.ok?"<span class=ok>✓ ":"<span class=erreur>✗ ")+res.message+"</span>";' +
            '  });' +
            '  document.getElementById("btn-demo").addEventListener("click",function(){' +
            '    window.opener.EB_reseauVue.chargerDemo();' +
            '    window.opener.EB_reseauVue.rendreDans("reseau-svg");' +
            '  });' +
            '});' +
            '<\/script></body></html>'
        );
        win.document.close();
    }

    // ========================================================
    // API publique
    // ========================================================
    window.EB_reseauVue = {
        ouvrir: ouvrir,
        rendreDans: function(containerId) { rendre(containerId); },
        ping: ping,
        getAppareils: function() { return reseau.appareils; },
        getLiens: function() { return reseau.liens; },
        chargerDemo: reseauDemo,
        setReseau: function(r) { reseau = r; },
        getReseau: function() { return reseau; }
    };
})();
