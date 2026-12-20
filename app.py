#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
EasyBloc Galaxia — Serveur local
Démarre un serveur HTTP sur localhost:8031 pour servir l'application web.
"""

import os
import sys
import webbrowser
import threading
import socket
import time
from http.server import HTTPServer, SimpleHTTPRequestHandler

# Configuration
PORT_DEFAUT = 8031
NPORTS = 10  # Essaie 8031, puis 9 ports suivants
VERSION = "V0.9"
NOM_APPLICATION = "EasyBlocGalaxia"

# Identifiants des pages connectées
_pages_connectees = {}


class Handler(SimpleHTTPRequestHandler):
    """Handler HTTP avec no-cache et routes internes."""

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def do_GET(self):
        # Route interne : statut de l'application
        if self.path.startswith('/_app'):
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            import json
            response = json.dumps({"app": NOM_APPLICATION, "version": VERSION})
            self.wfile.write(response.encode())
            return

        # Route interne : page connectée (heartbeat)
        if self.path.startswith('/_vie'):
            from urllib.parse import urlparse, parse_qs
            parsed = urlparse(self.path)
            params = parse_qs(parsed.query)
            page_id = params.get('id', [''])[0]
            if page_id:
                _pages_connectees[page_id] = time.time()
            self.send_response(200)
            self.send_header('Content-type', 'text/plain')
            self.end_headers()
            self.wfile.write(b'OK')
            return

        # Fichiers statiques avec types MIME corrects
        super().do_GET()

    def do_POST(self):
        # Route interne : page fermée (sendBeacon)
        if self.path.startswith('/_ferme'):
            from urllib.parse import urlparse, parse_qs
            parsed = urlparse(self.path)
            params = parse_qs(parsed.query)
            page_id = params.get('id', [''])[0]
            if page_id and page_id in _pages_connectees:
                del _pages_connectees[page_id]
            self.send_response(200)
            self.send_header('Content-type', 'text/plain')
            self.end_headers()
            self.wfile.write(b'OK')
            return

        super().do_POST()

    def log_message(self, format, *args):
        # Désactive les logs pour un fonctionnement silencieux
        pass


def trouver_port_disponible(start_port=PORT_DEFAUT):
    """Trouve le premier port disponible à partir de start_port."""
    for port in range(start_port, start_port + NPORTS):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(('localhost', port))
                return port
            except OSError:
                # Vérifie si c'est une autre instance de la même app
                try:
                    import urllib.request
                    with urllib.request.urlopen(f'http://localhost:{port}/_app', timeout=1) as resp:
                        import json
                        data = json.loads(resp.read())
                        if data.get('app') == NOM_APPLICATION:
                            print(f"Une instance de {NOM_APPLICATION} tourne déjà sur le port {port}")
                            webbrowser.open(f'http://localhost:{port}')
                            sys.exit(0)
                except:
                    pass
                continue
    return None


def demarrer_serveur(port):
    """Démarre le serveur HTTP."""
    handler = lambda *args, **kwargs: Handler(*args, directory='.', **kwargs)
    httpd = HTTPServer(('localhost', port), handler)
    print(f"\n{'='*50}")
    print(f"  {NOM_APPLICATION} {VERSION}")
    print(f"  Serveur démarré sur http://localhost:{port}")
    print(f"{'='*50}\n")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nArrêt du serveur...")
        httpd.shutdown()


def main():
    # Détection du mode sans navigateur
    sans_navigateur = '--sans-navigateur' in sys.argv or os.environ.get('EASYBLOC_SANS_FENETRE') == '1'

    # Trouver un port disponible
    port = trouver_port_disponible()
    if port is None:
        print("Erreur : aucun port disponible (essayé 8031-8040)")
        sys.exit(1)

    # Ouvrir le navigateur si demandé
    if not sans_navigateur:
        url = f'http://localhost:{port}'
        # Essaye Edge en mode application (Windows)
        if sys.platform == 'win32':
            import subprocess
            edge_paths = [
                os.path.expandvars(r'%PROGRAMFILES%\Microsoft\Edge\Application\msedge.exe'),
                os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\Edge\Application\msedge.exe'),
            ]
            for edge_path in edge_paths:
                if os.path.exists(edge_path):
                    subprocess.Popen([edge_path, f'--app={url}', '--start-maximized'])
                    break
            else:
                webbrowser.open(url)
        else:
            webbrowser.open(url)

    # Démarrer le serveur
    demarrer_serveur(port)


if __name__ == '__main__':
    main()
