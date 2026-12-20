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
