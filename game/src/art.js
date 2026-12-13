// Original SVG art for STEAL THEIR MOVE: layered portraits, a vault
// battlefield backdrop and card icons. Palette: obsidian + brass, crimson
// for enemy danger, turquoise for theft. No external images anywhere.
const PALETTES = {
  red:    { main: '#c22b3a', dark: '#5e0f1c', light: '#ff8f7a', glow: '#ffb03a' },
  violet: { main: '#7d3fd1', dark: '#2c0f57', light: '#c9a7ff', glow: '#8fe3ff' },
  green:  { main: '#2e9e57', dark: '#0b3d22', light: '#9dffb0', glow: '#d8ff7a' },
  orange: { main: '#e07b1f', dark: '#5e2c05', light: '#ffc79d', glow: '#ffd75e' },
  gold:   { main: '#d8a41e', dark: '#543a00', light: '#ffe9a8', glow: '#fff3b0' },
  blue:   { main: '#2b4bd8', dark: '#101f6e', light: '#a9c2ff', glow: '#ffd75e' },
};

function eyes(x, y, gap, color) {
  return `<circle cx="${x - gap}" cy="${y}" r="6" fill="${color}"/>
          <circle cx="${x + gap}" cy="${y}" r="6" fill="${color}"/>`;
}

// Each portrait is a bold silhouette a judge can read at thumbnail size.
export function portrait(kind, colorName, w = 250, h = 272) {
  const p = PALETTES[colorName] || PALETTES.red;
  const body = {
    thief: `
      <defs><linearGradient id="cloak" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#2b4bd8"/><stop offset=".55" stop-color="#16277e"/>
        <stop offset="1" stop-color="#0a1140"/></linearGradient></defs>
      <path d="M125 6 L204 92 L226 272 L24 272 L46 92 Z" fill="url(#cloak)"/>
      <path d="M125 6 L204 92 L226 272 L168 272 L152 88 Z" fill="#0d1850" opacity=".8"/>
      <path d="M62 150 L48 272 L84 272 L84 168 Z M188 150 L202 272 L166 272 L166 168 Z"
        fill="#0a1140" opacity=".55"/>
      <path d="M125 26 L178 92 Q172 158 125 170 Q78 158 72 92 Z" fill="#05081f"/>
      <path d="M125 26 L178 92 Q176 118 164 140 Q168 84 125 40 Q82 84 86 140 Q74 118 72 92 Z"
        fill="#3d5be0" opacity=".65"/>
      ${eyes(125, 104, 20, '#ffd75e')}
      <path d="M96 92 L114 98 M154 92 L136 98" stroke="#ffd75e" stroke-width="4" stroke-linecap="round"/>
      <path d="M82 138 Q125 162 168 138 L172 162 Q125 190 78 162 Z" fill="#19d3c5"/>
      <path d="M82 138 Q125 162 168 138 L170 150 Q125 176 80 150 Z" fill="#0e8a80"/>
      <circle cx="125" cy="164" r="11" fill="#ffd75e" stroke="#a87400" stroke-width="3"/>
      <path d="M125 156 L131 164 L125 172 L119 164 Z" fill="#c22b3a"/>
      <path d="M46 216 L204 216 L212 250 L38 250 Z" fill="#05081f"/>
      <rect x="110" y="218" width="30" height="30" rx="5" fill="#ffd75e" stroke="#a87400" stroke-width="3"/>
      <rect x="58" y="222" width="26" height="24" rx="6" fill="#7a4a1e"/>
      <rect x="166" y="222" width="26" height="24" rx="6" fill="#7a4a1e"/>
      <path d="M196 146 L244 196 L228 214 L184 168 Z" fill="#e8eeff"/>
      <path d="M196 146 L244 196 L236 204 L190 158 Z" fill="#9fb4e8"/>
      <rect x="182" y="140" width="22" height="10" rx="4" transform="rotate(42 193 145)" fill="#c9a227"/>
      <path d="M40 120 q10 8 0 16 q-10 8 0 16" fill="none" stroke="#19d3c5" stroke-width="4" opacity=".8"/>`,
    warden: `
      <defs><linearGradient id="wardenArmor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8e1f2e"/><stop offset=".6" stop-color="#5e0f1c"/>
        <stop offset="1" stop-color="#2e060d"/></linearGradient>
        <radialGradient id="emberCore" cx=".5" cy=".45" r=".65">
        <stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffb03a"/>
        <stop offset="1" stop-color="#c22b3a"/></radialGradient></defs>
      <path d="M84 64 Q28 44 16 2 Q58 18 78 40 Q66 30 84 30 Z" fill="#e8dcc0"/>
      <path d="M166 64 Q222 44 234 2 Q192 18 172 40 Q184 30 166 30 Z" fill="#e8dcc0"/>
      <path d="M48 272 L64 168 Q40 150 44 122 Q70 96 104 104 L146 104 Q180 96 206 122 Q210 150 186 168 L202 272 Z"
        fill="url(#wardenArmor)"/>
      <path d="M64 168 L186 168 L194 224 L56 224 Z" fill="#3d0a14"/>
      <path d="M56 224 L194 224 L202 272 L48 272 Z" fill="#241016"/>
      <path d="M84 224 L78 272 M125 224 L125 272 M166 224 L172 272" stroke="#c9a227" stroke-width="4" opacity=".7"/>
      <circle cx="58" cy="128" r="30" fill="#4a4f66"/><circle cx="192" cy="128" r="30" fill="#4a4f66"/>
      <circle cx="58" cy="128" r="30" fill="none" stroke="#c9a227" stroke-width="5"/>
      <circle cx="192" cy="128" r="30" fill="none" stroke="#c9a227" stroke-width="5"/>
      <path d="M125 18 L176 62 L168 152 L82 152 L74 62 Z" fill="#2c3044"/>
      <path d="M125 18 L176 62 L168 152 L125 152 Z" fill="#1a1d2c"/>
      <path d="M82 62 L168 62 L164 84 L86 84 Z" fill="#c9a227"/>
      <path d="M125 30 q14 20 0 34 q-14 -14 0 -34" fill="#ffb03a"/>
      <rect x="88" y="96" width="74" height="15" rx="7" fill="#07070f"/>
      ${eyes(125, 103, 18, '#ffb03a')}
      <path d="M104 128 L146 128 L140 146 L110 146 Z" fill="#14141f"/>
      <path d="M112 130 L116 144 M125 130 L125 146 M138 130 L134 144" stroke="#8a8fb0" stroke-width="3"/>
      <path d="M125 158 C100 190 104 216 125 242 C146 216 150 190 125 158Z" fill="url(#emberCore)"/>
      <path d="M125 190 C112 208 114 224 125 236 C136 224 138 208 125 190Z" fill="#fff8d8"/>
      <path d="M70 186 q28 14 55 4 M180 186 q-28 14 -55 4" fill="none" stroke="#ffb03a"
        stroke-width="3" opacity=".65"/>
      <path d="M44 150 q40 26 81 18 q41 8 81 -18" fill="none" stroke="#9aa3c7" stroke-width="5"
        stroke-dasharray="9 7" opacity=".8"/>`,
    knight: `
      <path d="M62 272 L80 158 L170 158 L188 272 Z" fill="${p.dark}"/>
      <path d="M80 158 L170 158 L178 216 L72 216 Z" fill="#4a4f66"/>
      <ellipse cx="125" cy="92" rx="52" ry="62" fill="#e8e4d2"/>
      <ellipse cx="103" cy="92" rx="14" ry="17" fill="#14102e"/>
      <ellipse cx="147" cy="92" rx="14" ry="17" fill="#14102e"/>
      ${eyes(125, 92, 22, p.glow)}
      <path d="M125 108 L116 128 L134 128 Z" fill="#14102e"/>
      <path d="M96 142 L154 142 L150 162 L100 162 Z" fill="#cfc9ae"/>
      <path d="M108 142 L108 162 M125 142 L125 162 M142 142 L142 162" stroke="#14102e" stroke-width="4"/>
      <path d="M125 18 L150 44 L100 44 Z" fill="${p.main}"/>
      <path d="M186 120 L226 60 L238 70 L202 140 Z" fill="#cfd8ff"/>`,
    brute: `
      <ellipse cx="125" cy="196" rx="96" ry="82" fill="${p.dark}"/>
      <ellipse cx="125" cy="168" rx="82" ry="70" fill="${p.main}"/>
      <circle cx="70" cy="118" r="30" fill="${p.main}"/><circle cx="182" cy="112" r="34" fill="${p.main}"/>
      <circle cx="126" cy="92" r="36" fill="${p.main}"/>
      ${eyes(125, 150, 26, '#fff3b0')}
      <path d="M86 196 Q125 222 164 196 L158 218 Q125 236 92 218 Z" fill="#0b3d22"/>
      <path d="M100 202 L108 202 L104 216 Z M142 202 L150 202 L146 216 Z" fill="#fff7e0"/>
      <circle cx="66" cy="176" r="9" fill="${p.glow}"/><circle cx="190" cy="186" r="8" fill="${p.glow}"/>
      <circle cx="150" cy="104" r="7" fill="${p.light}"/>`,
    golem: `
      <path d="M58 272 L70 168 L180 168 L192 272 Z" fill="${p.dark}"/>
      <circle cx="125" cy="212" r="42" fill="${p.main}" stroke="#ffd75e" stroke-width="6"/>
      <text x="125" y="228" font-size="42" font-weight="bold" fill="#fff3b0" text-anchor="middle">G</text>
      <rect x="76" y="66" width="98" height="96" rx="18" fill="${p.main}"/>
      <rect x="76" y="66" width="98" height="26" rx="13" fill="#ffd75e"/>
      ${eyes(125, 118, 24, '#fff3b0')}
      <rect x="98" y="138" width="54" height="10" rx="5" fill="${p.dark}"/>
      <circle cx="52" cy="196" r="26" fill="${p.main}" stroke="#ffd75e" stroke-width="5"/>
      <circle cx="198" cy="196" r="26" fill="${p.main}" stroke="#ffd75e" stroke-width="5"/>`,
    acolyte: `
      <path d="M125 14 L198 110 L216 272 L34 272 L52 110 Z" fill="${p.dark}"/>
      <path d="M125 14 L198 110 L216 272 L168 272 L156 104 Z" fill="${p.main}"/>
      <ellipse cx="125" cy="108" rx="44" ry="52" fill="#0d2436"/>
      ${eyes(125, 102, 18, p.glow)}
      <path d="M40 236 Q72 212 104 236 T168 236 T232 236 L232 272 L40 272 Z" fill="#1d6f9e" opacity=".85"/>
      <path d="M52 252 Q84 232 116 252 T180 252 T232 252 L232 272 L52 272 Z" fill="#2b9fd8" opacity=".8"/>
      <circle cx="196" cy="150" r="17" fill="none" stroke="${p.glow}" stroke-width="6"/>`,
    sentinel: `
      <rect x="48" y="58" width="154" height="214" rx="20" fill="${p.dark}"/>
      <rect x="62" y="72" width="126" height="186" rx="14" fill="${p.main}"/>
      <circle cx="125" cy="150" r="52" fill="none" stroke="#ffd75e" stroke-width="10"/>
      <circle cx="125" cy="150" r="14" fill="#ffd75e"/>
      <path d="M125 98 L125 202 M73 150 L177 150" stroke="#ffd75e" stroke-width="8"/>
      ${eyes(125, 96, 20, '#fff3b0')}
      <path d="M84 40 L125 8 L166 40 L158 62 L92 62 Z" fill="#ffd75e"/>`,
    executioner: `
      <path d="M66 272 L84 156 L166 156 L184 272 Z" fill="#241016"/>
      <path d="M84 156 L166 156 L174 220 L76 220 Z" fill="${p.main}"/>
      <ellipse cx="125" cy="94" rx="50" ry="60" fill="#191024"/>
      <path d="M75 80 Q125 30 175 80 L175 62 Q125 6 75 62 Z" fill="${p.dark}"/>
      ${eyes(125, 92, 19, '#ff5c5c')}
      <path d="M196 40 L206 210" stroke="#8a5a2b" stroke-width="11"/>
      <path d="M206 36 Q252 66 238 122 Q216 96 204 104 Z" fill="#cfd8ff"/>`,
    king: `
      <defs><linearGradient id="kingCape" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8e1f3a"/><stop offset="1" stop-color="#3d0a1c"/></linearGradient>
        <linearGradient id="kingGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe97a"/><stop offset=".6" stop-color="#d8a41e"/>
        <stop offset="1" stop-color="#8a5f00"/></linearGradient></defs>
      <path d="M30 272 L52 140 Q125 108 198 140 L220 272 Z" fill="url(#kingCape)"/>
      <path d="M52 140 Q125 108 198 140 L204 176 Q125 142 46 176 Z" fill="#f3ead2"/>
      <circle cx="78" cy="152" r="5" fill="#2c2c3a"/><circle cx="125" cy="142" r="5" fill="#2c2c3a"/>
      <circle cx="172" cy="152" r="5" fill="#2c2c3a"/>
      <path d="M70 272 L82 176 L168 176 L180 272 Z" fill="#4a3200"/>
      <path d="M82 176 L168 176 L174 226 L76 226 Z" fill="url(#kingGold)"/>
      <path d="M76 226 L174 226 L180 272 L70 272 Z" fill="#6b1d3a"/>
      <ellipse cx="125" cy="116" rx="52" ry="58" fill="#e8c39a"/>
      <ellipse cx="125" cy="116" rx="52" ry="58" fill="none" stroke="#b98a5e" stroke-width="3"/>
      <path d="M78 128 Q74 186 104 206 L146 206 Q176 186 172 128 Q160 168 125 172 Q90 168 78 128Z"
        fill="#f3ead2"/>
      <path d="M70 82 L52 8 L96 46 L125 2 L154 46 L198 8 L180 82 Z" fill="url(#kingGold)"
        stroke="#a87400" stroke-width="4" stroke-linejoin="round"/>
      <rect x="68" y="74" width="114" height="18" rx="6" fill="url(#kingGold)" stroke="#a87400" stroke-width="3"/>
      <circle cx="125" cy="52" r="11" fill="#c22b3a" stroke="#7e1424" stroke-width="3"/>
      <circle cx="88" cy="60" r="7" fill="#19d3c5"/><circle cx="162" cy="60" r="7" fill="#19d3c5"/>
      <path d="M92 104 L116 110 M158 104 L134 110" stroke="#5e4632" stroke-width="6" stroke-linecap="round"/>
      ${eyes(125, 118, 20, '#2c1c00')}
      <path d="M100 146 Q125 136 150 146 Q142 160 125 158 Q108 160 100 146Z" fill="#e2d4b8"/>
      <circle cx="125" cy="202" r="27" fill="url(#kingGold)" stroke="#a87400" stroke-width="5"/>
      <path d="M108 210 L112 192 L121 202 L125 190 L129 202 L138 192 L142 210 Z" fill="#6b4e00"/>
      <path d="M206 272 L214 150" stroke="#8a5f00" stroke-width="9" stroke-linecap="round"/>
      <circle cx="216" cy="136" r="17" fill="url(#kingGold)" stroke="#a87400" stroke-width="4"/>
      <circle cx="216" cy="136" r="7" fill="#c22b3a"/>
      <path d="M18 272 q14 -26 34 -10 q20 -16 30 10 Z M168 272 q14 -26 34 -10 q20 -16 30 10 Z"
        fill="#ffd75e" opacity=".85"/>`,
  };
  return `<svg width="${w}" height="${h}" viewBox="0 0 250 272">${body[kind] || body.warden}</svg>`;
}

