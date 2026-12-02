// Drawings. Every tappable shape carries data-k (the part key); line parts get class "ln" plus a wider invisible "hit" path.
const G = '#6aa13d', G2 = '#4d8030', G3 = '#3a6524', BR = '#6b4423', EY = '#4a3318', WG = '#dfeccf';
const VIEWS = {
  body: { vb: '0 0 360 470', svg: `
    <defs><clipPath id="abd"><path d="M146,232 Q180,240 214,232 Q228,300 206,370 Q194,402 180,406 Q166,402 154,370 Q132,300 146,232 Z"/></clipPath></defs>
    <g data-k="legs">
      ${[[212,148,248,134,262,104,278,90],[216,186,258,196,286,224,302,232],[214,224,262,252,280,318,292,352]].map(l => {
        const r = l.map((v, i) => i % 2 ? v : 360 - v);
        return [l, r].map(q => `<path class="p ln" stroke="${G2}" stroke-width="5" d="M${q[0]},${q[1]} L${q[2]},${q[3]} L${q[4]},${q[5]} L${q[6]},${q[7]}"/><path class="hit" d="M${q[0]},${q[1]} L${q[2]},${q[3]} L${q[4]},${q[5]} L${q[6]},${q[7]}"/>`).join('');
      }).join('')}
    </g>
    <path class="p" data-k="abdomen" fill="${G}" d="M146,232 Q180,240 214,232 Q228,300 206,370 Q194,402 180,406 Q166,402 154,370 Q132,300 146,232 Z"/>
    <g clip-path="url(#abd)" class="deco">${[262, 292, 322, 350, 376].map(y => `<path d="M130,${y} Q180,${y + 10} 230,${y}" fill="none" stroke="${G2}" stroke-width="2"/>`).join('')}</g>
    <g data-k="spiracles">${[[152,252],[208,252],[150,280],[210,280],[151,308],[209,308],[156,336],[204,336]].map(([x, y]) => `<circle class="p" fill="${G3}" cx="${x}" cy="${y}" r="3.5"/><circle class="hitf" cx="${x}" cy="${y}" r="9"/>`).join('')}</g>
    <g data-k="cerci"><path class="p ln" stroke="${G2}" stroke-width="3.5" d="M173,400 L154,452 M187,400 L206,452"/><path class="hit" d="M173,400 L154,452 M187,400 L206,452"/></g>
    <g data-k="ovipositor"><path class="p ln" stroke="${BR}" stroke-width="5" d="M180,404 L180,458"/><path class="hit" style="stroke-width:12" d="M180,410 L180,458"/></g>
    <path class="p" data-k="hindwing" fill="${WG}" fill-opacity=".92" d="M144,204 Q84,194 28,238 Q72,266 146,224 Z"/>
    <path class="deco" fill="none" stroke="${G2}" stroke-opacity=".45" stroke-width="1" d="M144,212 L40,238 M144,216 L60,252 M140,208 L70,214"/>
    <path class="p" data-k="forewing" fill="#c9dcae" d="M146,164 Q88,138 18,176 Q40,204 146,192 Z"/>
    <path class="deco" fill="none" stroke="${G3}" stroke-opacity=".5" stroke-width="1" d="M146,172 L28,178 M146,182 L46,192 M120,168 L60,160"/>
    <path class="p" data-k="meta" fill="${G2}" d="M142,198 Q180,206 218,198 L214,232 Q180,240 146,232 Z"/>
    <path class="p" data-k="meso" fill="${G}" d="M146,158 Q180,166 214,158 L218,198 Q180,206 142,198 Z"/>
    <path class="p" data-k="scutellum" fill="${G3}" d="M166,180 L194,180 L180,202 Z"/>
    <path class="p" data-k="pronotum" fill="${G2}" d="M148,124 Q180,112 212,124 L216,158 Q180,168 144,158 Z"/>
    <g data-k="antenna"><path class="p ln" stroke="${BR}" stroke-width="3" d="M172,76 Q150,40 118,8 M188,76 Q210,40 242,8"/><path class="hit" d="M172,76 Q150,40 118,8 M188,76 Q210,40 242,8"/></g>
    <g data-k="mandibles"><path class="p" fill="${BR}" d="M168,78 Q158,62 172,56 Q172,68 178,76 Z M192,78 Q202,62 188,56 Q188,68 182,76 Z"/></g>
    <ellipse class="p" data-k="head" fill="${G}" cx="180" cy="100" rx="32" ry="28"/>
    <g data-k="eye"><ellipse class="p" fill="${EY}" cx="155" cy="98" rx="10" ry="15"/><ellipse class="p" fill="${EY}" cx="205" cy="98" rx="10" ry="15"/></g>
    <g data-k="ocelli"><circle class="hitf" cx="180" cy="93" r="13"/><circle class="p" fill="#f2e2a0" cx="180" cy="86" r="3.5"/><circle class="p" fill="#f2e2a0" cx="172" cy="96" r="3"/><circle class="p" fill="#f2e2a0" cx="188" cy="96" r="3"/></g>` },
  head: { vb: '0 0 360 390', svg: `
    <path class="deco" fill="${G}" d="M70,170 Q70,40 180,36 Q290,40 290,170 Q290,262 214,292 L146,292 Q70,262 70,170 Z"/>
    <path class="p" data-k="vertex" fill="${G2}" d="M84,112 Q100,44 180,40 Q260,44 276,112 Q232,88 180,88 Q128,88 84,112 Z"/>
    <path class="p" data-k="frons" fill="${G}" d="M138,110 Q180,96 222,110 L214,250 Q180,258 146,250 Z"/>
    <path class="p" data-k="gena" fill="#7bb34c" d="M74,196 Q86,250 142,268 L146,236 Q108,222 94,190 Z M286,196 Q274,250 218,268 L214,236 Q252,222 266,190 Z"/>
    <g data-k="eye"><ellipse class="p" fill="${EY}" cx="106" cy="160" rx="34" ry="50"/><ellipse class="p" fill="${EY}" cx="254" cy="160" rx="34" ry="50"/></g>
    <g data-k="mandibles"><path class="p" fill="${BR}" d="M148,296 Q128,322 150,346 Q168,330 168,302 Z M212,296 Q232,322 210,346 Q192,330 192,302 Z"/></g>
    <g data-k="maxpalp"><path class="p ln" stroke="${G3}" stroke-width="7" d="M136,300 L124,322 L118,344 L110,366"/><path class="p ln" stroke="${G3}" stroke-width="7" d="M224,300 L236,322 L242,344 L250,366"/><path class="hit" d="M136,300 L110,366 M224,300 L250,366"/></g>
    <g data-k="labpalp"><path class="p ln" stroke="#8cbf5a" stroke-width="6" d="M168,338 L162,358 L158,378"/><path class="p ln" stroke="#8cbf5a" stroke-width="6" d="M192,338 L198,358 L202,378"/><path class="hit" d="M168,338 L158,378 M192,338 L202,378"/></g>
    <path class="p" data-k="clypeus" fill="${G2}" d="M148,252 L212,252 L208,282 L152,282 Z"/>
    <path class="p" data-k="labrum" fill="#a7c97f" d="M152,282 L208,282 Q208,318 180,322 Q152,318 152,282 Z"/>
    <g data-k="ocelli"><circle class="hitf" cx="180" cy="122" r="14"/><circle class="hitf" cx="167" cy="100" r="9"/><circle class="hitf" cx="193" cy="100" r="9"/>
      <circle class="p" fill="#f2e2a0" cx="180" cy="124" r="6"/><circle class="p" fill="#f2e2a0" cx="167" cy="100" r="5"/><circle class="p" fill="#f2e2a0" cx="193" cy="100" r="5"/></g>
    <g data-k="scape"><path class="p ln" stroke="${BR}" stroke-width="10" d="M160,140 L142,92 M200,140 L218,92"/><path class="hit" style="stroke-width:13" d="M160,140 L144,96 M200,140 L216,96"/></g>
    <g data-k="pedicel"><path class="p ln" stroke="#8a5a30" stroke-width="8" d="M142,90 L134,72 M218,90 L226,72"/><path class="hit" style="stroke-width:14" d="M142,90 L134,72 M218,90 L226,72"/></g>
    <g data-k="flagellum"><path class="p ln" stroke="${BR}" stroke-width="4" stroke-dasharray="7 2" d="M133,69 Q110,34 72,6 M227,69 Q250,34 288,6"/><path class="hit" style="stroke-width:14" d="M130,64 Q110,34 72,6 M230,64 Q250,34 288,6"/></g>` },
  leg: { vb: '0 0 360 240', svg: `
    <path class="deco" fill="${G2}" opacity=".35" d="M0,60 L30,70 L34,150 L0,160 Z"/>
    <path class="p" data-k="coxa" fill="${G2}" d="M28,94 L62,88 L70,126 L32,132 Z"/>
    <path class="p" data-k="trochanter" fill="#7bb34c" d="M62,88 L82,96 L84,122 L70,126 Z"/>
    <path class="p" data-k="femur" fill="${G}" d="M82,96 Q150,52 212,94 L210,116 Q150,126 84,122 Z"/>
    <path class="deco" fill="none" stroke="${G3}" stroke-width="1.2" opacity=".6" d="M96,108 L196,100 M100,114 L200,108"/>
    <path class="p" data-k="tibia" fill="${G2}" d="M208,96 L288,150 L282,162 L204,114 Z"/>
    <path class="deco" fill="none" stroke="${G3}" stroke-width="2" stroke-linecap="round" d="${[0.2, 0.35, 0.5, 0.65, 0.8].map(t => { const x = 206 + 80 * t, y = 112 + 48 * t; return `M${x},${y} l4,10`; }).join(' ')}"/>
    <g data-k="spurs"><path class="p ln" stroke="${BR}" stroke-width="3" d="M282,160 L288,180 M286,158 L298,174"/><path class="hit" style="stroke-width:14" d="M282,160 L288,180 M286,158 L298,174"/></g>
    <g data-k="tarsus">${[0, 1, 2, 3, 4].map(i => { const x = 288 + i * 11, y = 156 + i * 8; return `<ellipse class="p" fill="${i % 2 ? G : '#7bb34c'}" cx="${x}" cy="${y}" rx="7" ry="5" transform="rotate(36 ${x} ${y})"/>`; }).join('')}<path class="hit" style="stroke-width:12" d="M292,160 L334,190"/></g>
    <g data-k="claws"><path class="p ln" stroke="${BR}" stroke-width="3" d="M338,190 Q354,194 352,210 M338,192 Q348,204 340,214"/><path class="hit" style="stroke-width:14" d="M338,190 L350,210"/></g>` },
};

