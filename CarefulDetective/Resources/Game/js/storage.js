(function (global) {
  'use strict';

  const CD = (global.CD = global.CD || {});
  const STORAGE_KEY = 'careful_detective_v1';

  const DEFAULT_STATE = {
    stars: 0,
    carefulGems: 0,
    totalAnswered: 0,
    firstTryCorrect: 0,
    currentStreak: 0,
    bestStreak: 0,
    solvedCases: [],
    unlockedStickers: ['doudou_badge'],
    dailyCheckIns: [],
    carelessStats: {
      math_sign: 0,       // 看错加减符号
      math_detail: 0,     // 排队/比多比少/钟表/数位细节
      cn_reading: 0,      // 语文阅读/指令漏看关键词
      cn_lookalike: 0,    // 形近字混淆
      en_detail: 0,       // 英语辨音/b-d字母混淆
      rush_tap: 0         // 未扫描完抢答
    },
    mistakes: [], // { id, subject, tag, summary, tip, payload, masteredCount, ts }
    settings: {
      showPinyin: true,
      scanDelayMs: 2000,      // 0, 1500, 2000, 3000
      mathGrade: 'g1',        // 'g1' (20以内) | 'g2' (100以内)
      enRate: 0.76,           // 0.76 slow | 0.92 normal
      eyeLimitMinutes: 20,    // 0 (off) | 15 | 20 | 30
      sfxEnabled: true,
      voiceEnabled: true
    }
  };

  let state = null;
  let sessionStartMs = Date.now();

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function todayStr() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function load() {
    const base = deepClone(DEFAULT_STATE);
    try {
      const raw = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        state = Object.assign(base, parsed);
        state.carelessStats = Object.assign(deepClone(DEFAULT_STATE.carelessStats), parsed.carelessStats || {});
        state.settings = Object.assign(deepClone(DEFAULT_STATE.settings), parsed.settings || {});
        if (!Array.isArray(state.unlockedStickers) || state.unlockedStickers.length === 0) {
          state.unlockedStickers = ['doudou_badge'];
        }
        if (!Array.isArray(state.mistakes)) state.mistakes = [];
        if (!Array.isArray(state.solvedCases)) state.solvedCases = [];
        if (!Array.isArray(state.dailyCheckIns)) state.dailyCheckIns = [];
      } else {
        state = base;
      }
    } catch (e) {
      state = base;
    }
    markDailyCheckIn();
    return state;
  }

  function save() {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch (e) {}
  }

  function getState() {
    if (!state) load();
    return state;
  }

  function getSettings() {
    return getState().settings;
  }

  function updateSettings(partial) {
    const s = getState();
    Object.assign(s.settings, partial);
    save();
    return s.settings;
  }

  function markDailyCheckIn() {
    const s = getState();
    const today = todayStr();
    if (!s.dailyCheckIns.includes(today)) {
      s.dailyCheckIns.push(today);
      if (s.dailyCheckIns.length > 90) {
        s.dailyCheckIns = s.dailyCheckIns.slice(-90);
      }
      save();
    }
  }

  function recordRushTap() {
    const s = getState();
    s.carelessStats.rush_tap = (s.carelessStats.rush_tap || 0) + 1;
    save();
  }

  function recordOutcome(info) {
    const s = getState();
    s.totalAnswered += 1;
    if (info.firstTry) {
      s.firstTryCorrect += 1;
      s.stars += info.stars || 2;
      s.carefulGems += 1;
      s.currentStreak += 1;
      if (s.currentStreak > s.bestStreak) s.bestStreak = s.currentStreak;
    } else {
      s.stars += 1;
      s.currentStreak = 0;
    }
    save();
  }

  function recordCarelessError(category, mistakeObj) {
    const s = getState();
    if (category && Object.prototype.hasOwnProperty.call(s.carelessStats, category)) {
      s.carelessStats[category] += 1;
    }
    if (mistakeObj && mistakeObj.id) {
      const existing = s.mistakes.find(function (m) { return m.id === mistakeObj.id; });
      if (existing) {
        existing.ts = Date.now();
        existing.masteredCount = 0;
      } else {
        s.mistakes.unshift({
          id: mistakeObj.id,
          subject: mistakeObj.subject || 'math',
          tag: mistakeObj.tag || '细心陷阱',
          summary: mistakeObj.summary || '',
          tip: mistakeObj.tip || '',
          question: mistakeObj.question || null,
          masteredCount: 0,
          ts: Date.now()
        });
        if (s.mistakes.length > 30) {
          s.mistakes = s.mistakes.slice(0, 30);
        }
      }
    }
    save();
  }

  function markMistakeReviewed(mistakeId, correctFirstTry) {
    const s = getState();
    const idx = s.mistakes.findIndex(function (m) { return m.id === mistakeId; });
    if (idx === -1) return;
    if (correctFirstTry) {
      s.mistakes[idx].masteredCount = (s.mistakes[idx].masteredCount || 0) + 1;
      if (s.mistakes[idx].masteredCount >= 2) {
        s.mistakes.splice(idx, 1);
      }
    } else {
      s.mistakes[idx].masteredCount = 0;
    }
    save();
  }

  function unlockRandomSticker(allStickers) {
    const s = getState();
    const locked = allStickers.filter(function (st) {
      return !s.unlockedStickers.includes(st.id);
    });
    if (locked.length === 0) return null;
    const picked = locked[Math.floor(Math.random() * locked.length)];
    s.unlockedStickers.push(picked.id);
    save();
    return picked;
  }

  function markCaseSolved(caseId) {
    const s = getState();
    if (!s.solvedCases.includes(caseId)) {
      s.solvedCases.push(caseId);
      save();
    }
  }

  function getCarefulRate() {
    const s = getState();
    if (!s.totalAnswered) return 100;
    return Math.round((s.firstTryCorrect / s.totalAnswered) * 100);
  }

  function resetAll() {
    state = deepClone(DEFAULT_STATE);
    markDailyCheckIn();
    save();
  }

  function getSessionMinutes() {
    return (Date.now() - sessionStartMs) / 60000;
  }

  function extendEyeSession() {
    sessionStartMs = Date.now();
  }

  CD.Storage = {
    load,
    save,
    getState,
    getSettings,
    updateSettings,
    recordRushTap,
    recordOutcome,
    recordCarelessError,
    markMistakeReviewed,
    unlockRandomSticker,
    markCaseSolved,
    getCarefulRate,
    resetAll,
    getSessionMinutes,
    extendEyeSession
  };
})(typeof window !== 'undefined' ? window : globalThis);
