/* Вслух. Сохраняем только отметки о практике, без аудио и расшифровок. */
(function (EG) {
  'use strict';
  const { h, icon, fill, speakBtn, bar } = EG.ui;
  const voice = EG.recognition;
  const marks = () => EG.state.meta.spoken || [];
  const key = (sc, index) => sc.id + '/' + index;
  const back = level => '#/speaking/' + level;
  const english = text => h('div', { class: 'oral-line' }, h('strong', { lang: 'en' }, text), speakBtn(text, true));
  const button = (text, onclick, style = 'ghost') => h('button', { type: 'button', class: 'btn ' + style, onclick }, text);

  EG.views.speaking = function (root, [level, mode, id]) {
    const levels = EG.LEVELS.concat('IT');
    if (!levels.includes(level)) level = EG.storage.get('level');
    const scenes = EG.data.scenarios.filter(sc => level === 'IT' ? sc.topic === 'it' : sc.topic !== 'it' && sc.level === level);
    const sc = scenes.find(s => s.id === id);
    if (mode === 'quick') {
      const starts = EG.util.shuffle(scenes.slice()).sort((a, b) =>
        Number(marks().includes(key(a, 0))) - Number(marks().includes(key(b, 0))));
      return run(root, level, mode, starts.slice(0, 5).map(sc => ({ sc, i: 0 })));
    }
    if (sc && (mode === 'echo' || mode === 'dialog')) return run(root, level, mode, sc.turns.map((_, i) => ({ sc, i })));
    root.append(EG.ui.pageHead('Говорение', 'Начните с повтора за диктором. Затем ответьте своими словами и попробуйте пройти диалог без подсказок.'),
      h('div', { class: 'segmented level-seg' }, levels.map(l =>
        h('button', { type: 'button', class: l === level ? 'active' : '', 'aria-pressed': String(l === level),
          onclick: () => EG.router.go('speaking/' + l) }, l))),
      h('section', { class: 'card vocab-plan' },
        h('div', { class: 'vocab-plan-text' }, h('h2', null, 'Быстрый ответ'),
          h('p', { class: 'muted' }, 'Пять разных ситуаций. Сначала те, где вы ещё не ответили самостоятельно.')),
        h('a', { class: 'btn primary', href: back(level) + '/quick' }, icon('talk'), 'Начать')),
      h('h2', { class: 'section-title' }, 'Разговор по ролям'),
      h('div', { class: 'practice-grid' }, scenes.map(s => {
        const done = s.turns.filter((_, i) => marks().includes(key(s, i))).length;
        return h('section', { class: 'card' }, h('h3', null, s.title), h('p', { class: 'muted' }, s.settingRu),
          h('div', { class: 'muted small' }, 'Без подсказки · ' + done + ' из ' + s.turns.length,
            marks().includes(s.id) ? ' · повтор пройден' : ''),
          bar(100 * done / s.turns.length),
          h('div', { class: 'row gap wrap' },
            h('a', { class: 'btn ghost', href: back(level) + '/echo/' + s.id }, 'Повторить'),
            h('a', { class: 'btn primary', href: back(level) + '/dialog/' + s.id }, 'Вести диалог')));
      })));
  };

  function run(root, level, mode, queue) {
    const echo = mode === 'echo', first = queue[0].sc, count = queue.length;
    const frame = h('div', { class: 'player oral' });
    root.append(frame);
    const title = mode === 'quick' ? 'Быстрый ответ' : first.title;
    const exit = h('a', { class: 'back-link', href: back(level) }, icon('back'), 'Говорение · ' + level);
    const controls = h('div', { class: 'oral-controls' });
    let pos = 0, solo = 0, listening = false, token = 0, timeout;
    const off = EG.bus.on('pause', cancel);
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', cancel);
    function hidden() { if (document.hidden) cancel(); }
    function cancel() {
      if (!listening) return;
      release();
      promptVoice('Микрофон выключен.');
    }
    function release() {
      token++;
      listening = false;
      clearTimeout(timeout);
      voice.cancel()?.catch(() => {});
      frame.querySelectorAll('.speak').forEach(b => { b.disabled = false; });
    }
    function show() {
      EG.ui.stopSpeech();
      window.scrollTo(0, 0);
      if (pos === queue.length) {
        if (echo) save(first.id, true);
        fill(frame, exit, h('section', { class: 'card oral-step' }, h('h2', null, title),
          mode !== 'quick' && first.closing && english(first.closing),
          h('p', null, echo ? 'Повтор закончен. Теперь попробуйте ответить без образца.' :
            'По вашей оценке без подсказок с первой попытки — ' + solo + ' из ' + count + '.'),
          !echo && solo < count ? h('p', { class: 'muted' }, 'Вернитесь к этим ситуациям завтра. Попробуйте вспомнить фразы до открытия подсказки.') : null,
          echo ? h('a', { class: 'btn primary', href: back(level) + '/dialog/' + first.id }, 'Вести диалог') :
            button('Ещё раз', EG.router.refresh, 'primary')));
        return;
      }
      const item = queue[pos], t = item.sc.turns[item.i];
      const sample = h('div', null, english(t.better), h('p', { class: 'muted' }, t.betterRu));
      const start = t.better.split(/\s+/);
      const hint = h('details', { ontoggle: e => { if (e.currentTarget.open) item.help = true; } },
        h('summary', { onclick: () => { item.help = true; } }, 'Подсказка'),
        h('p', { lang: 'en' }, start.slice(0, Math.min(3, Math.ceil(start.length / 3))).join(' ') + ' …'),
        h('details', null, h('summary', null, 'Показать пример'), sample));
      fill(frame, exit, h('div', { class: 'row between' }, h('h2', null, title),
        h('span', { class: 'muted' }, pos >= count ? 'Закрепление' : (pos + 1) + ' / ' + count)),
        bar(100 * pos / queue.length),
        h('section', { class: 'card oral-step' },
          h('span', { class: 'metric-label' }, item.sc.partner + (mode === 'quick' ? ' · ' + item.sc.title : '')),
          mode === 'quick' ? h('p', { class: 'muted small' }, item.sc.settingRu) : null,
          english(t.npc), h('details', null, h('summary', null, 'Перевод'), t.npcRu),
          h('p', null, t.intent),
          echo ? h('div', null, h('p', { class: 'muted small' }, 'Прослушайте образец и повторите с теми же паузами. Затем скройте текст и произнесите по памяти.'),
            sample, button('Скрыть образец', e => {
              sample.hidden = !sample.hidden;
              e.currentTarget.textContent = sample.hidden ? 'Показать образец' : 'Скрыть образец';
            })) : hint, controls));
      promptVoice();
    }
    function promptVoice(note, install) {
      fill(controls, note && h('p', { role: 'status' }, note),
        install && button('Скачать английский язык', async e => {
          e.currentTarget.disabled = true;
          e.currentTarget.textContent = 'Запрошена установка языка…';
          const current = ++token;
          try {
            const ok = await voice.install();
            if (current === token) promptVoice(ok ? 'Язык установлен.' : 'Не удалось установить язык. Проверьте настройки распознавания речи.');
          } catch (e) {
            if (current === token) promptVoice(e.message || 'Не удалось установить язык.');
          }
        }),
        button([icon('talk'), 'Говорить'], listen, 'primary'),
        button('Ответил вслух · сверить', () => compare('')),
        h('p', { class: 'muted small' }, 'Распознавание на устройстве. Можно заниматься без микрофона. Проверка касается текста. Произношение сверяйте на слух.'));
    }
    async function listen() {
      EG.ui.stopSpeech();
      const current = ++token;
      listening = true;
      frame.querySelectorAll('.speak').forEach(b => { b.disabled = true; });
      const live = h('p', { role: 'status' }, 'Говорите по-английски…');
      fill(controls, live, h('div', { class: 'row wrap gap' },
        button('Стоп', async e => {
          e.currentTarget.disabled = true;
          try { await voice.stop(); } catch (_) { if (current === token) cancel(); }
        }, 'primary'), button('Отмена', cancel)));
      timeout = setTimeout(cancel, 30000);
      try {
        const texts = await voice.start(s => { if (current === token) live.textContent = s; });
        if (current !== token) return;
        release();
        if (!texts?.length) return promptVoice('Не удалось расслышать. Попробуйте ещё раз.');
        const input = h('textarea', { lang: 'en', rows: 2, maxlength: 500, 'aria-label': 'Распознанный текст' }, texts[0]);
        fill(controls, h('p', null, 'Распознано · исправьте неточности перед проверкой'), input,
          texts.slice(1).map(text => button(text, () => { input.value = text; })),
          button('Проверить ответ', () => {
            if (input.value.trim()) compare(input.value.trim());
            else EG.ui.toast('Введите произнесённую фразу или повторите запись.');
          }, 'primary'), button('Сказать ещё раз', listen));
      } catch (e) {
        if (current !== token) return;
        release();
        promptVoice(e.message || 'Распознавание недоступно.', e.install);
      }
    }
    function compare(text) {
      token++;
      const item = queue[pos], t = item.sc.turns[item.i];
      const ev = text && !echo && EG.dialogue.evaluateTurn(t, text);
      const known = ev && ev.task != null;
      const note = !text ? 'Сверьте свой ответ с примером.' : echo ?
        (EG.text.normalize(text) === EG.text.normalize(t.better) ? 'Текст совпал с образцом.' : 'Текст отличается. Сравните с образцом и проверьте, что услышал микрофон.') :
        'Не удалось проверить. Сравните смысл своего ответа с примером.';
      const supported = item.help;
      fill(controls, known ? EG.player.turnFeedback(t, ev, { user: text }) :
        h('div', { class: 'answer-notice' }, h('p', null, note), text && h('p', { lang: 'en' }, text),
          english(t.better), h('p', null, t.betterRu), !echo && h('p', null, t.explain)),
        button('Сказать ещё раз', () => { item.help = true; show(); }),
        echo ? button('Повторил · дальше', () => advance(false), 'primary') :
          h('div', { class: 'row gap wrap' },
            !supported && (!known || ev.correct) && button('Справился сам', () => advance(true), 'primary'),
            button(pos < count ? 'Повторить в конце' : 'Ещё потренирую', () => advance(false), supported ? 'primary' : 'ghost')));
      controls.scrollIntoView({ block: 'nearest' });
    }
    function save(id, done) {
      const list = marks().filter(x => x !== id);
      if (done) list.push(id);
      EG.state.setMeta('spoken', list).catch(() => EG.ui.toast('Не удалось сохранить результат.', 'bad'));
    }
    function advance(done) {
      const item = queue[pos];
      if (!echo) {
        save(key(item.sc, item.i), done);
        if (pos < count && done) solo++;
        if (pos < count && !done) queue.push({ sc: item.sc, i: item.i });
      }
      pos++;
      show();
    }
    show();
    return () => {
      token++;
      if (listening) release();
      else voice.cancel()?.catch(() => {});
      off();
      window.removeEventListener('pagehide', cancel);
      document.removeEventListener('visibilitychange', hidden);
    };
  }
})(window.EG);