// ----- helpers for the order drawings -----
const F = (k, fill, d, x = '') => `<path class="p" data-k="${k}" fill="${fill}" d="${d}" ${x}/>`;
const E = (k, fill, cx, cy, rx, ry, x = '') => `<ellipse class="p" data-k="${k}" fill="${fill}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${x}/>`;
const L = (k, color, w, d, hw = 16, x = '') => `<g data-k="${k}"><path class="p ln" stroke="${color}" stroke-width="${w}" d="${d}" ${x}/><path class="hit" style="stroke-width:${hw}" d="${d}"/></g>`;
const D = (d, stroke, w = 1.2, op = .55) => `<path class="deco" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round" d="${d}"/>`;
// A small part with a bigger invisible tap target around it.
const Dot = (k, fill, cx, cy, r, hr = r + 7) => `<g data-k="${k}"><circle class="hitf" cx="${cx}" cy="${cy}" r="${hr}"/><circle class="p" fill="${fill}" cx="${cx}" cy="${cy}" r="${r}"/></g>`;
// Mirror a path of absolute "x,y" points across the vertical line x = cx (for symmetric insects seen from above).
const mirror = (d, cx) => d.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (m, x, y) => `${+(2 * cx - x).toFixed(1)},${y}`);
const both = (fn, d, cx) => fn(d) + fn(mirror(d, cx));

