(function () {
  'use strict';

  const ROSTER_107 = [
    { id: 'octa', name: 'Octa' },
    { id: 'cacatua', name: 'Cacatua' },
    { id: 'franchuta', name: 'Franchuta' },
    { id: 'zoto', name: 'Zoto' },
    { id: 'lux', name: 'Lux' },
    { id: 'neo', name: 'Neo' },
    { id: 'nova', name: 'Nova' }
  ];

  // Inner SVG artwork centered at (0, 0), fits cleanly inside circle radius 20
  function getAvatarArt(avatarId) {
    switch (avatarId) {
      case 'nova':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#1e293b"/>
          <circle cx="0" cy="0" r="18" fill="rgba(186, 230, 253, 0.12)"/>
          <!-- Spooky friendly ghost body -->
          <path d="M-12,15 L-12,-2 C-12,-12 -6,-16 0,-16 C6,-16 12,-12 12,-2 L12,15 L8,11 L4,15 L0,11 L-4,15 L-8,11 Z"
                fill="#f8fafc" stroke="#bae6fd" stroke-width="1.2"/>
          <!-- Ghost eyes -->
          <ellipse cx="-4.3" cy="-3" rx="2.3" ry="3.1" fill="#0f172a"/>
          <ellipse cx="4.3" cy="-3" rx="2.3" ry="3.1" fill="#0f172a"/>
          <circle cx="-3.6" cy="-4.1" r="0.8" fill="#38bdf8"/>
          <circle cx="5.0" cy="-4.1" r="0.8" fill="#38bdf8"/>
          <!-- Ghost cheeky o mouth -->
          <ellipse cx="0" cy="3.5" rx="2.2" ry="2.6" fill="#334155"/>
        `;

      case 'cacatua':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#0f172a"/>
          <!-- Big fluffy vibrant red afro -->
          <g fill="#dc2626">
            <circle cx="0" cy="-9" r="10.5"/>
            <circle cx="-9.5" cy="-5.5" r="8"/>
            <circle cx="9.5" cy="-5.5" r="8"/>
            <circle cx="-11.5" cy="1.5" r="6.5"/>
            <circle cx="11.5" cy="1.5" r="6.5"/>
            <circle cx="-5.5" cy="-12.5" r="7"/>
            <circle cx="5.5" cy="-12.5" r="7"/>
          </g>
          <!-- Afro highlights -->
          <circle cx="-4" cy="-11" r="3.5" fill="#ef4444" opacity="0.75"/>
          <circle cx="5" cy="-9" r="3" fill="#ef4444" opacity="0.65"/>
          <!-- Shoulders -->
          <path d="M-13,20 C-12,12 -7,10 0,10 C7,10 12,12 13,20 Z" fill="#0284c7"/>
          <!-- Face (dark brown skin) -->
          <circle cx="0" cy="1.5" r="9.2" fill="#6b3e26"/>
          <!-- Eyes & confident smile -->
          <circle cx="-3.4" cy="0.5" r="1.4" fill="#0f172a"/>
          <circle cx="3.4" cy="0.5" r="1.4" fill="#0f172a"/>
          <path d="M-3.8,4.6 Q0,7.8 3.8,4.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
        `;

      case 'franchuta':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#0f172a"/>
          <!-- Shoulders -->
          <path d="M-14,21 C-13,12 -7,10 0,10 C7,10 13,12 14,21 Z" fill="#0ea5e9"/>
          <path d="M-4,11 L-4,21 M4,11 L4,21" stroke="#fff" stroke-width="2" opacity="0.8"/>
          <!-- Face -->
          <ellipse cx="0" cy="1" rx="9.4" ry="10.2" fill="#f1c29b"/>
          <!-- Messi swept chestnut hair -->
          <path d="M-10,-1 C-11,-10 -5,-14 1,-13.5 C8,-13 11,-8 10,0 C8,-5 5,-6.5 1,-6.8 C-4,-7 -7.5,-4 -10,-1 Z" fill="#5c3a21"/>
          <path d="M-5,-12 C0,-14.5 7,-12 9,-7" fill="none" stroke="#7c4f2e" stroke-width="1.5" stroke-linecap="round"/>
          <!-- Full neat beard (Messi style) -->
          <path d="M-9.2,2.5 C-9,9 -5,12 0,12 C5,12 9,9 9.2,2.5 C7.5,5.5 4.5,6.8 0,6.8 C-4.5,6.8 -7.5,5.5 -9.2,2.5 Z" fill="#633d22"/>
          <!-- Mustache & calm smile -->
          <path d="M-4.2,4.4 Q0,3.2 4.2,4.4" stroke="#633d22" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          <path d="M-3,6.6 Q0,8.2 3,6.6" stroke="#f8fafc" stroke-width="1.2" fill="none" stroke-linecap="round"/>
          <!-- Eyes -->
          <circle cx="-3.5" cy="-0.4" r="1.35" fill="#1e293b"/>
          <circle cx="3.5" cy="-0.4" r="1.35" fill="#1e293b"/>
        `;

      case 'octa':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#0f172a"/>
          <!-- Shoulders -->
          <path d="M-14,21 C-13,12 -7,10 0,10 C7,10 13,12 14,21 Z" fill="#0284c7"/>
          <!-- Face -->
          <circle cx="0" cy="2.5" r="9" fill="#f3c8a5"/>
          <!-- Black wool beanie (sombrero negro de lana) -->
          <path d="M-11,-2 C-11,-12 -6,-16.5 0,-16.5 C6,-16.5 11,-12 11,-2 Z" fill="#111827" stroke="#374151" stroke-width="0.9"/>
          <!-- Knit texture lines -->
          <path d="M-5,-15 L-6,-4 M0,-16.5 L0,-4 M5,-15 L6,-4" stroke="#1f2937" stroke-width="1.1"/>
          <!-- Ribbed folded cuff of beanie -->
          <rect x="-11.5" y="-5.5" width="23" height="5" rx="2.4" fill="#1f2937" stroke="#4b5563" stroke-width="0.8"/>
          <path d="M-8,-5 L-8,-1 M-4,-5 L-4,-1 M0,-5 L0,-1 M4,-5 L4,-1 M8,-5 L8,-1" stroke="#0f172a" stroke-width="0.9"/>
          <!-- Determined eyes & smirk -->
          <circle cx="-3.4" cy="2.4" r="1.4" fill="#0f172a"/>
          <circle cx="3.4" cy="2.4" r="1.4" fill="#0f172a"/>
          <path d="M-5.5,0.2 L-1.8,0.8 M5.5,0.2 L1.8,0.8" stroke="#1e293b" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M-3,6.8 Q0.5,8.4 3.5,6.2" fill="none" stroke="#7c2d12" stroke-width="1.4" stroke-linecap="round"/>
        `;

      case 'zoto':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#0f172a"/>
          <!-- Standard blue shoulders (no special outfit) -->
          <path d="M-14,21 C-13,12 -7,10 0,10 C7,10 13,12 14,21 Z" fill="#0284c7"/>
          <!-- Face -->
          <ellipse cx="0" cy="1.5" rx="9" ry="9.8" fill="#6b3e26"/>
          <!-- Signature vibrant pink hair (short swept-back style) -->
          <path d="M-9.5,-2 C-10,-11 -5,-15 0,-15 C5,-15 10,-11 9.5,-2 C7.2,-6.2 3.8,-7.8 0,-7.8 C-3.8,-7.8 -7.2,-6.2 -9.5,-2 Z" fill="#ec4899"/>
          <path d="M-5.5,-12.5 Q0,-15.5 5.5,-12.5" fill="none" stroke="#f9a8d4" stroke-width="2" stroke-linecap="round"/>
          <path d="M-7,-9.5 Q0,-12 7,-9.5" fill="none" stroke="#f472b6" stroke-width="1.5" stroke-linecap="round"/>
          <!-- White eyebrows -->
          <path d="M-6,-2.2 Q-3.4,-3.6 -1.2,-2.2" fill="none" stroke="#f8fafc" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M1.2,-2.2 Q3.4,-3.6 6,-2.2" fill="none" stroke="#f8fafc" stroke-width="1.7" stroke-linecap="round"/>
          <!-- Eyes -->
          <circle cx="-3.5" cy="0.3" r="1.4" fill="#0f172a"/>
          <circle cx="3.5" cy="0.3" r="1.4" fill="#0f172a"/>
          <circle cx="-3.1" cy="-0.1" r="0.45" fill="#93c5fd"/>
          <circle cx="3.9" cy="-0.1" r="0.45" fill="#93c5fd"/>
          <!-- White beard & mustache (Zoto Rematch signature look) -->
          <path d="M-8.2,3.5 C-7.5,9.4 -4,11.6 0,11.6 C4,11.6 7.5,9.4 8.2,3.5 C6.5,6.4 3.6,7.6 0,7.6 C-3.6,7.6 -6.5,6.4 -8.2,3.5 Z" fill="#e2e8f0"/>
          <path d="M-4,4.8 Q0,3.2 4,4.8" fill="none" stroke="#f8fafc" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M-2.2,6.6 Q0,7.4 2.2,6.6" fill="none" stroke="#475569" stroke-width="1" stroke-linecap="round"/>
        `;

      case 'lux':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#0f172a"/>
          <!-- Glitch echo silhouette -->
          <circle cx="2.5" cy="1.5" r="9" fill="#f43f5e" opacity="0.38"/>
          <circle cx="-2.5" cy="1.5" r="9" fill="#38bdf8" opacity="0.38"/>
          <!-- Shoulders -->
          <path d="M-14,21 C-13,12 -7,10 0,10 C7,10 13,12 14,21 Z" fill="#0284c7"/>
          <!-- Face -->
          <circle cx="0" cy="1.8" r="8.8" fill="#f1c7a4"/>
          <!-- Messy dark hair -->
          <path d="M-9.5,-1 C-9.5,-10 -4,-13.5 1,-13 C7,-12.5 10,-8 9.5,-1 C6,-5 2,-6 -3,-5.5 C-6.5,-5 -8,-3 -9.5,-1 Z" fill="#1e293b"/>
          <!-- Glitch visor glasses -->
          <rect x="-7.2" y="-1.2" width="6.2" height="4" rx="1" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/>
          <rect x="1" y="-1.2" width="6.2" height="4" rx="1" fill="#0f172a" stroke="#f43f5e" stroke-width="1"/>
          <line x1="-1" y1="0.8" x2="1" y2="0.8" stroke="#cbd5e1" stroke-width="1"/>
          <!-- Mouth -->
          <path d="M-3,6.4 Q0,5.2 3,6.4" fill="none" stroke="#7c2d12" stroke-width="1.3" stroke-linecap="round"/>
          <!-- Mini red WiFi lag bars in top-right -->
          <path d="M6,-12 Q10,-15.5 14,-12" fill="none" stroke="#ef4444" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M7.8,-9.5 Q10,-11.6 12.2,-9.5" fill="none" stroke="#ef4444" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="10" cy="-7.2" r="1.2" fill="#ef4444"/>
        `;

      case 'neo':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#0f172a"/>
          <!-- Tracksuit shoulders + silver chain (villero vibe) -->
          <path d="M-14,21 C-13,12 -7,10 0,10 C7,10 13,12 14,21 Z" fill="#1e293b"/>
          <path d="M-11,13 L-9,21 M11,13 L9,21" stroke="#38bdf8" stroke-width="1.8"/>
          <path d="M-4.5,11.5 Q0,17.5 4.5,11.5" fill="none" stroke="#e2e8f0" stroke-width="1.4"/>
          <!-- Face -->
          <circle cx="0" cy="2.5" r="8.8" fill="#e6b48a"/>
          <!-- Tilted visera / gorrita villera hacia arriba -->
          <path d="M-10,-2.5 C-9,-11 -4,-14 2,-13.5 C8,-13 11,-8.5 10,-2.5 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/>
          <path d="M-11,-3 C-3,-7.5 6,-7.5 13,-4.5 C12,-1.2 4,-2 -10,-1 Z" fill="#0284c7"/>
          <!-- Cheeky smirk & eyes -->
          <circle cx="-3.3" cy="2.2" r="1.35" fill="#0f172a"/>
          <circle cx="3.3" cy="2.2" r="1.35" fill="#0f172a"/>
          <path d="M-3,6.6 Q1.2,8.4 4.2,5.6" fill="none" stroke="#5c2d16" stroke-width="1.5" stroke-linecap="round"/>
        `;

      /* ==================== ENEMIES ==================== */
      case 'nxzf':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#1a0b2e"/>
          <!-- Purple EGO aura -->
          <circle cx="0" cy="0" r="17" fill="rgba(168, 85, 247, 0.24)"/>
          <!-- Shoulders -->
          <path d="M-14,21 C-13,12 -7,10 0,10 C7,10 13,12 14,21 Z" fill="#be123c"/>
          <!-- Face -->
          <circle cx="0" cy="2" r="8.8" fill="#f3c7a4"/>
          <!-- Flashy ego hair -->
          <path d="M-10,0 L-12,-10 L-5,-8 L0,-16 L5,-9 L12,-12 L10,0 C7,-5 3,-6 0,-6 C-4,-6 -7,-4 -10,0 Z" fill="#3b0764"/>
          <!-- Glowing purple ego eyes + smug grin -->
          <path d="M-5.5,0.6 L-1.5,1.8 L-5.2,2.8 Z" fill="#c084fc"/>
          <path d="M5.5,0.6 L1.5,1.8 L5.2,2.8 Z" fill="#c084fc"/>
          <path d="M-3.5,6.4 Q0.5,8.6 4.5,5.4" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>
        `;

      case 'bluelock':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#0b132b"/>
          <!-- Anime blue-lock aura -->
          <circle cx="0" cy="0" r="17" fill="rgba(59, 130, 246, 0.22)"/>
          <!-- Blue Lock tight bodysuit collar -->
          <path d="M-14,21 C-13,12 -7,10 0,10 C7,10 13,12 14,21 Z" fill="#1e3a8a"/>
          <path d="M-4,10 L0,16 L4,10" fill="none" stroke="#38bdf8" stroke-width="1.6"/>
          <!-- Sharp anime face -->
          <path d="M-8.5,-1 C-8.5,6 -4,11 0,11.5 C4,11 8.5,6 8.5,-1 C8.5,-8 5,-11 0,-11 C-5,-11 -8.5,-8 -8.5,-1 Z" fill="#fce1c8"/>
          <!-- Spiky dark-blue anime bangs -->
          <path d="M-11,1 L-12,-8 L-7,-12 L-2,-16 L3,-14 L9,-13 L12,-6 L10,1 L7,-4 L4,-1 L0,-6 L-3,-1 L-7,-4 Z" fill="#0f172a" stroke="#1d4ed8" stroke-width="0.7"/>
          <!-- Glowing neon blue ego eyes -->
          <ellipse cx="-3.6" cy="2.2" rx="2.1" ry="1.3" fill="#0f172a"/>
          <ellipse cx="3.6" cy="2.2" rx="2.1" ry="1.3" fill="#0f172a"/>
          <circle cx="-3.6" cy="2.2" r="0.95" fill="#38bdf8"/>
          <circle cx="3.6" cy="2.2" r="0.95" fill="#38bdf8"/>
          <!-- Intense anime smirk -->
          <path d="M-2.8,7 Q0,8.2 3.2,6.2" fill="none" stroke="#334155" stroke-width="1.3" stroke-linecap="round"/>
        `;

      case 'verdura':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#052e16"/>
          <!-- Shoulders -->
          <path d="M-14,21 C-13,12 -7,10 0,10 C7,10 13,12 14,21 Z" fill="#e11d48"/>
          <!-- Broccoli/veggie fluffy green crown -->
          <g fill="#22c55e">
            <circle cx="0" cy="-9" r="7.5"/>
            <circle cx="-7.5" cy="-6" r="6"/>
            <circle cx="7.5" cy="-6" r="6"/>
          </g>
          <circle cx="-2" cy="-10" r="3" fill="#4ade80" opacity="0.7"/>
          <!-- Face -->
          <circle cx="0" cy="2.2" r="8.6" fill="#bbf7d0"/>
          <!-- Gamer headset -->
          <path d="M-10.2,1 C-10.2,-9 10.2,-9 10.2,1" fill="none" stroke="#0f172a" stroke-width="2.2"/>
          <rect x="-12" y="-1.5" width="3.5" height="7" rx="1.5" fill="#f43f5e"/>
          <rect x="8.5" y="-1.5" width="3.5" height="7" rx="1.5" fill="#f43f5e"/>
          <!-- Eyes & grin -->
          <circle cx="-3.2" cy="1.8" r="1.4" fill="#0f172a"/>
          <circle cx="3.2" cy="1.8" r="1.4" fill="#0f172a"/>
          <path d="M-3.5,5.8 Q0,8.4 3.5,5.8" fill="none" stroke="#14532d" stroke-width="1.5" stroke-linecap="round"/>
        `;

      case 'maquina':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#142611"/>
          <!-- Green/yellow heavy tractor shoulders -->
          <path d="M-15,21 C-14,11 -8,9 0,9 C8,9 14,11 15,21 Z" fill="#15803d"/>
          <rect x="-6" y="13" width="12" height="4" rx="1" fill="#facc15"/>
          <!-- Square tough face -->
          <rect x="-8.5" y="-5" width="17" height="15.5" rx="5.5" fill="#e5b88c"/>
          <!-- John-Deere-like tractor cap -->
          <path d="M-10,-4 C-10,-12 -5,-15 0,-15 C5,-15 10,-12 10,-4 Z" fill="#16a34a"/>
          <rect x="-11" y="-5.5" width="22" height="3.2" rx="1.4" fill="#facc15"/>
          <!-- Tough eyes -->
          <rect x="-5.5" y="-0.5" width="3.8" height="2" rx="0.8" fill="#0f172a"/>
          <rect x="1.7" y="-0.5" width="3.8" height="2" rx="0.8" fill="#0f172a"/>
          <line x1="-3.5" y1="6.4" x2="3.5" y2="6.4" stroke="#7c2d12" stroke-width="1.7" stroke-linecap="round"/>
        `;

      case 'elnene':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#1f1024"/>
          <!-- Hoodie -->
          <path d="M-14,21 C-13,12 -7,10 0,10 C7,10 13,12 14,21 Z" fill="#e11d48"/>
          <!-- Face -->
          <circle cx="0" cy="2" r="9" fill="#f5cca6"/>
          <!-- Messy kid hair -->
          <path d="M-9.5,-1 C-10,-10 -3,-14 2,-13 C8,-12 11,-7 9.5,-1 C6,-5 1,-6 -4,-5 Z" fill="#78350f"/>
          <!-- Red headband -->
          <rect x="-9.4" y="-4" width="18.8" height="2.8" fill="#fb7185"/>
          <!-- Cheeky eyes + tongue out -->
          <circle cx="-3.4" cy="1.8" r="1.45" fill="#0f172a"/>
          <circle cx="3.4" cy="1.8" r="1.45" fill="#0f172a"/>
          <path d="M-3.5,5.6 Q0,8.2 3.5,5.6" fill="none" stroke="#7c2d12" stroke-width="1.4" stroke-linecap="round"/>
          <ellipse cx="1.6" cy="7.3" rx="1.6" ry="1.8" fill="#fb7185"/>
        `;

      case 'nanzissmo':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#1e1b2e"/>
          <!-- Shoulders -->
          <path d="M-14,21 C-13,12 -7,10 0,10 C7,10 13,12 14,21 Z" fill="#be123c"/>
          <!-- Face -->
          <circle cx="0" cy="2" r="9" fill="#ecc09c"/>
          <!-- Slick dark hair -->
          <path d="M-9.5,-2 C-9,-10 -4,-13.5 0,-13.5 C5,-13.5 9.5,-10 9.5,-2 C6,-6 -6,-6 -9.5,-2 Z" fill="#0f172a"/>
          <!-- Cool dark shades -->
          <rect x="-7.8" y="-1.5" width="6.8" height="4.2" rx="1.2" fill="#020617" stroke="#f43f5e" stroke-width="0.8"/>
          <rect x="1" y="-1.5" width="6.8" height="4.2" rx="1.2" fill="#020617" stroke="#f43f5e" stroke-width="0.8"/>
          <line x1="-1" y1="0.4" x2="1" y2="0.4" stroke="#f43f5e" stroke-width="1"/>
          <!-- Goatee -->
          <path d="M-2.8,7.4 Q0,10.5 2.8,7.4" fill="#0f172a"/>
          <line x1="-3" y1="6.3" x2="3" y2="6.3" stroke="#5c2d16" stroke-width="1.3" stroke-linecap="round"/>
        `;

      case 'bad':
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#2a0a14"/>
          <!-- Mass-produced generic BAD clan member -->
          <path d="M-14,21 C-13,12 -7,10 0,10 C7,10 13,12 14,21 Z" fill="#9f1239"/>
          <circle cx="0" cy="1.8" r="8.8" fill="#cbd5e1"/>
          <!-- Bold BAD headband/visor -->
          <rect x="-10.5" y="-6.2" width="21" height="7" rx="2" fill="#e11d48" stroke="#fecdd3" stroke-width="0.8"/>
          <text x="0" y="-1" text-anchor="middle" fill="#fff" font-family="Chakra Petch, sans-serif" font-size="6.8" font-weight="700">BAD</text>
          <!-- Generic eyes -->
          <circle cx="-3.3" cy="3.6" r="1.3" fill="#0f172a"/>
          <circle cx="3.3" cy="3.6" r="1.3" fill="#0f172a"/>
          <line x1="-3" y1="7.4" x2="3" y2="7.4" stroke="#334155" stroke-width="1.3" stroke-linecap="round"/>
        `;

      default:
        return `
          <rect x="-22" y="-22" width="44" height="44" fill="#0f172a"/>
          <path d="M-14,21 C-13,12 -7,10 0,10 C7,10 13,12 14,21 Z" fill="#0284c7"/>
          <circle cx="0" cy="1" r="8.8" fill="#e2e8f0"/>
          <circle cx="-3.2" cy="0.5" r="1.4" fill="#0f172a"/>
          <circle cx="3.2" cy="0.5" r="1.4" fill="#0f172a"/>
          <path d="M-3.5,4.8 Q0,7.5 3.5,4.8" fill="none" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
        `;
    }
  }

  let clipCounter = 0;

  function renderStandaloneSVG(avatarId, ringColor) {
    clipCounter += 1;
    const cid = 'avclip-' + clipCounter;
    const stroke = ringColor || '#38bdf8';
    return `
      <svg viewBox="-24 -24 48 48" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id="${cid}">
            <circle cx="0" cy="0" r="20"/>
          </clipPath>
        </defs>
        <g clip-path="url(#${cid})">
          ${getAvatarArt(avatarId)}
        </g>
        <circle cx="0" cy="0" r="20" fill="none" stroke="${stroke}" stroke-width="2.6"/>
      </svg>
    `;
  }

  window.RematchAvatars = {
    ROSTER_107,
    getAvatarArt,
    renderStandaloneSVG
  };
})();
