/* EasyBloc Galaxia — themes.js
 * Thèmes Blockly (clair, sombre, contraste élevé) et application des thèmes CSS.
 */
"use strict";

// ============================================================
// Thèmes Blockly
// ============================================================

Blockly.Themes.defineTheme('eb_clair', {
    base: Blockly.Themes.Classic,
    blockStyles: {
        'colour_blocks': { colourDominant: '#E8590C', colourSecondary: '#F08C4A', colourTertiary: '#F5B183' },
        'colour_display': { colourDominant: '#E03131', colourSecondary: '#E86A6A', colourTertiary: '#F0A0A0' },
        'colour_buttons': { colourDominant: '#495057', colourSecondary: '#6C757D', colourTertiary: '#ADB5BD' },
        'colour_sensors': { colourDominant: '#9C8F1E', colourSecondary: '#B5A83A', colourTertiary: '#CFC46A' },
        'colour_sound': { colourDominant: '#622D86', colourSecondary: '#8550A8', colourTertiary: '#A880C4' },
        'colour_radio': { colourDominant: '#1864AB', colourSecondary: '#3D82C4', colourTertiary: '#80A8D4' },
        'colour_time': { colourDominant: '#1098AD', colourSecondary: '#3DBECF', colourTertiary: '#80D8E5' },
        'colour_pins': { colourDominant: '#5C6770', colourSecondary: '#7A8891', colourTertiary: '#A8B4BC' },
        'colour_grove': { colourDominant: '#2B8A3E', colourSecondary: '#4CA85E', colourTertiary: '#80C48E' },
        'colour_network': { colourDominant: '#1864AB', colourSecondary: '#3D82C4', colourTertiary: '#80A8D4' },
        'colour_logic': { colourDominant: '#FCC419', colourSecondary: '#FDDA6A', colourTertiary: '#FDEEB0' },
        'colour_loops': { colourDominant: '#FD7E14', colourSecondary: '#FEA44D', colourTertiary: '#FECD80' },
        'colour_maths': { colourDominant: '#82C91E', colourSecondary: '#A0DB4D', colourTertiary: '#C4E880' },
        'colour_text': { colourDominant: '#5C6770', colourSecondary: '#7A8891', colourTertiary: '#A8B4BC' },
        'colour_lists': { colourDominant: '#5C6770', colourSecondary: '#7A8891', colourTertiary: '#A8B4BC' },
        'colour_variables': { colourDominant: '#995BA5', colourSecondary: '#B57FC0', colourTertiary: '#D0A8D8' },
        'colour_procedures': { colourDominant: '#995BA5', colourSecondary: '#B57FC0', colourTertiary: '#D0A8D8' }
    },
    categoryStyles: {
        'colour_categories': { colour: '#E8590C' }
    },
    componentStyles: {
        workspaceBackgroundColour: '#f5f5f5',
        toolboxBackgroundColour: '#ececec',
        toolboxForegroundColour: '#303030',
        flyoutBackgroundColour: '#f0f0f0',
        flyoutForegroundColour: '#303030',
        flyoutOpacity: 0.95,
        scrollbarColour: '#c0c0c0',
        insertionMarkerColour: '#ff5501',
        insertionMarkerOpacity: 0.3,
        cursorColour: '#ff5501',
        selectedOutlineColour: '#ff5501'
    },
    fontStyle: {
        family: "Inter, 'Segoe UI', Arial, sans-serif",
        weight: '500',
        size: 11
    }
});

