/* Kids Market Club: the drawings.
   Every picture here is made from shapes (SVG): the character, the houses,
   the delivery truck and the scenery. */
'use strict';
(function () {
  const INK = '#2b2b2b';
  const S = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
  const S3 = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const S2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  let count = 0;

  // Make a colour darker (negative) or lighter (positive)
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const c = v => Math.max(0, Math.min(255, v + amt));
    const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  // How bright is a colour? 0 = black, 1 = white
  function lum(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  }
  const mirror = s => `<g transform="translate(120,0) scale(-1,1)">${s}</g>`;

  // ===================== The character =====================
  function avatarSVG(a, opts = {}) {
    const id = 'a' + (count++);
    const sk = a.skin, skD = shade(sk, -30);
    const hc = a.hairColor, hD = shade(hc, -34), hL = shade(hc, 55);
    const sc = a.shirtColor, scD = shade(sc, -36), scL = shade(sc, 34);
    const bc = a.bottomColor, bcD = shade(bc, -36);
    const shoe = a.shoeColor, shoeL = shade(shoe, 45);
    const ac = a.accColor, acD = shade(ac, -36), acL = shade(ac, 45);
    const longSleeve = a.shirt === 'hoodie' || a.shirt === 'jacket';
    const trim = lum(sc) > 0.75 ? scD : '#ffffff';
    // Very dark skin needs darker face lines so they still show up
    const darkSkin = lum(sk) < 0.36;
    const feat = darkSkin ? '#140a06' : INK;
    const lip = darkSkin ? '#1c0d08' : '#7a3b2e';

    const shadow = `<ellipse cx="60" cy="154" rx="31" ry="4.5" fill="#000" opacity=".13"/>`;

    // ----- Hair -----
    const FRINGE = 'M28 47 C24 22 43 12 61 12 C80 12 96 23 92 47 C90 41 87 37 83 34 C72 40 56 40 45 31 C40 35 33 40 28 47Z';
    const shine = `<path d="M38 24 Q50 15 66 17" fill="none" stroke="${hL}" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
    const strands = `<path d="M45 31 Q50 26 51 19 M83 34 Q80 27 74 22" fill="none" stroke="${hD}" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>`;
    const fringe = `<path d="${FRINGE}" fill="${hc}" ${S}/>${shine}${strands}`;
    let hairBack = '', hairFront = '';
    switch (a.hair) {
      case 'short': hairFront = fringe; break;
      case 'spiky':
        hairFront = `<path d="M28 48 L26 29 L35 33 L35 16 L46 25 L50 7 L59 21 L68 5 L72 22 L84 12 L84 30 L94 26 L92 48 C89 41 85 37 81 35 L74 40 L67 34 L60 40 L53 34 L46 39 L41 34 C35 38 31 42 28 48Z" fill="${hc}" ${S}/>
          <path d="M40 27 L46 31 M56 22 L60 28 M70 23 L72 29" fill="none" stroke="${hL}" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>`;
        break;
      case 'long':
        hairBack = `<path d="M27 46 C24 20 44 11 60 11 C78 11 96 20 93 46 L97 98 Q89 108 79 103 L41 103 Q31 108 23 98 Z" fill="${hc}" ${S}/>
          <path d="M30 60 Q28 82 30 98 M90 60 Q92 82 90 98" fill="none" stroke="${hD}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
        hairFront = fringe; break;
      case 'curly': {
        let c = '', f = '';
        for (let i = 0; i <= 12; i++) {
          const ang = Math.PI * (0.92 + (i * 1.16) / 12);
          const cx = (60 + 30 * Math.cos(ang)).toFixed(1), cy = (45 + 28 * Math.sin(ang)).toFixed(1);
          c += `<circle cx="${cx}" cy="${cy}" r="9.5" fill="${hc}" ${S}/>`;
          f += `<circle cx="${cx}" cy="${cy}" r="8.3" fill="${hc}"/>`;
        }
        hairBack = c + f;
        hairFront = `<path d="M32 44 Q33 22 60 22 Q87 22 88 44 Q84 35 76 37 Q70 30 60 36 Q50 30 44 37 Q36 35 32 44Z" fill="${hc}"/>
          <path d="M32 44 Q36 35 44 37 Q50 30 60 36 Q70 30 76 37 Q84 35 88 44" fill="none" ${S}/>
          <path d="M40 22 q4 -4 8 0 M56 16 q4 -4 8 0 M72 22 q4 -4 8 0 M48 28 q3 -3 6 0 M66 28 q3 -3 6 0" fill="none" stroke="${hL}" stroke-width="2" stroke-linecap="round" opacity=".6"/>`;
        break;
      }
      case 'ponytail':
        hairBack = `<path d="M84 26 C104 24 110 48 101 70 C99 77 91 77 92 69 C95 56 94 44 82 40Z" fill="${hc}" ${S}/>
          <path d="M97 40 Q101 54 97 68" fill="none" stroke="${hD}" stroke-width="2" stroke-linecap="round" opacity=".7"/>
          <ellipse cx="87" cy="31" rx="4" ry="6" transform="rotate(-35 87 31)" fill="#ef476f" ${S2}/>`;
        hairFront = fringe; break;
      case 'buns':
        hairBack = `<circle cx="33" cy="19" r="11.5" fill="${hc}" ${S}/><circle cx="87" cy="19" r="11.5" fill="${hc}" ${S}/>
          <path d="M27 17 q6 -7 12 0 M81 17 q6 -7 12 0" fill="none" stroke="${hL}" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>`;
        hairFront = fringe; break;
      case 'afro': {
        let c = '', f = '';
        for (let i = 0; i <= 13; i++) {
          const ang = Math.PI * (0.8 + (i * 1.4) / 13);
          const cx = (60 + 31 * Math.cos(ang)).toFixed(1), cy = (42 + 30 * Math.sin(ang)).toFixed(1);
          c += `<circle cx="${cx}" cy="${cy}" r="12" fill="${hc}" ${S}/>`;
          f += `<circle cx="${cx}" cy="${cy}" r="10.8" fill="${hc}"/>`;
        }
        hairBack = c + f + `<circle cx="60" cy="42" r="33" fill="${hc}"/>`;
        hairFront = `<path d="M31 47 Q34 27 60 27 Q86 27 89 47 Q80 35 60 35 Q40 35 31 47Z" fill="${hc}"/>
          <path d="M31 47 Q40 35 60 35 Q80 35 89 47" fill="none" stroke="${hD}" stroke-width="1.6" opacity=".6"/>
          <path d="M38 16 q4 -4 8 0 M54 8 q4 -4 8 0 M72 14 q4 -4 8 0 M46 22 q3 -3 6 0 M64 20 q3 -3 6 0 M30 30 q3 -3 6 0 M82 28 q3 -3 6 0" fill="none" stroke="${hL}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`;
        break;
      }
      default: break;
    }

    // ----- Legs, socks and shoes -----
    let legs = '', waist = '';
    if (a.bottom === 'pants') {
      const leg = `<path d="M43 112 L59 112 L58 147 L45 147 Z" fill="${bc}" ${S}/><path d="M54 114 L57.8 114 L57 145.5 L53.5 145.5Z" fill="${bcD}" opacity=".7"/>
        <path d="M45.5 141.5 H57.5" fill="none" stroke="${bcD}" stroke-width="1.8" stroke-linecap="round"/>`;
      legs = leg + mirror(leg);
      waist = `<path d="M40.5 110 H79.5 L80 120 Q60 124.5 40 120Z" fill="${bc}" ${S}/>
        <path d="M60 113 V123 M46 113 q1 5 -3 7 M74 113 q-1 5 3 7" fill="none" stroke="${bcD}" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="60" cy="113.5" r="1.5" fill="${lum(bc) > 0.7 ? bcD : '#fff'}" opacity=".9"/>`;
    } else {
      const leg = `<rect x="46" y="116" width="11.5" height="31" rx="4" fill="${sk}" ${S}/><rect x="54" y="118" width="2.6" height="20" fill="${skD}" opacity=".7"/>
        <path d="M46 137 H57.5 V147 H46Z" fill="#fff" ${S}/><path d="M46.5 140.5 H57" stroke="${shoe}" stroke-width="1.8"/>`;
      legs = leg + mirror(leg);
      if (a.bottom === 'shorts') {
        waist = `<path d="M40.5 110 H79.5 L81.5 129 H62.5 L60 122 L57.5 129 H38.5 Z" fill="${bc}" ${S}/>
          <path d="M39.5 125.5 H57 M63 125.5 H80.5 M46 113 q1 5 -3 7 M74 113 q-1 5 3 7" fill="none" stroke="${bcD}" stroke-width="1.8" stroke-linecap="round"/>`;
      } else {
        waist = `<path d="M41 110 H79 L89 133 Q60 140 31 133 Z" fill="${bc}" ${S}/>
          <path d="M70 111 L78 135 L89 133 L79 110Z" fill="${bcD}" opacity=".55"/>
          <path d="M50 112 L45 136 M60 112 V138 M70 112 L75 136" fill="none" stroke="${bcD}" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M41 110 H79 L89 133 Q60 140 31 133 Z" fill="none" ${S}/>`;
      }
    }
    const shoe1 = `<path d="M45 143.5 H58.5 V151 H37 Q36 146 45 143.5Z" fill="${shoe}" ${S}/>
      <path d="M38 149.5 Q39 146.5 44.5 145 L45 149.5Z" fill="${shoeL}" opacity=".8"/>
      <rect x="35.5" y="150" width="24" height="4.6" rx="2.3" fill="#fff" ${S2}/>
      <path d="M49 145 l3.5 2 M52.5 144.6 l3.5 2" stroke="${lum(shoe) > 0.75 ? '#999' : '#fff'}" stroke-width="1.5" stroke-linecap="round"/>`;
    const shoes = shoe1 + mirror(shoe1);

    // ----- Arms -----
    const line = (x1, y1, x2, y2, w, col) =>
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${w + 4.6}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
    let arm;
    if (longSleeve) {
      arm = line(44, 89, 33.5, 109, 10.5, sc) +
        `<circle cx="31.5" cy="114.5" r="5.6" fill="${sk}" ${S}/>` +
        `<path d="M27.5 107.5 L38 112.5" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/><path d="M27.5 107.5 L38 112.5" stroke="${scD}" stroke-width="3.2" stroke-linecap="round"/>`;
    } else {
      arm = line(43, 90, 33, 110, 8, sk) + `<circle cx="31.5" cy="114.5" r="5.6" fill="${sk}" ${S}/>` + line(44.5, 88.5, 39, 98.5, 11.5, sc) +
        `<path d="M33.5 96.5 L43.5 101.5" stroke="${trim}" stroke-width="2" stroke-linecap="round" opacity=".85"/>`;
    }
    const arms = arm + mirror(arm);

    // ----- Top -----
    const TORSO = 'M43 88 Q44 82 52 81 L68 81 Q76 82 77 88 L80 117 Q60 122 40 117 Z';
    let top = `<clipPath id="${id}t"><path d="${TORSO}"/></clipPath><path d="${TORSO}" fill="${sc}"/><g clip-path="url(#${id}t)">`;
    if (a.shirt === 'stripes') {
      for (let y = 91; y < 122; y += 8.5) top += `<rect x="36" y="${y}" width="48" height="4" fill="${trim}" opacity=".85"/>`;
    }
    top += `<path d="M71 80 L84 80 L84 124 L67 124 Q73 104 71 80Z" fill="${scD}" opacity=".5"/></g><path d="${TORSO}" fill="none" ${S}/>`;
    let hood = '';
    if (a.shirt === 'tee' || a.shirt === 'stripes') {
      top += `<path d="M52 81 Q60 90.5 68 81Z" fill="${sk}" ${S}/><path d="M50.5 82.5 Q60 93.5 69.5 82.5" fill="none" stroke="${scD}" stroke-width="1.8" stroke-linecap="round"/>`;
      if (a.shirt === 'tee') top += `<path d="M60 97 l2.1 4.4 4.8 .6 -3.5 3.3 .9 4.7 -4.3 -2.3 -4.3 2.3 .9 -4.7 -3.5 -3.3 4.8 -.6z" fill="${trim}" opacity=".9"/>`;
    } else if (a.shirt === 'hoodie') {
      hood = `<path d="M38 88 Q34 68 60 68 Q86 68 82 88 Q60 97 38 88Z" fill="${scD}" ${S}/>`;
      top += `<path d="M51 81 Q60 93 69 81Z" fill="${sk}" ${S}/>
        <path d="M46 83 Q52 82 60 93 Q68 82 74 83" fill="none" ${S}/>
        <path d="M56 90 L55 101 M64 90 L65 101" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="55" cy="102" r="1.6" fill="#fff"/><circle cx="65" cy="102" r="1.6" fill="#fff"/>
        <path d="M49 105 H71 L74 116.5 Q60 119 46 116.5Z" fill="${shade(sc, -18)}" ${S2}/>`;
    } else if (a.shirt === 'jacket') {
      top += `<path d="M53.5 81 L66.5 81 L65.5 120 Q60 121 54.5 120Z" fill="#fafafa" ${S2}/>
        <path d="M54 81 Q60 89 66 81Z" fill="${sk}" ${S2}/>
        <path d="M53.5 81 L59 93 L54.5 99 L47 83.5Z" fill="${scL}" ${S2}/><path d="M66.5 81 L61 93 L65.5 99 L73 83.5Z" fill="${scL}" ${S2}/>
        <path d="M46 106 h5 M69 106 h5" stroke="${scD}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="56.5" cy="106" r="1.3" fill="${INK}"/><circle cx="56" cy="113" r="1.3" fill="${INK}"/>`;
    }

    // ----- Head and face -----
    const HEAD = 'M30 49 C30 27 43 20 60 20 C77 20 90 27 90 49 C90 68 78 79 60 79 C42 79 30 68 30 49Z';
    const ear = `<circle cx="30.5" cy="53.5" r="6.2" fill="${sk}" ${S}/><path d="M28.5 51 q-2 3 .5 6" fill="none" stroke="${skD}" stroke-width="1.8" stroke-linecap="round"/>`;
    const head = `<rect x="54" y="72" width="12" height="13" rx="3" fill="${skD}" ${S}/>` + ear + mirror(ear) +
      `<clipPath id="${id}h"><path d="${HEAD}"/></clipPath><g clip-path="url(#${id}h)"><rect x="28" y="18" width="64" height="64" fill="${skD}"/><ellipse cx="56.5" cy="45.5" rx="30.5" ry="29.5" fill="${sk}"/></g><path d="${HEAD}" fill="none" ${S}/>`;
    const eyeOpen = x => `<ellipse cx="${x}" cy="53" rx="5.6" ry="6.8" fill="#fff" opacity=".92"/><ellipse cx="${x}" cy="53.3" rx="4.3" ry="5.5" fill="${feat}"/><circle cx="${x + 1.5}" cy="50.8" r="1.8" fill="#fff"/><circle cx="${x - 1.4}" cy="55.6" r=".9" fill="#fff" opacity=".85"/>`;
    const eyeArc = x => `<path d="M${x - 5} 55 Q${x} 48 ${x + 5} 55" fill="none" stroke="${feat}" stroke-width="${darkSkin ? 3.2 : 2.8}" stroke-linecap="round"/>`;
    const brow = x => `<path d="M${x - 5} 43.5 Q${x} 41 ${x + 5} 43.5" fill="none" stroke="${feat}" stroke-width="2" stroke-linecap="round" opacity="${darkSkin ? 0.9 : 0.55}"/>`;
    let eyes, mouth;
    if (a.eyes === 'happy') {
      eyes = eyeArc(49) + eyeArc(71);
      mouth = `<path d="M51.5 63.5 Q60 65.5 68.5 63.5 Q67 73.5 60 73.5 Q53 73.5 51.5 63.5Z" fill="#7a2e3a" stroke="${feat}" stroke-width="2" stroke-linejoin="round"/><path d="M55.5 71 Q60 68 64.5 71 Q62.5 73.2 60 73.2 Q57.5 73.2 55.5 71Z" fill="#ff8fa3"/>`;
    } else if (a.eyes === 'wink') {
      eyes = eyeOpen(49) + eyeArc(71);
      mouth = `<path d="M52 65 Q61 73 69 63.5" fill="none" stroke="${lip}" stroke-width="2.6" stroke-linecap="round"/>`;
    } else {
      eyes = eyeOpen(49) + eyeOpen(71);
      mouth = `<path d="M52 65 Q60 72 68 65" fill="none" stroke="${lip}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    const face = brow(49) + brow(71) + eyes +
      `<ellipse cx="40.5" cy="62" rx="5" ry="3.2" fill="#ff6f8a" opacity=".36"/><ellipse cx="79.5" cy="62" rx="5" ry="3.2" fill="#ff6f8a" opacity=".36"/>
       <path d="M58.3 60 Q60 61.8 61.7 60" fill="none" stroke="${darkSkin ? feat : shade(sk, -70)}" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>` + mouth;

    // ----- Accessories -----
    let acc = '';
    const frame = lum(ac) > 0.85 ? INK : ac;
    switch (a.acc) {
      case 'glasses':
        acc = `<path d="M40 52 L31 50 M80 52 L89 50" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="49" cy="53" r="9" fill="#fff" fill-opacity=".28" stroke="${INK}" stroke-width="4.6"/><circle cx="71" cy="53" r="9" fill="#fff" fill-opacity=".28" stroke="${INK}" stroke-width="4.6"/>
          <circle cx="49" cy="53" r="9" fill="none" stroke="${frame === INK ? '#555' : frame}" stroke-width="2.4"/><circle cx="71" cy="53" r="9" fill="none" stroke="${frame === INK ? '#555' : frame}" stroke-width="2.4"/>
          <path d="M58 52 Q60 50 62 52" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M44 49 l3 -3 M66 49 l3 -3" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>`;
        break;
      case 'sunglasses':
        acc = `<path d="M40 50 L31 49 M80 50 L89 49" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M39 47 H58.5 V54 Q58.5 60.5 52 60.5 H46 Q39 60.5 39 54Z" fill="#26263a" ${S}/><path d="M61.5 47 H81 V54 Q81 60.5 74 60.5 H68 Q61.5 60.5 61.5 54Z" fill="#26263a" ${S}/>
          <path d="M58.5 49.5 H61.5" stroke="${INK}" stroke-width="2.6"/>
          <path d="M42.5 50 l5 0 M43 53.5 l2.5 0 M65 50 l5 0 M65.5 53.5 l2.5 0" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>`;
        break;
      case 'cap':
        acc = `<path d="M29 37 C27 15 44 8 60 8 C76 8 93 15 91 37 Q60 29 29 37Z" fill="${ac}" ${S}/>
          <path d="M60 8 C76 8 93 15 91 37 Q82 33.5 72 32.5 Q76 18 60 8Z" fill="${acD}" opacity=".5"/>
          <path d="M60 9 Q52 18 50 32 M60 9 Q68 18 70 32" fill="none" stroke="${acD}" stroke-width="1.6" opacity=".8"/>
          <path d="M57 31 Q83 29 105 40 Q106 47.5 97 46.5 Q78 38.5 56 39.5Z" fill="${acD}" ${S}/>
          <path d="M38 22 Q44 14 53 12" fill="none" stroke="${acL}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>
          <circle cx="60" cy="8.5" r="3" fill="${acD}" ${S2}/>`;
        break;
      case 'beanie':
        acc = `<path d="M28 38 C25 12 46 6 60 6 C74 6 95 12 92 38Z" fill="${ac}" ${S}/>
          <path d="M60 6 C74 6 95 12 92 38 L74 38 Q80 18 60 6Z" fill="${acD}" opacity=".45"/>
          <path d="M46 9 Q42 20 42 32 M60 7 V32 M74 9 Q78 20 78 32" fill="none" stroke="${acD}" stroke-width="1.6" opacity=".8"/>
          <rect x="25.5" y="31" width="69" height="12" rx="5.5" fill="${acD}" ${S}/>
          <path d="M34 34 v6 M43 34 v6 M52 34 v6 M61 34 v6 M70 34 v6 M79 34 v6 M88 34 v6" stroke="${ac}" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>
          <circle cx="60" cy="5" r="7" fill="${acL}" ${S}/><path d="M56 3 q3 -3 6 -1" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`;
        break;
      case 'crown':
        acc = `<path d="M37 27 L34 5 L47 16 L60 1 L73 16 L86 5 L83 27 Z" fill="#ffd166" ${S}/>
          <path d="M60 1 L73 16 L86 5 L83 27 L66 27 Q70 14 60 1Z" fill="#e6a82e" opacity=".55"/>
          <rect x="36" y="22" width="48" height="7.5" rx="2.5" fill="#ffbf3f" ${S}/>
          <circle cx="60" cy="18" r="3.3" fill="#ef476f" ${S2}/><circle cx="46" cy="21" r="2.4" fill="#118ab2" ${S2}/><circle cx="74" cy="21" r="2.4" fill="#06d6a0" ${S2}/>
          <circle cx="34" cy="5" r="2.6" fill="#fff" ${S2}/><circle cx="60" cy="1.8" r="2.6" fill="#fff" ${S2}/><circle cx="86" cy="5" r="2.6" fill="#fff" ${S2}/>`;
        break;
      case 'headphones':
        acc = `<path d="M27 50 Q24 8 60 8 Q96 8 93 50" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linecap="round"/>
          <path d="M27 50 Q24 8 60 8 Q96 8 93 50" fill="none" stroke="${ac}" stroke-width="5" stroke-linecap="round"/>
          <path d="M36 17 Q46 9.5 60 9" fill="none" stroke="${acL}" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
          <rect x="19.500" y="41" width="14" height="24" rx="6" fill="${ac}" ${S}/><rect x="86.500" y="41" width="14" height="24" rx="6" fill="${ac}" ${S}/>
          <rect x="22.500" y="45" width="4" height="16" rx="2" fill="${acD}" opacity=".7"/><rect x="93.500" y="45" width="4" height="16" rx="2" fill="${acD}" opacity=".7"/>`;
        break;
      case 'bow':
        acc = `<path d="M80 22 L64 11 Q61 22 66 33 Z" fill="${ac}" ${S}/><path d="M80 22 L96 11 Q99 22 94 33 Z" fill="${ac}" ${S}/>
          <path d="M80 22 L94 33 Q97 27 97 20Z" fill="${acD}" opacity=".5"/>
          <path d="M68 17 q3 4 2 9 M92 17 q-3 4 -2 9" fill="none" stroke="${acD}" stroke-width="1.6" stroke-linecap="round"/>
          <rect x="75.5" y="16.500" width="9" height="11" rx="3.5" fill="${acD}" ${S}/>`;
        break;
      default: break;
    }

    const body = shadow + hairBack + hood + legs + shoes + arms + top + waist + head + face + hairFront + acc;
    const viewBox = opts.head ? '19 4 82 82' : '0 0 120 160';
    return `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  }

  // ===================== Houses =====================
  function win(x, y, w, h, glass = '#aee1ff') {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#fff" ${S3}/>
      <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" fill="${glass}"/>
      <path d="M${x + 4} ${y + h - 5} L${x + w * 0.55} ${y + 4} L${x + w * 0.8} ${y + 4} L${x + 4 + w * 0.25} ${y + h - 5}Z" fill="#fff" opacity=".55"/>
      <path d="M${x + w / 2} ${y + 1.5} V${y + h - 1.5} M${x + 1.5} ${y + h / 2} H${x + w - 1.5}" stroke="${INK}" stroke-width="2"/>
      <rect x="${x - 3}" y="${y + h - 1}" width="${w + 6}" height="5" rx="2" fill="#fff" ${S2}/>`;
  }
  function door(x, y, w, h, col) {
    const d = shade(col, -32);
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${col}" ${S3}/>
      <rect x="${x + 4}" y="${y + 5}" width="${w - 8}" height="${h * 0.36}" rx="2" fill="${d}" opacity=".55"/>
      <rect x="${x + 4}" y="${y + h * 0.52}" width="${w - 8}" height="${h * 0.38}" rx="2" fill="${d}" opacity=".55"/>
      <circle cx="${x + w - 5.500}" cy="${y + h * 0.52}" r="2.4" fill="#ffd166" ${S2}/>`;
  }
  function bush(cx, cy, r, col = '#58b85c') {
    return `<circle cx="${cx - r * 0.7}" cy="${cy + r * 0.15}" r="${r * 0.72}" fill="${col}" ${S3}/><circle cx="${cx + r * 0.7}" cy="${cy + r * 0.15}" r="${r * 0.72}" fill="${col}" ${S3}/>
      <circle cx="${cx}" cy="${cy - r * 0.25}" r="${r}" fill="${col}" ${S3}/>
      <path d="M${cx - r * 1.3} ${cy + r * 0.2} H${cx + r * 1.3} V${cy + r} H${cx - r * 1.3}Z" fill="${col}"/>
      <path d="M${cx - r * 0.5} ${cy - r * 0.6} q${r * 0.4} -${r * 0.45} ${r * 0.9} -${r * 0.1}" fill="none" stroke="${shade(col, 50)}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
  }
  function flower(x, y, col) {
    return `<path d="M${x} ${y} v-9" stroke="#3e8e41" stroke-width="2" stroke-linecap="round"/><circle cx="${x}" cy="${y - 11}" r="3.6" fill="${col}" ${S2}/><circle cx="${x}" cy="${y - 11}" r="1.2" fill="#fff"/>`;
  }
  function flag(x, y, col, h = 22) {
    return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - h}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M${x} ${y - h} l17 5 l-17 6Z" fill="${col}" ${S2}/>`;
  }

  function houseSVG(id) {
    const cid = 'h' + (count++);
    const shadow = '<ellipse cx="100" cy="151" rx="90" ry="5.5" fill="#000" opacity=".13"/>';
    let g = '';
    switch (id) {
      case 'box': {
        g = `<path d="M46 84 L24 66 L76 66 L98 84Z" fill="#b98a50" ${S3}/><path d="M154 84 L176 66 L124 66 L102 84Z" fill="#b98a50" ${S3}/>
          <path d="M46 84 L66 96 L98 84Z" fill="#a57842" opacity=".6"/>
          <rect x="46" y="84" width="108" height="66" fill="#d2a366" ${S3}/>
          <rect x="128" y="85.5" width="24.5" height="63" fill="#b98a50" opacity=".55"/>
          <rect x="92" y="84" width="16" height="66" fill="#e9cfa0" opacity=".9"/><path d="M92 85 V149 M108 85 V149" stroke="#b98a50" stroke-width="1.5"/>
          <path d="M84 150 V120 Q84 106 100 106 Q116 106 116 120 V150Z" fill="#4a3217" ${S3}/>
          <path d="M88 150 V122 Q88 112 96 110" fill="none" stroke="#6b4a26" stroke-width="2.5" stroke-linecap="round"/>
          <rect x="56" y="98" width="20" height="18" rx="2" fill="#4a3217" ${S3}/><path d="M56.500 99 q6 9 0 16 M75.500 99 q-6 9 0 16" fill="#ef476f" ${S2}/>
          <g transform="rotate(-8 136 112)"><rect x="121" y="103" width="29" height="14" rx="2" fill="none" stroke="#c0392b" stroke-width="2.2"/><text x="135.5" y="113.500" text-anchor="middle" font-size="7" font-weight="700" font-family="Fredoka, sans-serif" fill="#c0392b">FRAGILE</text></g>
          <path d="M132 134 v-9 m-4 4 l4 -4 l4 4 M142 134 v-9 m-4 4 l4 -4 l4 4" fill="none" stroke="#7a5530" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M52 90 h22 M52 142 h18" stroke="#b98a50" stroke-width="2" stroke-linecap="round"/>`;
        break;
      }
      case 'tent': {
        g = `<path d="M30 150 L14 150 M170 150 L186 150" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
          <path d="M100 42 L16 148 M100 42 L184 148" stroke="#8d6e4a" stroke-width="2"/>
          ${flag(100, 44, '#ffd166', 20)}
          <path d="M26 150 L100 42 L174 150Z" fill="#5fc16a" ${S3}/>
          <path d="M100 42 L174 150 L128 150Z" fill="#3f9a4b" opacity=".75"/>
          <path d="M100 42 L62 150 M100 42 L138 150" stroke="#3a8a45" stroke-width="2"/>
          <path d="M100 42 L78 150 L122 150Z" fill="#fff1c1" ${S3}/>
          <path d="M100 84 L84 150 L116 150Z" fill="#2f3b52" ${S3}/>
          <path d="M100 84 L88 150 L84 150Z" fill="#ffd166" ${S2}/><path d="M100 84 L112 150 L116 150Z" fill="#ffd166" ${S2}/>
          <circle cx="100" cy="76" r="3" fill="#ef476f" ${S2}/>
          <path d="M40 126 Q52 112 66 92" fill="none" stroke="#b5f0bb" stroke-width="3" stroke-linecap="round" opacity=".8"/>
          <path d="M150 150 l6 -10 M160 150 l-6 -10" stroke="#8d5a2b" stroke-width="4" stroke-linecap="round"/>
          <path d="M155 147 Q149 138 155 128 Q157 134 160 136 Q163 141 155 147Z" fill="#ff8c42" ${S2}/><path d="M155 146 Q152 141 155 136 Q158 141 155 146Z" fill="#ffd166"/>
          <circle cx="20" cy="150" r="2.5" fill="${INK}"/><circle cx="180" cy="150" r="2.5" fill="${INK}"/>`;
        break;
      }
      case 'igloo': {
        g = `<clipPath id="${cid}"><path d="M26 150 A74 74 0 0 1 174 150Z"/></clipPath>
          <path d="M26 150 A74 74 0 0 1 174 150Z" fill="#f2faff"/>
          <g clip-path="url(#${cid})"><path d="M118 70 Q160 96 150 152 L180 152 L180 70Z" fill="#cfe6f7" opacity=".9"/>
            <path d="M26 130 H174 M34 110 H166 M50 92 H150 M74 80 H126" stroke="#9cc9e6" stroke-width="2.5"/>
            <path d="M48 150 V130 M152 150 V130 M70 130 V110 M100 130 V110 M130 130 V110 M56 110 V92 M86 110 V92 M114 110 V92 M144 110 V92 M72 92 V80 M100 92 V78 M128 92 V80 M40 130 V110 M160 130 V110" stroke="#9cc9e6" stroke-width="2.5"/>
            <path d="M52 102 Q64 86 82 80" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>
          <path d="M26 150 A74 74 0 0 1 174 150Z" fill="none" ${S3}/>
          <path d="M72 150 V124 A28 28 0 0 1 128 124 V150Z" fill="#e3f3ff" ${S3}/>
          <path d="M80 122 h12 M108 122 h12 M94 104 h12" stroke="#9cc9e6" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M84 150 V128 A16 16 0 0 1 116 128 V150Z" fill="#24364d" ${S3}/>
          <path d="M89 150 V130 A11 11 0 0 1 96 119" fill="none" stroke="#3d5676" stroke-width="2.5" stroke-linecap="round"/>
          ${flag(100, 76, '#ef476f', 20)}
          <path d="M6 150 Q16 138 30 150Z" fill="#fff" ${S3}/><path d="M160 150 Q176 134 194 150Z" fill="#fff" ${S3}/>
          <path d="M20 96 v8 M16 100 h8 M178 84 v8 M174 88 h8" stroke="#9cc9e6" stroke-width="2.2" stroke-linecap="round"/>`;
        break;
      }
      case 'treehouse': {
        g = `<path d="M86 150 Q92 120 88 84 L112 84 Q108 120 116 150Z" fill="#9a6a3a" ${S3}/>
          <path d="M104 86 Q102 120 108 148 L116 150 Q108 120 112 84Z" fill="#7a4f27" opacity=".7"/>
          <path d="M94 100 q3 6 0 12 M100 124 q-3 6 0 12" fill="none" stroke="#6b4423" stroke-width="2" stroke-linecap="round"/>
          <circle cx="50" cy="62" r="34" fill="#4aa857" ${S3}/><circle cx="150" cy="62" r="34" fill="#4aa857" ${S3}/><circle cx="100" cy="38" r="40" fill="#5fc16a" ${S3}/>
          <circle cx="76" cy="66" r="26" fill="#5fc16a"/><circle cx="124" cy="66" r="26" fill="#5fc16a"/>
          <path d="M74 20 q10 -10 24 -8 M30 50 q4 -10 14 -12 M136 40 q10 -4 18 2" fill="none" stroke="#a5e8ad" stroke-width="3.500" stroke-linecap="round" opacity=".8"/>
          <path d="M150 90 q14 2 22 -8 M26 82 q8 8 20 6" fill="none" stroke="#35803f" stroke-width="3" stroke-linecap="round" opacity=".6"/>
          <rect x="56" y="100" width="88" height="7" rx="2" fill="#8d5a2b" ${S3}/>
          <rect x="64" y="62" width="72" height="40" fill="#e0a868" ${S3}/>
          <rect x="118" y="63.500" width="16.500" height="37" fill="#c58a4c" opacity=".7"/>
          <path d="M64 72 H136 M64 82 H136 M64 92 H136" stroke="#b97f45" stroke-width="1.8"/>
          <path d="M56 64 L100 34 L144 64Z" fill="#c8553d" ${S3}/><path d="M100 34 L144 64 L112 64Z" fill="#a8412b" opacity=".6"/>
          <path d="M70 56 h60 M82 47 h36" stroke="#a8412b" stroke-width="2" stroke-linecap="round"/>
          ${win(72, 70, 16, 16)}
          <rect x="100" y="72" width="16" height="30" rx="2" fill="#7a4f27" ${S3}/><circle cx="112" cy="88" r="1.8" fill="#ffd166"/>
          <path d="M128 107 V150 M142 107 V150" stroke="#6b4423" stroke-width="3.500" stroke-linecap="round"/>
          <path d="M128 116 H142 M128 126 H142 M128 136 H142 M128 146 H142" stroke="#6b4423" stroke-width="3.500" stroke-linecap="round"/>
          <path d="M66 107 V132" stroke="#c9b28a" stroke-width="2"/><circle cx="66" cy="139" r="7.5" fill="none" stroke="${INK}" stroke-width="5.500"/><circle cx="66" cy="139" r="7.5" fill="none" stroke="#555" stroke-width="2.5"/>`;
        break;
      }
      case 'beach': {
        g = `<g transform="translate(100,150) scale(.94) translate(-100,-150)"><path d="M0 150 Q50 138 110 146 Q160 140 200 150Z" fill="#f6dfa4" ${S2}/>
          <path d="M166 150 Q160 112 174 74" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M166 150 Q160 112 174 74" fill="none" stroke="#a9773f" stroke-width="5.500" stroke-linecap="round"/>
          <path d="M163 134 h6 M163 120 h6 M165 106 h6 M168 92 h6" stroke="#7a4f27" stroke-width="2" stroke-linecap="round"/>
          <path d="M174 74 Q150 60 138 76 Q156 70 174 74Z" fill="#3f9a4b" ${S2}/><path d="M174 74 Q196 56 204 78 Q190 68 174 74Z" fill="#3f9a4b" ${S2}/>
          <path d="M174 74 Q162 46 146 50 Q164 56 174 74Z" fill="#5fc16a" ${S2}/><path d="M174 74 Q184 46 200 52 Q184 58 174 74Z" fill="#5fc16a" ${S2}/>
          <circle cx="171" cy="78" r="4" fill="#7a4f27" ${S2}/><circle cx="178" cy="80" r="4" fill="#7a4f27" ${S2}/>
          <rect x="56" y="120" width="8" height="30" fill="#9a6a3a" ${S3}/><rect x="132" y="120" width="8" height="30" fill="#9a6a3a" ${S3}/>
          <rect x="44" y="116" width="108" height="7" rx="2" fill="#b98a50" ${S3}/>
          <clipPath id="${cid}"><rect x="50" y="78" width="96" height="40"/></clipPath>
          <rect x="50" y="78" width="96" height="40" fill="#7fd0ea"/>
          <g clip-path="url(#${cid})"><path d="M62 78 v40 M86 78 v40 M110 78 v40 M134 78 v40" stroke="#fff" stroke-width="10" opacity=".85"/><rect x="124" y="78" width="22" height="40" fill="#2b6f8a" opacity=".25"/></g>
          <rect x="50" y="78" width="96" height="40" fill="none" ${S3}/>
          <path d="M36 82 L98 38 L160 82Z" fill="#eec66a" ${S3}/><path d="M98 38 L160 82 L116 82Z" fill="#d1a544" opacity=".6"/>
          <path d="M52 76 l8 6 M68 64 l8 12 M84 52 l6 18 M98 44 v24 M112 52 l-6 18 M128 64 l-8 12 M144 76 l-8 6" stroke="#b8902f" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M36 82 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l4 -6" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
          <rect x="86" y="90" width="22" height="28" rx="2" fill="#ff9f5a" ${S3}/><circle cx="103" cy="105" r="2" fill="#fff"/>
          <circle cx="126" cy="98" r="7.5" fill="#fff" ${S3}/><circle cx="126" cy="98" r="4" fill="#aee1ff"/>
          <path d="M84 123 H110 L116 150 H78Z" fill="#c99a5b" ${S3}/><path d="M82.500 132 H111.500 M80.500 141 H113.500" stroke="${INK}" stroke-width="2"/>
          <path d="M24 148 Q16 110 30 84 Q44 110 36 148Z" fill="#ef476f" ${S3}/><path d="M30 86 V146" stroke="#fff" stroke-width="3"/><path d="M22 122 h16" stroke="#ffd166" stroke-width="4"/></g>`;
        break;
      }
      case 'candy': {
        g = `<rect x="44" y="78" width="112" height="72" fill="#c9824a" ${S3}/>
          <rect x="130" y="79.500" width="24.500" height="69" fill="#a8642f" opacity=".55"/>
          <path d="M44 140 q7 -8 14 0 q7 -8 14 0 q7 -8 14 0 q7 -8 14 0 q7 -8 14 0 q7 -8 14 0 q7 -8 14 0 q7 -8 14 0 V150 H44Z" fill="#fff" ${S2}/>
          <path d="M32 82 L100 26 L168 82Z" fill="#ff8fb6" ${S3}/><path d="M100 26 L168 82 L120 82Z" fill="#e86a98" opacity=".55"/>
          <path d="M32 82 L100 26 L168 82 Q162 96 154 84 Q148 98 140 84 Q134 98 126 84 Q120 98 112 84 Q106 98 98 84 Q92 98 84 84 Q78 98 70 84 Q64 98 56 84 Q50 98 44 84 Q38 94 32 82Z" fill="#fff" ${S3}/>
          <path d="M52 78 L100 38 L148 78Z" fill="#ff8fb6"/><path d="M100 38 L148 78 L118 78Z" fill="#e86a98" opacity=".55"/>
          <circle cx="76" cy="64" r="5.500" fill="#ffd166" ${S2}/><circle cx="100" cy="52" r="5.500" fill="#06d6a0" ${S2}/><circle cx="124" cy="64" r="5.500" fill="#7a5cff" ${S2}/><circle cx="100" cy="70" r="4.500" fill="#fff" ${S2}/>
          <circle cx="100" cy="24" r="8" fill="#ef476f" ${S3}/><path d="M96 20 q3 -3 6 -1" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
          <circle cx="64" cy="112" r="11" fill="#fff" ${S3}/><path d="M64 101 A11 11 0 0 1 75 112 L64 112Z M64 123 A11 11 0 0 1 53 112 L64 112Z" fill="#ef476f"/><circle cx="64" cy="112" r="11" fill="none" ${S3}/>
          <circle cx="136" cy="112" r="11" fill="#fff" ${S3}/><path d="M136 101 A11 11 0 0 1 147 112 L136 112Z M136 123 A11 11 0 0 1 125 112 L136 112Z" fill="#06d6a0"/><circle cx="136" cy="112" r="11" fill="none" ${S3}/>
          <path d="M84 150 V118 Q84 102 100 102 Q116 102 116 118 V150Z" fill="#7a4a2b" ${S3}/>
          <path d="M89 150 V120 Q89 110 97 107.500" fill="none" stroke="#9a6540" stroke-width="2.5" stroke-linecap="round"/><circle cx="110" cy="128" r="2.6" fill="#ffd166" ${S2}/>
          <path d="M84 118 Q84 102 100 102 Q116 102 116 118" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="5 4"/>
          <path d="M22 150 V112 Q22 100 30 104" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M22 150 V112 Q22 100 30 104" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M22 150 V112 Q22 100 30 104" fill="none" stroke="#ef476f" stroke-width="5" stroke-dasharray="5 6"/>
          <path d="M178 150 V118" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="178" cy="108" r="12" fill="#ffd166" ${S3}/><path d="M178 108 m-7 0 a7 7 0 1 1 7 7 a4 4 0 1 1 -3 -6" fill="none" stroke="#ff8c42" stroke-width="2.5" stroke-linecap="round"/>`;
        break;
      }
      case 'castle': {
        let bricks = '';
        for (let y = 84; y < 150; y += 12) for (let x = (y / 12) % 2 ? 66 : 76; x < 140; x += 22) bricks += `<path d="M${x} ${y} h10" stroke="#9aa3b2" stroke-width="2" stroke-linecap="round"/>`;
        const tower = x => `<rect x="${x}" y="56" width="36" height="94" fill="#bcc4d0" ${S3}/><rect x="${x + 25}" y="57.500" width="9.500" height="91" fill="#9aa3b2" opacity=".7"/>
          <path d="M${x - 3} 58 V46 H${x + 5} V52 H${x + 14} V46 H${x + 22} V52 H${x + 31} V46 H${x + 39} V58Z" fill="#cdd4de" ${S3}/>
          <path d="M${x + 5} 46 L${x + 18} 18 L${x + 31} 46Z" fill="#7a5cff" ${S3}/><path d="M${x + 18} 18 L${x + 31} 46 L${x + 22} 46Z" fill="#5a3fd6" opacity=".6"/>
          <path d="M${x + 14} 76 a4 4 0 0 1 8 0 v14 h-8Z" fill="#24364d" ${S2}/>
          <path d="M${x + 6} 104 h8 M${x + 18} 120 h8 M${x + 5} 134 h8" stroke="#9aa3b2" stroke-width="2" stroke-linecap="round"/>`;
        g = `<rect x="58" y="74" width="84" height="76" fill="#ccd3dd" ${S3}/>${bricks}
          <path d="M58 76 V64 H69 V70 H80 V64 H91 V70 H109 V64 H120 V70 H131 V64 H142 V76Z" fill="#dde2ea" ${S3}/>
          ${tower(24)}${tower(140)}
          ${flag(42, 20, '#ef476f', 16)}${flag(158, 20, '#ffd166', 16)}
          <path d="M92 76 h16 v22 l-8 7 l-8 -7Z" fill="#ef476f" ${S2}/><circle cx="100" cy="87" r="4" fill="#ffd166" ${S2}/>
          <path d="M80 150 V124 A20 20 0 0 1 120 124 V150Z" fill="#8a94a6" ${S3}/>
          <path d="M85 150 V125 A15 15 0 0 1 115 125 V150Z" fill="#6b4423" ${S3}/>
          <path d="M92.500 112 V150 M100 110 V150 M107.500 112 V150 M86 124 H114 M85.500 137 H114.500" stroke="${INK}" stroke-width="2"/>
          <circle cx="110.500" cy="132" r="2.2" fill="#ffd166"/>`;
        break;
      }
      case 'rocket': {
        g = `<path d="M40 150 H160" stroke="#8a94a6" stroke-width="5" stroke-linecap="round"/>
          <path d="M66 112 Q44 122 44 150 L72 150Z" fill="#ef476f" ${S3}/><path d="M134 112 Q156 122 156 150 L128 150Z" fill="#ef476f" ${S3}/>
          <path d="M134 112 Q156 122 156 150 L142 150 Q144 128 134 112Z" fill="#b82f4f" opacity=".6"/>
          <clipPath id="${cid}"><path d="M100 8 Q140 46 136 150 L64 150 Q60 46 100 8Z"/></clipPath>
          <path d="M100 8 Q140 46 136 150 L64 150 Q60 46 100 8Z" fill="#f7f8fb"/>
          <g clip-path="url(#${cid})"><path d="M116 0 Q150 60 124 156 L150 156 L150 0Z" fill="#cfd6e2" opacity=".9"/>
            <path d="M56 46 H144 V4 H56Z" fill="#ef476f"/><path d="M114 4 Q132 24 132 46 L144 46 V4Z" fill="#b82f4f" opacity=".6"/>
            <rect x="56" y="100" width="88" height="7" fill="#118ab2"/>
            <path d="M74 60 Q70 80 72 96" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>
          <path d="M100 8 Q140 46 136 150 L64 150 Q60 46 100 8Z" fill="none" ${S3}/>
          <path d="M70 46 H130" stroke="${INK}" stroke-width="3"/>
          <circle cx="100" cy="74" r="16" fill="#dfe5ee" ${S3}/><circle cx="100" cy="74" r="10.500" fill="#7fd0ea" ${S3}/>
          <path d="M94 72 q2 -5 7 -6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="100" cy="55" r="1.5" fill="${INK}"/><circle cx="100" cy="93" r="1.5" fill="${INK}"/><circle cx="81" cy="74" r="1.5" fill="${INK}"/><circle cx="119" cy="74" r="1.5" fill="${INK}"/>
          <path d="M88 150 V124 Q88 114 100 114 Q112 114 112 124 V150Z" fill="#118ab2" ${S3}/><rect x="95" y="122" width="10" height="8" rx="3" fill="#aee1ff" ${S2}/><circle cx="107" cy="138" r="2" fill="#ffd166"/>
          <path d="M100 8 V-2" stroke="${INK}" stroke-width="3" stroke-linecap="round" transform="translate(0,4)"/><circle cx="100" cy="3" r="3" fill="#ffd166" ${S2}/>
          <path d="M26 40 l2.500 6 6 2.500 -6 2.500 -2.500 6 -2.500 -6 -6 -2.500 6 -2.500z M172 26 l2 4.500 4.500 2 -4.500 2 -2 4.500 -2 -4.500 -4.500 -2 4.500 -2z M164 84 l1.500 3.500 3.500 1.500 -3.500 1.500 -1.500 3.500 -1.500 -3.500 -3.500 -1.500 3.500 -1.500z" fill="#ffd166" ${S2}/>`;
        break;
      }
      case 'mansion': {
        const col = x => `<rect x="${x}" y="80" width="8" height="64" fill="#fff" ${S3}/><rect x="${x + 5}" y="81.500" width="2" height="61" fill="#d9d2c2"/><rect x="${x - 2.500}" y="76" width="13" height="5" rx="1.500" fill="#fff" ${S2}/><rect x="${x - 2.500}" y="141" width="13" height="5" rx="1.500" fill="#fff" ${S2}/>`;
        g = `<rect x="14" y="66" width="172" height="84" fill="#fdf0d5" ${S3}/>
          <rect x="150" y="67.500" width="34.500" height="81" fill="#ead9b4" opacity=".65"/>
          <rect x="14" y="104" width="172" height="4" fill="#e6d3a8"/>
          <path d="M6 68 L24 44 H176 L194 68Z" fill="#587a96" ${S3}/><path d="M140 44 H176 L194 68 H152Z" fill="#41607a" opacity=".6"/>
          <path d="M20 58 H180 M26 51 H174" stroke="#41607a" stroke-width="1.8"/>
          <rect x="34" y="30" width="12" height="16" fill="#c8553d" ${S3}/><rect x="154" y="30" width="12" height="16" fill="#c8553d" ${S3}/>
          ${win(24, 76, 18, 20)}${win(158, 76, 18, 20)}${win(24, 116, 18, 20)}${win(158, 116, 18, 20)}
          <path d="M56 78 L100 46 L144 78Z" fill="#fff8e8" ${S3}/><path d="M100 46 L144 78 L116 78Z" fill="#ead9b4" opacity=".65"/>
          <circle cx="100" cy="66" r="7" fill="#aee1ff" ${S3}/><path d="M100 59 V73 M93 66 H107" stroke="${INK}" stroke-width="1.8"/>
          <rect x="54" y="76" width="92" height="6" rx="1.500" fill="#fff" ${S2}/>
          <rect x="62" y="82" width="76" height="62" fill="#f6e6c2"/>
          ${win(74, 88, 14, 16)}${win(112, 88, 14, 16)}
          ${door(89, 110, 22, 36, '#7a4a2b')}
          <path d="M89 110 Q100 98 111 110Z" fill="#aee1ff" ${S2}/>
          ${col(60)}${col(132)}
          <rect x="52" y="144" width="96" height="6.500" rx="1.500" fill="#e3ddd0" ${S2}/>
          ${bush(30, 142, 9, '#3f9a4b')}${bush(170, 142, 9, '#3f9a4b')}
          <circle cx="76" cy="124" r="3.500" fill="#ffd166" ${S2}/><circle cx="124" cy="124" r="3.500" fill="#ffd166" ${S2}/>`;
        break;
      }
      default: { // cottage
        let shingles = '';
        for (let r = 0; r < 4; r++) {
          const y = 44 + r * 10, half = 22 + r * 13;
          for (let x = 100 - half + (r % 2 ? 0 : 6); x < 100 + half - 6; x += 12) shingles += `<path d="M${x} ${y} q6 6 12 0" fill="none" stroke="#b83f1d" stroke-width="2" stroke-linecap="round"/>`;
        }
        g = `<rect x="126" y="28" width="16" height="32" fill="#b5654a" ${S3}/><rect x="123" y="24" width="22" height="7" rx="2" fill="#8d4a34" ${S3}/>
          <path d="M129 40 h8 M131 50 h8" stroke="#8d4a34" stroke-width="2" stroke-linecap="round"/>
          <circle cx="140" cy="14" r="5" fill="#fff" opacity=".9"/><circle cx="148" cy="6" r="6.500" fill="#fff" opacity=".8"/>
          <rect x="42" y="76" width="116" height="74" fill="#fbe3a4" ${S3}/>
          <rect x="132" y="77.500" width="24.500" height="71" fill="#e6c57a" opacity=".65"/>
          <rect x="43.500" y="140" width="113" height="8.500" fill="#cdb894"/><path d="M60 140 v8.500 M84 140 v8.500 M118 140 v8.500 M140 140 v8.500" stroke="#a8946e" stroke-width="1.800"/>
          <path d="M30 80 L100 22 L170 80Z" fill="#e4572e" ${S3}/><path d="M100 22 L170 80 L122 80Z" fill="#c9431f" opacity=".55"/>${shingles}
          <path d="M30 80 L100 22 L170 80" fill="none" ${S3}/>
          <circle cx="100" cy="60" r="8" fill="#fff" ${S3}/><circle cx="100" cy="60" r="4.500" fill="#aee1ff"/><path d="M100 52 V68 M92 60 H108" stroke="${INK}" stroke-width="1.800"/>
          ${win(54, 92, 22, 22)}${win(124, 92, 22, 22)}
          <rect x="49" y="92" width="5" height="22" fill="#3aa99f" ${S2}/><rect x="76" y="92" width="5" height="22" fill="#3aa99f" ${S2}/><rect x="119" y="92" width="5" height="22" fill="#3aa99f" ${S2}/><rect x="146" y="92" width="5" height="22" fill="#3aa99f" ${S2}/>
          <path d="M52 117 h26 v6 h-26Z M122 117 h26 v6 h-26Z" fill="#9a6a3a" ${S2}/>
          <circle cx="58" cy="115" r="3" fill="#ef476f" ${S2}/><circle cx="65" cy="114" r="3" fill="#ffd166" ${S2}/><circle cx="72" cy="115" r="3" fill="#ef476f" ${S2}/>
          <circle cx="128" cy="115" r="3" fill="#ffd166" ${S2}/><circle cx="135" cy="114" r="3" fill="#ef476f" ${S2}/><circle cx="142" cy="115" r="3" fill="#ffd166" ${S2}/>
          <path d="M84 104 Q100 92 116 104Z" fill="#e4572e" ${S3}/>
          ${door(88, 104, 24, 46, '#9a5b2e')}
          <rect x="82" y="147" width="36" height="5" rx="1.500" fill="#d9d2c2" ${S2}/>
          ${bush(30, 142, 9)}${bush(170, 142, 9)}
          ${flower(14, 150, '#ef476f')}${flower(188, 150, '#ffd166')}`;
      }
    }
    return `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${shadow}${g}</svg>`;
  }

  // ===================== Delivery truck =====================
  function truckSVG() {
    const wheel = x => `<g class="wheel"><circle cx="${x}" cy="66" r="12.500" fill="#33343f" ${S3}/><circle cx="${x}" cy="66" r="6.500" fill="#dfe5ee" ${S2}/><circle cx="${x}" cy="66" r="2" fill="${INK}"/>
      <path d="M${x} 60.500 v3 M${x} 68.500 v3 M${x - 5.500} 66 h3 M${x + 2.500} 66 h3" stroke="${INK}" stroke-width="1.800" stroke-linecap="round"/></g>`;
    return `<svg viewBox="0 0 164 84" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="82" cy="79" rx="76" ry="4.500" fill="#000" opacity=".16"/>
      <rect x="4" y="8" width="102" height="54" rx="7" fill="#ffd166" ${S3}/>
      <path d="M5.500 46 H104.500 V55 Q104.500 60.500 99 60.500 H11 Q5.500 60.500 5.500 55Z" fill="#f2b23c"/>
      <rect x="5.500" y="38" width="99" height="7" fill="#3aa99f"/>
      <path d="M12 14 H60" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".7"/>
      <path d="M18 22 h14 l1.500 13 h-17Z" fill="#ef476f" ${S2}/><path d="M21 22 q0 -5 4 -5 q4 0 4 5" fill="none" ${S2}/>
      <text x="38" y="30" font-weight="700" font-size="14" fill="${INK}" font-family="Fredoka, sans-serif">KMC</text>
      <text x="38.500" y="36.500" font-weight="600" font-size="5.800" fill="${INK}" font-family="Fredoka, sans-serif" letter-spacing=".8">DELIVERY</text>
      <path d="M92 12 V58" stroke="#e0a82e" stroke-width="2"/><circle cx="96.500" cy="36" r="1.800" fill="${INK}"/>
      <path d="M106 22 H130 Q136 22 140 27 L152 42 Q156 44 156 50 V62 H106Z" fill="#ef476f" ${S3}/>
      <path d="M107.500 50 H154.500 V60.500 H107.500Z" fill="#c9304f" opacity=".7"/>
      <path d="M112 27 H129 Q133 27 136 31 L144 42 H112Z" fill="#bfe8ff" ${S2}/>
      <path d="M116 40 L124 29 H129 L121 40Z" fill="#fff" opacity=".7"/>
      <path d="M112 47 h8" stroke="${INK}" stroke-width="2.500" stroke-linecap="round"/>
      <rect x="150" y="47" width="7" height="6" rx="2" fill="#fff3b0" ${S2}/>
      <rect x="2" y="58" width="158" height="6" rx="3" fill="#4a4b57" ${S2}/>
      <path d="M17 64 a15 15 0 0 1 30 0Z M113 64 a15 15 0 0 1 30 0Z" fill="#33343f"/>
      ${wheel(32)}${wheel(128)}
    </svg>`;
  }

  // ===================== Scenery =====================
  // A sky with sun, hills and trees. It stretches to fill whatever box it is put in.
  function backdropSVG() {
    const tree = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-4" y="0" width="8" height="26" fill="#8d5a2b" ${S2}/><circle cx="0" cy="-10" r="20" fill="#4aa857" ${S2}/><circle cx="-13" cy="2" r="12" fill="#4aa857" ${S2}/><circle cx="13" cy="2" r="12" fill="#4aa857" ${S2}/><circle cx="0" cy="-2" r="14" fill="#4aa857"/><path d="M-8 -18 q6 -8 14 -4" fill="none" stroke="#a5e8ad" stroke-width="3" stroke-linecap="round" opacity=".8"/></g>`;
    let rays = '';
    for (let i = 0; i < 12; i++) rays += `<line x1="0" y1="-44" x2="0" y2="-54" stroke="#ffd166" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 30})"/>`;
    return `<svg class="backdrop" viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="kmcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#e9f8ff"/></linearGradient></defs>
      <rect width="800" height="300" fill="url(#kmcSky)"/>
      <g transform="translate(118,112)">${rays}<circle r="34" fill="#ffd166" ${S3}/><path d="M-18 -10 q6 -14 22 -16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></g>
      <path d="M-20 300 V236 Q110 170 250 226 Q330 190 430 222 Q560 168 700 220 Q770 206 820 226 V300Z" fill="#a8e6a1" ${S3}/>
      <path d="M-20 300 V262 Q150 216 320 252 Q480 214 640 250 Q740 232 820 252 V300Z" fill="#7fd47a" ${S3}/>
      ${tree(60, 222, 0.9)}${tree(250, 228, 0.7)}${tree(560, 214, 0.85)}${tree(742, 226, 0.75)}
      <path d="M210 262 q4 -8 8 0 M470 244 q4 -8 8 0 M664 262 q4 -8 8 0 M352 266 q4 -8 8 0" fill="none" stroke="#3f9a4b" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }

  window.KMCArt = { avatarSVG, houseSVG, truckSVG, backdropSVG };
})();
