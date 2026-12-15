(function (global) {
  'use strict';

  const CD = (global.CD = global.CD || {});

  const isIOSNative = function () {
    return Boolean(
      global.__CAREFUL_DETECTIVE_IOS__ ||
      (global.webkit && global.webkit.messageHandlers && global.webkit.messageHandlers.nativeTTS)
    );
  };

  function speak(text, lang, rate) {
    if (!text) return;
    if (CD.Storage && CD.Storage.getSettings && !CD.Storage.getSettings().voiceEnabled) {
      return;
    }

    const language = lang || 'zh-CN';
    const speechRate = typeof rate === 'number' ? rate : (language.startsWith('en') ? 0.78 : 0.92);

    if (isIOSNative() && global.webkit && global.webkit.messageHandlers && global.webkit.messageHandlers.nativeTTS) {
      try {
        global.webkit.messageHandlers.nativeTTS.postMessage({
          action: 'speak',
          text: String(text),
          lang: language,
          rate: speechRate
        });
        return;
      } catch (e) {
        // Fallback to Web Speech API below
      }
    }

    if (typeof global.speechSynthesis !== 'undefined' && typeof global.SpeechSynthesisUtterance !== 'undefined') {
      try {
        global.speechSynthesis.cancel();
        const utter = new global.SpeechSynthesisUtterance(String(text));
        utter.lang = language;
        utter.rate = speechRate;
        utter.pitch = 1.05;
        const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
        if (voices && voices.length) {
          const lower = language.toLowerCase();
          const match =
            voices.find(v => v.lang && v.lang.toLowerCase() === lower) ||
            voices.find(v => v.lang && v.lang.toLowerCase().startsWith(lower.slice(0, 2)));
          if (match) utter.voice = match;
        }
        global.speechSynthesis.speak(utter);
      } catch (e) {
        // Ignore browser TTS error
      }
    }
  }

  function stopSpeaking() {
    if (isIOSNative() && global.webkit && global.webkit.messageHandlers && global.webkit.messageHandlers.nativeTTS) {
      try {
        global.webkit.messageHandlers.nativeTTS.postMessage({ action: 'stop' });
      } catch (e) {}
    }
    if (typeof global.speechSynthesis !== 'undefined') {
      try {
        global.speechSynthesis.cancel();
      } catch (e) {}
    }
  }

  function haptic(style) {
    if (isIOSNative() && global.webkit && global.webkit.messageHandlers && global.webkit.messageHandlers.nativeHaptic) {
      try {
        global.webkit.messageHandlers.nativeHaptic.postMessage({ style: style || 'light' });
      } catch (e) {}
    }
  }

  CD.Bridge = {
    isIOSNative,
    speak,
    stopSpeaking,
    haptic
  };
})(typeof window !== 'undefined' ? window : globalThis);
