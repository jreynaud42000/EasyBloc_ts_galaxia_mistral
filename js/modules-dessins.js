/* EasyBloc Galaxia — modules-dessins.js (module ES)
 * Dessins SVG originaux des modules Grove et cartes.
 */
"use strict";

// ============================================================
// Dessins SVG des modules (vues de dessus, style schématique)
// ============================================================

export const dessinsModules = {
    // Carte Galaxia vue de face
    galaxia: `
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
            <rect x="10" y="10" width="300" height="180" rx="12" fill="#2d2d2d" stroke="#444" stroke-width="2"/>
            <rect x="80" y="30" width="160" height="128" rx="4" fill="#0a0a0a" stroke="#333"/>
            <circle cx="270" cy="40" r="8" fill="#333"/>
            <circle cx="50" cy="160" r="12" fill="#444" stroke="#555"/>
            <circle cx="270" cy="160" r="12" fill="#444" stroke="#555"/>
            <rect x="0" y="85" width="20" height="30" rx="3" fill="#2B8A3E"/>
            <rect x="300" y="85" width="20" height="30" rx="3" fill="#2B8A3E"/>
            <text x="160" y="195" text-anchor="middle" fill="#888" font-size="10">Galaxia —Thingz</text>
        </svg>`,

    // Modules Grove génériques
    bouton: `
        <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="5" width="50" height="50" rx="8" fill="#4a90d9"/>
            <circle cx="30" cy="30" r="15" fill="#2d6db4" stroke="#1a4a8a" stroke-width="2"/>
            <text x="30" y="55" text-anchor="middle" fill="#fff" font-size="8">Bouton</text>
        </svg>`,

    led: `
        <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="5" width="50" height="50" rx="8" fill="#e05555"/>
            <circle cx="30" cy="25" r="10" fill="#ffaaaa" stroke="#cc3333" stroke-width="2"/>
            <rect x="27" y="35" width="6" height="15" fill="#888"/>
            <text x="30" y="55" text-anchor="middle" fill="#fff" font-size="8">LED</text>
        </svg>`,

    buzzer: `
        <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="5" width="50" height="50" rx="8" fill="#f0a040"/>
            <circle cx="30" cy="30" r="18" fill="#d88020" stroke="#a06010" stroke-width="2"/>
            <circle cx="30" cy="30" r="8" fill="#403020"/>
            <text x="30" y="55" text-anchor="middle" fill="#fff" font-size="8">Buzzer</text>
        </svg>`,

    ultrason: `
        <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="5" width="50" height="50" rx="8" fill="#50a0a0"/>
            <circle cx="20" cy="30" r="8" fill="#2d7070"/>
            <circle cx="40" cy="30" r="8" fill="#2d7070"/>
            <text x="30" y="55" text-anchor="middle" fill="#fff" font-size="7">Ultrason</text>
        </svg>`,

    dht: `
        <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="5" width="50" height="50" rx="8" fill="#90a050"/>
            <rect x="15" y="15" width="30" height="25" rx="3" fill="#e0e0d0" stroke="#707040"/>
            <text x="30" y="30" text-anchor="middle" fill="#404020" font-size="9">DHT</text>
            <text x="30" y="55" text-anchor="middle" fill="#fff" font-size="8">DHT11/22</text>
        </svg>`,

    lcd: `
        <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="5" width="50" height="50" rx="4" fill="#304050"/>
            <rect x="10" y="15" width="40" height="20" fill="#a0c0a0"/>
            <text x="30" y="28" text-anchor="middle" fill="#203020" font-size="8">LCD 16x2</text>
            <text x="30" y="55" text-anchor="middle" fill="#fff" font-size="7">LCD</text>
        </svg>`,

    oled: `
        <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="5" width="50" height="50" rx="4" fill="#202020"/>
            <rect x="10" y="12" width="40" height="30" fill="#101010" stroke="#404040"/>
            <text x="30" y="28" text-anchor="middle" fill="#60c060" font-size="7">OLED 0.96"</text>
            <text x="30" y="55" text-anchor="middle" fill="#fff" font-size="7">OLED</text>
        </svg>`,

    afficheur4: `
        <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="5" width="50" height="50" rx="4" fill="#402050"/>
            <rect x="10" y="20" width="40" height="15" fill="#201020"/>
            <text x="30" y="31" text-anchor="middle" fill="#ff60ff" font-size="10">8.8.8.8</text>
            <text x="30" y="55" text-anchor="middle" fill="#fff" font-size="7">4 digits</text>
        </svg>`,

    servo: `
        <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="15" width="50" height="30" rx="4" fill="#705040"/>
            <circle cx="30" cy="30" r="10" fill="#503020" stroke="#302010" stroke-width="2"/>
            <line x1="30" y1="30" x2="45" y2="20" stroke="#c0a080" stroke-width="3"/>
            <text x="30" y="55" text-anchor="middle" fill="#fff" font-size="8">Servo</text>
        </svg>`,

    neopixel: `
        <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="20" width="50" height="20" rx="3" fill="#303030"/>
            <circle cx="15" cy="30" r="4" fill="#ff4040"/>
            <circle cx="25" cy="30" r="4" fill="#40ff40"/>
            <circle cx="35" cy="30" r="4" fill="#4040ff"/>
            <circle cx="45" cy="30" r="4" fill="#ffff40"/>
            <text x="30" y="55" text-anchor="middle" fill="#fff" font-size="7">Neopixel</text>
        </svg>`,

    pir: `
        <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="5" width="50" height="50" rx="8" fill="#806040"/>
            <circle cx="30" cy="25" r="12" fill="#e0d0b0" stroke="#605030" stroke-width="2"/>
            <circle cx="30" cy="25" r="5" fill="#403020"/>
            <text x="30" y="55" text-anchor="middle" fill="#fff" font-size="8">PIR</text>
        </svg>`,

    joystick: `
        <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="5" width="50" height="50" rx="8" fill="#405080"/>
            <circle cx="30" cy="30" r="15" fill="#202838" stroke="#101828" stroke-width="2"/>
            <line x1="30" y1="30" x2="30" y2="15" stroke="#a0b0d0" stroke-width="4" stroke-linecap="round"/>
            <circle cx="30" cy="13" r="5" fill="#e04040"/>
            <text x="30" y="55" text-anchor="middle" fill="#fff" font-size="7">Joystick</text>
        </svg>`
};

// Récupère le dessin SVG d'un module par son type
export function getDessinModule(type) {
    return dessinsModules[type] || dessinsModules['led'];
}

// Liste des types de modules connus
export const typesModules = Object.keys(dessinsModules);
