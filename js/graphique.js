/* EasyBloc Galaxia — graphique.js
 * Onglet Graphique de la console : traceur sur canvas, sans bibliothèque.
 * Lit les lignes de la console (simulateur ou carte) et trace des séries.
 */
"use strict";

(function() {

    var canvas = null;
    var ctx = null;
    var series = [];        // [{ nom, points: [{t, v}], couleur }]
    var fenetre = 'toute';  // 'toute' | '10' | '30' | '60'
    var couleurPalette = ['#1864AB', '#E03131', '#2B8A3E', '#FD7E14', '#622D86', '#1098AD', '#9C8F1E', '#E8590C'];

    // ========================================================
    // Analyse d'une ligne de console pour extraire des mesures
    // ========================================================
    function analyserLigne(texte, timestamp) {
        texte = texte.trim();
        if (!texte) return null;

        // Cas 1 : un nombre simple (21.5 ou 21,5)
        var nombreSimple = texte.match(/^(-?\d+[.,]?\d*)$/);
        if (nombreSimple) {
            var v = parseFloat(texte.replace(',', '.'));
            if (!isNaN(v)) return { type: 'valeur', nom: 'Valeur', valeur: v, t: timestamp };
        }

        // Cas 2 : n-uplet (12, 40, 7) ou 12,40,7 ou 12 40 7
        var upletParen = texte.match(/^\(([^)]+)\)$/);
        if (upletParen) {
            var parties = upletParen[1].split(/[,; ]+/).filter(function(s) { return s.trim(); });
            var nums = parties.map(function(p) { return parseFloat(p.replace(',', '.')); });
            if (nums.every(function(n) { return !isNaN(n); }) && nums.length > 1) {
                return { type: 'n-uplet', valeurs: nums, t: timestamp };
            }
        }
        var upletVirgule = texte.match(/^(-?\d+[.,]?\d*)[,; ]+(-?\d+[.,]?\d*)([,; ].*)?$/);
        if (upletVirgule && !texte.match(/^-?\d+[.,]?\d*$/)) {
            var parties2 = texte.split(/[,; ]+/).filter(function(s) { return s.trim(); });
            var nums2 = parties2.map(function(p) { return parseFloat(p.replace(',', '.')); });
            if (nums2.length > 1 && nums2.every(function(n) { return !isNaN(n); })) {
                return { type: 'n-uplet', valeurs: nums2, t: timestamp };
            }
        }

        // Cas 3 : paires nom=valeur (temp:21 lum:40 ou temp=21 lum=40)
        var paires = texte.match(/([a-zA-Z_][a-zA-Z0-9_]*)[:=](-?\d+[.,]?\d*)/g);
        if (paires && paires.length > 0) {
            var result = {};
            paires.forEach(function(p) {
                var m = p.match(/([a-zA-Z_][a-zA-Z0-9_]*)[:=](-?\d+[.,]?\d*)/);
                if (m) result[m[1]] = parseFloat(m[2].replace(',', '.'));
            });
            if (Object.keys(result).length > 0) {
                return { type: 'paires', valeurs: result, t: timestamp };
            }
        }

        return null;
    }

    // ========================================================
    // Ajout d'une ligne de console au graphique
    // ========================================================
    function ajouterLigne(texte) {
        var mesure = analyserLigne(texte, Date.now());
        if (!mesure) return;

        if (mesure.type === 'valeur') {
            ajouterPoint('Valeur', mesure.valeur, mesure.t);
        } else if (mesure.type === 'n-uplet') {
            mesure.valeurs.forEach(function(v, i) {
                ajouterPoint('Série ' + (i + 1), v, mesure.t);
            });
        } else if (mesure.type === 'paires') {
            Object.keys(mesure.valeurs).forEach(function(nom) {
                ajouterPoint(nom, mesure.valeurs[nom], mesure.t);
            });
        }
        dessiner();
    }

    function ajouterPoint(nom, valeur, t) {
        var serie = series.find(function(s) { return s.nom === nom; });
        if (!serie) {
            serie = {
                nom: nom,
                points: [],
                couleur: couleurPalette[series.length % couleurPalette.length]
            };
            series.push(serie);
        }
        serie.points.push({ t: t, v: valeur });
        // Limite à 1000 points par série
        if (serie.points.length > 1000) serie.points.shift();
    }

    // ========================================================
    // Dessin sur canvas
    // ========================================================
    function dessiner() {
        if (!ctx || !canvas) return;
        var w = canvas.width, h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Fond
        var style = getComputedStyle(document.documentElement);
        ctx.fillStyle = style.getPropertyValue('--fond-saisie') || '#ffffff';
        ctx.fillRect(0, 0, w, h);

        if (series.length === 0) {
            ctx.fillStyle = '#888';
            ctx.font = '14px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Aucune donnée. Les mesures de la console apparaîtront ici.', w / 2, h / 2);
            return;
        }

        // Filtre la fenêtre de temps
        var maintenant = Date.now();
        var debutFenetre = 0;
        if (fenetre !== 'toute') {
            debutFenetre = maintenant - parseInt(fenetre, 10) * 1000;
        }

        // Calcule les limites
        var toutesValeurs = [];
        series.forEach(function(s) {
            s.points.forEach(function(p) {
                if (p.t >= debutFenetre) toutesValeurs.push(p.v);
            });
        });
        if (toutesValeurs.length === 0) return;

        var minV = Math.min.apply(null, toutesValeurs);
        var maxV = Math.max.apply(null, toutesValeurs);
        var margin = (maxV - minV) * 0.1 || 1;
        minV -= margin;
        maxV += margin;

        var padL = 50, padR = 20, padT = 30, padB = 40;
        var plotW = w - padL - padR;
        var plotH = h - padT - padB;
        var tMin = debutFenetre || Math.min.apply(null, series.map(function(s) {
            return s.points.length ? s.points[0].t : maintenant;
        }));
        var tMax = maintenant;
        var tRange = tMax - tMin || 1;

        // Grille
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
        for (var i = 0; i <= 5; i++) {
            var y = padT + (plotH / 5) * i;
            ctx.beginPath();
            ctx.moveTo(padL, y);
            ctx.lineTo(w - padR, y);
            ctx.stroke();
            // Label Y
            var valY = maxV - ((maxV - minV) / 5) * i;
            ctx.fillStyle = '#666';
            ctx.font = '10px Inter, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(valY.toFixed(1), padL - 5, y + 3);
        }

        // Séries
        series.forEach(function(s) {
            var pointsVisibles = s.points.filter(function(p) { return p.t >= debutFenetre; });
            if (pointsVisibles.length === 0) return;

            ctx.strokeStyle = s.couleur;
            ctx.lineWidth = 2;
            ctx.beginPath();
            pointsVisibles.forEach(function(p, idx) {
                var x = padL + ((p.t - tMin) / tRange) * plotW;
                var y = padT + ((maxV - p.v) / (maxV - minV)) * plotH;
                if (idx === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.stroke();

            // Légende
            var legendY = padT + series.indexOf(s) * 18;
            ctx.fillStyle = s.couleur;
            ctx.fillRect(w - padR - 100, legendY, 12, 3);
            ctx.fillStyle = '#333';
            ctx.font = '11px Inter, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(s.nom, w - padR - 84, legendY + 4);
        });

        // Titre
        ctx.fillStyle = '#333';
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Mesures (' + series.length + ' série(s))', padL, 18);
    }

    // ========================================================
    // Export PNG
    // ========================================================
    function exporterPNG() {
        if (!canvas) return;
        var a = document.createElement('a');
        a.download = 'graphique.png';
        a.href = canvas.toDataURL('image/png');
        a.click();
    }

    // ========================================================
    // Export CSV
    // ========================================================
    function exporterCSV() {
        if (series.length === 0) {
            alert('Aucune donnée à exporter.');
            return;
        }
        var lignes = [];
        // En-tête
        var tempsUniques = {};
        series.forEach(function(s) {
            s.points.forEach(function(p) { tempsUniques[p.t] = true; });
        });
        var temps = Object.keys(tempsUniques).map(Number).sort(function(a, b) { return a - b; });

        lignes.push('Temps;' + series.map(function(s) { return s.nom; }).join(';'));
        temps.forEach(function(t) {
            var row = [new Date(t).toLocaleTimeString('fr-FR')];
            series.forEach(function(s) {
                var point = s.points.find(function(p) { return p.t === t; });
                row.push(point ? String(point.v).replace('.', ',') : '');
            });
            lignes.push(row.join(';'));
        });

        var blob = new Blob(['\ufeff' + lignes.join('\r\n')], { type: 'text/csv;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'mesures.csv';
        a.click();
        URL.revokeObjectURL(url);
    }

    // ========================================================
    // Initialisation
    // ========================================================
    function init() {
        canvas = document.getElementById('graphique-canvas');
        if (!canvas) return;
        ctx = canvas.getContext('2d');
        redimensionner();
        window.addEventListener('resize', redimensionner);
        dessiner();

        // Boutons du graphique (ajoutés dynamiquement dans le HTML de la console)
        // On les crée si absent
        var content = document.getElementById('graphique-content');
        if (content && !document.getElementById('graphique-tools')) {
            var tools = document.createElement('div');
            tools.id = 'graphique-tools';
            tools.className = 'graphique-tools';
            tools.innerHTML =
                '<select id="graph-fenetre">' +
                '<option value="toute">Toute la mesure</option>' +
                '<option value="10">10 dernières secondes</option>' +
                '<option value="30">30 dernières secondes</option>' +
                '<option value="60">Dernière minute</option>' +
                '</select>' +
                '<button id="graph-effacer">Effacer</button>' +
                '<button id="graph-image">Image</button>' +
                '<button id="graph-csv">Tableau CSV</button>';
            content.insertBefore(tools, canvas);

            document.getElementById('graph-fenetre').addEventListener('change', function() {
                fenetre = this.value;
                dessiner();
            });
            document.getElementById('graph-effacer').addEventListener('click', function() {
                series = [];
                dessiner();
            });
            document.getElementById('graph-image').addEventListener('click', exporterPNG);
            document.getElementById('graph-csv').addEventListener('click', exporterCSV);
        }
    }

    function redimensionner() {
        if (!canvas) return;
        var parent = canvas.parentElement;
        if (!parent) return;
        canvas.width = parent.clientWidth - 20;
        canvas.height = 300;
        dessiner();
    }

    // Hook dans consoleLog pour alimenter le graphique
    // On surcharge consoleLog après son chargement
    document.addEventListener('DOMContentLoaded', function() {
        init();

        // Intercepte les lignes de console pour le graphique
        var originalConsoleLog = window.consoleLog;
        if (typeof originalConsoleLog === 'function') {
            window.consoleLog = function(message, source) {
                originalConsoleLog(message, source);
                if (source === 'sim' || source === 'carte') {
                    ajouterLigne(String(message));
                }
            };
        }
    });

    // Expose l'API
    window.EB_graphique = {
        ajouterLigne: ajouterLigne,
        effacer: function() { series = []; dessiner(); },
        exporterPNG: exporterPNG,
        exporterCSV: exporterCSV
    };
})();