// Cricket, side view (Orthoptera)
const CR = '#7a5634', CR2 = '#5b3f25', CR3 = '#a07648';
VIEWS.orth = { vb: '0 0 420 300', svg: `
  ${L('antenna', CR2, 2, 'M74,112 Q110,40 230,26 Q330,18 412,52', 14)}
  ${L('jumpleg', CR2, 4, 'M300,160 L252,268 L284,276', 14)}
  ${D('M290,182 l8,4 M282,200 l8,4 M274,218 l8,4 M266,236 l8,4', CR2, 2, .9)}
  ${L('legs', CR2, 4, 'M150,176 L160,222 L150,266 L172,272', 14)}
  ${F('abdomen', CR3, 'M150,148 L300,148 Q324,174 292,200 Q210,216 156,188 Z')}
  ${L('cerci', CR2, 3, 'M304,150 L384,146 M300,158 L374,178', 12)}
  ${L('ovipositor', '#3d2a18', 4, 'M298,168 L404,204', 12)}
  ${F('jumpleg', CR, 'M168,178 Q226,124 304,158 Q246,184 178,192 Z')}
  ${D('M190,176 L290,160 M200,184 L284,166', CR2, 1.2, .6)}
  ${F('tegmen', CR2, 'M146,108 L298,116 Q322,130 300,150 L152,150 Z')}
  ${D('M160,118 L292,124 M160,130 L300,136 M180,142 L296,146', CR3, 1, .7)}
  ${F('pronotum', CR, 'M96,104 Q124,96 152,104 L156,166 Q126,174 98,168 Z')}
  ${L('legs', CR2, 4, 'M112,170 L100,214 L110,262 L90,270', 14)}
  <g data-k="tympanum"><ellipse class="hitf" cx="104" cy="238" rx="9" ry="14"/><ellipse class="p" fill="#ead6b0" cx="104" cy="238" rx="3" ry="8" transform="rotate(12 104 238)"/></g>
  ${E('head', CR3, 82, 138, 30, 34)}
  ${E('eye', EY, 78, 124, 9, 12)}
  ${L('mandibles', '#3d2a18', 5, 'M58,158 L48,168', 10)}
  ${L('maxpalp', CR2, 3, 'M62,164 L52,186 L58,200', 12)}` };

