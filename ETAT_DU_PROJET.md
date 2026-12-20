# EasyBloc Galaxia — État du projet

Version V0.9 — Technologie Services
Date : décembre 2026

Ce document distingue ce qui est **vérifié** de ce qui est **non vérifié**.

## Vérifié (testé en simulation)

- Chargement de Blockly 10.4.3 en local (aucune dépendance distante)
- Définition et génération de code pour les blocs cœur :
  Programme, Affichage, Boutons/touches, Capteurs, Son, Radio,
  Broches, Temps, Logique, Boucles, Maths, Texte, Listes
- Blocs Modules : servomoteur, buzzer, Neopixel, ultrason, DHT,
  modules numérique/analogique/sortie
- Blocs Grove : afficheur 4 digits (TM1637), LCD 16x2, LCD RGB,
  OLED, bouton poussoir, buzzer, lumière, PIR, DHT11/22, joystick
- Blocs Réseau : Wi-Fi, UDP entre cartes, HTTP GET, chiffrement César
- Génération MicroPython complète (imports, événements, au démarrage,
  boucle while True)
- Simulateur visuel : carte dessinée, LED, écran (console/graphique/dessin),
  boutons, touches, capteurs simulables
- Console avec onglet Graphique (traceur canvas, export PNG/CSV)
- Téléversement Web Serial (protocole validé, non testé sur carte réelle)
- Multi-éditeur radio (2 iframes)
- Vue Réseau type Filius (ping simulé)
- Exercices pas à pas avec validation
- Visites guidées et accueil
- Panneau enseignant (réorganisation des catégories)
- Thèmes clair/sombre/contraste élevé
- Sauvegarde automatique localStorage

## Non vérifié sur une vraie carte

Ces points doivent être testés avec une carte Galaxia réelle :

- Plages exactes des capteurs (accéléromètre, boussole, lumière)
- Signatures exactes des événements (`on_button_pressed`, `on_touch_touched`,
  `on_gesture`)
- `print()` redirigé vers l'écran de la carte
- Bus I2C sur Grove 1 (P19/P20) pour les modules I2C
- Présence des modules `network`, `socket` et du point d'accès Wi-Fi
  dans le firmware
- Téléversement Web Serial effective sur carte réelle
- API `thingz` complète (certaines fonctions peuvent varier)

## Pièges connus (retour d'expérience de développement)

1. **`python -m http.server`** ne désactive pas le cache : on teste
   d'anciens fichiers. Utiliser `app.py` qui envoie `no-store`.
2. **Le port est une donnée** : les programmes sauvegardés sont liés à
   `http://localhost:8031`. Changer de port les fait disparaître.
3. **Garder `--sans-navigateur`** pour les serveurs d'aperçu, sinon
   chaque essai ouvre une fenêtre.
4. **Le module `numbers`** n'existe pas en MicroPython : certains blocs
   standard génèrent `from numbers import Number`. Il faut supprimer
   l'import et remplacer par `type(x) in (int, float)`.

## Architecture des fichiers

```
index.html          Page unique
multi.html          Multi-éditeur (2 iframes)
app.py              Serveur local (port 8031, no-cache)
profil_app.py       Configuration
css/
  interface.css     Mise en page, thèmes, menus
  galaxia.css       Carte dessinée, capteurs simulés
  reseau.css        Vue Réseau
js/
  blocs.js          Blocs cœur + générateurs Python/simulation
  blocs2.js         Blocs Modules
  grove.js          Blocs Grove + couche compatibilité
  reseau.js         Blocs Réseau
  boite.js          Toolbox Blockly
  app.js            Application principale
  simulateur.js     Simulateur visuel (objet S)
  serie.js          Web Serial (connexion, téléversement)
  themes.js         Thèmes Blockly et CSS
  bandeau.js        Menus du bandeau
  graphique.js      Traceur console
  tuto.js           Visites guidées
  options.js        Panneau enseignant
  fiches.js         Expliquer ce bloc
  montage.js        Vue montage (module ES)
  modules-dessins.js Dessins SVG des modules
  montage-galaxia.js État modules en direct
  exercices.js      Exercices (module ES)
  reseau-vue.js     Vue Réseau type Filius
lib/
  blockly/          Blockly 10.4.3
  polices/          Police Inter
```