Blockly.Themes.defineTheme('eb_sombre', {
    base: Blockly.Themes.Classic,
    blockStyles: {
        'colour_blocks': { colourDominant: '#E8590C', colourSecondary: '#F08C4A', colourTertiary: '#F5B183' },
        'colour_display': { colourDominant: '#E03131', colourSecondary: '#E86A6A', colourTertiary: '#F0A0A0' },
        'colour_buttons': { colourDominant: '#495057', colourSecondary: '#6C757D', colourTertiary: '#ADB5BD' },
        'colour_sensors': { colourDominant: '#9C8F1E', colourSecondary: '#B5A83A', colourTertiary: '#CFC46A' },
        'colour_sound': { colourDominant: '#622D86', colourSecondary: '#8550A8', colourTertiary: '#A880C4' },
        'colour_radio': { colourDominant: '#1864AB', colourSecondary: '#3D82C4', colourTertiary: '#80A8D4' },
        'colour_time': { colourDominant: '#1098AD', colourSecondary: '#3DBECF', colourTertiary: '#80D8E5' },
        'colour_pins': { colourDominant: '#5C6770', colourSecondary: '#7A8891', colourTertiary: '#A8B4BC' },
        'colour_grove': { colourDominant: '#2B8A3E', colourSecondary: '#4CA85E', colourTertiary: '#80C48E' },
        'colour_network': { colourDominant: '#1864AB', colourSecondary: '#3D82C4', colourTertiary: '#80A8D4' },
        'colour_logic': { colourDominant: '#FCC419', colourSecondary: '#FDDA6A', colourTertiary: '#FDEEB0' },
        'colour_loops': { colourDominant: '#FD7E14', colourSecondary: '#FEA44D', colourTertiary: '#FECD80' },
        'colour_maths': { colourDominant: '#82C91E', colourSecondary: '#A0DB4D', colourTertiary: '#C4E880' },
        'colour_text': { colourDominant: '#5C6770', colourSecondary: '#7A8891', colourTertiary: '#A8B4BC' },
        'colour_lists': { colourDominant: '#5C6770', colourSecondary: '#7A8891', colourTertiary: '#A8B4BC' },
        'colour_variables': { colourDominant: '#995BA5', colourSecondary: '#B57FC0', colourTertiary: '#D0A8D8' },
        'colour_procedures': { colourDominant: '#995BA5', colourSecondary: '#B57FC0', colourTertiary: '#D0A8D8' }
    },
    categoryStyles: {
        'colour_categories': { colour: '#E8590C' }
    },
    componentStyles: {
        workspaceBackgroundColour: '#1e1e1e',
        toolboxBackgroundColour: '#303030',
        toolboxForegroundColour: '#ececec',
        flyoutBackgroundColour: '#252526',
        flyoutForegroundColour: '#ececec',
        flyoutOpacity: 0.95,
        scrollbarColour: '#505050',
        insertionMarkerColour: '#ff5501',
        insertionMarkerOpacity: 0.3,
        cursorColour: '#ff5501',
        selectedOutlineColour: '#ff5501'
    },
    fontStyle: {
        family: "Inter, 'Segoe UI', Arial, sans-serif",
        weight: '500',
        size: 11
    }
});

Blockly.Themes.defineTheme('eb_contraste', {
    base: Blockly.Themes.Classic,
    blockStyles: {
        'colour_blocks': { colourDominant: '#E8590C', colourSecondary: '#F08C4A', colourTertiary: '#000000' },
        'colour_display': { colourDominant: '#E03131', colourSecondary: '#E86A6A', colourTertiary: '#000000' },
        'colour_buttons': { colourDominant: '#495057', colourSecondary: '#6C757D', colourTertiary: '#000000' },
        'colour_sensors': { colourDominant: '#9C8F1E', colourSecondary: '#B5A83A', colourTertiary: '#000000' },
        'colour_sound': { colourDominant: '#622D86', colourSecondary: '#8550A8', colourTertiary: '#000000' },
        'colour_radio': { colourDominant: '#1864AB', colourSecondary: '#3D82C4', colourTertiary: '#000000' },
        'colour_time': { colourDominant: '#1098AD', colourSecondary: '#3DBECF', colourTertiary: '#000000' },
        'colour_pins': { colourDominant: '#5C6770', colourSecondary: '#7A8891', colourTertiary: '#000000' },
        'colour_grove': { colourDominant: '#2B8A3E', colourSecondary: '#4CA85E', colourTertiary: '#000000' },
        'colour_network': { colourDominant: '#1864AB', colourSecondary: '#3D82C4', colourTertiary: '#000000' },
        'colour_logic': { colourDominant: '#FCC419', colourSecondary: '#FDDA6A', colourTertiary: '#000000' },
        'colour_loops': { colourDominant: '#FD7E14', colourSecondary: '#FEA44D', colourTertiary: '#000000' },
        'colour_maths': { colourDominant: '#82C91E', colourSecondary: '#A0DB4D', colourTertiary: '#000000' },
        'colour_text': { colourDominant: '#5C6770', colourSecondary: '#7A8891', colourTertiary: '#000000' },
        'colour_lists': { colourDominant: '#5C6770', colourSecondary: '#7A8891', colourTertiary: '#000000' },
        'colour_variables': { colourDominant: '#995BA5', colourSecondary: '#B57FC0', colourTertiary: '#000000' },
        'colour_procedures': { colourDominant: '#995BA5', colourSecondary: '#B57FC0', colourTertiary: '#000000' }
    },
    categoryStyles: {
        'colour_categories': { colour: '#000000' }
    },
    componentStyles: {
        workspaceBackgroundColour: '#000000',
        toolboxBackgroundColour: '#000000',
        toolboxForegroundColour: '#ffffff',
        flyoutBackgroundColour: '#000000',
        flyoutForegroundColour: '#ffffff',
        flyoutOpacity: 1,
        scrollbarColour: '#ffffff',
        insertionMarkerColour: '#ffffff',
        insertionMarkerOpacity: 0.5,
        cursorColour: '#ffffff',
        selectedOutlineColour: '#ffffff'
    },
    fontStyle: {
        family: "Inter, 'Segoe UI', Arial, sans-serif",
        weight: '700',
        size: 12
    }
});