// Beetle, from above (Coleoptera)
const BE = '#2e4a3c', BE2 = '#1d3127', BE3 = '#4f7a63';
VIEWS.cole = { vb: '0 0 360 440', svg: `
  ${['M218,128 L252,116 L268,86 L276,78', 'M222,190 L262,198 L282,236 L292,244', 'M220,256 L254,296 L262,346 L270,356'].map(d => both(q => L('legs', BE2, 5, q, 14), d, 180)).join('')}
  ${L('antenna', BE2, 3, 'M168,62 L148,42 L132,20 M192,62 L212,42 L228,20', 14)}
  ${E('antenna', BE2, 130, 16, 6, 9, 'transform="rotate(-35 130 16)"')}${E('antenna', BE2, 230, 16, 6, 9, 'transform="rotate(35 230 16)"')}
  ${F('mandibles', BE2, 'M166,54 Q160,36 174,30 Q172,44 178,52 Z M194,54 Q200,36 186,30 Q188,44 182,52 Z')}
  ${E('head', BE3, 180, 70, 26, 22)}
  ${E('eye', '#111', 158, 68, 6, 9)}${E('eye', '#111', 202, 68, 6, 9)}
  ${F('pronotum', BE, 'M140,88 Q180,78 220,88 Q236,118 222,146 Q180,154 138,146 Q124,118 140,88 Z')}
  ${both(d => F('elytra', BE, d), 'M178,148 L138,150 Q112,240 130,340 Q154,400 178,406 Z', 180)}
  ${both(d => D(d, BE3, 1.2, .7), 'M152,170 Q136,260 152,370 M164,168 Q152,270 166,390', 180)}
  ${L('suture', BE2, 2.5, 'M180,150 L180,404', 14)}
  ${F('scutellum', BE2, 'M170,148 L190,148 L180,166 Z')}` };