// The Gilded Vault itself: obsidian arches, brass columns, hanging
// chains, crimson banners and a coin-strewn floor behind every fight.
export function backdrop() {
  const arch = (x, w, h, op) => `
    <path d="M${x} 452 L${x} ${452 - h} Q${x + w / 2} ${452 - h - 90} ${x + w} ${452 - h}
      L${x + w} 452" fill="none" stroke="#c9a227" stroke-width="7" opacity="${op}"/>
    <path d="M${x + 16} 452 L${x + 16} ${452 - h + 6} Q${x + w / 2} ${452 - h - 66}
      ${x + w - 16} ${452 - h + 6} L${x + w - 16} 452" fill="rgba(20,16,52,.55)"
      stroke="#5a4a14" stroke-width="3" opacity="${op}"/>`;
  const banner = (x, glyph) => `
    <path d="M${x} 0 L${x + 52} 0 L${x + 52} 128 L${x + 26} 100 L${x} 128 Z" fill="#5e0f1c" opacity=".55"/>
    <path d="M${x} 0 L${x + 52} 0 L${x + 52} 128 L${x + 26} 100 L${x} 128 Z" fill="none"
      stroke="#c9a227" stroke-width="2.5" opacity=".6"/>
    <text x="${x + 26}" y="66" font-size="34" fill="#ffd75e" text-anchor="middle" opacity=".7">${glyph}</text>`;
  const chain = (x, len) => `<path d="M${x} 0 L${x} ${len}" stroke="#9aa3c7" stroke-width="5"
    stroke-dasharray="10 8" opacity=".55"/><circle cx="${x}" cy="${len + 12}" r="11" fill="none"
    stroke="#9aa3c7" stroke-width="5" opacity=".55"/>`;
  const coins = [180, 320, 470, 610, 760, 905, 1050].map((x, i) =>
    `<ellipse cx="${x}" cy="${438 + (i % 3) * 5}" rx="34" ry="8" fill="#d8a41e" opacity=".35"/>`).join('');
  return `<svg class="backdrop" viewBox="0 0 1280 452" preserveAspectRatio="none" aria-hidden="true">
    ${arch(300, 680, 300, .5)}${arch(430, 420, 240, .65)}
    ${banner(6, '♛')}${banner(1222, '✦')}
    ${chain(392, 120)}${chain(888, 96)}${chain(640, 64)}
    <ellipse cx="640" cy="444" rx="560" ry="26" fill="rgba(0,0,0,.5)"/>
    <ellipse cx="640" cy="440" rx="430" ry="18" fill="none" stroke="#c9a227" stroke-width="3" opacity=".4"/>
    ${coins}</svg>`;
}