// ============================================================
// Application des thèmes
// ============================================================

window.EB_themes = {
    // Applique le thème Blockly selon les préférences sauvegardées
    appliquer: function(ws) {
        if (!ws) return;
        var theme = 'eb_clair';
        var contraste = 'normal';
        try {
            theme = localStorage.getItem('eb_theme') || 'light';
            contraste = localStorage.getItem('eb_contraste') || 'normal';
        } catch (e) {}

        if (contraste === 'high') {
            ws.setTheme(Blockly.Themes.getByName('eb_contraste'));
        } else if (theme === 'dark') {
            ws.setTheme(Blockly.Themes.getByName('eb_sombre'));
        } else {
            ws.setTheme(Blockly.Themes.getByName('eb_clair'));
        }
    },

    // Change le thème CSS de la page
    changerTheme: function(nouveauTheme) {
        try {
            localStorage.setItem('eb_theme', nouveauTheme);
        } catch (e) {}
        document.documentElement.setAttribute('data-theme', nouveauTheme);
        if (nouveauTheme !== 'dark') {
            // Le thème clair annule la saison
            try { localStorage.setItem('eb_saison', 'aucune'); } catch (e) {}
            document.documentElement.setAttribute('data-saison', 'aucune');
        }
        if (window.EBApp.workspace) this.appliquer(window.EBApp.workspace);
    },

    // Change le contraste
    changerContraste: function(niveau) {
        try {
            localStorage.setItem('eb_contraste', niveau);
        } catch (e) {}
        document.documentElement.setAttribute('data-contrast', niveau);
        if (window.EBApp.workspace) this.appliquer(window.EBApp.workspace);
    },

    // Change la saison (variante du thème sombre)
    changerSaison: function(saison) {
        try {
            localStorage.setItem('eb_saison', saison);
            if (saison !== 'aucune') {
                localStorage.setItem('eb_theme', 'dark');
            }
        } catch (e) {}
        document.documentElement.setAttribute('data-saison', saison);
        if (saison !== 'aucune') {
            document.documentElement.setAttribute('data-theme', 'dark');
        }
        if (window.EBApp.workspace) this.appliquer(window.EBApp.workspace);
    }
};

// Applique le thème sauvegardé au chargement
document.addEventListener('DOMContentLoaded', function() {
    var theme = 'light', contraste = 'normal', saison = 'aucune';
    try {
        theme = localStorage.getItem('eb_theme') || 'light';
        contraste = localStorage.getItem('eb_contraste') || 'normal';
        saison = localStorage.getItem('eb_saison') || 'aucune';
    } catch (e) {}
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-contrast', contraste);
    document.documentElement.setAttribute('data-saison', saison);
});