// Mantis, side view (Mantodea)
const MG = '#7cae4a', MG2 = '#5a8a33', MG3 = '#9cc86a';
VIEWS.mant = { vb: '0 0 420 300', svg: `
  ${L('antenna', MG2, 2, 'M88,92 Q120,40 170,22', 12)}
  ${L('legs', MG2, 4, 'M196,150 L206,212 L192,262 L210,268', 14)}
  ${L('legs', MG2, 4, 'M236,158 L268,218 L280,264 L298,268', 14)}
  ${F('abdomen', MG3, 'M170,136 L356,152 Q344,186 284,192 L176,162 Z')}
  ${D('M210,150 L214,170 M240,152 L246,176 M270,154 L276,182 M300,156 L306,184 M330,156 L332,178', MG2, 1.5, .7)}
  ${L('cerci', MG2, 3, 'M354,160 L384,168', 12)}
  ${F('tegmen', MG2, 'M168,116 L358,138 L354,154 L170,140 Z')}
  ${F('prothorax', MG, 'M92,102 L172,118 L172,140 L92,120 Z')}
  ${F('raptorial', MG, 'M108,116 L120,120 L104,178 L92,174 Z')}
  ${F('raptorial', MG, 'M94,176 L46,136 L54,128 L104,168 Z')}
  ${F('raptorial', MG3, 'M50,132 L80,172 L72,178 L44,138 Z')}
  ${D('M62,150 l7,-7 M72,158 l7,-7 M82,166 l7,-7', MG2, 2, .9)}
  ${F('head', MG, 'M56,96 L100,84 L94,126 Z')}
  ${E('eye', '#c8a24a', 63, 98, 9, 11)}` };

// Stink bug, from above, with a side-view inset of the beak (Hemiptera)
const SB = '#8a7a3c', SB2 = '#5e5326', SB3 = '#b3a35a';
VIEWS.hemi = { vb: '0 0 360 400', svg: `
  ${['M210,160 L244,168 L258,196', 'M214,210 L250,230 L262,268', 'M206,254 L236,294 L242,332'].map(d => both(q => L('legs', SB2, 4, q, 14), d, 180)).join('')}
  ${both(d => L('antenna', SB2, 3, d, 12), 'M168,64 L150,44 L136,30 L118,8', 180)}
  ${both(d => L('connexivum', '#e9d9a2', 7, d, 12, 'stroke-dasharray="14 8"'), 'M112,168 Q102,240 144,304', 180)}
  ${both(d => F('corium', SB, d), 'M114,150 L136,150 L172,284 L152,302 Q118,252 112,170 Z', 180)}
  ${F('membrane', '#e7e2c8', 'M152,302 L172,284 L180,292 L188,284 L208,302 Q180,344 152,302 Z')}
  ${D('M166,300 L160,324 M180,300 L180,332 M194,300 L200,324', SB2, 1, .5)}
  ${F('scutellum', SB3, 'M136,150 L224,150 L180,284 Z')}
  ${F('pronotum', SB, 'M166,92 L194,92 L252,128 L246,152 L114,152 L108,128 Z')}
  ${F('head', SB3, 'M164,58 L196,58 L192,94 L168,94 Z')}
  ${E('eye', '#3a2a18', 163, 84, 5, 6)}${E('eye', '#3a2a18', 197, 84, 5, 6)}
  <circle class="deco" cx="304" cy="62" r="52" style="fill:var(--bg);stroke:var(--line)"/>
  <text class="deco" x="304" y="26" text-anchor="middle" font-size="11" style="fill:var(--muted)">side view</text>
  <path class="deco" fill="${SB3}" d="M268,48 L312,44 L316,74 L272,76 Z"/><circle class="deco" fill="#3a2a18" cx="284" cy="54" r="4"/>
  ${L('rostrum', '#3a2a18', 4, 'M276,74 Q284,98 330,104', 12)}` };

