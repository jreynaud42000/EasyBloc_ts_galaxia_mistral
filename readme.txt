EASYBLOC GALAXIA V0.9
Technologie Services
====================

EasyBloc Galaxia est une application web locale qui permet de programmer
la carte Galaxia de Thingz avec des blocs, sans écrire de code.

FONCTIONNALITÉS
---------------
- Programmer avec des blocs Blockly (90+ blocs)
- Voir la transcription MicroPython en temps réel
- Simuler le programme sur une carte dessinée
- Téléverser le programme sur la carte réelle (Web Serial, Chrome/Edge)
- Exercices pas à pas pour le cours de technologie (cycle 4)
- Simulation de réseau entre cartes (type Filius)
- Multi-éditeur radio (2 cartes côte à côte)
- Thèmes clair, sombre, contraste élevé, saisons
- Graphique des mesures de la console (export PNG et CSV)

DÉMARRAGE
---------
Prérequis : Python 3.7 ou supérieur, navigateur Chrome ou Edge.

Lancement :
    python app.py

Ou sous Windows, double-cliquez sur lancer_projet.bat.

L'application s'ouvre sur http://localhost:8031

Pour lancer sans ouvrir de fenêtre :
    python app.py --sans-navigateur

UTILISATION RAPIDE
------------------
1. Choisissez des blocs dans la boîte à outils (colonne de gauche).
2. Assemblez-les dans l'espace de travail central.
3. Cliquez sur « Lancer la simulation » pour tester.
4. Pour utiliser votre carte réelle :
   - Branchez la carte en USB
   - Cliquez sur « Connecter »
   - Cliquez sur « Téléverser »

VOTRE CARTE DOIT AVOIR LE FIRMWARE MICROPYTHON
( PAS CircuitPython ). Consultez le tutoriel dans le menu Aide.

SAUVEGARDE
----------
Vos programmes sont sauvegardés automatiquement dans le navigateur.
Pour les conserver, utilisez Fichier > Enregistrer le programme (.json).

ACCESSIBILITÉ
-------------
- Contraste élevé disponible (menu Affichage)
- Navigation clavier complète
- Respect de prefers-reduced-motion

DÉTAILS TECHNIQUES
------------------
Voir ETAT_DU_PROJET.md pour l'état vérifié / non vérifié du projet.

Version V0.9 — Technologie Services
