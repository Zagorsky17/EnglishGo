/* views/conversation.js — «Диалоги» (ветвящиеся сцены) и «Разговор» (свободный ответ) */
(function (EG) {
  'use strict';

  var h = EG.ui.h, icon = EG.ui.icon;
  EG.views = EG.views || {};

  function npcBubble(text, ru, name) {
    var tr = ru ? h('span', { class: 'bubble-ru hidden' }, ru) : null;
    var b = h('div', { class: 'bubble npc enter' },
      name ? h('span', { class: 'bubble-name' }, name) : null,
      h('span', { lang: 'en' }, text),
      h('span', { class: 'bubble-tools' },
        EG.ui.speakBtn(text, true),
        ru ? h('button', { class: 'link-btn small', type: 'button', onclick: function () { tr.classList.toggle('hidden'); } }, 'перевод') : null),
      tr);
    return b;
  }

  function userBubble(text, tone) {
    return h('div', { class: 'bubble me enter ' + (tone || '') }, h('span', { lang: 'en' }, text));
  }

  function sceneCard(obj, href, kind) {
    var topic = EG.data.topics[obj.topic] || {};
    var rec = EG.state.dialogues.get(obj.id);
    var link = h('a', { class: 'scene' + (rec ? ' done' : ''), href: href },
      h('span', { class: 'scene-emoji' }, topic.emoji || '💬'),
      h('span', { class: 'scene-body' },
        h('strong', null, obj.title),
        h('span', { class: 'scene-setting', lang: 'en' }, obj.setting),
        h('span', { class: 'muted small' }, kind === 'talk' ? obj.turns.length + ' ' + EG.util.plural(obj.turns.length, 'реплика', 'реплики', 'реплик') + ' · свободный ответ'
          : kind === 'story' ? (obj.kind === 'chat' ? '📱 переписка' : '💬 диалог') + ' · ' + obj.questions.length + ' вопросов на понимание'
          : (topic.title || ''))),
      h('span', { class: 'scene-meta' }, EG.ui.levelBadge(obj.level),
        EG.progress.hasResult(rec) ? h('span', { class: 'badge st-mastered' }, icon('check'), rec.bestScore + '%') : null));
    return EG.ui.completionCard(link, kind, obj.id, rec);
  }

  function groupedList(list, hrefFn, kind) {
    var eff = EG.progress.effectiveLevelIndex();
    return EG.LEVELS.map(function (lv, i) {
      var items = list.filter(function (d) { return d.level === lv; });
      if (!items.length) return null;
      return h('section', { class: 'level-section' + (i > eff + 1 ? ' dim' : '') },
        h('h3', { class: 'section-title' }, EG.ui.levelBadge(lv), EG.data.levelNames[lv], i > eff ? h('span', { class: 'muted small' }, ' — выше вашего уровня') : null),
        h('div', { class: 'scene-grid' }, items.map(function (d) { return sceneCard(d, hrefFn(d), kind); })));
    });
  }

  /* ================= Диалоги ================= */

  EG.views.dialogues = function (root, params) {
    const read = params[0] === 'read', practice = params[0] === 'practice';
    root.append(
      EG.ui.pageHead('Диалоги', read
        ? 'Прочитайте разговор или переписку и проверьте, как вы поняли собеседников.'
        : practice ? 'Пройдите знакомую ситуацию без готовых реплик. Вспомните выражения и ответьте своими словами.'
        : 'Уловите смысл реплики, выберите ответ и проследите за реакцией собеседника.'),
      h('nav', { class: 'segmented tabs', 'aria-label': 'Упражнения с диалогами' },
        h('a', { class: !read && !practice ? 'active' : '', href: '#/dialogues' }, 'По ролям'),
        h('a', { class: read ? 'active' : '', href: '#/dialogues/read' }, 'Чтение'),
        h('a', { class: practice ? 'active' : '', href: '#/dialogues/practice' }, 'Своими словами')),
      read ? groupedList(EG.data.stories, d => '#/story/' + d.id, 'story')
        : practice ? groupedList(EG.data.dialoguePractice, s => '#/talk/' + s.id, 'talk')
        : groupedList(EG.data.dialogues, d => '#/dialogue/' + d.id, 'dialogue'));
  };

  EG.views.dialogue = function (root, params) {
    var dlg = EG.dialogue.getDialogue(params[0]);
    if (!dlg) { root.append(EG.ui.empty('dialogues', 'Диалог не найден', null, h('a', { class: 'btn', href: '#/dialogues' }, 'К диалогам'))); return; }
    var run = EG.dialogue.createRun(dlg);
    var log = h('div', { class: 'chat' });
    var controls = h('div', { class: 'chat-controls' });
    var started = Date.now();
    var keyHandler = null;
    function onKey(e) { if (keyHandler && !e.metaKey && !e.ctrlKey) keyHandler(e); }
    document.addEventListener('keydown', onKey);

    root.append(
      h('a', { class: 'back-link', href: '#/dialogues' }, icon('back'), 'Диалоги'),
      h('div', { class: 'scene-head card' },
        h('div', { class: 'row between' }, h('h1', null, dlg.title), EG.ui.levelBadge(dlg.level)),
        h('p', { class: 'setting', lang: 'en' }, dlg.setting),
        h('p', { class: 'muted' }, dlg.settingRu)),
      log, controls);

    function scroll() { EG.ui.scrollToEnd(controls); }

    function showNode() {
      var node = EG.dialogue.currentNode(run);
      log.appendChild(npcBubble(node.npc, node.ru, dlg.partner));
      EG.ui.autoSpeak(node.npc);
      if (node.end || !node.options) return finish();
      if (!node.cue) return showOptions(node);
      const [phrase, meaning, trap] = node.cue;
      const choices = EG.util.shuffle([meaning, trap]).map((text, i) =>
        h('button', { type: 'button', class: 'option', onclick: () => {
          keyHandler = null;
          log.appendChild(h('div', { class: 'intent', role: 'status' },
            h('strong', null, text === meaning ? 'Верно. ' : 'Обратите внимание. '),
            h('span', { lang: 'en' }, phrase), ' → ', meaning,
            h('p', { class: 'muted small' }, node.ru)));
          showOptions(node);
        } }, h('span', { class: 'opt-key' }, String(i + 1)), text));
      keyHandler = e => { if (e.key === '1' || e.key === '2') choices[Number(e.key) - 1].click(); };
      controls.replaceChildren(h('p', { class: 'prompt' }, 'Что имеет в виду собеседник?'),
        h('div', { class: 'options' }, choices),
        h('button', { class: 'link-btn', onclick: () => showOptions(node) }, 'Сразу к ответу'));
      scroll();
    }

    function showOptions(node) {
      var opts = EG.util.shuffle(node.options.map(function (o, i) { return { o: o, i: i }; }));
      var btns = opts.map(function (x, k) {
        return h('button', { class: 'option', type: 'button', onclick: function () { pick(x.i); } },
          h('span', { class: 'opt-key' }, String(k + 1)), h('span', { class: 'opt-text', lang: 'en' }, x.o.en));
      });
      keyHandler = function (e) { var n = parseInt(e.key, 10); if (n >= 1 && n <= opts.length) { e.preventDefault(); pick(opts[n - 1].i); } };
      controls.replaceChildren(h('p', { class: 'prompt' }, 'Ваш ответ:'), h('div', { class: 'options en' }, btns));
      scroll();
    }

    function pick(i) {
      keyHandler = null;
      var nodeId = run.nodeId;
      var res = EG.dialogue.choose(run, i);
      var q = res.quality, opt = res.option;
      log.appendChild(userBubble(opt.en, q.tone));
      var good = opt.q === 'best' || opt.q === 'ok';
      EG.progress.recordAnswer({
        itemId: 'dlg:' + dlg.id + ':' + nodeId, type: 'dlgnode', correct: good, partial: opt.q === 'ok',
        userAnswer: opt.en, expected: res.best.en, kind: 'dlg', prompt: dlg.nodes[nodeId].npc,
        ref: { dialogueId: dlg.id, nodeId: nodeId }, note: opt.fb || '', xpFactor: 0.6
      });
      var fb = h('div', { class: 'feedback inline ' + q.tone },
        h('div', { class: 'fb-head' }, h('span', { class: 'fb-verdict ' + q.tone }, icon(good ? 'check' : 'x'), q.label)),
        EG.ui.answerLines({
          ask: dlg.nodes[nodeId].npc, askRu: dlg.nodes[nodeId].ru || '',
          right: opt.q !== 'best' ? res.best.en : '', rightRu: res.best.ru || '', rightLabel: good ? 'Лучше' : 'Правильно',
          user: opt.en, userRu: opt.ru || ''
        }),
        opt.fb ? h('p', { class: 'fb-note' }, icon('bulb'), opt.fb) : null,
        opt.q !== 'best' ? h('p', { class: 'small' }, EG.ui.speakBtn(res.best.en, true), h('span', { class: 'muted' }, ' послушать лучший вариант')) : null);
      log.appendChild(fb);
      if (res.reply) {
        log.appendChild(npcBubble(res.reply, res.replyRu, dlg.partner));
      }
      var btn = h('button', { class: 'btn primary block', onclick: go }, res.finished && !res.next ? 'Завершить' : 'Дальше', icon('arrow'));
      function go() {
        keyHandler = null;
        if (!res.next) return finish();
        showNode();
      }
      keyHandler = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } };
      controls.replaceChildren(btn);
      setTimeout(function () { btn.focus({ preventScroll: true }); }, 30);
      scroll();
    }

    function finish() {
      keyHandler = null;
      var score = EG.dialogue.score(run);
      var ids = EG.dialogue.learnIds(dlg);
      EG.progress.addMinutes(Date.now() - started);
      Promise.all([EG.progress.completeDialogue(dlg.id, 'dialogue', score), EG.srs.addItems(ids)]).then(function (r) {
        controls.replaceChildren(h('div', { class: 'card finish enter' },
          h('h2', null, 'Диалог завершён'),
          h('div', { class: 'finish-stats' }, EG.ui.ring(score, score + '%', 'естественность'),
            h('div', { class: 'finish-nums' }, h('div', null, h('strong', null, '+' + (r[0] || 0)), h('span', null, 'XP')))),
          ids.length ? h('div', { class: 'learn-list' }, h('span', { class: 'metric-label' }, 'Выражения добавлены в повторение'),
            h('div', { class: 'chips' }, ids.map(function (id) { var v = EG.data.byId[id]; return h('span', { class: 'chip static' }, v.en, h('span', { class: 'muted' }, ' — ' + v.ru)); }))) : null,
          h('div', { class: 'row gap wrap center' },
            h('button', { class: 'btn ghost', onclick: function () { EG.router.refresh(); } }, 'Пройти ещё раз'),
            dlg.scenario ? h('a', { class: 'btn primary', href: '#/talk/' + dlg.scenario }, 'Теперь своими словами') : null,
            h('a', { class: 'btn ' + (dlg.scenario ? 'ghost' : 'primary'), href: '#/dialogues' }, 'Другие диалоги'))));
        scroll();
      });
    }

    showNode();
    return function () { document.removeEventListener('keydown', onKey); };
  };

  /* ================= Разговор ================= */

  EG.views.talk = function (root, params) {
    if (params[0]) return runTalk(root, params[0]);
    root.append(
      EG.ui.pageHead('Разговор', 'Загадайте предмет, расскажите историю или защитите свою идею. Сначала скажите ответ сами, затем запишите его и сравните с образцом.'),
      h('a', { class: 'back-link', href: '#/speaking' }, icon('talk'), 'Тренировать речь вслух'),
      groupedList(EG.data.conversations, function (s) { return '#/talk/' + s.id; }, 'talk'));
  };

  function runTalk(root, id) {
    var sc = EG.dialogue.getScenario(id);
    if (!sc) { root.append(EG.ui.empty('talk', 'Сценарий не найден', null, h('a', { class: 'btn', href: '#/talk' }, 'К разговорам'))); return; }
    var idx = 0, scores = [], started = Date.now(), shownAt = 0;
    const practice = EG.data.dialoguePractice.includes(sc);
    const back = sc.topic === 'it' ? '#/it' : practice ? '#/dialogues/practice' : '#/talk';
    var log = h('div', { class: 'chat' });
    var controls = h('div', { class: 'chat-controls' });
    var keyHandler = null;
    function onKey(e) { if (keyHandler && !e.metaKey && !e.ctrlKey) keyHandler(e); }
    document.addEventListener('keydown', onKey);
    var settingRu = h('p', { class: 'muted hidden' }, sc.settingRu);
    var model = EG.data.convos.find(function (c) { return c.practice === sc.id; });

    root.append(
      h('a', { class: 'back-link', href: back }, icon('back'), sc.topic === 'it' ? 'Английский для IT' : practice ? 'Диалоги · своими словами' : 'Разговор'),
      h('div', { class: 'scene-head card' },
        h('div', { class: 'row between' }, h('h1', null, sc.title), EG.ui.levelBadge(sc.level)),
        h('p', { class: 'setting', lang: 'en' }, sc.setting, ' ', EG.ui.speakBtn(sc.setting, true),
          h('button', { class: 'link-btn small', onclick: function () { settingRu.classList.toggle('hidden'); } }, 'перевод')),
        settingRu,
        model ? h('a', { class: 'link-btn', href: '#/convo/' + model.id }, 'Прочитать пример разговора') : null,
        h('div', { class: 'bar thin talk-progress' }, h('span', { style: { width: '0%' } }))),
      log, controls);
    var progressFill = root.querySelector('.talk-progress span');

    function scroll() { EG.ui.scrollToEnd(controls); }

    function showTurn(isRetry) {
      var turn = sc.turns[idx];
      progressFill.style.width = (idx / sc.turns.length * 100) + '%';
      if (!isRetry) {
        log.appendChild(npcBubble(turn.npc, turn.npcRu, sc.partner));
        EG.ui.autoSpeak(turn.npc);
      }
      shownAt = Date.now();
      var input = h('textarea', { class: 'input big', rows: 2, maxlength: 500, 'aria-label': 'Ваш ответ по-английски', placeholder: 'Введите то, что сказали…', lang: 'en', autocapitalize: 'sentences', spellcheck: 'false' });
      var hintsBox = h('div', { class: 'options en hidden' });
      var usedHint = false, usedStarter = false;
      var sent = false; // защита от двойной отправки (двойной клик, зажатый Enter)
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
      });
      function submit() {
        if (sent) return;
        var ev = EG.dialogue.evaluateTurn(turn, input.value);
        if (EG.player.needsRevision(ev, input, controls)) { scroll(); return; }
        done(input.value.trim(), ev);
      }
      function showHints() {
        input.blur();
        if (usedHint) return;
        usedHint = true;
        hintsBox.classList.remove('hidden');
        EG.dialogue.hintOptions(turn).forEach(function (o, k) {
          hintsBox.appendChild(h('button', { class: 'option', type: 'button', onclick: function () {
            done(o.t, EG.dialogue.evaluateTurn(turn, o.t));
          } }, h('span', { class: 'opt-key' }, String(k + 1)), h('span', { class: 'opt-text' }, o.t)));
        });
        scroll();
      }
      function giveUp() {
        done('(не знаю)', { verdict: 'miss', task: false, correct: false, note: 'Сравните ответ с примером и повторите вслух.' });
      }
      function done(text, ev) {
        if (sent) return;
        sent = true;
        input.blur();
        input.disabled = true;
        controls.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
        keyHandler = null;
        var ms = Date.now() - shownAt;
        var tone = ev.correct ? (ev.naturalness ? 'good' : 'ok') : ev.partial ? 'warn' : 'bad';
        log.appendChild(userBubble(text, tone));
        var turnScore = EG.dialogue.turnScore(ev);
        if (usedHint || usedStarter) turnScore = Math.round(turnScore * 0.7);
        if (!isRetry) scores.push(turnScore);
        else if (turnScore > scores[scores.length - 1]) { scores[scores.length - 1] = Math.round((scores[scores.length - 1] + turnScore) / 2); }
        EG.progress.recordAnswer({
          itemId: 'talk:' + sc.id + ':' + idx, type: 'turn', correct: ev.correct, partial: ev.partial,
          userAnswer: text, expected: turn.better || turn.accepted[0].t, ms: ms, kind: 'turn', prompt: turn.npc,
          ref: { scenarioId: sc.id, turnIdx: idx }, note: ev.note || '', xpFactor: (usedHint || usedStarter ? 0.6 : 1.5) * (isRetry ? 0.5 : 1)
        }).then(function (xp) {
          var fb = EG.player.turnFeedback(turn, ev, { xp: xp, ms: text === '(не знаю)' ? 0 : ms, user: text === '(не знаю)' ? '' : text });
          log.appendChild(fb);
          var last = idx >= sc.turns.length - 1;
          var nextBtn = h('button', { class: 'btn primary', onclick: next }, (last ? 'Завершить' : 'Дальше') + (ev.correct ? '' : ' по образцу'), icon('arrow'));
          controls.replaceChildren(h('div', { class: 'row gap wrap' },
            !ev.correct || !ev.naturalness ? h('button', { class: 'btn ghost', onclick: function () { keyHandler = null; showTurn(true); } }, 'Сказать ещё раз') : null,
            nextBtn));
          keyHandler = function (e) { if (e.key === 'Enter' && !e.target.closest('button, a, summary')) { e.preventDefault(); next(); } };
          setTimeout(function () { nextBtn.focus({ preventScroll: true }); }, 30);
          scroll();
        });
      }
      function next() {
        keyHandler = null;
        idx++;
        if (idx >= sc.turns.length) finish(); else showTurn(false);
      }
      keyHandler = function (e) {
        if (!usedHint || document.activeElement === input) return;
        var n = parseInt(e.key, 10);
        var b = hintsBox.querySelectorAll('.option')[n - 1];
        if (b) { e.preventDefault(); b.click(); }
      };
      EG.ui.fill(controls,
        h('p', { class: 'muted small' }, isRetry ? 'Скажите реплику ещё раз. Воспользуйтесь разбором.' : 'Сначала ответьте вслух. Затем введите ту же реплику.'),
        EG.storage.get('talkHints') && turn.intent ? h('p', { class: 'intent' }, h('span', { class: 'muted' }, 'Задача: '), turn.intent)
          : turn.intent ? h('details', null, h('summary', null, 'Показать задачу'), turn.intent) : null,
        turn.starter && !isRetry ? h('details', null,
          h('summary', { class: 'link-btn', onclick: () => { usedStarter = true; } }, 'Начало фразы'),
          h('strong', { lang: 'en' }, turn.starter + '…'), h('span', { class: 'muted small' }, ' · с подсказкой')) : null,
        input,
        h('div', { class: 'row gap wrap' },
          h('button', { class: 'btn primary', onclick: submit }, 'Ответить'),
          h('button', { class: 'btn ghost', onclick: showHints }, 'Варианты'),
          h('button', { class: 'btn ghost', onclick: giveUp }, 'Не знаю')),
        h('p', { class: 'muted small' }, 'Enter — отправить, Shift+Enter — новая строка.'),
        hintsBox);
      scroll();
    }

    function finish() {
      progressFill.style.width = '100%';
      var score = scores.length ? Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / scores.length) : 0;
      var ids = [];
      sc.turns.forEach(function (t) { EG.dialogue.learnIds(t).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); }); });
      EG.progress.addMinutes(Date.now() - started);
      if (sc.closing) log.appendChild(npcBubble(sc.closing, sc.closingRu, sc.partner));
      Promise.all([EG.progress.completeDialogue(sc.id, 'talk', score), EG.srs.addItems(ids)]).then(function (r) {
        const pool = sc.topic === 'it' ? EG.data.scenarios.filter(s => s.topic === 'it')
          : (practice ? EG.data.dialoguePractice : EG.data.conversations).filter(s => s.level === sc.level);
        const others = pool.filter(s => s.id !== sc.id && !EG.state.dialogues.has(s.id));
        controls.replaceChildren(h('div', { class: 'card finish enter' },
          h('h2', null, practice ? 'Практика завершена' : 'Разговор завершён'),
          sc.followup ? h('p', null, h('strong', null, 'Теперь без опоры. '), sc.followup) : null,
          h('div', { class: 'finish-stats' },
            EG.ui.ring(score, score + '%', 'результат'),
            h('div', { class: 'finish-nums' },
              h('div', null, h('strong', null, '+' + (r[0] || 0)), h('span', null, 'XP бонус')))),
          ids.length ? h('div', { class: 'learn-list' }, h('span', { class: 'metric-label' }, 'Выражения добавлены в повторение'),
            h('div', { class: 'chips' }, ids.map(function (id) { var v = EG.data.byId[id]; return h('span', { class: 'chip static' }, v.en, h('span', { class: 'muted' }, ' — ' + v.ru)); }))) : null,
          h('div', { class: 'row gap wrap center' },
            h('button', { class: 'btn ghost', onclick: function () { EG.router.refresh(); } }, 'Ещё раз'),
            sc.topic === 'it' && others[0] ? h('a', { class: 'btn ghost', href: '#/it' }, 'Английский для IT') : null,
            others[0] ? h('a', { class: 'btn primary', href: '#/talk/' + others[0].id }, 'Следующий: ' + others[0].title) : h('a', { class: 'btn primary', href: back }, 'Все сценарии'))));
        scroll();
      });
    }

    showTurn(false);
    return function () { document.removeEventListener('keydown', onKey); };
  }
})(window.EG = window.EG || {});