// Wasp, side view (Hymenoptera)
const WY = '#f2c230', WB = '#2a2418', WW = '#dfe7ef';
VIEWS.hyme = { vb: '0 0 420 300', svg: `
  <defs><clipPath id="gas"><path d="M212,112 Q300,94 342,130 Q300,170 214,150 Z"/></clipPath></defs>
  ${['M112,146 L102,200 L110,250', 'M142,152 L152,206 L142,256', 'M168,150 L200,206 L214,258'].map(d => L('legs', '#c9a024', 4, d, 14)).join('')}
  ${F('hindwing', WW, 'M150,100 Q220,88 292,98 Q222,112 152,106 Z', 'fill-opacity=".85"')}
  ${F('gaster', WY, 'M212,112 Q300,94 342,130 Q300,170 214,150 Z')}
  <g clip-path="url(#gas)">${D('M248,96 Q256,130 248,166 M284,96 Q292,130 284,166 M318,100 Q324,130 318,160', WB, 9, 1)}</g>
  ${L('stinger', WB, 3, 'M340,130 L362,136', 12)}
  ${F('petiole', WB, 'M178,120 L214,124 L214,134 L178,138 Z')}
  ${F('mesosoma', WB, 'M94,98 Q140,78 182,104 L184,148 Q140,160 98,146 Z')}
  ${D('M118,100 Q140,90 162,100 M120,140 L160,142', WY, 5, 1)}
  ${F('forewing', WW, 'M118,92 Q220,38 332,66 Q240,96 140,100 Z', 'fill-opacity=".85"')}
  ${D('M130,94 Q200,64 300,66 M150,96 L250,80 M200,88 L280,74', '#8a9aa8', 1, .8)}
  <g data-k="stigma"><ellipse class="hitf" cx="222" cy="62" rx="16" ry="9"/><ellipse class="p" fill="${WB}" cx="222" cy="62" rx="10" ry="3.5" transform="rotate(-8 222 62)"/></g>
  ${E('head', WY, 70, 120, 24, 28)}
  ${E('eye', WB, 76, 112, 10, 18)}
  ${Dot('ocelli', WB, 72, 91, 2.5, 7)}
  ${F('mandibles', '#8a6a14', 'M52,136 L40,146 L54,148 Z')}
  ${L('antenna', WB, 3, 'M56,106 L62,70 L36,36 L18,32', 12)}` };

// Fly, from above (Diptera)
const FG = '#5b5f66', FG2 = '#3b3e44', FE = '#a3362a', FW = '#e3e8ee';
VIEWS.dipt = { vb: '0 0 360 330', svg: `
  ${['M206,128 L240,108 L254,78', 'M208,160 L248,180 L264,216', 'M204,190 L236,240 L248,290'].map(d => both(q => L('legs', FG2, 4, q, 14), d, 180)).join('')}
  ${both(d => F('flywing', FW, d, 'fill-opacity=".85"'), 'M152,128 Q70,116 36,196 Q70,228 162,168 Z', 180)}
  ${both(d => D(d, '#8a9aa8', 1, .8), 'M152,134 Q90,140 50,192 M156,150 Q100,170 70,212 M158,160 L110,196', 180)}
  ${F('abdomen', FG, 'M152,194 Q180,186 208,194 Q224,262 180,304 Q136,262 152,194 Z')}
  ${D('M150,226 Q180,236 210,226 M152,256 Q180,266 208,256', FG2, 3, .7)}
  ${both(d => L('haltere', FG2, 2, d, 10), 'M158,182 L146,196', 180)}${E('haltere', '#d8c37a', 144, 199, 4, 4)}${E('haltere', '#d8c37a', 216, 199, 4, 4)}
    ${F('scutum', FG, 'M148,104 Q180,94 212,104 Q224,150 206,178 L154,178 Q136,150 148,104 Z')}
  ${D('M168,110 L166,172 M180,108 L180,174 M192,110 L194,172', FG2, 3, .7)}
  ${E('calypter', '#efe9da', 142, 180, 9, 6)}${E('calypter', '#efe9da', 218, 180, 9, 6)}
  ${F('scutellum', FG2, 'M158,178 L202,178 Q196,198 180,202 Q164,198 158,178 Z')}
  ${E('head', FG2, 180, 82, 44, 26)}
  ${E('eye', FE, 153, 80, 16, 21)}${E('eye', FE, 207, 80, 16, 21)}
  ${Dot('ocelli', '#e8d48a', 180, 62, 2.5, 6)}
  ${E('antenna', FG2, 174, 56, 4, 6)}${E('antenna', FG2, 186, 56, 4, 6)}
  ${L('arista', FG2, 1.5, 'M174,51 L166,34 M186,51 L194,34', 10)}` };

