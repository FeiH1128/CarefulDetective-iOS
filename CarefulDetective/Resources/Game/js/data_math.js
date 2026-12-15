(function (global) {
  'use strict';

  const CD = (global.CD = global.CD || {});

  const MATH_MODES = [
    {
      id: 'sign_trap',
      name: '符号捉迷藏',
      emoji: '➕',
      bg: '#DBEAFE',
      tip: '先用放大镜认清 + 还是 -，专治把加减号看反！',
      pill: '防看错符号 · 二段确认'
    },
    {
      id: 'teacher_check',
      name: '我是小老师',
      emoji: '🧐',
      bg: '#FEF3C7',
      tip: '抓出马虎怪算错的那道题，练就自查作业超能力！',
      pill: '帮马虎怪改错'
    },
    {
      id: 'queue_master',
      name: '小动物排队站',
      emoji: '🐰',
      bg: '#DCFCE7',
      tip: '一年级排队母题可视化：一共/之间/看书页码不漏算自己！',
      pill: '专项一 · 排队问题'
    },
    {
      id: 'more_less',
      name: '比多比少侦探局',
      emoji: '⚖️',
      bg: '#F3E8FF',
      tip: '细心分辨“谁比谁多/少”、数位十位个位和“同样多”！',
      pill: '专项四 & 九 · 审题防陷阱'
    },
    {
      id: 'clock_detective',
      name: '森林小钟表',
      emoji: '⏰',
      bg: '#FFEDD5',
      tip: '橘色短时针 + 蓝色长分针，整时半时绝不看反！',
      pill: '专项六 · 认识钟表'
    },
    {
      id: 'frog_line',
      name: '跳蛙数轴冒险',
      emoji: '🐸',
      bg: '#D1FAE5',
      tip: '看清青蛙向右跳(+)还是向左跳(-)，连加连减不数错！',
      pill: '专项七 · 跳蛙数轴'
    },
    {
      id: 'counter_and_count',
      name: '计数器与点数标勾',
      emoji: '🧮',
      bg: '#E0F2FE',
      tip: '十位个位珠子读写数 + 边点边打勾，分类计数不重不漏！',
      pill: '专项二 · 数位 & 做记号数数'
    }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function uniqueNumberOptions(correct, candidates, minVal, maxVal) {
    const lo = typeof minVal === 'number' ? minVal : 0;
    const hi = typeof maxVal === 'number' ? maxVal : 100;
    const set = [correct];
    for (let i = 0; i < candidates.length && set.length < 4; i++) {
      const v = candidates[i];
      if (Number.isInteger(v) && v >= lo && v <= hi && !set.includes(v)) {
        set.push(v);
      }
    }
    const deltas = [1, -1, 2, -2, 3, -3, 10, -10];
    let guard = 0;
    while (set.length < 4 && guard < 40) {
      const v = correct + deltas[guard % deltas.length] + (guard >= 8 ? randInt(-4, 4) : 0);
      if (v >= lo && v <= hi && !set.includes(v)) {
        set.push(v);
      }
      guard++;
    }
    return shuffle(set).map(function (v) {
      return { value: String(v), label: String(v) };
    });
  }

  function numToChinese(n) {
    const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
    if (n < 10) return digits[n];
    if (n === 10) return '十';
    if (n < 20) return '十' + digits[n % 10];
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return digits[tens] + '十' + (ones === 0 ? '' : digits[ones]);
  }

  // 1. Sign Trap Generator (with intentional twin + / - pairs!)
  function makeSignTrapBatch(count, grade) {
    const isG2 = grade === 'g2';
    const list = [];
    let i = 0;
    while (list.length < count) {
      const makeTwin = list.length + 1 < count && i % 2 === 0;
      let a, b;
      if (isG2) {
        a = randInt(18, 65);
        b = randInt(6, 28);
      } else {
        a = randInt(7, 15);
        b = randInt(3, Math.min(9, a - 1));
        if (a + b > 20) b = Math.max(2, 20 - a);
      }
      const firstOp = Math.random() < 0.5 ? '+' : '-';
      const ops = makeTwin ? [firstOp, firstOp === '+' ? '-' : '+'] : [firstOp];
      for (let k = 0; k < ops.length && list.length < count; k++) {
        const op = ops[k];
        const ans = op === '+' ? a + b : a - b;
        const swapTrap = op === '+' ? Math.max(0, a - b) : a + b;
        const options = uniqueNumberOptions(ans, [swapTrap, ans + 1, ans - 1, ans + 2], 0, isG2 ? 100 : 25);
        list.push({
          id: 'math_sign_' + a + '_' + op + '_' + b + '_' + list.length,
          subject: 'math',
          mode: 'sign_trap',
          badge: '数学 · 符号捉迷藏',
          carelessType: 'math_sign',
          kind: 'sign_trap',
          a: a,
          b: b,
          op: op,
          requireSignConfirm: true,
          promptRuby: k === 1
            ? '注(zhù)意(yì)！马(mǎ)虎(hu)怪(guài)把(bǎ)符(fú)号(hào)[[' + (op === '+' ? '偷(tōu)换(huàn)成(chéng)加(jiā)号(hào)' : '偷(tōu)换(huàn)成(chéng)减(jiǎn)号(hào)') + ']]啦(la)，先(xiān)看(kàn)符(fú)号(hào)再(zài)算(suàn)！'
            : '先(xiān)用(yòng)放(fàng)大(dà)镜(jìng)认(rèn)清(qīng)[[加(jiā)号(hào)还(hái)是(shì)减(jiǎn)号(hào)]]，再(zài)选(xuǎn)出(chū)正(zhèng)确(què)答(dá)案(àn)！',
          options: options,
          answer: String(ans),
          hint: op === '+'
            ? '看清啦，中间是【+ 加号】，要变多：' + a + ' + ' + b + ' = ' + ans + '！'
            : '看清啦，中间是【- 减号】，要变少：' + a + ' - ' + b + ' = ' + ans + '！',
          summary: a + ' ' + op + ' ' + b + ' = ' + ans
        });
      }
      i++;
    }
    return list;
  }

  // 2. Teacher Error-Check ("我是小老师 · 抓出算错的那一道")
  function makeTeacherCheckQuestion(idx, grade) {
    const isG2 = grade === 'g2';
    const equations = [];

    function genCorrect() {
      const op = Math.random() < 0.5 ? '+' : '-';
      let a, b;
      if (isG2) {
        if (op === '+') { a = randInt(15, 55); b = randInt(8, 35); }
        else { a = randInt(25, 85); b = randInt(7, a - 5); }
      } else {
        if (op === '+') { a = randInt(4, 12); b = randInt(3, 20 - a); }
        else { a = randInt(9, 19); b = randInt(3, a - 1); }
      }
      return { a: a, b: b, op: op, ans: op === '+' ? a + b : a - b };
    }

    const used = new Set();
    while (equations.length < 3) {
      const eq = genCorrect();
      const key = eq.a + eq.op + eq.b;
      if (!used.has(key)) {
        used.add(key);
        equations.push(eq);
      }
    }

    const wrongIdx = randInt(0, 2);
    const target = equations[wrongIdx];
    let wrongVal;
    let trapReason;
    if (target.op === '-' && target.a + target.b <= (isG2 ? 99 : 25) && Math.random() < 0.55) {
      wrongVal = target.a + target.b;
      trapReason = '马虎怪把【减号 -】看成【加号 +】啦！正确得数是 ' + target.ans + '。';
    } else if (target.op === '+' && target.a - target.b >= 1 && Math.random() < 0.45) {
      wrongVal = target.a - target.b;
      trapReason = '马虎怪把【加号 +】看成【减号 -】啦！正确得数是 ' + target.ans + '。';
    } else {
      const delta = Math.random() < 0.5 ? 1 : -1;
      wrongVal = Math.max(0, target.ans + delta);
      if (wrongVal === target.ans) wrongVal = target.ans + 1;
      trapReason = '马虎怪进位/退位粗心算偏了 1！仔细再算：' + target.a + ' ' + target.op + ' ' + target.b + ' = ' + target.ans + '。';
    }

    const options = equations.map(function (eq, i) {
      const shown = i === wrongIdx ? wrongVal : eq.ans;
      return {
        value: String(i),
        label: eq.a + ' ' + eq.op + ' ' + eq.b + ' = ' + shown,
        isHomework: true
      };
    });

    return {
      id: 'math_teacher_' + target.a + '_' + target.op + '_' + target.b + '_' + idx,
      subject: 'math',
      mode: 'teacher_check',
      badge: '数学 · 我是小老师',
      carelessType: 'math_sign',
      kind: 'choice',
      singleCol: true,
      promptRuby: '马(mǎ)虎(hu)怪(guài)交(jiāo)了(le) 3 道(dào)作(zuò)业(yè)，请(qǐng)找(zhǎo)出(chū)[[算(suàn)错(cuò)的(de)那(nà)一(yī)道(dào)]]！',
      options: options,
      answer: String(wrongIdx),
      hint: trapReason,
      summary: '改错：' + target.a + ' ' + target.op + ' ' + target.b + ' = ' + target.ans + '（错写成 ' + wrongVal + '）'
    };
  }

  // 3. Animal Queue Master (专项一：排队问题 6 大母题！)
  function makeQueueQuestion(subtypeIdx) {
    const type = subtypeIdx % 6;
    if (type === 0) {
      // 前有几 + 后有几 + 1（别忘算自己）
      const front = randInt(2, 6);
      const back = randInt(2, 6);
      const ans = front + back + 1;
      return {
        id: 'math_queue_total1_' + front + '_' + back,
        subject: 'math',
        mode: 'queue_master',
        badge: '数学 · 排队问题',
        carelessType: 'math_detail',
        kind: 'queue',
        queueConfig: { totalShown: ans, focusIndex: front + 1, focusEmoji: '🐰', hideNumbers: true },
        promptRuby: '排(pái)队(duì)时(shí)，小(xiǎo)兔(tù)的(de)前(qián)面(miàn)有(yǒu) ' + front + ' 只(zhī)，后(hòu)面(miàn)有(yǒu) ' + back + ' 只(zhī)，这(zhè)一(yī)队(duì)[[一(yī)共(gòng)]]有(yǒu)几(jǐ)只(zhī)小(xiǎo)动(dòng)物(wù)？',
        options: uniqueNumberOptions(ans, [front + back, front + back - 1, ans + 1], 3, 20),
        answer: String(ans),
        hint: '口诀：前有几 + 后有几 + 1（别忘算小兔自己！）：' + front + ' + ' + back + ' + 1 = ' + ans + ' 只！',
        summary: '排队前有' + front + '后有' + back + '，一共 ' + ans + ' 只（+1算自己）'
      };
    }
    if (type === 1) {
      // 从前数排第几 + 从后数排第几 - 1（减去重复算的自己）
      const fromFront = randInt(3, 7);
      const fromBack = randInt(3, 7);
      const ans = fromFront + fromBack - 1;
      return {
        id: 'math_queue_total2_' + fromFront + '_' + fromBack,
        subject: 'math',
        mode: 'queue_master',
        badge: '数学 · 排队问题',
        carelessType: 'math_detail',
        kind: 'queue',
        queueConfig: { totalShown: ans, focusIndex: fromFront, focusEmoji: '🐶', hideNumbers: true },
        promptRuby: '小(xiǎo)动(dòng)物(wù)做(zuò)早(zǎo)操(cāo)，从(cóng)前(qián)数(shǔ)豆(dòu)豆(dòu)[[排(pái)第(dì) ' + fromFront + ']]，从(cóng)后(hòu)数(shǔ)[[排(pái)第(dì) ' + fromBack + ']]，一(yī)共(gòng)有(yǒu)几(jǐ)只(zhī)？',
        options: uniqueNumberOptions(ans, [fromFront + fromBack, fromFront + fromBack + 1, ans - 1], 3, 20),
        answer: String(ans),
        hint: '口诀：前第几 + 后第几 - 1（豆豆被数了两次，要减 1！）：' + fromFront + ' + ' + fromBack + ' - 1 = ' + ans + ' 只！',
        summary: '从前第' + fromFront + '从后第' + fromBack + '，一共 ' + ans + ' 只（-1去重）'
      };
    }
    if (type === 2) {
      // 求之间（大数 - 小数 - 1，两头不算）
      const p1 = randInt(2, 6);
      const gap = randInt(2, 6);
      const p2 = p1 + gap + 1;
      return {
        id: 'math_queue_between_' + p1 + '_' + p2,
        subject: 'math',
        mode: 'queue_master',
        badge: '数学 · 排队求之间',
        carelessType: 'math_detail',
        kind: 'queue',
        queueConfig: { totalShown: p2 + 1, focusIndex: p1, secondIndex: p2, focusEmoji: '🐰', secondEmoji: '🐻', highlightBetween: true },
        promptRuby: '排(pái)队(duì)领(lǐng)红(hóng)花(huā)，小(xiǎo)兔(tù)排(pái)第(dì) ' + p1 + '，小(xiǎo)熊(xióng)排(pái)第(dì) ' + p2 + '，它(tā)们(men)[[之(zhī)间(jiān)]]有(yǒu)几(jǐ)只(zhī)小(xiǎo)动(dòng)物(wù)？',
        options: uniqueNumberOptions(gap, [p2 - p1, p2 - p1 + 1, gap - 1], 1, 15),
        answer: String(gap),
        hint: '口诀：求“之间”两头都不算 = 大数 - 小数 - 1：' + p2 + ' - ' + p1 + ' - 1 = ' + gap + ' 只！',
        summary: '第' + p1 + '和第' + p2 + '之间有 ' + gap + ' 只（两头不算）'
      };
    }
    if (type === 3) {
      // 看书页码（大数 - 小数 + 1，两头都算）
      const startPage = randInt(5, 10);
      const readCount = randInt(4, 8);
      const endPage = startPage + readCount - 1;
      return {
        id: 'math_queue_pages_' + startPage + '_' + endPage,
        subject: 'math',
        mode: 'queue_master',
        badge: '数学 · 看书页码',
        carelessType: 'math_detail',
        kind: 'choice',
        visualEmoji: '📖',
        promptRuby: '天(tiān)天(tiān)看(kàn)故(gù)事(shì)书(shū)，今(jīn)天(tiān)[[从(cóng)第(dì) ' + startPage + ' 页(yè)看(kàn)到(dào)第(dì) ' + endPage + ' 页(yè)]]，今(jīn)天(tiān)一(yī)共(gòng)看(kàn)了(le)几(jǐ)页(yè)？',
        options: uniqueNumberOptions(readCount, [endPage - startPage, endPage - startPage - 1, readCount + 1], 2, 18),
        answer: String(readCount),
        hint: '第 ' + startPage + ' 页和第 ' + endPage + ' 页都看了！所以要 +1：' + endPage + ' - ' + startPage + ' + 1 = ' + readCount + ' 页！',
        summary: '从第' + startPage + '页看到第' + endPage + '页，共看 ' + readCount + ' 页'
      };
    }
    if (type === 4) {
      // 排队求剩余（总数 - 第几）
      const total = randInt(10, 15);
      const pos = randInt(3, total - 3);
      const behind = total - pos;
      return {
        id: 'math_queue_rest_' + total + '_' + pos,
        subject: 'math',
        mode: 'queue_master',
        badge: '数学 · 排队求剩余',
        carelessType: 'math_detail',
        kind: 'queue',
        queueConfig: { totalShown: total, focusIndex: pos, focusEmoji: '🦊' },
        promptRuby: '一(yī)共(gòng)有(yǒu) ' + total + ' 只(zhī)小(xiǎo)动(dòng)物(wù)排(pái)队(duì)，从(cóng)前(qián)数(shǔ)小(xiǎo)狐(hú)狸(li)排(pái)第(dì) ' + pos + '，它(tā)[[后(hòu)面(miàn)]]还(hái)有(yǒu)几(jǐ)只(zhī)？',
        options: uniqueNumberOptions(behind, [behind - 1, behind + 1, total - pos + 2], 1, 18),
        answer: String(behind),
        hint: '一共 ' + total + ' 只，去掉排第 ' + pos + ' 和它前面的共 ' + pos + ' 只：' + total + ' - ' + pos + ' = ' + behind + ' 只！',
        summary: '共' + total + '只排第' + pos + '，后面还有 ' + behind + ' 只'
      };
    }
    // 推迟星期几
    const days = ['一', '二', '三', '四', '五', '六'];
    const startIdx = randInt(0, 2); // 星期一 ~ 星期三
    const delay = randInt(2, 3);
    const targetIdx = startIdx + delay;
    const ansLabel = '星期' + days[targetIdx];
    const opts = shuffle([
      ansLabel,
      '星期' + days[Math.max(0, targetIdx - 1)],
      '星期' + days[Math.min(5, targetIdx + 1)],
      '星期' + days[Math.max(0, startIdx + delay - 2)]
    ]);
    // ensure unique 4 options
    const uniq = [];
    opts.concat(['星期一', '星期二', '星期三', '星期四', '星期五', '星期六']).forEach(function (d) {
      if (uniq.length < 4 && !uniq.includes(d)) uniq.push(d);
    });
    return {
      id: 'math_queue_delay_' + startIdx + '_' + delay,
      subject: 'math',
      mode: 'queue_master',
      badge: '数学 · 推迟问题',
      carelessType: 'math_detail',
      kind: 'choice',
      visualEmoji: '📅',
      promptRuby: '学(xué)校(xiào)原(yuán)定(dìng)星(xīng)期(qī)' + days[startIdx] + '开(kāi)运(yùn)动(dòng)会(huì)，因(yīn)为(wèi)下(xià)雨(yǔ)[[推(tuī)迟(chí)了(le) ' + delay + ' 天(tiān)]]，推(tuī)迟(chí)后(hòu)星(xīng)期(qī)几(jǐ)开(kāi)？',
      options: shuffle(uniq).map(function (v) { return { value: v, label: v }; }),
      answer: ansLabel,
      hint: '口诀：推迟几天就加几！' + (startIdx + 1) + ' + ' + delay + ' = ' + (targetIdx + 1) + '，所以是' + ansLabel + '！',
      summary: '星期' + days[startIdx] + '推迟' + delay + '天 → ' + ansLabel
    };
  }

  // 4. More/Less & Place Value Traps (专项四 + 专项九 + 专项三同样多)
  function makeMoreLessQuestion(idx) {
    const type = idx % 7;
    if (type === 0) {
      // 比 A 多 B 的数是？
      const a = randInt(6, 13);
      const b = randInt(3, 6);
      const ans = a + b;
      return {
        id: 'math_ml_0_' + a + '_' + b,
        subject: 'math',
        mode: 'more_less',
        badge: '数学 · 比多比少',
        carelessType: 'math_detail',
        kind: 'choice',
        promptRuby: '比(bǐ) ' + a + ' [[多(duō) ' + b + ']] 的(de)数(shù)是(shì)多(duō)少(shǎo)？',
        options: uniqueNumberOptions(ans, [a - b, ans + 1, ans - 1], 1, 25),
        answer: String(ans),
        hint: '比 ' + a + ' 多 ' + b + '，就是变大用加法：' + a + ' + ' + b + ' = ' + ans + '！',
        summary: '比' + a + '多' + b + ' = ' + ans
      };
    }
    if (type === 1) {
      // A 比（？）多 B — 超级经典粗心陷阱！看到“多”反而要减！
      const ans = randInt(5, 11);
      const b = randInt(3, 6);
      const a = ans + b;
      return {
        id: 'math_ml_1_' + a + '_' + b,
        subject: 'math',
        mode: 'more_less',
        badge: '数学 · 审题陷阱',
        carelessType: 'math_detail',
        kind: 'choice',
        promptRuby: a + ' [[比(bǐ)（ ？ ）多(duō) ' + b + ']]，括(kuò)号(hào)里(lǐ)应(yīng)该(gāi)填(tián)几(jǐ)？',
        options: uniqueNumberOptions(ans, [a + b, ans + 1, ans - 1], 1, 25),
        answer: String(ans),
        hint: '小心马虎怪！' + a + ' 是大数，括号里的数更小！所以要用减法：' + a + ' - ' + b + ' = ' + ans + '！',
        summary: a + ' 比（' + ans + '）多 ' + b
      };
    }
    if (type === 2) {
      // A 比（？）少 B — 看到“少”反而要加！
      const a = randInt(5, 12);
      const b = randInt(3, 6);
      const ans = a + b;
      return {
        id: 'math_ml_2_' + a + '_' + b,
        subject: 'math',
        mode: 'more_less',
        badge: '数学 · 审题陷阱',
        carelessType: 'math_detail',
        kind: 'choice',
        promptRuby: a + ' [[比(bǐ)（ ？ ）少(shǎo) ' + b + ']]，括(kuò)号(hào)里(lǐ)应(yīng)该(gāi)填(tián)几(jǐ)？',
        options: uniqueNumberOptions(ans, [Math.max(1, a - b), ans - 1, ans + 1], 1, 25),
        answer: String(ans),
        hint: '小心马虎怪！' + a + ' 比括号里的数小，说明括号里是大数！要用加法：' + a + ' + ' + b + ' = ' + ans + '！',
        summary: a + ' 比（' + ans + '）少 ' + b
      };
    }
    if (type === 3) {
      // （？）比 A 少 B
      const a = randInt(12, 19);
      const b = randInt(3, 7);
      const ans = a - b;
      return {
        id: 'math_ml_3_' + a + '_' + b,
        subject: 'math',
        mode: 'more_less',
        badge: '数学 · 比多比少',
        carelessType: 'math_detail',
        kind: 'choice',
        promptRuby: '（ ？ ）[[比(bǐ) ' + a + ' 少(shǎo) ' + b + ']]，括(kuò)号(hào)里(lǐ)填(tián)几(jǐ)？',
        options: uniqueNumberOptions(ans, [a + b, ans + 1, ans - 1], 1, 26),
        answer: String(ans),
        hint: '括号里的数比 ' + a + ' 少 ' + b + '，用减法：' + a + ' - ' + b + ' = ' + ans + '！',
        summary: '（' + ans + '）比' + a + '少' + b
      };
    }
    if (type === 4) {
      // 数位顺序陷阱：故意把个位写在前面！
      const ones = randInt(2, 9);
      const tens = 1;
      const ans = tens * 10 + ones;
      const reversed = ones * 10 + tens;
      return {
        id: 'math_ml_place_' + ones,
        subject: 'math',
        mode: 'more_less',
        badge: '数学 · 数位防看反',
        carelessType: 'math_detail',
        kind: 'choice',
        promptRuby: '一(yī)个(gè)数(shù)的(de)[[个(gè)位(wèi)上(shàng)是(shì) ' + ones + '，十(shí)位(wèi)上(shàng)是(shì) 1]]，这(zhè)个(gè)数(shù)是(shì)？',
        options: uniqueNumberOptions(ans, [reversed, ans + 1, ans - 1], 10, 99),
        answer: String(ans),
        hint: '马虎怪故意把“个位”写在前面啦！十位在左是 1，个位在右是 ' + ones + '，合起来是 ' + ans + '（不是 ' + reversed + '）！',
        summary: '个位' + ones + '十位1 → ' + ans
      };
    }
    if (type === 5) {
      // 同样多应用题（专项三经典题）
      const n = randInt(5, 9);
      const ans = n + n;
      return {
        id: 'math_ml_same_' + n,
        subject: 'math',
        mode: 'more_less',
        badge: '数学 · 细心读应用题',
        carelessType: 'math_detail',
        kind: 'choice',
        visualEmoji: '🌺🌼',
        promptRuby: '小(xiǎo)明(míng)种(zhòng)了(le) ' + n + ' 盆(pén)红(hóng)花(huā)，又(yòu)种(zhòng)了(le)[[同(tóng)样(yàng)多(duō)]]的(de)黄(huáng)花(huā)，一(yī)共(gòng)有(yǒu)几(jǐ)盆(pén)花(huā)？',
        options: uniqueNumberOptions(ans, [n, n + 1, ans - 1], 2, 20),
        answer: String(ans),
        hint: '“同样多”意思是黄花也是 ' + n + ' 盆！一共：' + n + ' + ' + n + ' = ' + ans + ' 盆！',
        summary: n + '盆红花 + 同样多黄花 = ' + ans + '盆'
      };
    }
    // 先飞走又飞走（专项三高频陷阱：看到“飞走”就用减，其实问“一共飞走多少”要用加！）
    const a = randInt(4, 9);
    const b = randInt(3, 8);
    const ans = a + b;
    return {
      id: 'math_ml_fly_' + a + '_' + b,
      subject: 'math',
      mode: 'more_less',
      badge: '数学 · 审题陷阱',
      carelessType: 'math_detail',
      kind: 'choice',
      visualEmoji: '🦋',
      promptRuby: '草(cǎo)地(dì)上(shàng)先(xiān)飞(fēi)走(zǒu)了(le) ' + a + ' 只(zhī)蝴(hú)蝶(dié)，又(yòu)飞(fēi)走(zǒu)了(le) ' + b + ' 只(zhī)，两(liǎng)次(cì)[[一(yī)共(gòng)飞(fēi)走(zǒu)]]了(le)几(jǐ)只(zhī)？',
      options: uniqueNumberOptions(ans, [Math.abs(a - b) || 1, ans - 1, ans + 1], 1, 20),
      answer: String(ans),
      hint: '别看到“飞走”就用减法！题目问的是两次【一共飞走】几只，要合起来：' + a + ' + ' + b + ' = ' + ans + ' 只！',
      summary: '先飞走' + a + '又飞走' + b + '，一共飞走 ' + ans + ' 只'
    };
  }

  // 5. Analog Clock Detective (专项六：整时与半时)
  function makeClockQuestion(idx) {
    const isHalf = idx % 2 === 1;
    const hour = randInt(1, 12);
    const minute = isHalf ? 30 : 0;
    const fmt = function (h, m) {
      return h + ':' + (m === 0 ? '00' : '30') + '（' + h + '时' + (m === 0 ? '' : '30分') + '）';
    };
    const nextH = hour === 12 ? 1 : hour + 1;
    const prevH = hour === 1 ? 12 : hour - 1;
    const correct = fmt(hour, minute);
    const distractors = isHalf
      ? [fmt(nextH, 30), fmt(hour, 0), fmt(6, 0)]
      : [fmt(hour, 30), fmt(nextH, 0), fmt(prevH, 0)];
    const uniq = [correct];
    distractors.concat([fmt(12, 0), fmt(prevH, 30), fmt(nextH, 30)]).forEach(function (item) {
      if (uniq.length < 4 && !uniq.includes(item)) uniq.push(item);
    });

    return {
      id: 'math_clock_' + hour + '_' + minute + '_' + idx,
      subject: 'math',
      mode: 'clock_detective',
      badge: '数学 · 认识钟表',
      carelessType: 'math_detail',
      kind: 'clock',
      hour: hour,
      minute: minute,
      promptRuby: '看(kàn)清(qīng)[[短(duǎn)橘(jú)时(shí)针(zhēn)]]和(hé)[[长(cháng)蓝(lán)分(fēn)针(zhēn)]]，现(xiàn)在(zài)是(shì)几(jǐ)时(shí)？',
      options: shuffle(uniq).map(function (v) { return { value: v, label: v, textOpt: true }; }),
      answer: correct,
      hint: isHalf
        ? '蓝分针指着 6 是半时(30分)；橘时针走过 ' + hour + ' 还没到 ' + nextH + '，所以是 ' + hour + ' 时 30 分！'
        : '蓝分针指着 12 是整时；橘时针正指着 ' + hour + '，所以是 ' + hour + ' 时整！',
      summary: '钟表认读：' + correct
    };
  }

  // 6. Frog Number Line (专项七：跳蛙数轴)
  function makeFrogLineQuestion(idx) {
    const twoStep = idx % 2 === 1;
    let start, jumps, expr, ans, distractors, tip;
    if (!twoStep) {
      const goRight = Math.random() < 0.5;
      if (goRight) {
        start = randInt(2, 7);
        const step = randInt(3, 7);
        jumps = [step];
        ans = start + step;
        expr = start + ' + ' + step + ' = ' + ans;
        distractors = [
          start + ' - ' + step + ' = ' + Math.max(0, start - step),
          start + ' + ' + (step + 1) + ' = ' + (ans + 1),
          (start + 1) + ' + ' + step + ' = ' + (ans + 1)
        ];
        tip = '小青蛙从 ' + start + ' 出发，绿色实线向右跳了 ' + step + ' 格（加法），停在 ' + ans + '：' + expr + '！';
      } else {
        start = randInt(8, 14);
        const step = randInt(3, 6);
        jumps = [-step];
        ans = start - step;
        expr = start + ' - ' + step + ' = ' + ans;
        distractors = [
          start + ' + ' + step + ' = ' + (start + step),
          start + ' - ' + (step - 1) + ' = ' + (ans + 1),
          start + ' - ' + (step + 1) + ' = ' + Math.max(0, ans - 1)
        ];
        tip = '小青蛙从 ' + start + ' 出发，橙色虚线向左跳了 ' + step + ' 格（减法），停在 ' + ans + '：' + expr + '！';
      }
    } else {
      const pattern = idx % 3;
      if (pattern === 0) {
        start = randInt(1, 4);
        const j1 = randInt(2, 4);
        const j2 = randInt(2, 5);
        jumps = [j1, j2];
        ans = start + j1 + j2;
        expr = start + ' + ' + j1 + ' + ' + j2 + ' = ' + ans;
        distractors = [
          start + ' + ' + j1 + ' - ' + j2 + ' = ' + Math.max(0, start + j1 - j2),
          start + ' + ' + (j1 + 1) + ' + ' + j2 + ' = ' + (ans + 1),
          start + ' + ' + j1 + ' + ' + (j2 - 1) + ' = ' + (ans - 1)
        ];
        tip = '两步都是绿色实线向右跳：从 ' + start + ' 先 + ' + j1 + ' 再 + ' + j2 + '，停在 ' + ans + '！';
      } else if (pattern === 1) {
        start = randInt(10, 14);
        const j1 = randInt(2, 4);
        const j2 = randInt(2, 4);
        jumps = [-j1, -j2];
        ans = start - j1 - j2;
        expr = start + ' - ' + j1 + ' - ' + j2 + ' = ' + ans;
        distractors = [
          start + ' - ' + j1 + ' + ' + j2 + ' = ' + (start - j1 + j2),
          start + ' - ' + (j1 + 1) + ' - ' + j2 + ' = ' + Math.max(0, ans - 1),
          start + ' - ' + j1 + ' - ' + (j2 - 1) + ' = ' + (ans + 1)
        ];
        tip = '两步都是橙色虚线向左跳：从 ' + start + ' 先 - ' + j1 + ' 再 - ' + j2 + '，停在 ' + ans + '！';
      } else {
        start = randInt(3, 6);
        const j1 = randInt(4, 6);
        const j2 = randInt(2, 4);
        jumps = [j1, -j2];
        ans = start + j1 - j2;
        expr = start + ' + ' + j1 + ' - ' + j2 + ' = ' + ans;
        distractors = [
          start + ' + ' + j1 + ' + ' + j2 + ' = ' + (start + j1 + j2),
          start + ' - ' + j1 + ' + ' + j2 + ' = ' + Math.max(0, start - j1 + j2),
          start + ' + ' + j1 + ' - ' + (j2 + 1) + ' = ' + (ans - 1)
        ];
        tip = '先向右跳(实线 + ' + j1 + ')，再向左跳(虚线 - ' + j2 + ')，停在 ' + ans + '！';
      }
    }

    const uniq = [expr];
    distractors.forEach(function (d) {
      if (uniq.length < 4 && !uniq.includes(d)) uniq.push(d);
    });

    return {
      id: 'math_frog_' + start + '_' + jumps.join('_') + '_' + idx,
      subject: 'math',
      mode: 'frog_line',
      badge: '数学 · 跳蛙数轴',
      carelessType: 'math_detail',
      kind: 'frog_line',
      start: start,
      jumps: jumps,
      maxVal: 15,
      promptRuby: '仔(zǐ)细(xì)看(kàn)小(xiǎo)青(qīng)蛙(wā)的(de)[[起(qǐ)点(diǎn)和(hé)方(fāng)向(xiàng)]]，哪(nǎ)个(gè)算(suàn)式(shì)是(shì)对(duì)的(de)？',
      options: shuffle(uniq).map(function (v) { return { value: v, label: v, textOpt: true }; }),
      answer: expr,
      hint: tip,
      summary: '跳蛙数轴：' + expr
    };
  }

  // 7. Bead Counter & Mark-to-Count (专项二读写数 + 边点边打勾分类计数)
  function makeCounterOrMarkQuestion(idx) {
    if (idx % 2 === 0) {
      // Counter bead reading/writing
      const pool = [10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 7, 12];
      const num = pool[randInt(0, pool.length - 1)];
      const askReading = Math.random() < 0.5;
      const cn = numToChinese(num);
      if (askReading) {
        const wrongNums = [num + 1, num - 1, num === 20 ? 2 : (num < 10 ? num + 10 : num % 10 || 10)];
        const uniq = [cn];
        wrongNums.forEach(function (w) {
          if (w >= 1 && w <= 20) {
            const c = numToChinese(w);
            if (!uniq.includes(c)) uniq.push(c);
          }
        });
        ['十二', '十六', '二十', '十', '十五'].forEach(function (f) {
          if (uniq.length < 4 && !uniq.includes(f)) uniq.push(f);
        });
        return {
          id: 'math_counter_read_' + num + '_' + idx,
          subject: 'math',
          mode: 'counter_and_count',
          badge: '数学 · 计数器读数',
          carelessType: 'math_detail',
          kind: 'counter',
          number: num,
          promptRuby: '看(kàn)清(qīng)十(shí)位(wèi)和(hé)个(gè)位(wèi)的(de)珠(zhū)子(zi)，这(zhè)个(gè)数(shù)[[读(dú)作(zuò)]]（用(yòng)汉(hàn)字(zì)）什(shén)么(me)？',
          options: shuffle(uniq).map(function (v) { return { value: v, label: v }; }),
          answer: cn,
          hint: '十位有 ' + Math.floor(num / 10) + ' 颗珠子，个位有 ' + (num % 10) + ' 颗珠子，读作【' + cn + '】！',
          summary: '计数器 ' + num + ' 读作：' + cn
        };
      } else {
        const rev = (num % 10) * 10 + Math.floor(num / 10);
        const candidates = [rev, num + 1, Math.max(1, num - 1), num === 20 ? 2 : 10];
        return {
          id: 'math_counter_write_' + num + '_' + idx,
          subject: 'math',
          mode: 'counter_and_count',
          badge: '数学 · 计数器写数',
          carelessType: 'math_detail',
          kind: 'counter',
          number: num,
          promptRuby: '数(shǔ)清(qīng)十(shí)位(wèi)和(hé)个(gè)位(wèi)的(de)珠(zhū)子(zi)，这(zhè)个(gè)数(shù)[[写(xiě)作(zuò)]]（用(yòng)数(shù)字(zì)）多(duō)少(shǎo)？',
          options: uniqueNumberOptions(num, candidates, 1, 99),
          answer: String(num),
          hint: '十位有 ' + Math.floor(num / 10) + ' 颗，个位有 ' + (num % 10) + ' 颗' + (num % 10 === 0 ? '（个位没珠子别忘写 0！）' : '') + '，写作 ' + num + '！',
          summary: '计数器写作：' + num
        };
      }
    }

    // Mark-to-Count (点图打勾防漏数！)
    const colors = [
      { id: 'red', nameRuby: '红(hóng)色(sè)', plain: '红色', hex: '#EF4444' },
      { id: 'blue', nameRuby: '蓝(lán)色(sè)', plain: '蓝色', hex: '#3B82F6' },
      { id: 'green', nameRuby: '绿(lǜ)色(sè)', plain: '绿色', hex: '#22C55E' },
      { id: 'amber', nameRuby: '黄(huáng)色(sè)', plain: '黄色', hex: '#F59E0B' }
    ];
    const shapes = [
      { id: 'circle', nameRuby: '圆(yuán)形(xíng)', plain: '圆形' },
      { id: 'triangle', nameRuby: '三(sān)角(jiǎo)形(xíng)', plain: '三角形' },
      { id: 'square', nameRuby: '正(zhèng)方(fāng)形(xíng)', plain: '正方形' },
      { id: 'star', nameRuby: '五(wǔ)角(jiǎo)星(xīng)', plain: '五角星' }
    ];

    const targetColor = colors[randInt(0, colors.length - 1)];
    const targetShape = shapes[randInt(0, shapes.length - 1)];
    const targetCount = randInt(3, 6);
    const board = [];
    for (let i = 0; i < targetCount; i++) {
      board.push({ shape: targetShape.id, colorId: targetColor.id, hex: targetColor.hex, isTarget: true });
    }
    // Fill remaining up to 12 with tricky distractors (same color different shape, or same shape different color!)
    while (board.length < 12) {
      const sameColor = Math.random() < 0.5;
      const c = sameColor ? targetColor : colors.filter(function (x) { return x.id !== targetColor.id; })[randInt(0, 2)];
      const s = sameColor ? shapes.filter(function (x) { return x.id !== targetShape.id; })[randInt(0, 2)] : targetShape;
      board.push({ shape: s.id, colorId: c.id, hex: c.hex, isTarget: false });
    }

    return {
      id: 'math_markcount_' + targetColor.id + '_' + targetShape.id + '_' + targetCount + '_' + idx,
      subject: 'math',
      mode: 'counter_and_count',
      badge: '数学 · 点数做记号',
      carelessType: 'math_detail',
      kind: 'mark_count',
      board: shuffle(board),
      promptRuby: '请(qǐng)只(zhǐ)数(shǔ)出(chū)[[' + targetColor.nameRuby + '的(de)' + targetShape.nameRuby + ']]有(yǒu)几(jǐ)个(gè)？（点(diǎn)击(jī)图(tú)形(xíng)可(kě)以(yǐ)打(dǎ)勾(gōu)做(zuò)记(jì)号(hào)哦(o)！）',
      options: uniqueNumberOptions(targetCount, [targetCount - 1, targetCount + 1, targetCount + 2], 1, 12),
      answer: String(targetCount),
      hint: '一边数一边点图形打勾，既要颜色是【' + targetColor.plain + '】，又要形状是【' + targetShape.plain + '】，一共是 ' + targetCount + ' 个！',
      summary: '分类数数：' + targetColor.plain + targetShape.plain + ' = ' + targetCount + ' 个'
    };
  }

  function generateSession(modeId, count, grade) {
    const n = count || 6;
    const g = grade || 'g1';
    if (modeId === 'sign_trap') return makeSignTrapBatch(n, g);
    if (modeId === 'teacher_check') {
      const out = [];
      for (let i = 0; i < n; i++) out.push(makeTeacherCheckQuestion(i, g));
      return out;
    }
    if (modeId === 'queue_master') {
      const order = shuffle([0, 1, 2, 3, 4, 5]);
      const out = [];
      for (let i = 0; i < n; i++) out.push(makeQueueQuestion(order[i % order.length]));
      return out;
    }
    if (modeId === 'more_less') {
      const order = shuffle([0, 1, 2, 3, 4, 5, 6]);
      const out = [];
      for (let i = 0; i < n; i++) out.push(makeMoreLessQuestion(order[i % order.length]));
      return out;
    }
    if (modeId === 'clock_detective') {
      const out = [];
      for (let i = 0; i < n; i++) out.push(makeClockQuestion(i));
      return out;
    }
    if (modeId === 'frog_line') {
      const out = [];
      for (let i = 0; i < n; i++) out.push(makeFrogLineQuestion(i));
      return out;
    }
    if (modeId === 'counter_and_count') {
      const out = [];
      for (let i = 0; i < n; i++) out.push(makeCounterOrMarkQuestion(i));
      return out;
    }
    // Mixed careful math challenge
    return [
      makeSignTrapBatch(1, g)[0],
      makeTeacherCheckQuestion(0, g),
      makeQueueQuestion(randInt(0, 5)),
      makeMoreLessQuestion(randInt(0, 6)),
      makeClockQuestion(randInt(0, 1)),
      makeFrogLineQuestion(randInt(0, 1))
    ].slice(0, n);
  }

  CD.MathData = {
    MODES: MATH_MODES,
    generateSession,
    makeSignTrapBatch,
    makeTeacherCheckQuestion,
    makeQueueQuestion,
    makeMoreLessQuestion,
    makeClockQuestion,
    makeFrogLineQuestion,
    makeCounterOrMarkQuestion
  };
})(typeof window !== 'undefined' ? window : globalThis);
