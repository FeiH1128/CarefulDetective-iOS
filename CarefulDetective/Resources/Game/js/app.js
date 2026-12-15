(function (global) {
  'use strict';

  const CD = (global.CD = global.CD || {});

  const AppState = {
    screen: 'home', // home | modes | play | result | stickers
    subject: null,  // math | chinese | english | cases | mistakes
    modeId: null,
    modeTitle: '',
    caseObj: null,
    questions: [],
    qIndex: 0,
    // Per-question runtime state
    scanReady: true,
    scanTimer: null,
    scanInterval: null,
    signConfirmed: false,
    hadMistakeOnCurrent: false,
    trapRevealed: false,
    solvedCurrent: false,
    lastWrongVal: null,
    resetArmed: false,
    feedback: null, // { type: 'success'|'oops'|'rush', title, desc, caughtGremlin }
    markedCells: [], // For mark_count
    builderPicked: [], // For en_builder / sentence_builder
    sessionFirstTry: 0,
    sessionStars: 0,
    unlockedSticker: null,
    isMistakeReview: false,
    eyeRestShownAt: 0
  };

  function $(id) {
    return document.getElementById(id);
  }

  function applyBodySettings() {
    const settings = CD.Storage.getSettings();
    if (settings.showPinyin) {
      document.body.classList.remove('no-pinyin');
    } else {
      document.body.classList.add('no-pinyin');
    }
  }

  function clearScanTimers() {
    if (AppState.scanTimer) {
      clearTimeout(AppState.scanTimer);
      AppState.scanTimer = null;
    }
    if (AppState.scanInterval) {
      clearInterval(AppState.scanInterval);
      AppState.scanInterval = null;
    }
  }

  // Confetti Particle Celebration
  function launchConfetti() {
    const canvas = $('confetti-canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const dpr = global.devicePixelRatio || 1;
    canvas.width = global.innerWidth * dpr;
    canvas.height = global.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#F59E0B', '#3B82F6', '#10B981', '#F97316', '#8B5CF6', '#EC4899', '#FACC15'];
    const particles = [];
    for (let i = 0; i < 65; i++) {
      particles.push({
        x: global.innerWidth * (0.15 + Math.random() * 0.7),
        y: -20 - Math.random() * 80,
        vx: (Math.random() - 0.5) * 6,
        vy: 3 + Math.random() * 5.5,
        size: 6 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length]
      });
    }

    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, global.innerWidth, global.innerHeight);
      particles.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });
      if (frame < 105) {
        global.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, global.innerWidth, global.innerHeight);
      }
    }
    global.requestAnimationFrame(tick);
  }

  // =========================================================
  // TOP BAR
  // =========================================================
  function renderTopBar() {
    const st = CD.Storage.getState();
    const settings = st.settings;
    const bar = $('top-bar');
    const isHome = AppState.screen === 'home';

    const leftHtml = isHome
      ? '<div class="brand-pill">' +
        '<div class="brand-avatar">' + CD.Art.doudouSVG('happy') + '</div>' +
        '<span class="brand-title">小神探</span>' +
        '</div>'
      : '<button class="back-btn" id="btn-nav-back">⬅️ 返回</button>';

    const pinyinClass = settings.showPinyin ? 'pinyin-on' : 'pinyin-off';
    const pinyinText = settings.showPinyin ? '拼 开' : '拼 关';

    bar.innerHTML =
      '<div class="top-left">' + leftHtml + '</div>' +
      '<div class="top-right">' +
      '<button class="icon-btn ' + pinyinClass + '" id="btn-toggle-pinyin" title="切换拼音显示">' + pinyinText + '</button>' +
      '<div class="stat-chip star">⭐ ' + st.stars + '</div>' +
      '<div class="stat-chip gem">💎 ' + st.carefulGems + '</div>' +
      '<button class="icon-btn" id="btn-parent-gate" title="家长控制中心">⚙️</button>' +
      '</div>';

    const backBtn = $('btn-nav-back');
    if (backBtn) {
      backBtn.onclick = function () {
        CD.Audio.playTap();
        CD.Bridge.haptic('light');
        CD.Bridge.stopSpeaking();
        clearScanTimers();
        if (AppState.screen === 'play' && AppState.subject && AppState.subject !== 'mistakes') {
          AppState.screen = 'modes';
        } else {
          AppState.screen = 'home';
        }
        render();
      };
    }

    $('btn-toggle-pinyin').onclick = function () {
      CD.Audio.playTap();
      CD.Bridge.haptic('selection');
      CD.Storage.updateSettings({ showPinyin: !CD.Storage.getSettings().showPinyin });
      applyBodySettings();
      renderTopBar();
    };

    $('btn-parent-gate').onclick = function () {
      CD.Audio.playTap();
      CD.Bridge.haptic('light');
      openParentGate(function () {
        openParentDashboard();
      });
    };
  }

  // =========================================================
  // HOME SCREEN
  // =========================================================
  function renderHome() {
    const st = CD.Storage.getState();
    const carefulRate = CD.Storage.getCarefulRate();
    const mistakeCount = st.mistakes.length;
    const stickerCount = st.unlockedStickers.length;
    const totalStickers = CD.Art.STICKERS.length;

    const main = $('main-view');
    main.innerHTML =
      '<section class="hero-banner">' +
      '<div class="hero-mascot">' + CD.Art.doudouSVG('happy') + '</div>' +
      '<div class="hero-copy">' +
      '<div class="hero-badge">🔍 细心就是超能力 · 连续打卡 ' + st.dailyCheckIns.length + ' 天</div>' +
      '<h1 class="hero-title">你好，放大镜小神探！</h1>' +
      '<p class="hero-sub">调皮的马虎怪藏起了好多陷阱，先看清再出手，抓光它们！</p>' +
      '</div>' +
      '</section>' +

      '<section class="streak-strip">' +
      '<div class="streak-item"><div class="streak-num">' + carefulRate + '%</div><div class="streak-label">一次答对细心度</div></div>' +
      '<div class="streak-divider"></div>' +
      '<div class="streak-item"><div class="streak-num">' + st.bestStreak + '</div><div class="streak-label">最高神探连击</div></div>' +
      '<div class="streak-divider"></div>' +
      '<div class="streak-item"><div class="streak-num">' + st.solvedCases.length + '/' + CD.CasesData.CASES.length + '</div><div class="streak-label">已破森林大案</div></div>' +
      '</section>' +

      '<section class="zone-grid">' +
      '<button class="zone-card math" data-zone="math">' +
      '<div class="zone-icon">🧮</div>' +
      '<h2 class="zone-title">火眼算术馆</h2>' +
      '<p class="zone-desc">符号捉迷藏 · 小老师改错 · 排队 · 钟表 · 跳蛙数轴</p>' +
      '<div class="zone-tag">数学防粗心 · 7 大专项 →</div>' +
      '</button>' +

      '<button class="zone-card chinese" data-zone="chinese">' +
      '<div class="zone-icon">📖</div>' +
      '<h2 class="zone-title">线索显微镜</h2>' +
      '<p class="zone-desc">微阅读抓细节 · 指令执行官 · 形近字 · 拼通顺句子</p>' +
      '<div class="zone-tag">语文细心阅读 · 可关拼音 →</div>' +
      '</button>' +

      '<button class="zone-card english" data-zone="english">' +
      '<div class="zone-icon">🎧</div>' +
      '<h2 class="zone-title">魔法听音屋</h2>' +
      '<p class="zone-desc">离线美式听音 · b/d 字母双胞胎 · 自然拼读 · 英语指令</p>' +
      '<div class="zone-tag">玩中学英语 · 4 大模式 →</div>' +
      '</button>' +

      '<button class="zone-card cases" data-zone="cases">' +
      '<div class="zone-icon">🕵️</div>' +
      '<h2 class="zone-title">综合大破案</h2>' +
      '<p class="zone-desc">语数英联手连闯 5 关，抓住淘气马虎怪赢徽章！</p>' +
      '<div class="zone-tag">6 个侦探故事副本 →</div>' +
      '</button>' +
      '</section>' +

      '<section class="home-actions">' +
      '<button class="action-tile" id="btn-open-stickers">' +
      '<span class="action-tile-icon">🏅</span>' +
      '<div><div class="action-tile-title">我的神探贴纸册</div><div class="action-tile-sub">已收集 ' + stickerCount + ' / ' + totalStickers + ' 张（可点读英语）</div></div>' +
      '</button>' +

      '<button class="action-tile ' + (mistakeCount > 0 ? 'mistake-alert' : '') + '" id="btn-open-mistakes">' +
      '<span class="action-tile-icon">👾</span>' +
      '<div><div class="action-tile-title">马虎怪黑名单</div><div class="action-tile-sub">' + (mistakeCount > 0 ? ('有 ' + mistakeCount + ' 只马虎怪等你复仇！') : '太棒啦！目前没有错题') + '</div></div>' +
      '</button>' +
      '</section>';

    main.querySelectorAll('[data-zone]').forEach(function (btn) {
      btn.onclick = function () {
        CD.Audio.playTap();
        CD.Bridge.haptic('light');
        AppState.subject = btn.getAttribute('data-zone');
        AppState.screen = 'modes';
        render();
      };
    });

    $('btn-open-stickers').onclick = function () {
      CD.Audio.playTap();
      CD.Bridge.haptic('light');
      AppState.screen = 'stickers';
      render();
    };

    $('btn-open-mistakes').onclick = function () {
      CD.Audio.playTap();
      CD.Bridge.haptic('light');
      startMistakeReview();
    };
  }

  // =========================================================
  // MODE SELECTOR SCREEN
  // =========================================================
  function renderModes() {
    const main = $('main-view');
    const st = CD.Storage.getState();
    let header = {};
    let cardsHtml = '';

    if (AppState.subject === 'math') {
      header = { icon: '🧮', bg: '#2563EB', title: '火眼算术馆 · 数学防粗心', sub: '结合一年级核心易错母题，先看清符号和题目再出手！' };
      cardsHtml = CD.MathData.MODES.map(function (m) {
        return (
          '<button class="mode-card" data-mode="' + m.id + '">' +
          '<div class="mode-emoji" style="background:' + m.bg + ';">' + m.emoji + '</div>' +
          '<div class="mode-info">' +
          '<div class="mode-name">' + m.name + '</div>' +
          '<div class="mode-tip">' + m.tip + '</div>' +
          '<span class="mode-pill">' + m.pill + '</span>' +
          '</div></button>'
        );
      }).join('');
    } else if (AppState.subject === 'chinese') {
      header = { icon: '📖', bg: '#10B981', title: '线索显微镜 · 语文细心阅读', sub: '不跳字、不漏字！右上角“拼”字可随时开关拼音辅助。' };
      cardsHtml = CD.ChineseData.MODES.map(function (m) {
        return (
          '<button class="mode-card" data-mode="' + m.id + '">' +
          '<div class="mode-emoji" style="background:' + m.bg + ';">' + m.emoji + '</div>' +
          '<div class="mode-info">' +
          '<div class="mode-name">' + m.name + '</div>' +
          '<div class="mode-tip">' + m.tip + '</div>' +
          '<span class="mode-pill">' + m.pill + '</span>' +
          '</div></button>'
        );
      }).join('');
    } else if (AppState.subject === 'english') {
      header = { icon: '🎧', bg: '#F97316', title: '魔法听音屋 · 快乐学英语', sub: '内置离线美式发音，听辨尾音、攻克 b/d 字母粗心！' };
      cardsHtml = CD.EnglishData.MODES.map(function (m) {
        return (
          '<button class="mode-card" data-mode="' + m.id + '">' +
          '<div class="mode-emoji" style="background:' + m.bg + ';">' + m.emoji + '</div>' +
          '<div class="mode-info">' +
          '<div class="mode-name">' + m.name + '</div>' +
          '<div class="mode-tip">' + m.tip + '</div>' +
          '<span class="mode-pill">' + m.pill + '</span>' +
          '</div></button>'
        );
      }).join('');
    } else {
      header = { icon: '🕵️', bg: '#7C3AED', title: '综合大破案 · 语数英联合行动', sub: '每个案件连闯 5 关，破案成功必得一张新贴纸！' };
      cardsHtml = CD.CasesData.CASES.map(function (c) {
        const solved = st.solvedCases.includes(c.id);
        return (
          '<button class="mode-card" data-case="' + c.id + '">' +
          '<div class="mode-emoji" style="background:' + c.bg + ';">' + c.emoji + '</div>' +
          '<div class="mode-info">' +
          '<div class="mode-name">' + c.title + (solved ? ' ✅' : '') + '</div>' +
          '<div class="mode-tip">' + c.desc + '</div>' +
          '<span class="mode-pill">' + (solved ? '已破案 · 可再玩一遍' : '5 关连闯 · 语+数+英') + '</span>' +
          '</div></button>'
        );
      }).join('');
    }

    main.innerHTML =
      '<div class="section-header">' +
      '<div class="section-header-icon" style="background:' + header.bg + ';">' + header.icon + '</div>' +
      '<div><h1>' + header.title + '</h1><p>' + header.sub + '</p></div>' +
      '</div>' +
      '<div class="mode-list">' + cardsHtml + '</div>';

    main.querySelectorAll('[data-mode]').forEach(function (btn) {
      btn.onclick = function () {
        CD.Audio.playTap();
        CD.Bridge.haptic('light');
        startSubjectMode(AppState.subject, btn.getAttribute('data-mode'));
      };
    });

    main.querySelectorAll('[data-case]').forEach(function (btn) {
      btn.onclick = function () {
        CD.Audio.playTap();
        CD.Bridge.haptic('light');
        startCaseAdventure(btn.getAttribute('data-case'));
      };
    });
  }

  // =========================================================
  // SESSION LAUNCHERS
  // =========================================================
  function startSubjectMode(subject, modeId) {
    const settings = CD.Storage.getSettings();
    let qs = [];
    let title = '';
    if (subject === 'math') {
      qs = CD.MathData.generateSession(modeId, 6, settings.mathGrade);
      const m = CD.MathData.MODES.find(function (x) { return x.id === modeId; });
      title = m ? m.name : '数学防粗心';
    } else if (subject === 'chinese') {
      qs = CD.ChineseData.generateSession(modeId, 5);
      const m = CD.ChineseData.MODES.find(function (x) { return x.id === modeId; });
      title = m ? m.name : '语文细心阅读';
    } else if (subject === 'english') {
      qs = CD.EnglishData.generateSession(modeId, 6);
      const m = CD.EnglishData.MODES.find(function (x) { return x.id === modeId; });
      title = m ? m.name : '快乐学英语';
    }

    AppState.modeId = modeId;
    AppState.modeTitle = title;
    AppState.caseObj = null;
    AppState.isMistakeReview = false;
    beginQuestionList(qs);
  }

  function startCaseAdventure(caseId) {
    const settings = CD.Storage.getSettings();
    const c = CD.CasesData.CASES.find(function (x) { return x.id === caseId; }) || CD.CasesData.CASES[0];
    const qs = CD.CasesData.buildCaseQuestions(c.id, settings.mathGrade);
    AppState.subject = 'cases';
    AppState.modeId = c.id;
    AppState.modeTitle = c.title;
    AppState.caseObj = c;
    AppState.isMistakeReview = false;
    beginQuestionList(qs);
  }

  function startMistakeReview() {
    const st = CD.Storage.getState();
    const playable = st.mistakes.filter(function (m) { return m.question; });
    if (playable.length === 0) {
      openSimpleModal('🎉 太棒啦！', '马虎怪黑名单里空空如也！你最近做题非常细心，快去挑战新关卡收集贴纸吧！');
      return;
    }
    const qs = playable.slice(0, 6).map(function (m) {
      const cloned = JSON.parse(JSON.stringify(m.question));
      cloned._mistakeId = m.id;
      return cloned;
    });
    AppState.subject = 'mistakes';
    AppState.modeId = 'mistakes';
    AppState.modeTitle = '马虎怪黑名单 · 复仇战';
    AppState.caseObj = null;
    AppState.isMistakeReview = true;
    beginQuestionList(qs);
  }

  function beginQuestionList(qs) {
    AppState.questions = qs;
    AppState.qIndex = 0;
    AppState.sessionFirstTry = 0;
    AppState.sessionStars = 0;
    AppState.unlockedSticker = null;
    AppState.screen = 'play';
    prepareQuestion();
    render();
  }

  function prepareQuestion() {
    clearScanTimers();
    CD.Bridge.stopSpeaking();
    const q = AppState.questions[AppState.qIndex];
    if (!q) return;

    AppState.hadMistakeOnCurrent = false;
    AppState.trapRevealed = false;
    AppState.solvedCurrent = false;
    AppState.lastWrongVal = null;
    AppState.feedback = null;
    AppState.markedCells = [];
    AppState.builderPicked = [];
    AppState.signConfirmed = !q.requireSignConfirm;

    const settings = CD.Storage.getSettings();
    const delay = settings.scanDelayMs || 0;

    // Auto-speak English audio prompts so kid hears pronunciation immediately!
    if (q.subject === 'english' && q.audioText) {
      setTimeout(function () {
        if (AppState.screen === 'play' && AppState.questions[AppState.qIndex] === q) {
          CD.Bridge.speak(q.audioText, 'en-US', settings.enRate);
        }
      }, 260);
    }

    if (delay > 0) {
      AppState.scanReady = false;
      const startAt = Date.now();
      AppState.scanInterval = setInterval(function () {
        const fill = $('scan-bar-fill');
        const pct = Math.min(100, ((Date.now() - startAt) / delay) * 100);
        if (fill) fill.style.width = pct.toFixed(0) + '%';
      }, 60);

      AppState.scanTimer = setTimeout(function () {
        clearScanTimers();
        AppState.scanReady = true;
        CD.Audio.playScanReady();
        const shield = $('scan-shield');
        if (shield) {
          shield.classList.add('ready');
          const txt = $('scan-shield-text');
          if (txt) txt.textContent = '✨ 放大镜扫描完成！请选出你仔细看清的答案';
          const fill = $('scan-bar-fill');
          if (fill) fill.style.width = '100%';
        }
        const grid = $('options-grid-wrap');
        if (grid) grid.classList.remove('scan-locked');
      }, delay);
    } else {
      AppState.scanReady = true;
    }
  }

  // =========================================================
  // GAMEPLAY RENDERING
  // =========================================================
  function renderPlay() {
    const q = AppState.questions[AppState.qIndex];
    if (!q) return;

    const main = $('main-view');
    const total = AppState.questions.length;
    const pct = Math.round(((AppState.qIndex + (AppState.solvedCurrent ? 1 : 0)) / total) * 100);
    const settings = CD.Storage.getSettings();

    let caseBannerHtml = '';
    if (q.caseStory) {
      caseBannerHtml = '<div class="case-story-box">🕵️ <strong>' + q.caseTitle + '</strong> · ' + q.caseStory + '</div>';
    }

    let scanHtml = '';
    if (settings.scanDelayMs > 0) {
      scanHtml =
        '<div id="scan-shield" class="scan-shield ' + (AppState.scanReady ? 'ready' : '') + '">' +
        '<span id="scan-shield-text">' + (AppState.scanReady ? '✨ 放大镜扫描完成！请选出你仔细看清的答案' : '🔍 放大镜读题时间：先看清每一个字和符号再点哦…') + '</span>' +
        '<div class="scan-bar-bg"><div id="scan-bar-fill" class="scan-bar-fill" style="width:' + (AppState.scanReady ? '100%' : '8%') + ';"></div></div>' +
        '</div>';
    }

    // Passage if Chinese reading
    const passageHtml = q.passageRuby
      ? '<div class="cn-text passage">' + CD.Art.renderRuby(q.passageRuby, AppState.trapRevealed) + '</div>'
      : '';

    const promptHtml = q.promptRuby
      ? '<div class="cn-text">' + CD.Art.renderRuby(q.promptRuby, AppState.trapRevealed) + '</div>'
      : '';

    // Audio / Read aloud button
    const speakLabel = q.subject === 'english' ? '🔊 听英语读音' : '🔊 朗读题目';
    const badgeClass = q.subject || 'math';

    // Visual Stage by question kind
    let visualHtml = '';
    if (q.kind === 'sign_trap') {
      const opClass = !AppState.signConfirmed
        ? 'math-op pulse-trap'
        : (q.op === '+' ? 'math-op locked-plus' : 'math-op locked-minus');
      visualHtml =
        '<div class="visual-stage">' +
        '<div class="math-formula-box">' +
        '<span>' + q.a + '</span>' +
        '<span class="' + opClass + '">' + q.op + '</span>' +
        '<span>' + q.b + '</span>' +
        '<span>=</span>' +
        '<span style="color:#2563EB;">' + (AppState.solvedCurrent ? q.answer : '?') + '</span>' +
        '</div></div>';
    } else if (q.kind === 'clock') {
      visualHtml = '<div class="visual-stage">' + CD.Art.clockSVG(q.hour, q.minute) + '</div>';
    } else if (q.kind === 'frog_line') {
      visualHtml = '<div class="visual-stage">' + CD.Art.frogNumberLineSVG(q.start, q.jumps, q.maxVal) + '</div>';
    } else if (q.kind === 'counter') {
      visualHtml = '<div class="visual-stage">' + CD.Art.counterSVG(q.number) + '</div>';
    } else if (q.kind === 'queue') {
      visualHtml = '<div class="visual-stage">' + CD.Art.animalQueueSVG(q.queueConfig) + '</div>';
    } else if (q.kind === 'mark_count') {
      const cells = q.board.map(function (cell, idx) {
        const markPos = AppState.markedCells.indexOf(idx);
        const isMarked = markPos !== -1;
        return (
          '<button class="count-item ' + (isMarked ? 'marked' : '') + '" data-mark-idx="' + idx + '">' +
          CD.Art.shapeSVG(cell.shape, cell.hex, 42) +
          (isMarked ? '<span class="count-check">' + (markPos + 1) + '</span>' : '') +
          '</button>'
        );
      }).join('');
      visualHtml =
        '<div class="visual-stage">' +
        '<div class="count-helper-tip">✏️ 点图形打勾防漏数 · 当前已标：' + AppState.markedCells.length + ' 个</div>' +
        '<div class="count-board">' + cells + '</div>' +
        '</div>';
    } else if (q.kind === 'en_listen') {
      visualHtml =
        '<div class="visual-stage">' +
        '<button class="speak-btn big-audio" id="btn-big-en-audio">🔊 点击听发音 (Listen)</button>' +
        '<div style="font-size:13px;font-weight:700;color:#7C6654;margin-top:8px;">可以反复多听几遍，仔细听开头和结尾的音哦！</div>' +
        '</div>';
    } else if (q.kind === 'en_letter_twin') {
      visualHtml =
        '<div class="visual-stage">' +
        '<div style="font-size:56px;line-height:1.1;margin-bottom:6px;">' + q.emoji + '</div>' +
        '<div style="font-size:38px;font-weight:900;letter-spacing:6px;color:#1E293B;background:#FFF7ED;border:3px solid #FDBA74;border-radius:18px;padding:8px 22px;">' + (AppState.solvedCurrent ? q.fullWord : q.maskedWord) + '</div>' +
        '<div style="font-size:14px;font-weight:800;color:#7C6654;margin-top:6px;">中文意思：' + q.cn + ' · <button class="speak-btn" id="btn-big-en-audio" style="padding:4px 10px;">🔊 听读音</button></div>' +
        '</div>';
    } else if (q.kind === 'en_order') {
      visualHtml =
        '<div class="visual-stage">' +
        '<div style="font-size:24px;font-weight:900;color:#9A3412;background:#FFEDD5;border:3px solid #FB923C;border-radius:18px;padding:12px 18px;text-align:center;margin-bottom:8px;">“ ' + q.commandText + ' ”</div>' +
        '<button class="speak-btn big-audio" id="btn-big-en-audio">🔊 再听一遍英语指令</button>' +
        '</div>';
    } else if (q.kind === 'en_builder') {
      visualHtml =
        '<div class="visual-stage">' +
        '<div style="font-size:58px;line-height:1.1;">' + q.emoji + '</div>' +
        '<div style="font-size:16px;font-weight:900;color:#78350F;margin:4px 0 8px;">' + q.cn + ' &nbsp; <button class="speak-btn" id="btn-big-en-audio" style="padding:5px 12px;">🔊 听读音</button></div>' +
        '</div>';
    } else if (q.visualEmoji) {
      visualHtml = '<div class="visual-stage" style="font-size:46px;min-height:58px;">' + q.visualEmoji + '</div>';
    }

    // Interactive Answer Zone
    let answerHtml = '';
    const lockClass = !AppState.scanReady ? 'scan-locked' : '';

    if (q.kind === 'sign_trap' && !AppState.signConfirmed) {
      answerHtml =
        '<div id="options-grid-wrap" class="sign-step-box ' + lockClass + '">' +
        '<div class="sign-step-title">🔍 第一步：请先告诉豆豆，算式中间是什么符号？</div>' +
        '<div class="sign-btn-row">' +
        '<button class="sign-choice-btn plus" data-sign-pick="+">➕ 加号（变多）</button>' +
        '<button class="sign-choice-btn minus" data-sign-pick="-">➖ 减号（变少）</button>' +
        '</div></div>';
    } else if (q.kind === 'scene_pick') {
      const colsClass = q.items.length === 5 ? 'cols-5' : 'cols-4';
      const cards = q.items.map(function (it, idx) {
        let cls = 'scene-card';
        if (AppState.solvedCurrent && it.id === q.answer) cls += ' correct';
        else if (AppState.lastWrongVal === it.id) cls += ' wrong';
        return (
          '<button class="' + cls + '" data-opt="' + it.id + '">' +
          '<span class="scene-index">' + (idx + 1) + '</span>' +
          '<span style="font-size:36px;">' + it.emoji + '</span>' +
          '<span class="scene-label">' + it.label + '</span>' +
          '</button>'
        );
      }).join('');
      answerHtml = '<div id="options-grid-wrap" class="scene-grid ' + colsClass + ' ' + lockClass + '">' + cards + '</div>';
    } else if (q.kind === 'en_order') {
      const cards = q.orderCards.map(function (card) {
        let shapes = '';
        for (let i = 0; i < card.count; i++) {
          shapes += CD.Art.shapeSVG(card.shape.id, card.color.hex, 34);
        }
        let cls = 'opt-btn';
        if (AppState.solvedCurrent && card.value === q.answer) cls += ' correct';
        else if (AppState.lastWrongVal === card.value) cls += ' wrong';
        return (
          '<button class="' + cls + '" data-opt="' + card.value + '" style="min-height:92px;">' +
          '<div style="display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;">' + shapes + '</div>' +
          '</button>'
        );
      }).join('');
      answerHtml = '<div id="options-grid-wrap" class="options-grid ' + lockClass + '">' + cards + '</div>';
    } else if (q.kind === 'en_builder' || q.kind === 'sentence_builder') {
      const isSentence = q.kind === 'sentence_builder';
      const targetLen = isSentence ? q.answerOrder.length : q.word.length;
      let slotsHtml = '';
      for (let i = 0; i < targetLen; i++) {
        const picked = AppState.builderPicked[i];
        if (picked) {
          const content = isSentence ? CD.Art.renderRuby(picked.ruby, false) : picked.ch;
          slotsHtml += '<button class="letter-slot filled ' + (isSentence ? 'word-chip' : '') + '" data-slot-remove="' + i + '">' + content + '</button>';
        } else {
          slotsHtml += '<div class="letter-slot ' + (isSentence ? 'word-chip' : '') + '">' + (isSentence ? '___' : '') + '</div>';
        }
      }
      const pickedIds = AppState.builderPicked.map(function (p) { return p.id; });
      const poolHtml = q.pool.map(function (item) {
        const used = pickedIds.includes(item.id);
        const content = isSentence ? CD.Art.renderRuby(item.ruby, false) : item.ch;
        return '<button class="pool-tile ' + (isSentence ? 'word-chip ' : '') + (used ? 'used' : '') + '" data-pool-id="' + item.id + '">' + content + '</button>';
      }).join('');

      answerHtml =
        '<div id="options-grid-wrap" class="' + lockClass + '">' +
        '<div class="builder-slots">' + slotsHtml + '</div>' +
        '<div class="letter-pool">' + poolHtml + '</div>' +
        (AppState.solvedCurrent ? '' : (
          '<div style="display:flex;gap:10px;">' +
          '<button class="secondary-btn" id="btn-builder-clear" style="flex:0 0 auto;">🔄 重拼</button>' +
          '<button class="primary-btn green" id="btn-builder-submit" ' + (AppState.builderPicked.length < targetLen ? 'style="opacity:0.55;"' : '') + '>🔍 检 查 答 案</button>' +
          '</div>'
        )) +
        '</div>';
    } else {
      // Standard 4-choice / 3-choice homework buttons
      const gridCls = q.singleCol ? 'options-grid single-col' : 'options-grid';
      const optsHtml = q.options.map(function (opt) {
        let cls = 'opt-btn';
        if (opt.textOpt) cls += ' text-opt';
        if (opt.isHomework) cls += ' homework-card';
        if (AppState.solvedCurrent && opt.value === q.answer) cls += ' correct';
        else if (AppState.lastWrongVal === opt.value) cls += ' wrong';

        let inner = '';
        if (opt.isEnCard) {
          inner = '<span class="opt-emoji">' + opt.emoji + '</span><span class="opt-en-word">' + opt.label + '</span><span class="opt-sub">' + opt.sub + '</span>';
        } else if (opt.isHomework) {
          inner = '<span>📝 ' + opt.label + '</span><span style="font-size:14px;color:#92400E;">点我抓错</span>';
        } else {
          inner = opt.label;
        }
        return '<button class="' + cls + '" data-opt="' + opt.value.replace(/"/g, '&quot;') + '">' + inner + '</button>';
      }).join('');
      answerHtml = '<div id="options-grid-wrap" class="' + gridCls + ' ' + lockClass + '">' + optsHtml + '</div>';
    }

    // Feedback Banner
    let feedbackHtml = '';
    if (AppState.feedback) {
      const fb = AppState.feedback;
      const avatar = fb.type === 'oops'
        ? CD.Art.gremlinSVG(false)
        : (fb.caughtGremlin ? CD.Art.gremlinSVG(true) : CD.Art.doudouSVG(fb.type === 'success' ? 'celebrate' : 'thinking'));
      feedbackHtml =
        '<div class="feedback-banner ' + fb.type + '">' +
        '<div class="feedback-avatar">' + avatar + '</div>' +
        '<div class="feedback-body">' +
        '<div class="feedback-title">' + fb.title + '</div>' +
        '<div class="feedback-desc">' + fb.desc + '</div>' +
        '</div></div>';
    }

    const nextBtnHtml = AppState.solvedCurrent
      ? '<button class="primary-btn green" id="btn-next-q" style="margin-top:12px;">' + (AppState.qIndex + 1 < total ? '下一关 ➡️' : '🎉 查看破案成绩！') + '</button>'
      : '';

    main.innerHTML =
      '<div class="play-wrap">' +
      '<div class="progress-row">' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
      '<div class="progress-text">第 ' + (AppState.qIndex + 1) + ' / ' + total + ' 关</div>' +
      '</div>' +
      caseBannerHtml +
      scanHtml +
      '<section class="question-card">' +
      '<div class="q-meta-row">' +
      '<span class="q-badge ' + badgeClass + '">' + q.badge + '</span>' +
      '<button class="speak-btn" id="btn-top-speak">' + speakLabel + '</button>' +
      '</div>' +
      passageHtml +
      promptHtml +
      visualHtml +
      answerHtml +
      feedbackHtml +
      nextBtnHtml +
      '</section>' +
      '</div>';

    bindPlayEvents(q);
  }

  function bindPlayEvents(q) {
    const settings = CD.Storage.getSettings();

    const topSpeak = $('btn-top-speak');
    if (topSpeak) {
      topSpeak.onclick = function () {
        CD.Audio.playTap();
        if (q.subject === 'english' && q.audioText) {
          CD.Bridge.speak(q.audioText, 'en-US', settings.enRate);
        } else {
          const fullText = (q.passageRuby ? CD.Art.stripRuby(q.passageRuby) + '。' : '') + CD.Art.stripRuby(q.promptRuby || '');
          CD.Bridge.speak(fullText, 'zh-CN', 0.9);
        }
      };
    }

    const bigEnAudio = $('btn-big-en-audio');
    if (bigEnAudio) {
      bigEnAudio.onclick = function () {
        CD.Audio.playTap();
        CD.Bridge.haptic('light');
        CD.Bridge.speak(q.audioText, 'en-US', settings.enRate);
      };
    }

    // Mark-to-count toggle
    document.querySelectorAll('[data-mark-idx]').forEach(function (el) {
      el.onclick = function () {
        CD.Audio.playTap();
        CD.Bridge.haptic('selection');
        const idx = Number(el.getAttribute('data-mark-idx'));
        const pos = AppState.markedCells.indexOf(idx);
        if (pos === -1) AppState.markedCells.push(idx);
        else AppState.markedCells.splice(pos, 1);
        renderPlay();
      };
    });

    // Two-step sign confirmation buttons
    document.querySelectorAll('[data-sign-pick]').forEach(function (btn) {
      btn.onclick = function () {
        if (!checkScanGuard()) return;
        const picked = btn.getAttribute('data-sign-pick');
        if (picked === q.op) {
          CD.Audio.playScanReady();
          CD.Bridge.haptic('medium');
          AppState.signConfirmed = true;
          AppState.feedback = {
            type: 'rush',
            title: '👍 火眼金睛！看清符号啦！',
            desc: '中间是【' + (q.op === '+' ? '+ 加号，要变多' : '- 减号，要变少') + '】，现在放心算出得数吧！'
          };
          renderPlay();
        } else {
          handleWrongAttempt(q, '哎呀，马虎怪偷偷笑啦！再盯紧中间的黄色方框，看看是【+】还是【-】？');
        }
      };
    });

    // Standard option buttons & scene cards
    document.querySelectorAll('[data-opt]').forEach(function (btn) {
      btn.onclick = function () {
        if (AppState.solvedCurrent) return;
        if (!checkScanGuard()) return;
        const val = btn.getAttribute('data-opt');
        if (val === q.answer) {
          AppState.lastWrongVal = null;
          handleCorrectAnswer(q);
        } else {
          AppState.lastWrongVal = val;
          handleWrongAttempt(q, q.hint);
        }
      };
    });

    // Builder pool tiles
    document.querySelectorAll('[data-pool-id]').forEach(function (btn) {
      btn.onclick = function () {
        if (AppState.solvedCurrent) return;
        if (!checkScanGuard()) return;
        const id = btn.getAttribute('data-pool-id');
        const item = q.pool.find(function (x) { return x.id === id; });
        if (!item) return;
        CD.Audio.playTap();
        CD.Bridge.haptic('selection');
        AppState.builderPicked.push(item);
        if (q.kind === 'en_builder') {
          CD.Bridge.speak(item.ch, 'en-US', settings.enRate);
        }
        renderPlay();
      };
    });

    // Builder slot remove
    document.querySelectorAll('[data-slot-remove]').forEach(function (btn) {
      btn.onclick = function () {
        if (AppState.solvedCurrent) return;
        CD.Audio.playTap();
        const idx = Number(btn.getAttribute('data-slot-remove'));
        AppState.builderPicked.splice(idx, 1);
        renderPlay();
      };
    });

    const clearBtn = $('btn-builder-clear');
    if (clearBtn) {
      clearBtn.onclick = function () {
        CD.Audio.playTap();
        AppState.builderPicked = [];
        renderPlay();
      };
    }

    const submitBtn = $('btn-builder-submit');
    if (submitBtn) {
      submitBtn.onclick = function () {
        if (AppState.solvedCurrent) return;
        if (!checkScanGuard()) return;
        const isSentence = q.kind === 'sentence_builder';
        const targetLen = isSentence ? q.answerOrder.length : q.word.length;
        if (AppState.builderPicked.length < targetLen) {
          CD.Audio.playRushWarning();
          AppState.feedback = {
            type: 'rush',
            title: '还没拼完哦！',
            desc: '把全部卡片都放进格子，再从头到尾细心读一遍！'
          };
          renderPlay();
          return;
        }
        const ok = isSentence
          ? AppState.builderPicked.map(function (p) { return p.id; }).join(',') === q.answerOrder.join(',')
          : AppState.builderPicked.map(function (p) { return p.ch; }).join('') === q.word;
        if (ok) {
          handleCorrectAnswer(q);
        } else {
          handleWrongAttempt(q, q.hint);
        }
      };
    }

    const nextBtn = $('btn-next-q');
    if (nextBtn) {
      nextBtn.onclick = function () {
        CD.Audio.playTap();
        CD.Bridge.haptic('light');
        goNextQuestion();
      };
    }
  }

  function checkScanGuard() {
    if (AppState.scanReady) return true;
    CD.Audio.playRushWarning();
    CD.Bridge.haptic('warning');
    CD.Storage.recordRushTap();
    AppState.feedback = {
      type: 'rush',
      title: '🔍 慢慢来，别抢答！',
      desc: '放大镜正在帮你检查题目呢，先看清字和符号，等绿条亮起再点一定一次答对！'
    };
    renderPlay();
    return false;
  }

  function handleWrongAttempt(q, hintText) {
    CD.Audio.playOops();
    CD.Bridge.haptic('error');
    AppState.hadMistakeOnCurrent = true;
    AppState.trapRevealed = true;

    CD.Storage.recordCarelessError(q.carelessType, {
      id: q.id,
      subject: q.subject,
      tag: q.badge,
      summary: q.summary || q.badge,
      tip: q.hint,
      question: q
    });

    if (q._mistakeId) {
      CD.Storage.markMistakeReviewed(q._mistakeId, false);
    }

    AppState.feedback = {
      type: 'oops',
      title: '👾 哎呀，马虎怪偷偷藏在这里！',
      desc: hintText + ' 再试一次，亲手把它抓住！'
    };
    renderPlay();
  }

  function handleCorrectAnswer(q) {
    clearScanTimers();
    CD.Audio.playCorrect();
    CD.Bridge.haptic('success');

    const firstTry = !AppState.hadMistakeOnCurrent;
    AppState.solvedCurrent = true;
    AppState.trapRevealed = true;

    const earnedStars = firstTry ? 2 : 1;
    AppState.sessionStars += earnedStars;
    if (firstTry) AppState.sessionFirstTry += 1;

    CD.Storage.recordOutcome({ firstTry: firstTry, stars: earnedStars });

    if (q._mistakeId) {
      CD.Storage.markMistakeReviewed(q._mistakeId, firstTry);
    }

    const settings = CD.Storage.getSettings();
    if (q.subject === 'english' && q.audioText) {
      const praiseAudio = q.audioSentence ? (q.audioText + '. ' + q.audioSentence) : q.audioText;
      CD.Bridge.speak(praiseAudio, 'en-US', settings.enRate);
    }

    let extra = q.hint;
    if (q.subject === 'english' && q.audioSentence) {
      extra = '例句：' + q.audioSentence + '（' + q.hint + '）';
    }

    AppState.feedback = {
      type: 'success',
      caughtGremlin: !firstTry,
      title: firstTry ? '💎 一次答对！获得细心宝石 +1！' : '🎉 成功抓到马虎怪！改对啦！',
      desc: extra
    };

    renderTopBar();
    renderPlay();
  }

  function goNextQuestion() {
    // Check eye-care reminder between questions
    const limit = CD.Storage.getSettings().eyeLimitMinutes;
    if (limit > 0 && CD.Storage.getSessionMinutes() >= limit) {
      openEyeCareModal();
      return;
    }

    if (AppState.qIndex + 1 < AppState.questions.length) {
      AppState.qIndex += 1;
      prepareQuestion();
      render();
    } else {
      finishSession();
    }
  }

  function finishSession() {
    clearScanTimers();
    CD.Bridge.stopSpeaking();
    CD.Audio.playFanfare();
    CD.Bridge.haptic('success');
    launchConfetti();

    const total = AppState.questions.length || 1;
    const rate = Math.round((AppState.sessionFirstTry / total) * 100);

    if (AppState.caseObj) {
      CD.Storage.markCaseSolved(AppState.caseObj.id);
    }
    if (AppState.caseObj || rate >= 60) {
      AppState.unlockedSticker = CD.Storage.unlockRandomSticker(CD.Art.STICKERS);
    }

    AppState.screen = 'result';
    render();
  }

  // =========================================================
  // RESULT SCREEN
  // =========================================================
  function renderResult() {
    const total = AppState.questions.length || 1;
    const rate = Math.round((AppState.sessionFirstTry / total) * 100);
    const title = AppState.caseObj
      ? '🎉 案件告破：' + AppState.caseObj.title + '！'
      : (rate === 100 ? '👑 完美神探！零马虎全对！' : (rate >= 70 ? '🌟 太细心啦！马虎怪逃跑了！' : '💪 坚持改错，越来越细心！'));

    const stickerHtml = AppState.unlockedSticker
      ? '<div class="new-sticker-box">' +
        '<div style="font-size:13px;font-weight:900;color:#B45309;margin-bottom:4px;">🎁 解锁新神探贴纸！</div>' +
        '<div style="font-size:52px;line-height:1.15;">' + AppState.unlockedSticker.emoji + '</div>' +
        '<div style="font-size:18px;font-weight:900;color:#451A03;">' + AppState.unlockedSticker.name + '</div>' +
        '<div style="font-size:13px;font-weight:800;color:#92400E;">' + AppState.unlockedSticker.en + '</div>' +
        '</div>'
      : '';

    $('main-view').innerHTML =
      '<section class="result-card">' +
      '<div class="result-mascot">' + CD.Art.doudouSVG('celebrate') + '</div>' +
      '<h1 class="result-title">' + title + '</h1>' +
      '<p class="result-sub">已完成【' + AppState.modeTitle + '】，细心的小朋友最厉害！</p>' +
      '<div class="result-stats">' +
      '<div class="result-stat-box"><div class="result-stat-val">' + rate + '%</div><div class="result-stat-lbl">一次答对率</div></div>' +
      '<div class="result-stat-box"><div class="result-stat-val">⭐ +' + AppState.sessionStars + '</div><div class="result-stat-lbl">获得星星</div></div>' +
      '<div class="result-stat-box"><div class="result-stat-val">💎 +' + AppState.sessionFirstTry + '</div><div class="result-stat-lbl">细心宝石</div></div>' +
      '</div>' +
      stickerHtml +
      '<div style="display:flex;flex-direction:column;gap:10px;">' +
      '<button class="primary-btn green" id="btn-play-again">🔄 再来一局（新题目）</button>' +
      '<button class="secondary-btn" id="btn-back-home">🏠 返回侦探总部</button>' +
      '</div>' +
      '</section>';

    $('btn-play-again').onclick = function () {
      CD.Audio.playTap();
      if (AppState.caseObj) {
        startCaseAdventure(AppState.caseObj.id);
      } else if (AppState.isMistakeReview) {
        startMistakeReview();
      } else {
        startSubjectMode(AppState.subject, AppState.modeId);
      }
    };

    $('btn-back-home').onclick = function () {
      CD.Audio.playTap();
      AppState.screen = 'home';
      render();
    };
  }

  // =========================================================
  // STICKER ALBUM
  // =========================================================
  function renderStickers() {
    const st = CD.Storage.getState();
    const cards = CD.Art.STICKERS.map(function (s) {
      const unlocked = st.unlockedStickers.includes(s.id);
      return (
        '<button class="sticker-card ' + (unlocked ? '' : 'locked') + '" data-sticker-en="' + (unlocked ? s.en : '') + '">' +
        '<div class="sticker-art" style="background:' + s.bg + ';border-radius:18px;">' + (unlocked ? s.emoji : '❓') + '</div>' +
        '<div class="sticker-name">' + (unlocked ? s.name : '未解锁') + '</div>' +
        '<div class="sticker-en">' + (unlocked ? ('🔊 ' + s.en) : '闯关赢贴纸') + '</div>' +
        '</button>'
      );
    }).join('');

    $('main-view').innerHTML =
      '<div class="section-header">' +
      '<div class="section-header-icon" style="background:#F59E0B;">🏅</div>' +
      '<div><h1>我的神探贴纸册</h1><p>已收集 ' + st.unlockedStickers.length + ' / ' + CD.Art.STICKERS.length + ' 张，点击贴纸可以听英文名哦！</p></div>' +
      '</div>' +
      '<div class="sticker-grid">' + cards + '</div>';

    document.querySelectorAll('[data-sticker-en]').forEach(function (btn) {
      btn.onclick = function () {
        const en = btn.getAttribute('data-sticker-en');
        if (!en) return;
        CD.Audio.playTap();
        CD.Bridge.haptic('light');
        CD.Bridge.speak(en, 'en-US', CD.Storage.getSettings().enRate);
      };
    });
  }

  // =========================================================
  // MODALS: PARENT GATE, PARENT DASHBOARD, EYE CARE
  // =========================================================
  function closeModal() {
    AppState.resetArmed = false;
    $('modal-root').classList.add('hidden');
    $('modal-root').innerHTML = '';
  }

  function openSimpleModal(title, bodyText) {
    const root = $('modal-root');
    root.classList.remove('hidden');
    root.innerHTML =
      '<div class="modal-sheet">' +
      '<div class="modal-header"><h2 class="modal-title">' + title + '</h2><button class="icon-btn" id="modal-close">✕</button></div>' +
      '<p style="font-size:15px;font-weight:700;color:#5C4634;line-height:1.6;">' + bodyText + '</p>' +
      '<button class="primary-btn" id="modal-ok">知道啦</button>' +
      '</div>';
    $('modal-close').onclick = closeModal;
    $('modal-ok').onclick = closeModal;
  }

  function openParentGate(onSuccess) {
    const a = 6 + Math.floor(Math.random() * 4); // 6..9
    const b = 6 + Math.floor(Math.random() * 4); // 6..9
    const ans = a * b;
    const wrong = [ans + 4, ans - 3, ans + 7];
    const opts = [ans].concat(wrong).sort(function () { return Math.random() - 0.5; });

    const root = $('modal-root');
    root.classList.remove('hidden');
    root.innerHTML =
      '<div class="modal-sheet">' +
      '<div class="modal-header"><h2 class="modal-title">🛡️ 家长安全验证</h2><button class="icon-btn" id="modal-close">✕</button></div>' +
      '<p style="font-size:14px;font-weight:700;color:#7C6654;margin-top:0;">为防止小朋友误改设置，请家长心算一道乘法题：</p>' +
      '<div style="text-align:center;font-size:32px;font-weight:900;margin:14px 0;">' + a + ' × ' + b + ' = ?</div>' +
      '<div class="options-grid">' +
      opts.map(function (v) {
        return '<button class="opt-btn" data-gate="' + v + '">' + v + '</button>';
      }).join('') +
      '</div>' +
      '</div>';

    $('modal-close').onclick = closeModal;
    root.querySelectorAll('[data-gate]').forEach(function (btn) {
      btn.onclick = function () {
        if (Number(btn.getAttribute('data-gate')) === ans) {
          CD.Audio.playScanReady();
          onSuccess();
        } else {
          CD.Audio.playOops();
          btn.classList.add('wrong');
        }
      };
    });
  }

  function openParentDashboard() {
    const st = CD.Storage.getState();
    const s = st.settings;
    const cs = st.carelessStats;

    const labels = [
      { key: 'math_sign', name: '数学：看错加减符号 (+/-)', advice: '建议多玩【符号捉迷藏】和【我是小老师】，养成做题前用笔圈出符号的习惯。' },
      { key: 'math_detail', name: '数学：排队/比多比少/钟表/数位', advice: '建议重点练【小动物排队站】和【比多比少侦探局】，用画图/点数做记号法防漏算。' },
      { key: 'cn_reading', name: '语文：阅读漏看“不要/第几/方向”', advice: '建议调高防抢答读题时间至 2~3 秒，多练【指令执行官】和【微阅读小侦探】。' },
      { key: 'cn_lookalike', name: '语文：形近字多笔少笔混淆', advice: '建议多练【火眼辨形近字】，结合偏旁含义口诀区分双胞胎字。' },
      { key: 'en_detail', name: '英语：辨音及 b/d/p/q 混淆', advice: '建议开启慢速英语朗读，重点玩【b/d 双胞胎字母】和【英语小指令】。' },
      { key: 'rush_tap', name: '行为习惯：未读完题急躁抢答', advice: '放大镜读题盾会温和拦截抢答，请肯定孩子“慢一点、一次对”的过程！' }
    ];

    const maxErr = Math.max(1, ...labels.map(function (l) { return cs[l.key] || 0; }));
    let topWeak = null;
    labels.forEach(function (l) {
      if ((cs[l.key] || 0) > 0 && (!topWeak || cs[l.key] > cs[topWeak.key])) {
        topWeak = l;
      }
    });

    const radarHtml = labels.map(function (l) {
      const cnt = cs[l.key] || 0;
      const pct = cnt === 0 ? 0 : Math.max(8, Math.round((cnt / maxErr) * 100));
      return (
        '<div class="radar-bar-row">' +
        '<div class="radar-bar-top"><span>' + l.name + '</span><span>' + cnt + ' 次</span></div>' +
        '<div class="radar-track"><div class="radar-fill" style="width:' + pct + '%;"></div></div>' +
        '</div>'
      );
    }).join('');

    const adviceHtml = topWeak
      ? '<div style="background:#FFFBEB;border:2px solid #FDE68A;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:700;color:#92400E;margin-top:8px;">💡 <strong>本周重点辅导建议：</strong>' + topWeak.advice + '</div>'
      : '<div style="background:#ECFDF5;border:2px solid #A7F3D0;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:700;color:#065F46;margin-top:8px;">🌟 孩子目前记录非常优秀，继续保持“先看清再出手”的好习惯！</div>';

    const seg = function (settingKey, options) {
      return '<div class="seg-group">' + options.map(function (o) {
        const active = s[settingKey] === o.val ? 'active' : '';
        return '<button class="seg-btn ' + active + '" data-set-key="' + settingKey + '" data-set-val="' + o.val + '" data-set-type="' + (o.type || 'str') + '">' + o.label + '</button>';
      }).join('') + '</div>';
    };

    const root = $('modal-root');
    root.classList.remove('hidden');
    root.innerHTML =
      '<div class="modal-sheet">' +
      '<div class="modal-header"><h2 class="modal-title">👨‍👩‍👦 家长控制与粗心体检</h2><button class="icon-btn" id="modal-close">✕</button></div>' +

      '<div class="parent-section">' +
      '<h3>📊 粗心体检报告（累计答题 ' + st.totalAnswered + ' 道 · 一次答对率 ' + CD.Storage.getCarefulRate() + '%）</h3>' +
      radarHtml +
      adviceHtml +
      '</div>' +

      '<div class="parent-section">' +
      '<h3>⚙️ 个性化学习与防粗心设置</h3>' +
      '<div class="setting-row"><div><div class="setting-label">语文拼音标注</div><div class="setting-sub">一年级默认开启，可随时关闭练纯汉字</div></div>' +
      seg('showPinyin', [{ val: true, label: '开启', type: 'bool' }, { val: false, label: '纯汉字', type: 'bool' }]) + '</div>' +

      '<div class="setting-row"><div><div class="setting-label">防抢答读题时间</div><div class="setting-sub">放大镜冷静期，改掉不看题乱点</div></div>' +
      seg('scanDelayMs', [{ val: 0, label: '关', type: 'num' }, { val: 1500, label: '1.5s', type: 'num' }, { val: 2000, label: '2s', type: 'num' }, { val: 3000, label: '3s', type: 'num' }]) + '</div>' +

      '<div class="setting-row"><div><div class="setting-label">数学计算难度</div><div class="setting-sub">G1 贴合一年级20以内，G2 扩展100以内</div></div>' +
      seg('mathGrade', [{ val: 'g1', label: '一年级' }, { val: 'g2', label: '一二年级' }]) + '</div>' +

      '<div class="setting-row"><div><div class="setting-label">英语朗读语速</div><div class="setting-sub">纯离线 iOS 语音发音速度</div></div>' +
      seg('enRate', [{ val: 0.76, label: '慢速启蒙', type: 'num' }, { val: 0.92, label: '标准', type: 'num' }]) + '</div>' +

      '<div class="setting-row"><div><div class="setting-label">护眼休息提醒</div><div class="setting-sub">到时温柔提醒远眺护眼</div></div>' +
      seg('eyeLimitMinutes', [{ val: 0, label: '不限', type: 'num' }, { val: 15, label: '15分', type: 'num' }, { val: 20, label: '20分', type: 'num' }, { val: 30, label: '30分', type: 'num' }]) + '</div>' +

      '<div class="setting-row"><div><div class="setting-label">语音朗读与音效</div><div class="setting-sub">可单独控制朗读或按键音效</div></div>' +
      '<div style="display:flex;gap:6px;">' +
      '<button class="seg-btn ' + (s.voiceEnabled ? 'active' : '') + '" id="btn-toggle-voice" style="border:1px solid #E5D4BE;">🗣️ 语音' + (s.voiceEnabled ? '开' : '关') + '</button>' +
      '<button class="seg-btn ' + (s.sfxEnabled ? 'active' : '') + '" id="btn-toggle-sfx" style="border:1px solid #E5D4BE;">🎵 音效' + (s.sfxEnabled ? '开' : '关') + '</button>' +
      '</div></div>' +
      '</div>' +

      '<div class="parent-section">' +
      '<h3>📕 最近错题摘录（共 ' + st.mistakes.length + ' 题，连续对2次自动毕业）</h3>' +
      (st.mistakes.length === 0
        ? '<div style="font-size:13px;color:#7C6654;">暂无错题记录。</div>'
        : st.mistakes.slice(0, 6).map(function (m) {
          return '<div style="font-size:13px;padding:6px 0;border-bottom:1px solid #F4E9DA;"><strong>[' + m.tag + ']</strong> ' + m.summary + '</div>';
        }).join('')) +
      '</div>' +

      '<div style="display:flex;gap:10px;">' +
      '<button class="secondary-btn" id="btn-reset-progress" style="color:#DC2626;border-color:#FCA5A5;">' + (AppState.resetArmed ? '⚠️ 再点一次确认清空' : '🧹 重置进度') + '</button>' +
      '<button class="primary-btn green" id="btn-parent-done">完成并返回</button>' +
      '</div>' +
      '</div>';

    $('modal-close').onclick = function () { closeModal(); render(); };
    $('btn-parent-done').onclick = function () { closeModal(); render(); };

    root.querySelectorAll('[data-set-key]').forEach(function (btn) {
      btn.onclick = function () {
        CD.Audio.playTap();
        const key = btn.getAttribute('data-set-key');
        const raw = btn.getAttribute('data-set-val');
        const type = btn.getAttribute('data-set-type');
        let val = raw;
        if (type === 'bool') val = raw === 'true';
        if (type === 'num') val = Number(raw);
        const patch = {};
        patch[key] = val;
        CD.Storage.updateSettings(patch);
        applyBodySettings();
        openParentDashboard();
      };
    });

    $('btn-toggle-voice').onclick = function () {
      CD.Storage.updateSettings({ voiceEnabled: !CD.Storage.getSettings().voiceEnabled });
      openParentDashboard();
    };
    $('btn-toggle-sfx').onclick = function () {
      CD.Storage.updateSettings({ sfxEnabled: !CD.Storage.getSettings().sfxEnabled });
      openParentDashboard();
    };
    $('btn-reset-progress').onclick = function () {
      if (!AppState.resetArmed) {
        AppState.resetArmed = true;
        CD.Audio.playRushWarning();
        openParentDashboard();
      } else {
        AppState.resetArmed = false;
        CD.Storage.resetAll();
        CD.Audio.playScanReady();
        applyBodySettings();
        openParentDashboard();
      }
    };
  }

  function openEyeCareModal() {
    const root = $('modal-root');
    root.classList.remove('hidden');
    root.innerHTML =
      '<div class="modal-sheet" style="text-align:center;">' +
      '<div style="width:110px;height:110px;margin:0 auto 10px;">' + CD.Art.doudouSVG('happy') + '</div>' +
      '<h2 class="modal-title" style="margin-bottom:8px;">👀 护眼充电时间到啦！</h2>' +
      '<p style="font-size:15px;font-weight:700;color:#5C4634;line-height:1.6;">小神探已经认真探案好一会儿啦！<br/>现在放下手机/iPad，去窗边看看远处的绿树和天空吧～</p>' +
      '<div style="display:flex;flex-direction:column;gap:10px;margin-top:16px;">' +
      '<button class="primary-btn green" id="btn-eye-home">🏠 休息一下（回到主页）</button>' +
      '<button class="secondary-btn" id="btn-eye-extend">🔑 家长解锁再玩一轮</button>' +
      '</div>' +
      '</div>';

    $('btn-eye-home').onclick = function () {
      closeModal();
      CD.Storage.extendEyeSession();
      AppState.screen = 'home';
      render();
    };
    $('btn-eye-extend').onclick = function () {
      openParentGate(function () {
        CD.Storage.extendEyeSession();
        closeModal();
        goNextQuestion();
      });
    };
  }

  // =========================================================
  // MASTER RENDER & INIT
  // =========================================================
  function render() {
    applyBodySettings();
    renderTopBar();
    if (AppState.screen === 'home') renderHome();
    else if (AppState.screen === 'modes') renderModes();
    else if (AppState.screen === 'play') renderPlay();
    else if (AppState.screen === 'result') renderResult();
    else if (AppState.screen === 'stickers') renderStickers();
  }

  function init() {
    CD.Storage.load();
    applyBodySettings();
    render();
  }

  CD.App = {
    init,
    render,
    getState: function () { return AppState; }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