// Simple bold card icons (stroke style, readable small).
const ICON_PATHS = {
  sword: '<path d="M14 50 L44 20 M44 20 L50 8 L46 26 M18 40 L26 48" />',
  shield: '<path d="M32 8 L50 14 L50 30 Q50 48 32 56 Q14 48 14 30 L14 14 Z" />',
  feather: '<path d="M46 10 Q20 16 16 44 L12 54 L22 48 Q50 40 46 10 M18 46 Q30 30 44 16" />',
  lunge: '<path d="M8 44 L40 16 M40 16 L52 12 L46 24 M10 54 L34 34" />',
  smoke: '<circle cx="24" cy="38" r="12"/><circle cx="40" cy="30" r="14"/><circle cx="32" cy="46" r="11"/>',
  axe: '<path d="M20 54 L42 14 M42 12 Q56 20 50 36 Q42 28 34 30" />',
  daggers: '<path d="M18 52 L34 16 M34 16 L40 8 L38 20 M46 52 L30 16 M30 16 L24 8 L26 20" />',
  vial: '<path d="M27 8 L37 8 L37 20 L46 40 Q48 54 32 54 Q16 54 18 40 L27 20 Z M21 40 L43 40" />',
  dust: '<circle cx="20" cy="22" r="3"/><circle cx="34" cy="16" r="3"/><circle cx="44" cy="28" r="3"/><circle cx="26" cy="36" r="3"/><circle cx="40" cy="44" r="3"/><circle cx="18" cy="48" r="3"/>',
  banner: '<path d="M18 6 L18 58 M18 10 L50 16 L18 28" />',
  wall: '<path d="M10 22 L54 22 L54 52 L10 52 Z M10 37 L54 37 M25 22 L25 37 M40 37 L40 52 M40 22 L40 37 M25 37 L25 52" />',
  cards: '<rect x="12" y="16" width="26" height="36" rx="4" transform="rotate(-10 25 34)"/><rect x="28" y="12" width="26" height="36" rx="4" transform="rotate(10 41 30)"/>',
  bolt: '<path d="M36 6 L16 36 L30 36 L26 58 L48 26 L34 26 Z" />',
  drop: '<path d="M32 8 Q48 30 48 40 Q48 54 32 54 Q16 54 16 40 Q16 30 32 8" />',
  spikes: '<path d="M12 52 L20 26 L28 52 M28 52 L36 22 L44 52 M44 52 L50 32 L54 52" />',
  guillotine: '<path d="M16 58 L16 8 M48 58 L48 8 M16 12 L48 12 M20 16 L44 30 L44 16 Z M24 52 L40 52" />',
  coin: '<circle cx="32" cy="32" r="20"/><path d="M32 20 L32 44 M25 26 Q32 21 39 26 Q32 32 25 38 Q32 43 39 38" />',
  mirror: '<ellipse cx="32" cy="26" rx="16" ry="20"/><path d="M32 46 L32 58 M24 58 L40 58" />',
  crown: '<path d="M10 46 L14 20 L26 34 L32 14 L38 34 L50 20 L54 46 Z M12 52 L52 52" />',
  wind: '<path d="M8 24 Q34 16 44 24 Q52 32 42 38 M8 40 Q28 34 36 40 Q42 46 34 50" />',
  whirl: '<path d="M32 10 A22 22 0 1 1 10 32 M10 32 L6 20 M10 32 L22 30" />',
  flame: '<path d="M32 6 Q46 24 46 38 Q46 54 32 54 Q18 54 18 38 Q18 26 26 18 Q26 28 32 30 Q30 16 32 6" />',
  inferno: '<path d="M32 4 Q50 22 50 40 Q50 56 32 56 Q14 56 14 40 Q14 24 24 14 Q24 28 32 30 Q28 14 32 4 M32 34 Q40 42 38 50 Q32 55 26 50 Q24 42 32 34" />',
  skull: '<ellipse cx="32" cy="28" rx="17" ry="19"/><circle cx="25" cy="28" r="4"/><circle cx="39" cy="28" r="4"/><path d="M24 46 L40 46 L40 54 L24 54 Z M29 46 L29 54 M35 46 L35 54" />',
  fist: '<path d="M18 30 L18 52 L46 52 L46 30 M18 30 Q14 16 26 16 L26 26 M26 16 Q34 12 38 18 L38 26 M38 18 Q48 18 46 30" />',
  spore: '<circle cx="32" cy="32" r="10"/><circle cx="14" cy="18" r="5"/><circle cx="50" cy="16" r="6"/><circle cx="52" cy="46" r="5"/><circle cx="14" cy="48" r="6"/>',
  leaf: '<path d="M50 10 Q16 14 14 46 Q14 52 20 50 Q50 46 50 10 M16 50 Q30 32 46 16" />',
  hex: '<path d="M32 8 L52 20 L52 44 L32 56 L12 44 L12 20 Z M32 22 L42 38 L22 38 Z" />',
  wave: '<path d="M6 26 Q18 14 30 26 T54 26 M6 42 Q18 30 30 42 T54 42" />',
  mark: '<circle cx="32" cy="32" r="18"/><circle cx="32" cy="32" r="4"/><path d="M32 6 L32 18 M32 46 L32 58 M6 32 L18 32 M46 32 L58 32" />',
  scroll: '<path d="M18 10 L44 10 Q52 10 52 18 L52 46 Q52 54 44 54 L20 54 M18 10 Q10 10 10 18 Q10 26 18 26 L44 26" />',
};

export function icon(name, color = '#ffe9a8') {
  const path = ICON_PATHS[name] || ICON_PATHS.sword;
  return `<svg viewBox="0 0 64 64" fill="none"
    stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
}