// Dragonfly, from above (Odonata)
const DB = '#2a74b8', DB2 = '#1b4f80', DW = '#e6f0f7', DS = '#3a2a18';
VIEWS.odon = { vb: '0 0 400 440', svg: `
  ${both(d => F('hindwing', DW, d, 'fill-opacity=".9"'), 'M186,112 Q104,104 26,128 Q42,150 188,126 Z', 200)}
  ${both(d => F('forewing', DW, d, 'fill-opacity=".9"'), 'M186,92 Q104,70 22,84 Q24,102 186,104 Z', 200)}
  ${both(d => D(d, '#7fa3c0', 1, .9), 'M184,96 L30,88 M184,100 L40,96 M184,116 L36,130 M184,120 L60,138', 200)}
  ${[[40, 83], [46, 121], [360, 83], [354, 121]].map(([x, y]) => `<g data-k="stigma"><ellipse class="hitf" cx="${x}" cy="${y}" rx="14" ry="9"/><ellipse class="p" fill="${DS}" cx="${x}" cy="${y}" rx="8" ry="2.6"/></g>`).join('')}
  ${[[104, 79], [104, 112], [296, 79], [296, 112]].map(([x, y]) => Dot('nodus', DS, x, y, 2.5, 8)).join('')}
  ${F('abdomen', DB, 'M193,128 L207,128 L205,404 L195,404 Z')}
  ${D([160, 188, 216, 244, 272, 300, 328, 356, 384].map(y => `M193,${y} L207,${y}`).join(' '), DB2, 2, .9)}
  ${L('claspers', DS, 3, 'M196,402 L188,424 M204,402 L212,424', 12)}
  ${F('synthorax', DB2, 'M180,74 Q200,68 220,74 Q228,110 216,130 L184,130 Q172,110 180,74 Z')}
  ${D('M190,82 L188,124 M210,82 L212,124', '#9cc4e8', 3, .9)}
  ${E('head', DB2, 200, 64, 24, 20)}
  ${E('eye', '#3d8fd6', 187, 52, 14, 14)}${E('eye', '#3d8fd6', 213, 52, 14, 14)}
  ${L('antenna', DS, 1.5, 'M195,40 L190,30 M205,40 L210,30', 10)}` };

