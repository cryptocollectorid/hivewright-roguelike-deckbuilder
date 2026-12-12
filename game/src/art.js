// Original vector art, drawn in code: the keeper and every creature of the drowned apiary.
// Each creature is an inline SVG string so it scales crisply and needs no image files.
const wing = (x, y, rx, ry, rot) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="rgba(220,240,255,.55)" stroke="rgba(255,255,255,.8)" stroke-width="2" transform="rotate(${rot} ${x} ${y})"/>`;
const eye = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1a1206"/><circle cx="${x - 2}" cy="${y - 2}" r="${r / 2.6}" fill="#fff"/>`;
const legs = (pts, color) => pts.map((p) => `<path d="${p}" stroke="${color}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('');

const CREATURES = {
  wasp: (c) => `
    ${wing(78, 52, 52, 20, -32)}${wing(126, 46, 46, 17, -14)}
    ${legs(['M70 130 L38 168', 'M92 140 L74 180', 'M122 138 L118 182'], '#3a2a08')}
    <ellipse cx="128" cy="112" rx="52" ry="40" fill="${c}"/>
    <path d="M104 76 Q96 112 104 148 M128 72 Q120 112 128 152 M152 80 Q146 112 152 144" stroke="#241a04" stroke-width="13" fill="none"/>
    <path d="M176 112 L202 122 L174 132 Z" fill="#241a04"/>
    <circle cx="62" cy="100" r="30" fill="#2b1f08"/>${eye(54, 94, 8)}
    <path d="M48 74 Q34 48 16 42 M66 72 Q60 44 44 32" stroke="#2b1f08" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  hornet: (c) => `
    ${wing(80, 44, 58, 19, -36)}${wing(132, 40, 48, 15, -10)}
    ${legs(['M72 128 L36 164', 'M96 140 L80 182', 'M126 136 L126 184'], '#2a1408')}
    <ellipse cx="132" cy="108" rx="56" ry="38" fill="${c}"/>
    <path d="M108 74 Q100 108 108 142 M136 70 Q128 108 136 146" stroke="#1c0d04" stroke-width="15" fill="none"/>
    <path d="M184 108 L214 116 L182 128 Z" fill="#1c0d04"/>
    <circle cx="58" cy="96" r="32" fill="#33160a"/>${eye(49, 90, 9)}
    <path d="M40 118 Q58 132 78 120" stroke="#ffb37a" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  aphid: (c) => `
    ${legs(['M66 138 L36 172', 'M94 148 L82 186', 'M126 146 L128 186', 'M152 134 L178 166'], '#33501c')}
    <ellipse cx="108" cy="104" rx="62" ry="52" fill="${c}"/>
    <ellipse cx="88" cy="84" rx="34" ry="24" fill="rgba(255,255,255,.28)"/>
    <path d="M70 62 Q108 44 146 62 M62 96 Q108 80 154 96 M70 132 Q108 118 146 132" stroke="rgba(30,60,20,.45)" stroke-width="7" fill="none"/>
    <circle cx="52" cy="92" r="24" fill="#4c7028"/>${eye(45, 87, 7)}
    <path d="M38 70 Q22 42 6 36 M58 68 Q52 38 38 24" stroke="#33501c" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  spider: (c) => `
    ${legs(['M70 96 L18 62', 'M64 116 L8 112', 'M68 136 L22 168', 'M84 150 L52 192',
             'M136 96 L188 62', 'M142 116 L198 112', 'M138 136 L184 168', 'M122 150 L154 192'], '#3c2a55')}
    <ellipse cx="103" cy="128" rx="46" ry="50" fill="${c}"/>
    <circle cx="103" cy="126" r="20" fill="rgba(255,255,255,.22)"/>
    <path d="M103 92 L118 126 L103 160 L88 126 Z" fill="#2c1c44"/>
    <circle cx="103" cy="74" r="28" fill="#4a3570"/>${eye(92, 70, 7)}${eye(114, 70, 7)}${eye(103, 58, 5)}
    <path d="M88 96 L94 112 M118 96 L112 112" stroke="#e8dcff" stroke-width="6" stroke-linecap="round"/>`,
  beetle: (c) => `
    ${legs(['M62 134 L28 164', 'M88 148 L72 188', 'M124 148 L126 190', 'M152 132 L184 158'], '#1e3842')}
    <path d="M38 118 Q42 48 106 44 Q170 48 174 118 Q170 162 106 166 Q42 162 38 118Z" fill="${c}"/>
    <path d="M106 46 L106 164" stroke="#16303a" stroke-width="8"/>
    <path d="M56 84 Q106 66 156 84 M50 122 Q106 104 162 122" stroke="rgba(255,255,255,.35)" stroke-width="7" fill="none"/>
    <circle cx="106" cy="40" r="24" fill="#24434f"/>${eye(95, 36, 6)}${eye(117, 36, 6)}
    <path d="M106 18 Q100 -6 78 -14 M106 18 Q114 -8 138 -14" stroke="#16303a" stroke-width="8" fill="none" stroke-linecap="round" transform="translate(0 14)"/>`,
  moth: (c) => `
    <path d="M98 92 Q20 20 12 84 Q8 142 92 128Z" fill="${c}"/>
    <path d="M112 92 Q190 20 198 84 Q202 142 118 128Z" fill="${c}"/>
    <path d="M94 124 Q34 128 30 168 Q60 192 96 152Z" fill="#a68fd0"/>
    <path d="M116 124 Q176 128 180 168 Q150 192 114 152Z" fill="#a68fd0"/>
    <circle cx="56" cy="86" r="17" fill="#3c2a5e"/><circle cx="56" cy="86" r="8" fill="#f4e9ff"/>
    <circle cx="154" cy="86" r="17" fill="#3c2a5e"/><circle cx="154" cy="86" r="8" fill="#f4e9ff"/>
    <ellipse cx="105" cy="112" rx="17" ry="52" fill="#5e4a86"/>
    <circle cx="105" cy="56" r="19" fill="#6d579c"/>${eye(98, 53, 6)}${eye(112, 53, 6)}
    <path d="M94 40 Q76 14 54 10 M116 40 Q134 14 156 10" stroke="#5e4a86" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  ant: (c) => `
    ${legs(['M76 128 L44 166', 'M98 136 L88 180', 'M122 132 L128 178'], '#571f10')}
    <ellipse cx="150" cy="112" rx="42" ry="34" fill="${c}"/>
    <path d="M132 82 Q126 112 132 142 M154 80 Q148 112 154 144" stroke="rgba(60,20,8,.55)" stroke-width="9" fill="none"/>
    <ellipse cx="96" cy="112" rx="26" ry="24" fill="#9c4526"/>
    <circle cx="52" cy="100" r="30" fill="#7c3418"/>${eye(44, 93, 8)}
    <path d="M28 116 Q8 126 4 144 M34 124 Q20 142 24 158" stroke="#571f10" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M44 72 Q34 44 16 36 M64 70 Q62 42 48 26" stroke="#571f10" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  snail: (c) => `
    <path d="M18 168 Q60 138 128 142 L186 146 Q200 168 178 176 L40 178 Q14 178 18 168Z" fill="#a8d8c8"/>
    <circle cx="104" cy="94" r="62" fill="${c}"/>
    <circle cx="104" cy="94" r="46" fill="#8fd0be"/><circle cx="104" cy="94" r="31" fill="#b8e6d8"/>
    <circle cx="104" cy="94" r="17" fill="#6bb8a8"/><circle cx="104" cy="94" r="7" fill="#eafff6"/>
    <path d="M160 142 Q176 104 168 70 M178 144 Q196 112 192 82" stroke="#a8d8c8" stroke-width="11" fill="none" stroke-linecap="round"/>
    ${eye(167, 64, 8)}${eye(191, 76, 8)}`,
  mantis: (c) => `
    ${legs(['M86 140 L52 186', 'M112 146 L106 192', 'M136 138 L162 182'], '#1e4d2c')}
    <path d="M96 66 Q150 84 172 150 Q132 138 104 104Z" fill="#6fce8c"/>
    <ellipse cx="104" cy="112" rx="24" ry="52" fill="${c}" transform="rotate(18 104 112)"/>
    <path d="M82 84 Q36 66 26 104 Q48 118 76 108Z" fill="#3d9c5c"/>
    <path d="M120 78 Q166 52 182 90 Q154 108 128 102Z" fill="#3d9c5c"/>
    <path d="M28 102 L8 138 M180 88 L198 122" stroke="#1e4d2c" stroke-width="9" stroke-linecap="round"/>
    <path d="M72 30 L132 30 L102 84Z" fill="#57bc78"/>${eye(86, 46, 10)}${eye(118, 46, 10)}
    <path d="M84 30 Q70 4 48 -2 M120 30 Q134 4 156 -2" stroke="#1e4d2c" stroke-width="6" fill="none" stroke-linecap="round" transform="translate(0 8)"/>`,
  scarab: (c) => `
    ${legs(['M56 136 L18 162', 'M84 152 L66 192', 'M128 152 L132 194', 'M156 134 L192 156'], '#4d3806')}
    <path d="M32 116 Q38 40 106 36 Q174 40 180 116 Q176 164 106 168 Q36 164 32 116Z" fill="${c}"/>
    <path d="M106 38 L106 166" stroke="#6b4d08" stroke-width="8"/>
    <path d="M52 78 Q106 58 160 78 M46 120 Q106 100 166 120" stroke="rgba(255,240,190,.6)" stroke-width="8" fill="none"/>
    <circle cx="106" cy="102" r="21" fill="#ffe9a3"/><circle cx="106" cy="102" r="11" fill="#fff7d6"/>
    <circle cx="106" cy="34" r="25" fill="#8a6508"/>${eye(94, 30, 7)}${eye(118, 30, 7)}
    <path d="M84 16 Q106 -18 128 16" stroke="#6b4d08" stroke-width="10" fill="none" stroke-linecap="round" transform="translate(0 10)"/>`,
  queen: (c) => `
    ${wing(66, 44, 66, 24, -34)}${wing(140, 36, 58, 20, -8)}
    ${legs(['M70 140 L30 182', 'M98 152 L84 196', 'M130 150 L132 198'], '#4d3806')}
    <ellipse cx="134" cy="118" rx="60" ry="48" fill="${c}"/>
    <path d="M104 76 Q94 118 104 160 M132 70 Q122 118 132 166 M160 80 Q152 118 160 156" stroke="#241a04" stroke-width="15" fill="none"/>
    <path d="M190 118 L222 130 L188 144Z" fill="#241a04"/>
    <circle cx="58" cy="102" r="36" fill="#2b1f08"/>${eye(48, 94, 10)}
    <path d="M28 66 L36 34 L52 58 L64 28 L76 58 L90 36 L92 70 Q58 82 28 66Z" fill="#ffd94d" stroke="#a87b08" stroke-width="4"/>
    <circle cx="64" cy="52" r="7" fill="#e84a6b"/>`,
};

export function creatureSvg(art, color) {
  const draw = CREATURES[art] || CREATURES.wasp;
  return `<svg viewBox="0 0 212 212" class="creature-art" aria-hidden="true">${draw(color)}</svg>`;
}

// The keeper: veiled hat, amber coat, a smoker that puffs.
export function keeperSvg() {
  return `<svg viewBox="0 0 212 212" class="creature-art keeper-art" aria-hidden="true">
    <ellipse cx="106" cy="196" rx="58" ry="12" fill="rgba(0,0,0,.35)"/>
    <path d="M70 196 L78 116 Q106 100 134 116 L142 196Z" fill="#d98a1f"/>
    <path d="M78 150 L134 150 L138 196 L74 196Z" fill="#b96f12"/>
    <rect x="98" y="112" width="16" height="84" rx="7" fill="#8a4f08"/>
    <path d="M78 124 Q44 140 38 172" stroke="#d98a1f" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M134 124 Q168 132 178 156" stroke="#d98a1f" stroke-width="20" fill="none" stroke-linecap="round"/>
    <circle cx="182" cy="164" r="17" fill="#7a7f8a"/><path d="M170 152 L194 152 L186 134 L178 134Z" fill="#565b66"/>
    <circle cx="196" cy="118" r="10" fill="rgba(230,235,240,.75)"/><circle cx="186" cy="98" r="13" fill="rgba(230,235,240,.55)"/><circle cx="198" cy="76" r="16" fill="rgba(230,235,240,.35)"/>
    <circle cx="106" cy="82" r="34" fill="#f2c894"/>
    <path d="M72 78 Q74 116 106 120 Q138 116 140 78 L140 62 L72 62Z" fill="rgba(240,248,255,.38)"/>
    ${eye(94, 82, 5)}${eye(118, 82, 5)}
    <path d="M96 100 Q106 107 116 100" stroke="#8a4f2a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="106" cy="56" rx="58" ry="15" fill="#f4e3b2"/>
    <path d="M72 56 Q76 18 106 16 Q136 18 140 56Z" fill="#f8ecc4"/>
    <rect x="72" y="46" width="68" height="11" rx="5" fill="#c97e14"/>
    <circle cx="106" cy="30" r="9" fill="#e8a91c"/><path d="M98 26 Q106 20 114 26 M98 34 Q106 40 114 34" stroke="#7a4d04" stroke-width="3" fill="none"/>
  </svg>`;
}

// Small medallion icons printed on cards, one per icon key in cards.js.
const ICONS = {
  sting: '<path d="M50 8 L62 62 L50 92 L38 62Z" fill="#fff"/><path d="M30 30 Q14 12 6 30 Q22 44 36 42Z M70 30 Q86 12 94 30 Q78 44 64 42Z" fill="rgba(255,255,255,.65)"/>',
  shield: '<path d="M50 6 L86 18 L86 48 Q86 80 50 94 Q14 80 14 48 L14 18Z" fill="#fff"/><path d="M50 20 L72 28 L72 48 Q72 70 50 80 Q28 70 28 48 L28 28Z" fill="rgba(0,0,0,.22)"/>',
  wing: '<path d="M14 78 Q20 24 88 10 Q84 66 30 84Z" fill="#fff"/><path d="M22 74 Q48 44 80 20" stroke="rgba(0,0,0,.25)" stroke-width="6" fill="none"/>',
  dance: '<circle cx="50" cy="50" r="12" fill="#fff"/><path d="M50 14 A36 36 0 1 1 14 50" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M10 32 L16 54 L36 44Z" fill="#fff"/>',
  barbs: '<path d="M28 10 L40 66 L28 92 L16 66Z M72 10 L84 66 L72 92 L60 66Z" fill="#fff"/>',
  jaw: '<path d="M16 14 Q50 34 84 14 L76 52 Q50 66 24 52Z" fill="#fff"/><path d="M28 50 L34 74 L44 56 L52 78 L60 56 L68 74 L74 50" stroke="#fff" stroke-width="8" fill="none" stroke-linejoin="round"/>',
  drop: '<path d="M50 6 Q82 44 82 64 Q82 90 50 90 Q18 90 18 64 Q18 44 50 6Z" fill="#fff"/><circle cx="38" cy="66" r="9" fill="rgba(0,0,0,.2)"/>',
  wall: '<rect x="10" y="22" width="36" height="22" rx="4" fill="#fff"/><rect x="54" y="22" width="36" height="22" rx="4" fill="#fff" opacity=".75"/><rect x="10" y="52" width="36" height="22" rx="4" fill="#fff" opacity=".75"/><rect x="54" y="52" width="36" height="22" rx="4" fill="#fff"/>',
  eye: '<path d="M6 50 Q50 8 94 50 Q50 92 6 50Z" fill="#fff"/><circle cx="50" cy="50" r="17" fill="rgba(0,0,0,.35)"/><circle cx="50" cy="50" r="8" fill="#fff"/>',
  dust: '<circle cx="30" cy="34" r="13" fill="#fff"/><circle cx="62" cy="24" r="9" fill="#fff" opacity=".7"/><circle cx="74" cy="56" r="15" fill="#fff" opacity=".85"/><circle cx="40" cy="70" r="10" fill="#fff" opacity=".6"/><circle cx="58" cy="82" r="6" fill="#fff"/>',
  jar: '<path d="M32 22 L68 22 L76 40 L76 84 Q76 92 66 92 L34 92 Q24 92 24 84 L24 40Z" fill="#fff"/><rect x="28" y="8" width="44" height="14" rx="5" fill="#fff" opacity=".8"/><path d="M24 56 Q50 44 76 56 L76 84 Q76 92 66 92 L34 92 Q24 92 24 84Z" fill="rgba(0,0,0,.2)"/>',
  crown: '<path d="M12 78 L18 30 L40 56 L50 22 L60 56 L82 30 L88 78Z" fill="#fff"/><rect x="12" y="78" width="76" height="12" rx="5" fill="#fff" opacity=".8"/>',
  thorn: '<path d="M50 94 Q44 50 50 8 Q56 50 50 94Z" fill="#fff"/><path d="M50 60 Q26 52 14 30 Q38 32 50 48 M50 44 Q74 36 86 14 Q62 16 50 32" fill="#fff" opacity=".8"/>',
  heart: '<path d="M50 90 Q10 58 12 32 Q14 12 34 12 Q46 12 50 26 Q54 12 66 12 Q86 12 88 32 Q90 58 50 90Z" fill="#fff"/>',
  swarm: '<circle cx="28" cy="30" r="13" fill="#fff"/><circle cx="66" cy="22" r="11" fill="#fff" opacity=".85"/><circle cx="80" cy="54" r="14" fill="#fff"/><circle cx="44" cy="62" r="12" fill="#fff" opacity=".8"/><circle cx="24" cy="78" r="9" fill="#fff" opacity=".65"/><path d="M18 24 L28 30 L18 36 M56 16 L66 22 L56 28 M68 46 L80 54 L68 62" stroke="rgba(0,0,0,.3)" stroke-width="5" fill="none"/>',
};
export function cardIconSvg(icon) {
  return `<svg viewBox="0 0 100 100" class="card-icon" aria-hidden="true">${ICONS[icon] || ICONS.sting}</svg>`;
}
