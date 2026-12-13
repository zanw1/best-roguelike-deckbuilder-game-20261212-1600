// Original SVG art for STEAL THEIR MOVE: enemy portraits and card icons,
// drawn from simple shapes. No external images anywhere in the game.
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
      <path d="M125 18 L196 96 L214 272 L36 272 L54 96 Z" fill="#1a2f96"/>
      <path d="M125 18 L196 96 L214 272 L160 272 L150 92 Z" fill="#101f6e"/>
      <ellipse cx="125" cy="104" rx="47" ry="54" fill="#0a0f3d"/>
      ${eyes(125, 100, 19, '#ffd75e')}
      <path d="M88 140 Q125 158 162 140 L162 156 Q125 176 88 156 Z" fill="#c22b3a"/>
      <path d="M52 210 L198 210 L206 244 L44 244 Z" fill="#0a0f3d"/>
      <rect x="112" y="212" width="26" height="30" rx="4" fill="#ffd75e"/>
      <path d="M196 150 L238 196 L224 210 L186 172 Z" fill="#cfd8ff"/>`,
    warden: `
      <path d="M60 272 L76 150 L174 150 L190 272 Z" fill="${p.dark}"/>
      <path d="M76 150 L174 150 L182 210 L68 210 Z" fill="${p.main}"/>
      <path d="M125 22 L172 66 L166 148 L84 148 L78 66 Z" fill="#3a3f52"/>
      <path d="M84 60 L30 8 L52 86 Z" fill="${p.light}"/>
      <path d="M166 60 L220 8 L198 86 Z" fill="${p.light}"/>
      <rect x="92" y="92" width="66" height="13" rx="6" fill="#0d0d18"/>
      ${eyes(125, 98, 17, p.glow)}
      <path d="M125 150 C104 182 108 206 125 232 C142 206 146 182 125 150Z" fill="${p.glow}"/>
      <path d="M125 182 C114 200 116 214 125 226 C134 214 136 200 125 182Z" fill="#fff3b0"/>`,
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
      <path d="M44 272 L66 158 L184 158 L206 272 Z" fill="${p.dark}"/>
      <path d="M66 158 L184 158 L194 226 L56 226 Z" fill="#6b1d3a"/>
      <ellipse cx="125" cy="112" rx="50" ry="56" fill="#e8c39a"/>
      <path d="M76 78 L64 18 L102 52 L125 8 L148 52 L186 18 L174 78 Z" fill="#ffd75e"
        stroke="#a87400" stroke-width="4"/>
      <circle cx="125" cy="58" r="9" fill="#c22b3a"/>
      ${eyes(125, 108, 20, '#3a2600')}
      <path d="M96 146 Q125 132 154 146 L148 168 Q125 156 102 168 Z" fill="#f3ead2"/>
      <circle cx="125" cy="196" r="24" fill="#ffd75e" stroke="#a87400" stroke-width="5"/>
      <text x="125" y="206" font-size="26" font-weight="bold" fill="#6b4e00" text-anchor="middle">K</text>
      <path d="M30 272 L44 168 L60 272 Z M190 272 L206 168 L220 272 Z" fill="#ffd75e" opacity=".75"/>`,
  };
  return `<svg width="${w}" height="${h}" viewBox="0 0 250 272">${body[kind] || body.warden}</svg>`;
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