// Butterfly, from above (Lepidoptera)
const BO = '#e8892b', BK = '#1e1a16';
VIEWS.lepi = { vb: '0 0 400 330', svg: `
  ${both(d => F('hindwing', BO, d), 'M190,140 Q92,148 72,250 Q140,292 192,190 Z', 200)}
  ${both(d => F('forewing', BO, d), 'M190,96 Q120,38 28,48 Q46,150 188,142 Z', 200)}
  ${both(d => D(d, BK, 7, .95), 'M28,48 Q46,150 188,142 M72,250 Q140,292 192,190', 200)}
  ${both(d => D(d, BK, 1.6, .85), 'M188,108 L66,62 M188,118 L52,94 M188,130 L104,132 M188,160 L108,204 M188,172 L122,240 M190,182 L158,256', 200)}
  ${[120, 280].map(x => `<g data-k="eyespot"><circle class="p" fill="${BK}" cx="${x}" cy="226" r="11"/><circle class="p" fill="#f2c230" cx="${x}" cy="226" r="7"/><circle class="p" fill="${BK}" cx="${x}" cy="226" r="3"/></g>`).join('')}
  ${E('abdomen', '#2a221a', 200, 190, 8, 50)}
  ${E('thorax', '#3a2e22', 200, 112, 14, 26)}
  ${E('head', '#2a221a', 200, 78, 11, 10)}
  ${E('eye', '#6b5a3a', 192, 77, 4, 5)}${E('eye', '#6b5a3a', 208, 77, 4, 5)}
  ${L('antenna', BK, 2, 'M196,70 Q178,36 160,12 M204,70 Q222,36 240,12', 12)}
  ${E('club', BK, 159, 10, 5, 8, 'transform="rotate(-30 159 10)"')}${E('club', BK, 241, 10, 5, 8, 'transform="rotate(30 241 10)"')}
  ${L('proboscis', '#8a5a2a', 2, 'M200,67 L200,60 Q200,52 207,52 Q213,53 212,59 Q210,64 205,62', 10)}` };

// Butterfly wing veins, margins and cells (Comstock-Needham names). Right wings, body to the left.
const WF = '#f6c98f', WF2 = '#f9dcb0', WC = '#fbe8cf';
VIEWS.wing = { vb: '0 0 400 450', svg: `
  <g transform="translate(10,70)">
    ${F('hindwing', WF, 'M40,112 Q200,118 300,250 Q240,380 120,360 Q60,280 40,150 Z')}
    ${F('discal', WF2, 'M72,148 L186,176 L190,232 L80,168 Z')}
    ${D('M300,250 Q240,380 120,360 Q60,280 40,150', BK, 3, .9)}
    ${L('Sc', BK, 2, 'M44,118 Q140,130 224,170', 9)}
    ${L('R', BK, 2, 'M186,176 L294,262', 9)}
    ${L('M', BK, 2, 'M187,194 L274,296 M189,212 L234,337 M190,230 L206,352', 9)}
    ${L('Cu', BK, 2, 'M156,212 L166,362 M124,194 L132,361', 9)}
    ${L('A', BK, 2, 'M58,152 L98,326 M48,150 L70,268', 9)}
  </g>
  ${F('forewing', WF, 'M30,60 Q200,30 360,50 Q330,150 270,230 Q150,170 30,100 Z')}
  ${F('discal', WF2, 'M62,82 L192,78 L206,130 L64,98 Z')}
  ${F('cell', WC, 'M206,129 L298,189 L282,214 L172,122 Z')}
  ${L('Sc', BK, 2, 'M34,66 Q130,52 230,42', 9)}
  ${L('R', BK, 2, 'M150,80 L290,44 M176,79 L312,45 M192,79 L300,60 L346,49 M300,60 L358,57 M196,86 L354,72', 9)}
  ${L('M', BK, 2, 'M198,98 L340,110 M202,113 L322,146 M206,129 L298,189', 9)}
  ${L('Cu', BK, 2, 'M172,122 L282,214 M128,112 L272,226', 9)}
  ${L('A', BK, 2, 'M34,98 Q140,160 234,212', 9)}
  ${L('costa', BK, 4, 'M30,60 Q200,30 360,50', 14)}
  ${L('termen', BK, 4, 'M360,50 Q330,150 270,230', 14)}
  ${L('inner', BK, 4, 'M270,230 Q150,170 30,100', 14)}
  ${Dot('apex', BK, 360, 50, 5, 13)}${Dot('tornus', BK, 270, 230, 5, 13)}
  <text class="deco" x="44" y="440" font-size="12" style="fill:var(--muted)">Forewing above, hindwing below. Body would be on the left.</text>` };
