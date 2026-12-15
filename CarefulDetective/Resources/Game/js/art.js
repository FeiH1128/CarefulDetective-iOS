(function (global) {
  'use strict';

  const CD = (global.CD = global.CD || {});

  // 24 Collectible Detective Stickers
  const STICKERS = [
    { id: 'doudou_badge', emoji: '🐶', name: '豆豆探长徽章', en: 'Detective DouDou', bg: '#FEF3C7' },
    { id: 'gold_glass', emoji: '🔍', name: '黄金放大镜', en: 'Golden Glass', bg: '#DBEAFE' },
    { id: 'careful_owl', emoji: '🦉', name: '夜视猫头鹰', en: 'Careful Owl', bg: '#EDE9FE' },
    { id: 'clock_rabbit', emoji: '🐰', name: '守时小白兔', en: 'Clock Rabbit', bg: '#FCE7F3' },
    { id: 'math_fox', emoji: '🦊', name: '火眼小狐狸', en: 'Math Fox', bg: '#FFEDD5' },
    { id: 'frog_jumper', emoji: '🐸', name: '跳蛙小冠军', en: 'Jumping Frog', bg: '#DCFCE7' },
    { id: 'parrot_en', emoji: '🦜', name: '英语小鹦鹉', en: 'English Parrot', bg: '#E0F2FE' },
    { id: 'book_bear', emoji: '🐻', name: '阅读小熊熊', en: 'Reading Bear', bg: '#FEF3C7' },
    { id: 'star_cat', emoji: '🐱', name: '星星小猫咪', en: 'Star Kitty', bg: '#FCE7F3' },
    { id: 'panda_hero', emoji: '🐼', name: '细心大熊猫', en: 'Careful Panda', bg: '#F3F4F6' },
    { id: 'lion_king', emoji: '🦁', name: '勇敢小狮子', en: 'Brave Lion', bg: '#FEF9C3' },
    { id: 'bee_worker', emoji: '🐝', name: '勤劳小蜜蜂', en: 'Busy Bee', bg: '#FEF3C7' },
    { id: 'turtle_calm', emoji: '🐢', name: '稳重小海龟', en: 'Calm Turtle', bg: '#D1FAE5' },
    { id: 'dolphin_wave', emoji: '🐬', name: '聪明小海豚', en: 'Smart Dolphin', bg: '#DBEAFE' },
    { id: 'unicorn_magic', emoji: '🦄', name: '彩虹独角兽', en: 'Magic Unicorn', bg: '#F3E8FF' },
    { id: 'rocket_star', emoji: '🚀', name: '星际小火箭', en: 'Space Rocket', bg: '#E0E7FF' },
    { id: 'crown_gold', emoji: '👑', name: '细心小皇冠', en: 'Careful Crown', bg: '#FEF9C3' },
    { id: 'trophy_top', emoji: '🏆', name: '神探金奖杯', en: 'Gold Trophy', bg: '#FFEDD5' },
    { id: 'rainbow_sun', emoji: '🌈', name: '好运大彩虹', en: 'Lucky Rainbow', bg: '#E0F2FE' },
    { id: 'butterfly', emoji: '🦋', name: '观察小蝴蝶', en: 'Blue Butterfly', bg: '#DBEAFE' },
    { id: 'koala_buddy', emoji: '🐨', name: '乖巧小考拉', en: 'Sweet Koala', bg: '#E5E7EB' },
    { id: 'penguin_cool', emoji: '🐧', name: '冷静小企鹅', en: 'Cool Penguin', bg: '#E0F2FE' },
    { id: 'dino_smart', emoji: '🦕', name: '博士小恐龙', en: 'Dino Doctor', bg: '#DCFCE7' },
    { id: 'diamond_shield', emoji: '💎', name: '钻石细心盾', en: 'Diamond Shield', bg: '#CFFAFE' }
  ];

  // Cute Detective DouDou SVG (moods: happy | thinking | celebrate | encourage)
  function doudouSVG(mood) {
    const m = mood || 'happy';
    const brow = m === 'thinking'
      ? '<path d="M35 45 Q43 41 49 46" stroke="#4A2E1E" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M71 46 Q77 41 85 45" stroke="#4A2E1E" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      : '';
    const eyes = m === 'celebrate'
      ? '<path d="M37 56 Q44 48 51 56" stroke="#3E271A" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M69 56 Q76 48 83 56" stroke="#3E271A" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
      : '<circle cx="44" cy="56" r="5.5" fill="#3E271A"/><circle cx="42" cy="54" r="2" fill="#FFF"/><circle cx="76" cy="56" r="5.5" fill="#3E271A"/><circle cx="74" cy="54" r="2" fill="#FFF"/>';
    const mouth = m === 'thinking'
      ? '<path d="M55 72 Q60 69 65 72" stroke="#3E271A" stroke-width="2.8" fill="none" stroke-linecap="round"/>'
      : m === 'celebrate'
        ? '<path d="M49 69 Q60 82 71 69 Z" fill="#F472B6" stroke="#3E271A" stroke-width="2.5"/>'
        : '<path d="M50 69 Q55 75 60 69 Q65 75 70 69" stroke="#3E271A" stroke-width="2.8" fill="none" stroke-linecap="round"/>';
    const glass = (m === 'thinking' || m === 'happy')
      ? '<g transform="translate(74,64) rotate(-15)"><circle cx="15" cy="15" r="13" fill="#E0F7FF" fill-opacity="0.78" stroke="#2563EB" stroke-width="4"/><line x1="25" y1="25" x2="36" y2="36" stroke="#78350F" stroke-width="6" stroke-linecap="round"/><path d="M9 11 Q13 7 18 9" stroke="#FFF" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>'
      : '<text x="88" y="34" font-size="22">✨</text>';

    return (
      '<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">' +
      '<circle cx="60" cy="64" r="46" fill="#FEF3C7" stroke="#F59E0B" stroke-width="3"/>' +
      // Ears
      '<ellipse cx="30" cy="36" rx="12" ry="20" transform="rotate(-22 30 36)" fill="#E68A35" stroke="#4A2E1E" stroke-width="2.5"/>' +
      '<ellipse cx="31" cy="37" rx="6" ry="12" transform="rotate(-22 31 37)" fill="#FFC8B8"/>' +
      '<ellipse cx="90" cy="36" rx="12" ry="20" transform="rotate(22 90 36)" fill="#E68A35" stroke="#4A2E1E" stroke-width="2.5"/>' +
      '<ellipse cx="89" cy="37" rx="6" ry="12" transform="rotate(22 89 37)" fill="#FFC8B8"/>' +
      // Head
      '<ellipse cx="60" cy="64" rx="34" ry="30" fill="#FFF4DF" stroke="#4A2E1E" stroke-width="2.5"/>' +
      '<path d="M27 56 Q33 34 60 35 Q87 34 93 56 Q76 46 60 52 Q44 46 27 56 Z" fill="#F29E44"/>' +
      // Detective Cap
      '<path d="M34 33 Q60 14 86 33 Z" fill="#7C4F2B" stroke="#4A2E1E" stroke-width="2.5"/>' +
      '<rect x="33" y="30" width="54" height="7" rx="3.5" fill="#FBBF24" stroke="#4A2E1E" stroke-width="2"/>' +
      // Cheeks, eyes, nose, mouth
      '<circle cx="35" cy="66" r="6" fill="#FDA4AF" opacity="0.7"/>' +
      '<circle cx="85" cy="66" r="6" fill="#FDA4AF" opacity="0.7"/>' +
      brow + eyes +
      '<ellipse cx="60" cy="63" rx="5.5" ry="4" fill="#3E271A"/>' +
      mouth + glass +
      '</svg>'
    );
  }

  // Cute Mischievous Careless Gremlin ("马虎怪") SVG
  function gremlinSVG(caught) {
    return (
      '<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">' +
      '<circle cx="60" cy="62" r="44" fill="' + (caught ? '#DCFCE7' : '#F3E8FF') + '" stroke="' + (caught ? '#22C55E' : '#A855F7') + '" stroke-width="3"/>' +
      // Fluffy horns
      '<path d="M36 32 L28 16 L46 26 Z" fill="#9333EA" stroke="#4C1D95" stroke-width="2.5"/>' +
      '<path d="M84 32 L92 16 L74 26 Z" fill="#9333EA" stroke="#4C1D95" stroke-width="2.5"/>' +
      // Body
      '<ellipse cx="60" cy="66" rx="32" ry="30" fill="#A855F7" stroke="#4C1D95" stroke-width="2.5"/>' +
      // Goofy eyes
      '<circle cx="46" cy="58" r="8" fill="#FFF" stroke="#4C1D95" stroke-width="2"/>' +
      '<circle cx="74" cy="58" r="8" fill="#FFF" stroke="#4C1D95" stroke-width="2"/>' +
      (caught
        ? '<path d="M42 54 L50 62 M50 54 L42 62" stroke="#4C1D95" stroke-width="2.6"/><path d="M70 54 L78 62 M78 54 L70 62" stroke="#4C1D95" stroke-width="2.6"/>'
        : '<circle cx="48" cy="58" r="3.6" fill="#1E1B4B"/><circle cx="72" cy="56" r="3.6" fill="#1E1B4B"/>') +
      // Silly tooth grin
      '<path d="M45 75 Q60 ' + (caught ? '68' : '86') + ' 75 75" stroke="#4C1D95" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      (caught ? '' : '<polygon points="52,77 56,84 60,78" fill="#FFF"/>') +
      '</svg>'
    );
  }

  // Analog Clock SVG (Orange short thick hour hand, Blue long thin minute hand - matches Grade 1 worksheet!)
  function clockSVG(hour, minute) {
    const hAngle = ((hour % 12) + minute / 60) * 30 - 90;
    const mAngle = minute * 6 - 90;
    const hx = 100 + Math.cos((hAngle * Math.PI) / 180) * 44;
    const hy = 100 + Math.sin((hAngle * Math.PI) / 180) * 44;
    const mx = 100 + Math.cos((mAngle * Math.PI) / 180) * 66;
    const my = 100 + Math.sin((mAngle * Math.PI) / 180) * 66;

    let ticks = '';
    let nums = '';
    for (let i = 1; i <= 12; i++) {
      const a = (i * 30 - 90) * (Math.PI / 180);
      const x1 = 100 + Math.cos(a) * 80;
      const y1 = 100 + Math.sin(a) * 80;
      const x2 = 100 + Math.cos(a) * 88;
      const y2 = 100 + Math.sin(a) * 88;
      const nx = 100 + Math.cos(a) * 67;
      const ny = 100 + Math.sin(a) * 67 + 5;
      ticks += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#94A3B8" stroke-width="2.5" stroke-linecap="round"/>';
      nums += '<text x="' + nx.toFixed(1) + '" y="' + ny.toFixed(1) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#334155">' + i + '</text>';
    }

    return (
      '<svg viewBox="0 0 200 200" width="186" height="186" aria-label="钟表">' +
      '<circle cx="100" cy="100" r="94" fill="#FEF3C7" stroke="#F59E0B" stroke-width="6"/>' +
      '<circle cx="100" cy="100" r="88" fill="#FFFFFF"/>' +
      ticks + nums +
      // Blue long minute hand
      '<line x1="100" y1="100" x2="' + mx.toFixed(1) + '" y2="' + my.toFixed(1) + '" stroke="#2563EB" stroke-width="5.5" stroke-linecap="round"/>' +
      // Orange short thick hour hand
      '<line x1="100" y1="100" x2="' + hx.toFixed(1) + '" y2="' + hy.toFixed(1) + '" stroke="#F97316" stroke-width="9" stroke-linecap="round"/>' +
      '<circle cx="100" cy="100" r="7" fill="#334155"/>' +
      '<circle cx="100" cy="100" r="3" fill="#FFF"/>' +
      '</svg>' +
      '<div style="display:flex;gap:14px;font-size:12.5px;font-weight:800;margin-top:4px;">' +
      '<span style="color:#EA580C;">● 短粗橘针 = 时针</span>' +
      '<span style="color:#2563EB;">● 细长蓝针 = 分针</span>' +
      '</div>'
    );
  }

  // Frog Number Line SVG (matches 专项七跳蛙数轴: solid green right = +, dashed orange left = -)
  function frogNumberLineSVG(start, jumps, maxVal) {
    const maxN = maxVal || 15;
    const width = 340;
    const padX = 20;
    const step = (width - padX * 2) / maxN;
    const axisY = 104;

    let ticks = '';
    for (let i = 0; i <= maxN; i++) {
      const x = padX + i * step;
      ticks += '<line x1="' + x.toFixed(1) + '" y1="' + (axisY - 5) + '" x2="' + x.toFixed(1) + '" y2="' + (axisY + 5) + '" stroke="#64748B" stroke-width="2"/>';
      ticks += '<text x="' + x.toFixed(1) + '" y="' + (axisY + 21) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">' + i + '</text>';
    }

    let cur = start;
    let arcs = '';
    jumps.forEach(function (delta, idx) {
      const next = cur + delta;
      const x1 = padX + cur * step;
      const x2 = padX + next * step;
      const midX = (x1 + x2) / 2;
      const arcH = 42 + idx * 14;
      const ctrlY = axisY - arcH;
      const isRight = delta > 0;
      const color = isRight ? '#16A34A' : '#EA580C';
      const dash = isRight ? '' : ' stroke-dasharray="6,4"';
      arcs +=
        '<path d="M ' + x1.toFixed(1) + ' ' + (axisY - 4) + ' Q ' + midX.toFixed(1) + ' ' + ctrlY.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + (axisY - 4) + '" fill="none" stroke="' + color + '" stroke-width="3.2"' + dash + '/>';
      // Arrowhead near target
      const dir = isRight ? 1 : -1;
      arcs +=
        '<polygon points="' + x2.toFixed(1) + ',' + (axisY - 4) + ' ' + (x2 - dir * 8).toFixed(1) + ',' + (axisY - 12) + ' ' + (x2 - dir * 2).toFixed(1) + ',' + (axisY - 14) + '" fill="' + color + '"/>';
      arcs +=
        '<text x="' + midX.toFixed(1) + '" y="' + (ctrlY + 12).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="' + color + '">' + (isRight ? ('+' + delta) : String(delta)) + '</text>';
      cur = next;
    });

    const startX = padX + start * step;
    const endX = padX + cur * step;

    return (
      '<svg viewBox="0 0 ' + width + ' 136" style="width:100%;max-width:420px;height:auto;" aria-label="跳蛙数轴">' +
      '<line x1="' + (padX - 6) + '" y1="' + axisY + '" x2="' + (width - padX + 8) + '" y2="' + axisY + '" stroke="#475569" stroke-width="3" stroke-linecap="round"/>' +
      ticks + arcs +
      '<circle cx="' + startX.toFixed(1) + '" cy="' + axisY + '" r="5.5" fill="#F59E0B" stroke="#FFF" stroke-width="1.5"/>' +
      '<circle cx="' + endX.toFixed(1) + '" cy="' + axisY + '" r="6.5" fill="#16A34A" stroke="#FFF" stroke-width="2"/>' +
      '<text x="' + startX.toFixed(1) + '" y="' + (axisY - 10) + '" text-anchor="middle" font-size="18">🐸</text>' +
      '</svg>' +
      '<div style="display:flex;gap:12px;font-size:12px;font-weight:800;margin-top:2px;">' +
      '<span style="color:#16A34A;">— 实线向右跳(+)</span>' +
      '<span style="color:#EA580C;">--- 虚线向左跳(-)</span>' +
      '</div>'
    );
  }

  // Ten / One Bead Counter Abacus SVG (matches 专项二 计数器读数写数)
  function counterSVG(number) {
    const tens = Math.floor(number / 10);
    const ones = number % 10;

    function drawBeads(cx, count, fill, stroke) {
      let out = '';
      for (let i = 0; i < count; i++) {
        const cy = 128 - i * 11;
        out += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="17" ry="5.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      }
      return out;
    }

    return (
      '<svg viewBox="0 0 220 170" width="210" height="162" aria-label="十位个位计数器">' +
      // Rods
      '<rect x="65" y="20" width="8" height="118" rx="4" fill="#CBD5E1" stroke="#64748B" stroke-width="1.5"/>' +
      '<rect x="147" y="20" width="8" height="118" rx="4" fill="#CBD5E1" stroke="#64748B" stroke-width="1.5"/>' +
      // Base
      '<rect x="24" y="134" width="172" height="28" rx="10" fill="#B45309" stroke="#78350F" stroke-width="2.5"/>' +
      '<text x="69" y="153" text-anchor="middle" font-size="14" font-weight="900" fill="#FEF3C7">十位</text>' +
      '<text x="151" y="153" text-anchor="middle" font-size="14" font-weight="900" fill="#FEF3C7">个位</text>' +
      drawBeads(69, tens, '#FB7185', '#BE123C') +
      drawBeads(151, ones, '#38BDF8', '#0369A1') +
      '</svg>'
    );
  }

  // Animal Queue Visualizer (matches 专项一 排队问题!)
  function animalQueueSVG(config) {
    // config: { totalShown, focusIndex, secondIndex, label1, label2, highlightMode }
    const total = config.totalShown || 9;
    const animals = ['🐱', '🐻', '🐶', '🦊', '🐼', '🐨', '🐸', '🦁', '🐷', '🐯', '🐵', '🐮', '🐥', '🦄', '🐰', '🦝', '🐹'];
    let items = '';
    const cols = Math.min(total, 10);
    for (let i = 0; i < total; i++) {
      const idx1 = i + 1;
      const isFocus = idx1 === config.focusIndex;
      const isSecond = idx1 === config.secondIndex;
      const isBetween = config.highlightBetween && idx1 > config.focusIndex && idx1 < config.secondIndex;
      let bg = '#FFFDF8';
      let border = '#E6D4BC';
      if (isFocus) { bg = '#FEF3C7'; border = '#F59E0B'; }
      else if (isSecond) { bg = '#DBEAFE'; border = '#2563EB'; }
      else if (isBetween) { bg = '#DCFCE7'; border = '#22C55E'; }

      const icon = isFocus ? (config.focusEmoji || '🐰') : isSecond ? (config.secondEmoji || '🐻') : animals[i % animals.length];
      items +=
        '<div style="display:flex;flex-direction:column;align-items:center;padding:5px 4px;border-radius:12px;background:' + bg + ';border:2px solid ' + border + ';min-width:34px;">' +
        '<span style="font-size:20px;line-height:1.1;">' + icon + '</span>' +
        '<span style="font-size:10px;font-weight:900;color:#78350F;">' + (config.hideNumbers ? '•' : idx1) + '</span>' +
        '</div>';
    }
    return (
      '<div style="width:100%;background:#FFFBF3;border:2px dashed #E5C89E;border-radius:16px;padding:10px 8px;">' +
      '<div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:800;color:#92400E;margin-bottom:6px;padding:0 4px;">' +
      '<span>⬅️ 前面（排头）</span><span>后面（排尾）➡️</span>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:5px;grid-template-columns:repeat(' + cols + ',auto);">' +
      items +
      '</div></div>'
    );
  }

  // Colored Shape SVG for Mark-to-Count & English Orders
  function shapeSVG(shape, colorHex, size) {
    const s = size || 42;
    if (shape === 'circle') {
      return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="' + colorHex + '" stroke="#334155" stroke-width="2.5"/></svg>';
    }
    if (shape === 'triangle') {
      return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 48 48"><polygon points="24,6 43,40 5,40" fill="' + colorHex + '" stroke="#334155" stroke-width="2.5" stroke-linejoin="round"/></svg>';
    }
    if (shape === 'square') {
      return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 48 48"><rect x="7" y="7" width="34" height="34" rx="5" fill="' + colorHex + '" stroke="#334155" stroke-width="2.5"/></svg>';
    }
    // star
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 48 48"><polygon points="24,4 29.8,16.6 43.6,18.2 33.4,27.8 36,41.6 24,34.8 12,41.6 14.6,27.8 4.4,18.2 18.2,16.6" fill="' + colorHex + '" stroke="#334155" stroke-width="2.3" stroke-linejoin="round"/></svg>';
  }

  // Per-character Pinyin Ruby renderer:
  // Input format: "小(xiǎo)红(hóng)有(yǒu) 3 个(gè)" OR highlight markers "[[不(bù)要(yào)]]"
  function renderRuby(encodedText, showTrapHighlight) {
    if (!encodedText) return '';
    let text = String(encodedText);

    // Replace trap markers [[...]] with span (highlighted if showTrapHighlight is true)
    text = text.replace(/\[\[([\s\S]*?)\]\]/g, function (_, inner) {
      if (showTrapHighlight) {
        return '<span class="trap-highlight">' + inner + '</span>';
      }
      return inner;
    });

    // Convert 汉字(pinyin) into <ruby>汉字<rt>pinyin</rt></ruby>
    text = text.replace(/([\u4e00-\u9fff])\(([a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+)\)/g, function (_, ch, py) {
      return '<ruby>' + ch + '<rt>' + py + '</rt></ruby>';
    });

    return text;
  }

  // Strip pinyin markup to plain Chinese text for TTS speech
  function stripRuby(encodedText) {
    if (!encodedText) return '';
    return String(encodedText)
      .replace(/\[\[|\]\]/g, '')
      .replace(/([\u4e00-\u9fff])\(([a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+)\)/g, '$1');
  }

  CD.Art = {
    STICKERS,
    doudouSVG,
    gremlinSVG,
    clockSVG,
    frogNumberLineSVG,
    counterSVG,
    animalQueueSVG,
    shapeSVG,
    renderRuby,
    stripRuby
  };
})(typeof window !== 'undefined' ? window : globalThis);
