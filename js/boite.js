/* EasyBloc Galaxia — boite.js
 * Boîte à outils (toolbox) Blockly catégorisée.
 */
"use strict";

/**
 * Construit la toolbox Blockly à partir des couleurs EB_COULEURS.
 * @return {object} Definition de la toolbox Blockly
 */
function construireBoite() {
    var C = window.EB_COULEURS;

    return {
        kind: 'categoryToolbox',
        contents: [
            // ---------- Programme ----------
            {
                kind: 'category',
                name: 'Programme',
                colour: C.programme,
                contents: [
                    { kind: 'block', type: 'g_au_demarrage' },
                    { kind: 'block', type: 'g_toujours' },
                    { kind: 'sep' },
                    { kind: 'label', text: 'Événements' },
                    { kind: 'block', type: 'g_quand_bouton' },
                    { kind: 'block', type: 'g_quand_touche' },
                    { kind: 'block', type: 'g_quand_geste' },
                    { kind: 'block', type: 'g_radio_recu' }
                ]
            },

            // ---------- Affichage ----------
            {
                kind: 'category',
                name: 'Affichage',
                colour: C.affichage,
                contents: [
                    { kind: 'label', text: '— Écran —' },
                    { kind: 'block', type: 'g_afficher', inputs: {
                        VALUE: { shadow: { type: 'text', fields: { TEXT: 'Bonjour !' } } }
                    }},
                    { kind: 'block', type: 'g_afficher_texte_valeur', inputs: {
                        TEXTE: { shadow: { type: 'text', fields: { TEXT: 'valeur :' } } },
                        VALEUR: { shadow: { type: 'math_number', fields: { NUM: 0 } } }
                    }},
                    { kind: 'block', type: 'g_effacer' },
                    { kind: 'block', type: 'g_mode_ecran' },
                    { kind: 'sep' },
                    { kind: 'label', text: '— Graphique —' },
                    { kind: 'block', type: 'g_graph_point', inputs: {
                        VALUE: { shadow: { type: 'math_number', fields: { NUM: 50 } } }
                    }},
                    { kind: 'block', type: 'g_graph_echelle', inputs: {
                        MIN: { shadow: { type: 'math_number', fields: { NUM: 0 } } },
                        MAX: { shadow: { type: 'math_number', fields: { NUM: 100 } } }
                    }},
                    { kind: 'sep' },
                    { kind: 'label', text: '— Dessin (160 × 128 pixels) —' },
                    { kind: 'block', type: 'g_ecran_texte_xy', inputs: {
                        TEXTE: { shadow: { type: 'text', fields: { TEXT: 'Galaxia' } } },
                        X: { shadow: { type: 'math_number', fields: { NUM: 10 } } },
                        Y: { shadow: { type: 'math_number', fields: { NUM: 10 } } }
                    }},
                    { kind: 'block', type: 'g_ecran_rectangle', inputs: {
                        X: { shadow: { type: 'math_number', fields: { NUM: 10 } } },
                        Y: { shadow: { type: 'math_number', fields: { NUM: 30 } } },
                        L: { shadow: { type: 'math_number', fields: { NUM: 60 } } },
                        H: { shadow: { type: 'math_number', fields: { NUM: 20 } } }
                    }},
                    { kind: 'sep' },
                    { kind: 'label', text: '— LED couleur —' },
                    { kind: 'block', type: 'g_led_couleur' },
                    { kind: 'block', type: 'g_led_rvb', inputs: {
                        R: { shadow: { type: 'math_number', fields: { NUM: 255 } } },
                        G: { shadow: { type: 'math_number', fields: { NUM: 0 } } },
                        B: { shadow: { type: 'math_number', fields: { NUM: 0 } } }
                    }},
                    { kind: 'block', type: 'g_led_composante', inputs: {
                        VALEUR: { shadow: { type: 'math_number', fields: { NUM: 255 } } }
                    }},
                    { kind: 'block', type: 'g_led_eteindre' },
                    { kind: 'block', type: 'g_led_lire' }
                ]
            },

            // ---------- Boutons et touches ----------
            {
                kind: 'category',
                name: 'Boutons et touches',
                colour: C.boutons,
                contents: [
                    { kind: 'label', text: '— Boutons A et B —' },
                    { kind: 'block', type: 'g_quand_bouton' },
                    { kind: 'block', type: 'g_bouton_est' },
                    { kind: 'block', type: 'g_nb_appuis' },
                    { kind: 'sep' },
                    { kind: 'label', text: '— Touches sensitives —' },
                    { kind: 'block', type: 'g_quand_touche' },
                    { kind: 'block', type: 'g_touche_est' },
                    { kind: 'block', type: 'g_nb_touches' }
                ]
            },

            // ---------- Capteurs ----------
            {
                kind: 'category',
                name: 'Capteurs',
                colour: C.capteurs,
                contents: [
                    { kind: 'block', type: 'g_acceleration' },
                    { kind: 'block', type: 'g_inclinaison' },
                    { kind: 'block', type: 'g_quand_geste' },
                    { kind: 'block', type: 'g_geste_est' },
                    { kind: 'block', type: 'g_champ_magnetique' },
                    { kind: 'block', type: 'g_cap' },
                    { kind: 'block', type: 'g_boussole_calibrer' },
                    { kind: 'block', type: 'g_lumiere' },
                    { kind: 'block', type: 'g_temperature' }
                ]
            },

            // ---------- Son ----------
            {
                kind: 'category',
                name: 'Son',
                colour: C.son,
                contents: [
                    { kind: 'block', type: 'g_son_duree', inputs: {
                        FREQ: { shadow: { type: 'g_note' } },
                        DUREE: { shadow: { type: 'math_number', fields: { NUM: 500 } } }
                    }},
                    { kind: 'block', type: 'g_son', inputs: {
                        FREQ: { shadow: { type: 'math_number', fields: { NUM: 440 } } }
                    }},
                    { kind: 'block', type: 'g_son_arreter' },
                    { kind: 'block', type: 'g_son_volume', inputs: {
                        VOLUME: { shadow: { type: 'math_number', fields: { NUM: 50 } } }
                    }},
                    { kind: 'sep' },
                    { kind: 'label', text: '— Notes —' },
                    { kind: 'block', type: 'g_note' }
                ]
            },

            // ---------- Radio ----------
            {
                kind: 'category',
                name: 'Radio',
                colour: C.radio,
                contents: [
                    { kind: 'block', type: 'g_radio_envoyer', inputs: {
                        VALUE: { shadow: { type: 'text', fields: { TEXT: 'bonjour' } } }
                    }},
                    { kind: 'block', type: 'g_radio_recu' },
                    { kind: 'block', type: 'g_radio_message' },
                    { kind: 'block', type: 'g_radio_canal', inputs: {
                        CANAL: { shadow: { type: 'math_number', fields: { NUM: 1 } } }
                    }},
                    { kind: 'block', type: 'g_radio_lire_canal' }
                ]
            },

            // ---------- Broches ----------
            {
                kind: 'category',
                name: 'Broches',
                colour: C.broches,
                contents: [
                    { kind: 'block', type: 'g_broche_ecrire', inputs: {
                        ETAT: { shadow: { type: 'logic_boolean', fields: { BOOL: 'TRUE' } } }
                    }},
                    { kind: 'block', type: 'g_broche_lire' },
                    { kind: 'block', type: 'g_broche_analogique' },
                    { kind: 'block', type: 'g_tension' },
                    { kind: 'block', type: 'g_broche_pwm', inputs: {
                        RAPPORT: { shadow: { type: 'math_number', fields: { NUM: 50 } } }
                    }},
                    { kind: 'block', type: 'g_mli_arreter' }
                ]
            },

            // ---------- Temps ----------
            {
                kind: 'category',
                name: 'Temps',
                colour: C.temps,
                contents: [
                    { kind: 'block', type: 'g_attendre', inputs: {
                        TEMPS: { shadow: { type: 'math_number', fields: { NUM: 1 } } }
                    }},
                    { kind: 'block', type: 'g_attendre_jusqua', inputs: {
                        COND: { shadow: { type: 'logic_boolean', fields: { BOOL: 'TRUE' } } }
                    }},
                    { kind: 'block', type: 'g_chrono_demarrer' },
                    { kind: 'block', type: 'g_chrono_lire' }
                ]
            },

            // ---------- Modules ----------
            {
                kind: 'category',
                name: 'Modules',
                colour: '#E8590C',
                contents: [
                    { kind: 'label', text: '— Moteurs —' },
                    { kind: 'block', type: 'g_moteur_canal', inputs: {
                        VITESSE: { shadow: { type: 'math_number', fields: { NUM: 50 } } }
                    }},
                    { kind: 'block', type: 'g_moteur_arreter' },
                    { kind: 'sep' },
                    { kind: 'label', text: '— Servomoteurs —' },
                    { kind: 'block', type: 'g_servo', inputs: {
                        ANGLE: { shadow: { type: 'math_number', fields: { NUM: 90 } } }
                    }},
                    { kind: 'block', type: 'g_servo_continu', inputs: {
                        VITESSE: { shadow: { type: 'math_number', fields: { NUM: 50 } } }
                    }},
                    { kind: 'sep' },
                    { kind: 'label', text: '— Son —' },
                    { kind: 'block', type: 'g_buzzer', inputs: {
                        FREQ: { shadow: { type: 'g_note' } },
                        DUREE: { shadow: { type: 'math_number', fields: { NUM: 500 } } }
                    }},
                    { kind: 'sep' },
                    { kind: 'label', text: '— Ruban de LED Neopixel —' },
                    { kind: 'block', type: 'g_np_definir', inputs: {
                        N: { shadow: { type: 'math_number', fields: { NUM: 8 } } }
                    }},
                    { kind: 'block', type: 'g_np_led', inputs: {
                        INDEX: { shadow: { type: 'math_number', fields: { NUM: 0 } } }
                    }},
                    { kind: 'block', type: 'g_np_tout' },
                    { kind: 'block', type: 'g_np_eteindre' },
                    { kind: 'sep' },
                    { kind: 'label', text: '— Capteurs —' },
                    { kind: 'block', type: 'g_ultrason' },
                    { kind: 'block', type: 'g_dht' },
                    { kind: 'block', type: 'g_module_numerique' },
                    { kind: 'block', type: 'g_module_analogique' },
                    { kind: 'sep' },
                    { kind: 'label', text: '— Sorties —' },
                    { kind: 'block', type: 'g_module_sortie', inputs: {
                        ETAT: { shadow: { type: 'logic_boolean', fields: { BOOL: 'TRUE' } } }
                    }}
                ]
            },

            // ---------- Grove ----------
            {
                kind: 'category',
                name: 'Grove',
                colour: C.grove,
                contents: [
                    {
                        kind: 'category',
                        name: 'Affichage',
                        contents: [
                            { kind: 'block', type: 'grove_4d_definir' },
                            { kind: 'block', type: 'grove_4d_nombre', inputs: {
                                VALEUR: { shadow: { type: 'math_number', fields: { NUM: 0 } } }
                            }},
                            { kind: 'block', type: 'grove_4d_chiffre', inputs: {
                                VALEUR: { shadow: { type: 'math_number', fields: { NUM: 0 } } },
                                POSITION: { shadow: { type: 'math_number', fields: { NUM: 0 } } }
                            }},
                            { kind: 'block', type: 'grove_4d_points' },
                            { kind: 'block', type: 'grove_4d_luminosite', inputs: {
                                NIVEAU: { shadow: { type: 'math_number', fields: { NUM: 7 } } }
                            }},
                            { kind: 'block', type: 'grove_4d_effacer' },
                            { kind: 'sep' },
                            { kind: 'block', type: 'grove_lcd_init' },
                            { kind: 'block', type: 'grove_lcd_texte', inputs: {
                                TEXTE: { shadow: { type: 'text', fields: { TEXT: 'Bonjour' } } },
                                X: { shadow: { type: 'math_number', fields: { NUM: 0 } } },
                                Y: { shadow: { type: 'math_number', fields: { NUM: 0 } } }
                            }},
                            { kind: 'block', type: 'grove_lcd_effacer' },
                            { kind: 'sep' },
                            { kind: 'block', type: 'grove_lcdrgb_init' },
                            { kind: 'block', type: 'grove_lcdrgb_texte', inputs: {
                                TEXTE: { shadow: { type: 'text', fields: { TEXT: 'Bonjour' } } },
                                X: { shadow: { type: 'math_number', fields: { NUM: 0 } } },
                                Y: { shadow: { type: 'math_number', fields: { NUM: 0 } } }
                            }},
                            { kind: 'block', type: 'grove_lcdrgb_fond_couleur' },
                            { kind: 'sep' },
                            { kind: 'block', type: 'grove_oled_init' },
                            { kind: 'block', type: 'grove_oled_texte', inputs: {
                                TEXTE: { shadow: { type: 'text', fields: { TEXT: 'Bonjour' } } },
                                X: { shadow: { type: 'math_number', fields: { NUM: 0 } } },
                                Y: { shadow: { type: 'math_number', fields: { NUM: 0 } } }
                            }},
                            { kind: 'block', type: 'grove_oled_effacer' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Bouton poussoir',
                        contents: [
                            { kind: 'block', type: 'grove_bouton_lorsque' },
                            { kind: 'block', type: 'grove_bouton_appuye' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Buzzer',
                        contents: [
                            { kind: 'block', type: 'grove_buzzer_etat' },
                            { kind: 'block', type: 'grove_buzzer_bip', inputs: {
                                DUREE: { shadow: { type: 'math_number', fields: { NUM: 200 } } }
                            }}
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Capteur de lumière',
                        contents: [
                            { kind: 'block', type: 'grove_lumiere' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Détecteur de mouvement (PIR)',
                        contents: [
                            { kind: 'block', type: 'grove_pir' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Joystick',
                        contents: [
                            { kind: 'block', type: 'grove_joystick_valeur' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Capteur de couleur',
                        contents: [
                            { kind: 'label', text: 'Bientôt disponible' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Capteur de gestes',
                        contents: [
                            { kind: 'label', text: 'Bientôt disponible' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Environnement',
                        contents: [
                            { kind: 'label', text: 'Bientôt disponible' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Horloge (RTC)',
                        contents: [
                            { kind: 'label', text: 'Bientôt disponible' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'LED',
                        contents: [
                            { kind: 'block', type: 'g_led_couleur' },
                            { kind: 'block', type: 'g_led_rvb' },
                            { kind: 'block', type: 'g_led_eteindre' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Lecteur MP3',
                        contents: [
                            { kind: 'label', text: 'Bientôt disponible' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Moteurs et relais',
                        contents: [
                            { kind: 'block', type: 'g_moteur_canal', inputs: {
                                VITESSE: { shadow: { type: 'math_number', fields: { NUM: 50 } } }
                            }},
                            { kind: 'block', type: 'g_moteur_arreter' },
                            { kind: 'block', type: 'g_module_sortie', inputs: {
                                ETAT: { shadow: { type: 'logic_boolean', fields: { BOOL: 'TRUE' } } }
                            }}
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Potentiomètre',
                        contents: [
                            { kind: 'block', type: 'g_module_analogique' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Ultrason',
                        contents: [
                            { kind: 'block', type: 'g_ultrason' }
                        ]
                    },
                    {
                        kind: 'category',
                        name: 'Capteurs DHT',
                        contents: [
                            { kind: 'block', type: 'grove_dht11_definir' },
                            { kind: 'block', type: 'grove_dht11_mesure' },
                            { kind: 'block', type: 'grove_dht22_definir' },
                            { kind: 'block', type: 'grove_dht22_mesure' }
                        ]
                    }
                ]
            },

            // ---------- Réseau ----------
            {
                kind: 'category',
                name: 'Réseau',
                colour: C.reseau,
                contents: [
                    { kind: 'label', text: '— Wi-Fi —' },
                    { kind: 'block', type: 'g_wifi_connecter', inputs: {
                        SSID: { shadow: { type: 'text', fields: { TEXT: 'MonWifi' } } },
                        MDP: { shadow: { type: 'text', fields: { TEXT: 'motdepasse' } } }
                    }},
                    { kind: 'block', type: 'g_wifi_scanner' },
                    { kind: 'block', type: 'g_wifi_point_acces', inputs: {
                        SSID: { shadow: { type: 'text', fields: { TEXT: 'Galaxia-1' } } },
                        MDP: { shadow: { type: 'text', fields: { TEXT: 'galaxia123' } } }
                    }},
                    { kind: 'sep' },
                    { kind: 'label', text: '— Adresses —' },
                    { kind: 'block', type: 'g_wifi_ip' },
                    { kind: 'block', type: 'g_wifi_info' },
                    { kind: 'block', type: 'g_wifi_ip_fixe', inputs: {
                        IP: { shadow: { type: 'text', fields: { TEXT: '192.168.1.20' } } },
                        MASQUE: { shadow: { type: 'text', fields: { TEXT: '255.255.255.0' } } },
                        PASSERELLE: { shadow: { type: 'text', fields: { TEXT: '192.168.1.1' } } }
                    }},
                    { kind: 'sep' },
                    { kind: 'label', text: '— Messages entre cartes —' },
                    { kind: 'block', type: 'g_reseau_envoyer', inputs: {
                        VALUE: { shadow: { type: 'text', fields: { TEXT: 'bonjour' } } },
                        IP: { shadow: { type: 'text', fields: { TEXT: '192.168.1.20' } } }
                    }},
                    { kind: 'block', type: 'g_reseau_recu' },
                    { kind: 'block', type: 'g_reseau_message' },
                    { kind: 'block', type: 'g_reseau_expediteur' },
                    { kind: 'sep' },
                    { kind: 'label', text: '— Internet —' },
                    { kind: 'block', type: 'g_http_get', inputs: {
                        URL: { shadow: { type: 'text', fields: { TEXT: 'http://example.com' } } }
                    }},
                    { kind: 'sep' },
                    { kind: 'label', text: '— Chiffrement —' },
                    { kind: 'block', type: 'g_chiffrer', inputs: {
                        TEXTE: { shadow: { type: 'text', fields: { TEXT: 'bonjour' } } },
                        CLE: { shadow: { type: 'math_number', fields: { NUM: 3 } } }
                    }}
                ]
            },

            // ---------- Logique ----------
            {
                kind: 'category',
                name: 'Logique',
                colour: C.logique,
                contents: [
                    { kind: 'block', type: 'controls_if' },
                    { kind: 'block', type: 'logic_compare' },
                    { kind: 'block', type: 'logic_operation' },
                    { kind: 'block', type: 'logic_negate' },
                    { kind: 'block', type: 'logic_boolean' },
                    { kind: 'block', type: 'logic_ternary' }
                ]
            },

            // ---------- Boucles ----------
            {
                kind: 'category',
                name: 'Boucles',
                colour: C.boucles,
                contents: [
                    { kind: 'block', type: 'controls_repeat_ext', inputs: {
                        TIMES: { shadow: { type: 'math_number', fields: { NUM: 10 } } }
                    }},
                    { kind: 'block', type: 'controls_whileUntil' },
                    { kind: 'block', type: 'controls_for', inputs: {
                        FROM: { shadow: { type: 'math_number', fields: { NUM: 1 } } },
                        TO: { shadow: { type: 'math_number', fields: { NUM: 10 } } },
                        BY: { shadow: { type: 'math_number', fields: { NUM: 1 } } }
                    }},
                    { kind: 'block', type: 'controls_forEach' },
                    { kind: 'block', type: 'controls_flow_statements' }
                ]
            },

            // ---------- Maths ----------
            {
                kind: 'category',
                name: 'Maths',
                colour: C.maths,
                contents: [
                    { kind: 'block', type: 'math_number' },
                    { kind: 'block', type: 'math_arithmetic', inputs: {
                        A: { shadow: { type: 'math_number', fields: { NUM: 1 } } },
                        B: { shadow: { type: 'math_number', fields: { NUM: 1 } } }
                    }},
                    { kind: 'block', type: 'math_single', inputs: {
                        NUM: { shadow: { type: 'math_number', fields: { NUM: 9 } } }
                    }},
                    { kind: 'block', type: 'math_round', inputs: {
                        NUM: { shadow: { type: 'math_number', fields: { NUM: 3.1 } } }
                    }},
                    { kind: 'block', type: 'math_modulo', inputs: {
                        DIVIDEND: { shadow: { type: 'math_number', fields: { NUM: 64 } } },
                        DIVISOR: { shadow: { type: 'math_number', fields: { NUM: 10 } } }
                    }},
                    { kind: 'block', type: 'math_constrain', inputs: {
                        VALUE: { shadow: { type: 'math_number', fields: { NUM: 50 } } },
                        LOW: { shadow: { type: 'math_number', fields: { NUM: 0 } } },
                        HIGH: { shadow: { type: 'math_number', fields: { NUM: 100 } } }
                    }},
                    { kind: 'block', type: 'math_random_int', inputs: {
                        FROM: { shadow: { type: 'math_number', fields: { NUM: 1 } } },
                        TO: { shadow: { type: 'math_number', fields: { NUM: 100 } } }
                    }},
                    { kind: 'block', type: 'math_random_float' },
                    { kind: 'block', type: 'math_number_property', inputs: {
                        NUMBER_TO_CHECK: { shadow: { type: 'math_number', fields: { NUM: 0 } } }
                    }},
                    { kind: 'block', type: 'math_trig', inputs: {
                        NUM: { shadow: { type: 'math_number', fields: { NUM: 45 } } }
                    }},
                    { kind: 'block', type: 'math_constant' }
                ]
            },

            // ---------- Texte ----------
            {
                kind: 'category',
                name: 'Texte',
                colour: C.texte,
                contents: [
                    { kind: 'block', type: 'text' },
                    { kind: 'block', type: 'text_join' },
                    { kind: 'block', type: 'text_length', inputs: {
                        VALUE: { shadow: { type: 'text', fields: { TEXT: 'abc' } } }
                    }},
                    { kind: 'block', type: 'text_isEmpty', inputs: {
                        VALUE: { shadow: { type: 'text' } }
                    }},
                    { kind: 'block', type: 'text_changeCase', inputs: {
                        TEXT: { shadow: { type: 'text', fields: { TEXT: 'abc' } } }
                    }},
                    { kind: 'block', type: 'text_trim', inputs: {
                        TEXT: { shadow: { type: 'text', fields: { TEXT: ' abc ' } } }
                    }},
                    { kind: 'block', type: 'text_indexOf', inputs: {
                        FIND: { shadow: { type: 'text', fields: { TEXT: 'b' } } },
                        VALUE: { shadow: { type: 'text' } }
                    }},
                    { kind: 'block', type: 'text_charAt', inputs: {
                        VALUE: { shadow: { type: 'text' } },
                        AT: { shadow: { type: 'math_number', fields: { NUM: 1 } } }
                    }}
                ]
            },

            // ---------- Listes ----------
            {
                kind: 'category',
                name: 'Listes',
                colour: C.listes,
                contents: [
                    { kind: 'block', type: 'lists_create_with' },
                    { kind: 'block', type: 'lists_repeat', inputs: {
                        NUM: { shadow: { type: 'math_number', fields: { NUM: 5 } } }
                    }},
                    { kind: 'block', type: 'lists_length' },
                    { kind: 'block', type: 'lists_isEmpty' },
                    { kind: 'block', type: 'lists_indexOf' },
                    { kind: 'block', type: 'lists_getIndex' },
                    { kind: 'block', type: 'lists_setIndex' },
                    { kind: 'block', type: 'lists_getSublist' },
                    { kind: 'block', type: 'lists_split' },
                    { kind: 'block', type: 'lists_sort' },
                    { kind: 'block', type: 'lists_reverse' },
                    { kind: 'block', type: 'math_on_list' }
                ]
            },

            // ---------- Variables (dynamique) ----------
            {
                kind: 'category',
                name: 'Variables',
                colour: C.variables,
                custom: 'VARIABLE'
            },

            // ---------- Fonctions (dynamique) ----------
            {
                kind: 'category',
                name: 'Fonctions',
                colour: C.fonctions,
                custom: 'PROCEDURE'
            }
        ]
    };
}

window.EB_BOITE = construireBoite();
window.EB_construireBoite = construireBoite;
