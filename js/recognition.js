/* Локальное распознавание. Не переключаем браузер на облачную службу. */
(function (EG) {
  'use strict';
  const API = window.SpeechRecognition || window.webkitSpeechRecognition;
  const config = { langs: ['en-US'], processLocally: true };
  const missing = 'Локальное распознавание недоступно. Произнесите ответ и сверьтесь с образцом.';
  let active;
  EG.recognition = {
    async start(interim) {
      if (!API) throw new Error(missing);
      const rec = new API();
      if (!('processLocally' in rec)) throw new Error(missing);
      rec.processLocally = true;
      rec.lang = 'en-US';
      rec.maxAlternatives = 3;
      rec.interimResults = true;
      active = rec;
      if (API.available) {
        // По возможности выбираем режим диктовки для развёрнутых ответов одного человека.
        if ('quality' in rec && await API.available({ ...config, quality: 'dictation' }).catch(() => '') === 'available') {
          rec.quality = 'dictation';
        }
        const state = await API.available({ ...config, quality: rec.quality }).catch(() => 'unknown');
        if (rec !== active) return;
        if (state === 'unavailable') throw new Error(missing);
        if (state === 'downloadable' || state === 'downloading') {
          const err = new Error(state === 'downloading' ? 'Языковой пакет загружается. Попробуйте позже.' : 'Для распознавания нужен английский языковой пакет браузера.');
          err.install = state === 'downloadable' && !!API.install;
          throw err;
        }
      }
      return new Promise((resolve, reject) => {
        let draft = [];
        rec.onresult = event => {
          const row = event.results[event.resultIndex];
          if (!row?.length) return;
          const texts = [...new Set(Array.from(row, item => item.transcript.trim().slice(0, 500)).filter(Boolean))].slice(0, 3);
          if (!texts.length) return;
          draft = texts;
          if (!row.isFinal) return interim(row[0].transcript);
          resolve(draft);
        };
        rec.onerror = event => {
          const errors = {
            'not-allowed': 'Разрешите браузеру доступ к микрофону для этого приложения.',
            'audio-capture': 'Проверьте, подключён ли микрофон.',
            'language-not-supported': 'Не найден установленный английский язык (США).',
            'no-speech': 'Не удалось расслышать. Попробуйте ещё раз.'
          };
          reject(new Error(errors[event.error] || missing));
        };
        rec.onend = () => resolve(draft);
        rec.start();
      });
    },
    stop() { active?.stop(); },
    cancel() {
      const rec = active;
      active = null;
      rec?.abort();
    },
    install: () => API.install(config)
  };
})(window.EG);
