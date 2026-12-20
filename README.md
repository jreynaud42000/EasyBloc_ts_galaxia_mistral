# EasyBloc Galaxia

Application web locale de programmation par blocs pour la carte **Galaxia** de Thingz.

## Description

EasyBloc Galaxia permet de :
- Programmer la carte Galaxia avec des blocs Blockly (sans écrire de code)
- Voir la transcription **MicroPython** en temps réel
- **Simuler** le programme sur une carte dessinée
- **Téléverser** le programme vers la carte réelle via Web Serial (Chrome/Edge)
- Suivre des **exercices pas à pas** (support de cours technologie, cycle 4)
- Simuler des **réseaux** de cartes communicantes

## Démarrage rapide

### Prérequis
- Python 3.7 ou supérieur
- Navigateur : Chrome ou Edge (pour Web Serial)

### Lancement

```bash
python app.py
```

Ou sous Windows :

```bash
lancer_projet.bat
```

L'application s'ouvre alors dans votre navigateur sur `http://localhost:8031`.

### Option : sans ouverture automatique du navigateur

```bash
python app.py --sans-navigateur
```

## Structure du projet

```
├── index.html          # Page principale
├── multi.html          # Multi-éditeur (2 cartes)
├── app.py              # Serveur local Python
├── profil_app.py       # Configuration
├── css/                # Styles
├── js/                 # JavaScript
├── lib/                # Bibliothèques (Blockly, polices)
├── aide/               # Fiches d'aide
└── outils/             # Outils de fabrication (non livrés)
```

## Version

V0.9 — Technologie Services
