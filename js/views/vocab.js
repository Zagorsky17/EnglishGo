/* views/vocab.js — «Словарный запас»: курс слов по классам A1 → C1 (блоки по 20 слов),
   общее повторение и свободная тренировка. Шаги сессии: карточка нового слова, выбор перевода
   в обе стороны, написание по-английски, узнавание на слух. */
(function (EG) {
  'use strict';

  var h = EG.ui.h, icon = EG.ui.icon;
  var WT = function () { return EG.wordTrainer; };
  EG.views = EG.views || {};

  var LEARN_BATCH = 10; // новых слов за одно занятие блока

  var MODES = [
    { id: 'mix', emoji: '🔀', title: 'Выбор перевода', desc: 'Оба направления вперемешку — так слово запоминается крепче.' },
    { id: 'ru-en', emoji: '🇷🇺 → 🇬🇧', title: 'Русский → English', desc: 'Видите русское слово — выберите английское из 4 вариантов.' },
    { id: 'en-ru', emoji: '🇬🇧 → 🇷🇺', title: 'English → русский', desc: 'Видите английское слово — выберите правильный перевод.' },
    { id: 'type', emoji: '⌨️', title: 'Написание', desc: 'Видите перевод — напишите слово по-английски. Самый продуктивный режим.' },
    { id: 'listen', emoji: '🎧', title: 'На слух', desc: 'Слушаете слово — выбираете перевод. Нужен английский голос в системе.', speech: true }
  ];
  function modeById(id) { return MODES.filter(function (m) { return m.id === id; })[0] || MODES[0]; }

  var listFilter = { q: '', status: '' };
  var PAGE = 60;

  function statusBadge(id) {
    var st = WT().status(id), r = WT().rec(id);
    if (st === 'learned') return h('span', { class: 'badge st-mastered', title: 'Повтор ' + EG.ui.relDue(r.due) }, icon('check'), 'выучено');
    if (st === 'learning') return h('span', { class: 'badge st-learning', title: 'Повтор ' + EG.ui.relDue(r.due) }, 'изучается');
    return null;
  }

  function levelName(level) { return (EG.data.levelNames && EG.data.levelNames[level]) || ''; }
  function freeLabel(level) { return level || 'Мой уровень (до ' + EG.storage.get('level') + ')'; }
  function words(n) { return n + ' ' + EG.util.plural(n, 'слово', 'слова', 'слов'); }

  function wordRow(w, extra) {
    return h('div', { class: 'word vocab-row' + (WT().isLearned(w.id) ? ' learned' : '') },
      h('span', { class: 'word-main' },
        h('strong', { lang: 'en' }, w.en),
        h('span', { class: 'muted' }, w.ru + ' · ' + EG.data.wordPos[w.pos])),
      h('span', { class: 'word-meta' }, extra || statusBadge(w.id), EG.ui.speakBtn(w.en, true), EG.ui.levelBadge(w.level)));
  }

  function backLink(href, label) { return h('a', { class: 'back-link', href: href }, icon('back'), label); }

  function directionPicker(onChange) {
    var current = EG.storage.get('wordDirection');
    var choices = [
      ['ru-en', 'RU → EN', 'С русского на английский'],
      ['en-ru', 'EN → RU', 'С английского на русский'],
      ['mix', 'Вперемешку', 'Оба направления вперемешку']
    ];
    return h('div', { class: 'segmented word-direction', role: 'radiogroup', 'aria-label': 'Направление перевода' },
      choices.map(function ([id, label, title]) {
        return h('label', { title: title },
          h('input', { class: 'visually-hidden', type: 'radio', name: 'wordDirection', value: id,
            checked: current === id, 'aria-label': title, onchange: function () {
              EG.storage.set('wordDirection', id);
              if (onChange) onChange();
            } }),
          h('span', null, label));
      }));
  }

  function practiceButton(href, learned, level) {
    return h('a', { class: 'btn primary', href: href }, icon(learned ? 'review' : 'arrow'),
      (learned ? 'Повторять слова' : 'Учить все слова') + (level ? ' ' + level : ''));
  }

  /* ================= Обзор ================= */
  function overview(root) {
    var all = WT().counts();
    var due = all.due;
    var cls = WT().currentClass();
    var next = WT().currentUnit(cls);
    var today = WT().startedToday();

    var learned = all.learned === all.total;
    var plan = h('section', { class: 'card vocab-plan' },
      h('div', { class: 'vocab-plan-text' },
        h('h3', { class: 'card-title' }, learned ? 'Все слова выучены' : 'Общий режим · A1–C1'),
        h('p', { class: 'muted' }, learned
          ? 'Повторяйте в любое время. Если ошибётесь, слово вернётся в изучение.'
          : 'Выбирайте перевод слов из всех блоков. После ошибки слово появится снова в этом занятии.'),
        h('p', { class: 'muted small' }, 'До ' + WT().SESSION_SIZE + ' слов за занятие · начато сегодня ' + today),
        directionPicker()),
      h('div', { class: 'row gap wrap' },
        practiceButton('#/vocab/all', learned),
        due && !learned ? h('a', { class: 'btn ghost', href: '#/vocab/review' }, icon('review'), 'Повторить ' + words(Math.min(due, WT().REVIEW_SIZE))) : null));

    var classes = h('div', { class: 'class-grid' }, EG.LEVELS.map(function (level) {
      var c = WT().counts(level);
      var mastered = c.learned === c.total;
      return h('a', { class: 'class-card' + (level === cls && next ? ' current' : '') + (mastered ? ' done' : ''), href: '#/vocab/level/' + level },
        h('div', { class: 'row between' }, EG.ui.levelBadge(level),
          mastered ? h('span', { class: 'badge st-mastered' }, icon('check'), 'выучено')
            : level === cls && next ? h('span', { class: 'badge st-learning' }, 'вы здесь') : null),
        h('strong', null, levelName(level)),
        h('span', { class: 'muted small' }, c.total + ' слов · ' + WT().units(level).length + ' блоков'),
        EG.ui.bar(c.total ? c.learned / c.total * 100 : 0),
        h('span', { class: 'muted small' }, 'Выучено ' + c.learned + ' · изучается ' + c.learning));
    }));

    root.append(
      EG.ui.pageHead('Словарный запас', all.total + ' слов. Прогресс общий для словаря, уровней и блоков.'),
      h('section', { class: 'card vocab-summary' },
        EG.ui.ring(all.total ? all.learned / all.total * 100 : 0, (all.total ? Math.floor(all.learned / all.total * 100) : 0) + '%', 'словаря'),
        h('div', { class: 'finish-nums' },
          h('div', null, h('strong', null, all.learned), h('span', null, 'выучено')),
          h('div', null, h('strong', null, all.learning), h('span', null, 'изучается')),
          h('div', null, h('strong', null, due), h('span', null, 'к повторению')),
          h('div', null, h('strong', null, all.fresh), h('span', null, 'ещё не встречались')))),
      plan,
      h('section', { class: 'card vocab-plan' },
        h('div', { class: 'vocab-plan-text' }, h('h2', { class: 'card-title' }, 'Тест словарного запаса'),
          h('p', { class: 'muted' }, '40 слов с уровней A1–C1. Оцените, сколько слов вы понимаете при чтении. Прогресс обучения не изменится.')),
        h('a', { class: 'btn ghost', href: '#/vocab/size' }, 'Пройти тест', icon('arrow'))),
      h('div', { class: 'row between wrap' },
        h('h2', { class: 'section-title' }, 'Уровни и блоки'),
        next ? h('a', { class: 'btn ghost sm', href: '#/vocab/all/' + cls + '/' + next.n }, 'Продолжить · ' + cls + ' · блок ' + next.n, icon('arrow')) : null),
      classes,
      freeTraining(),
      wordList());
  }

  /* ---------- свободная тренировка ---------- */
  function freeTraining() {
    var level = EG.storage.get('wordLevel');
    var cur = WT().counts(level);
    var levelSeg = h('div', { class: 'segmented level-seg' }, [''].concat(EG.LEVELS).map(function (l) {
      var c = WT().counts(l);
      return h('button', { type: 'button', class: l === level ? 'active' : '', onclick: function () { EG.storage.set('wordLevel', l); EG.router.refresh(); } },
        l ? l : 'Мой уровень', h('span', { class: 'seg-sub' }, c.learned + '/' + c.total));
    }));
    var modes = h('div', { class: 'vocab-modes' }, MODES.filter(function (m) { return !m.speech || EG.ui.canSpeak(); }).map(function (m) {
      return h('a', { class: 'game-card vocab-mode' + (EG.storage.get('wordMode') === m.id ? ' last' : ''), href: '#/vocab/play/' + m.id,
        onclick: function () { EG.storage.set('wordMode', m.id); } },
        h('span', { class: 'vocab-mode-emoji' }, m.emoji),
        h('strong', null, m.title),
        h('span', { class: 'muted small' }, m.desc));
    }));
    return h('section', { class: 'card' },
      h('h3', { class: 'card-title' }, 'Свободная тренировка'),
      h('p', { class: 'muted small' }, 'Слова выбранного уровня вне блоков: сначала те, что пора повторить, затем новые. ' +
        freeLabel(level) + ': ' + cur.total + ' слов, выучено ' + cur.learned + '.'),
      levelSeg, modes);
  }

  /* ---------- список слов с отметками ---------- */
  var searchTimer = null;
  function wordList() {
    var listEl = h('div', { class: 'word-list' });
    var countEl = h('span', { class: 'muted small' });
    var search = h('input', { class: 'input', type: 'search', placeholder: 'Поиск по-английски или по-русски…', value: listFilter.q,
      oninput: function () { listFilter.q = search.value; clearTimeout(searchTimer); searchTimer = setTimeout(redraw, 150); } });
    var seg = h('div', { class: 'segmented' }, [['', 'Все'], ['learning', 'Изучаются'], ['learned', 'Выучены'], ['new', 'Новые']].map(function (o) {
      return h('button', { type: 'button', class: listFilter.status === o[0] ? 'active' : '', onclick: function (e) {
        listFilter.status = o[0];
        Array.prototype.forEach.call(seg.children, function (b) { b.classList.toggle('active', b === e.currentTarget); });
        redraw();
      } }, o[1]);
    }));

    var shown = PAGE;
    function draw() {
      var q = listFilter.q.trim().toLowerCase();
      var items = EG.data.words.filter(function (w) {
        if (listFilter.status && WT().status(w.id) !== listFilter.status) return false;
        if (q && (w.en + ' ' + w.ru).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      countEl.textContent = 'Найдено: ' + items.length;
      var frag = document.createDocumentFragment();
      items.slice(0, shown).forEach(function (w) { frag.appendChild(wordRow(w)); });
      if (items.length > shown) {
        frag.appendChild(h('button', { class: 'btn ghost block', type: 'button', onclick: function () { shown += PAGE * 2; draw(); } },
          'Показать ещё (' + (items.length - shown) + ')'));
      }
      listEl.replaceChildren(frag);
      if (!items.length) listEl.appendChild(EG.ui.empty('search', 'Ничего не найдено', 'Измените фильтр или запрос.'));
    }
    function redraw() { shown = PAGE; draw(); }
    draw();

    return h('section', { class: 'card' },
      h('h3', { class: 'card-title' }, 'Все слова'),
      h('div', { class: 'row gap wrap vocab-filters' }, h('div', { class: 'search grow' }, icon('search'), search), seg),
      countEl, listEl);
  }

  /* ================= Класс (уровень) ================= */
  function levelPage(root, level) {
    var list = WT().units(level);
    var c = WT().counts(level);
    var cur = WT().currentUnit(level);
    var learned = c.learned === c.total;

    root.append(
      backLink('#/vocab', 'Словарный запас'),
      EG.ui.pageHead(level + ' · ' + levelName(level)),
      h('section', { class: 'card vocab-plan' },
        h('div', { class: 'vocab-plan-text' },
          h('h3', { class: 'card-title' }, 'Выучено ' + c.learned + ' из ' + c.total + ' · осталось ' + (c.total - c.learned)),
          h('p', { class: 'muted' }, learned
            ? 'Повторяйте слова ' + level + ' в любое время. После ошибки слово вернётся в изучение.'
            : 'До ' + WT().SESSION_SIZE + ' слов за занятие вперемешку из всех ' + list.length + ' блоков уровня ' + level + '.'),
          h('p', { class: 'muted small' }, 'Изучается ' + c.learning + ' · новых ' + c.fresh + ' · к повторению ' + c.due),
          EG.ui.bar(c.learned / c.total * 100),
          directionPicker()),
        practiceButton('#/vocab/all/' + level, learned, level)),
      h('div', { class: 'row between wrap' },
        h('h2', { class: 'section-title' }, 'По блокам'),
        cur ? h('a', { class: 'btn ghost sm', href: '#/vocab/all/' + level + '/' + cur.n }, 'Продолжить · блок ' + cur.n, icon('arrow')) : null),
      h('p', { class: 'muted small' }, 'Отметка «Пройдено» пропускает блок. Его слова остаются в тренировках уровня и всего словаря.'),
      h('a', { class: 'back-link', href: '#/vocab/all' }, icon('vocab'), 'Общий режим · A1–C1'),
      h('div', { class: 'unit-grid' }, list.map(function (u) {
        var st = WT().unitStats(u);
        var state = st.learned === st.total ? 'mastered' : st.done ? 'done' : u === cur ? 'current' : st.started ? 'started' : '';
        var tile = h('a', { class: 'unit-tile ' + state, href: '#/vocab/unit/' + level + '/' + u.n },
          h('div', { class: 'row between' },
            h('strong', null, 'Блок ' + u.n),
            st.learned === st.total ? icon('check', 'unit-ok')
              : st.due ? h('span', { class: 'badge st-learning' }, st.due + ' к повт.')
                : u === cur ? h('span', { class: 'badge' }, 'следующий') : null),
          h('span', { class: 'unit-preview muted small', lang: 'en' }, u.words.slice(0, 4).map(function (w) { return w.en; }).join(', ') + '…'),
          h('div', { class: 'bar thin' }, h('span', { style: { width: Math.round(st.mastery * 100) + '%' } })),
          h('span', { class: 'muted small' }, !st.started ? st.total + ' новых слов'
            : '✓ ' + st.learned + ' · изучается ' + st.learning + (st.fresh ? ' · новых ' + st.fresh : '')));
        return st.fresh ? EG.ui.completionCard(tile, 'unit', level + '/' + u.n, st.marked) : tile;
      })));
  }

  /* ================= Блок ================= */
  function unitPage(root, level, n) {
    var u = WT().unit(level, n);
    if (!u) { root.append(EG.ui.empty('vocab', 'Блок не найден', null, h('a', { class: 'btn', href: '#/vocab' }, 'К словарю'))); return; }
    var total = WT().units(level).length;
    var st = WT().unitStats(u);
    var learned = st.learned === st.total;
    var base = '#/vocab/drill/' + level + '/' + n + '/';

    function action(href, emoji, title, desc) {
      return h('a', { class: 'game-card unit-action', href: href },
        h('span', { class: 'vocab-mode-emoji' }, emoji), h('strong', null, title), h('span', { class: 'muted small' }, desc));
    }

    root.append(
      backLink('#/vocab/level/' + level, level + ' · ' + levelName(level)),
      EG.ui.pageHead('Блок ' + n + ' из ' + total, words(st.total) + ' · новых ' + st.fresh + ' · изучается ' + st.learning),
      h('section', { class: 'card vocab-plan' },
        h('div', { class: 'vocab-plan-text' },
          h('h3', { class: 'card-title' }, 'Выучено ' + st.learned + ' из ' + st.total),
          h('p', { class: 'muted' }, learned
            ? 'Повторяйте весь блок в любое время. После ошибки слово вернётся в изучение.'
            : 'Учите оставшиеся слова блока. После ошибки слово появится снова. Ответы учитываются и в общем режиме.'),
          EG.ui.bar(st.learned / st.total * 100),
          directionPicker()),
        practiceButton('#/vocab/all/' + level + '/' + n, learned)),
      h('div', { class: 'vocab-modes' },
        action('#/vocab/learn/' + level + '/' + n, '📘', st.fresh ? 'Учить новые слова' : 'Закрепить блок',
          st.fresh ? 'За занятие вы разберёте ' + words(Math.min(LEARN_BATCH, st.fresh)) + ' с переводом в обе стороны.' : 'Выберите перевод и напишите по памяти слова, в которых чаще ошибаетесь.'),
        action(base + 'mix', '⚡', 'Проверить себя', 'Все слова блока вперемешку в обе стороны. Знакомые слова сразу отметятся как известные.'),
        action(base + 'en-ru', '🇬🇧 → 🇷🇺', 'English → русский', 'Карточка: английское слово, варианты ответа на русском.'),
        action(base + 'ru-en', '🇷🇺 → 🇬🇧', 'Русский → English', 'Карточка: русское слово, варианты ответа на английском.'),
        action(base + 'type', '⌨️', 'Написание', 'Перевод → напишите слово по-английски.'),
        EG.ui.canSpeak() ? action(base + 'listen', '🎧', 'На слух', 'Слушайте слово и выбирайте перевод.') : null),
      h('section', { class: 'card' },
        h('h3', { class: 'card-title' }, 'Слова блока'),
        h('div', { class: 'word-list' }, u.words.map(function (w) { return wordRow(w); }))),
      h('div', { class: 'row between wrap unit-nav' },
        n > 1 ? h('a', { class: 'btn ghost', href: '#/vocab/unit/' + level + '/' + (n - 1) }, icon('back'), 'Блок ' + (n - 1)) : h('span'),
        n < total ? h('a', { class: 'btn ghost', href: '#/vocab/unit/' + level + '/' + (n + 1) }, 'Блок ' + (n + 1), icon('arrow')) : null));
  }

  /* ================= Построение сессий ================= */

  function rnd() { return Math.random(); }
  function dirRandom() { return rnd() < 0.5 ? 'ru-en' : 'en-ru'; }

  /** Шаги для набора слов в заданном режиме. */
  function stepsFor(list, mode) {
    var alt = rnd() < 0.5;
    return list.map(function (w) {
      if (mode === 'type') return { kind: 'type', w: w };
      if (mode === 'listen') return { kind: EG.ui.canSpeak() ? 'listen' : 'choice', w: w, dir: 'en-ru' };
      if (mode === 'ru-en' || mode === 'en-ru') return { kind: 'choice', w: w, dir: mode };
      alt = !alt;
      return { kind: 'choice', w: w, dir: alt ? 'ru-en' : 'en-ru' };
    });
  }

  /** Занятие блока: новые слова порциями по 5 — сразу варианты ответа в обе стороны, ошибки возвращаются. */
  function learnSteps(u) {
    var fresh = u.words.filter(function (w) { return !WT().rec(w.id); }).slice(0, LEARN_BATCH);
    var steps = [];
    if (fresh.length) {
      for (var i = 0; i < fresh.length; i += 5) {
        var chunk = fresh.slice(i, i + 5);
        chunk.forEach(function (w) { steps.push({ kind: 'choice', w: w, dir: 'en-ru', first: true }); });
        EG.util.shuffle(chunk.slice()).forEach(function (w) { steps.push({ kind: 'choice', w: w, dir: 'ru-en' }); });
      }
      return { words: fresh, steps: steps, fresh: true };
    }
    // все слова уже встречались — закрепляем самые слабые
    var weak = u.words.slice().sort(function (a, b) {
      var ra = WT().rec(a.id), rb = WT().rec(b.id);
      return ra.box - rb.box || ra.due - rb.due;
    }).slice(0, LEARN_BATCH);
    EG.util.shuffle(weak).forEach(function (w) { steps.push({ kind: 'choice', w: w, dir: 'ru-en' }); });
    EG.util.shuffle(weak).forEach(function (w) { steps.push({ kind: 'type', w: w }); });
    return { words: weak, steps: steps, fresh: false };
  }

  /** Общее повторение: знакомые слова чаще пишем, реже — выбираем или слушаем. */
  function reviewSteps(list) {
    return list.map(function (w) {
      var r = WT().rec(w.id);
      var box = r ? r.box : 0;
      if (box >= 2 && rnd() < 0.5) return { kind: 'type', w: w };
      if (box >= 1 && EG.ui.canSpeak() && rnd() < 0.2) return { kind: 'listen', w: w, dir: 'en-ru' };
      return { kind: 'choice', w: w, dir: dirRandom() };
    });
  }

  /* ================= Сессия ================= */

  /**
   * cfg: { title, back, steps, words, learn (занятие с карточками), finishActions: () => [элементы] }
   */
  function runSession(root, cfg) {
    var queue = cfg.steps.slice();
    var words = cfg.words;
    var wasNew = {}, lastGrade = {}, retries = {}, reinforced = {}, learnedNow = {}, errored = {}, typedBonus = {}, knownNow = {};
    words.forEach(function (w) { wasNew[w.id] = !WT().rec(w.id); });
    var idx = 0, keyHandler = null, timers = [], alive = true;
    var res = { right: 0, wrong: 0, xp: 0 };
    var started = Date.now(), answeredAny = false, minutesSaved = false;

    var progressEl = h('div', { class: 'bar thin' }, h('span'));
    var counter = h('span', { class: 'muted small' });
    var stage = h('div', { class: 'stage' });
    var foot = h('div', { class: 'stage-foot' });
    root.append(h('div', { class: 'player' },
      h('div', { class: 'player-top' },
        h('a', { class: 'icon-btn', href: cfg.back, title: 'Завершить', 'aria-label': 'Завершить' }, icon('x')),
        progressEl, counter),
      h('div', { class: 'player-title muted small' }, cfg.title),
      cfg.chooseDirection ? directionPicker(function () {
        if (stage.querySelector('.option:enabled')) show();
      }) : null,
      stage, foot));

    function onKey(e) { if (keyHandler && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.altKey) keyHandler(e); }
    document.addEventListener('keydown', onKey);
    function later(fn, ms) { timers.push(setTimeout(function () { if (alive) fn(); }, ms)); }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function saveMinutes() {
      if (minutesSaved || !answeredAny) return;
      minutesSaved = true;
      EG.progress.addMinutes(Math.min(Date.now() - started, 90 * 60000));
    }

    function insertLater(item, gap) { queue.splice(Math.min(queue.length, idx + 1 + gap), 0, item); }
    /** Убрать из очереди оставшиеся шаги слова (оно уже известно). */
    function dropRest(w) {
      for (var i = queue.length - 1; i > idx; i--) if (queue[i].w.id === w.id) queue.splice(i, 1);
    }

    function badges(w) {
      var fresh = wasNew[w.id] && !Object.prototype.hasOwnProperty.call(lastGrade, w.id);
      return h('span', { class: 'badges' }, fresh ? h('span', { class: 'badge st-new' }, 'новое слово') : statusBadge(w.id), EG.ui.levelBadge(w.level));
    }

    function exampleBlock(w) {
      var ex = WT().examples(w, 1)[0];
      if (!ex) return null;
      return h('div', { class: 'word-example' },
        h('span', { lang: 'en' }, ex.en), EG.ui.speakBtn(ex.en, true),
        ex.ru ? h('span', { class: 'muted small' }, ex.ru) : ex.src ? h('span', { class: 'muted small' }, 'Из текста «' + ex.src + '»') : null);
    }

    function show() {
      EG.ui.stopSpeech();
      keyHandler = null;
      foot.replaceChildren();
      if (idx >= queue.length) return finish();
      progressEl.firstChild.style.width = (idx / queue.length * 100) + '%';
      counter.textContent = (idx + 1) + ' / ' + queue.length;
      var item = queue[idx];
      if (item.kind === 'type') return showType(item);
      return showChoice(item);
    }

    /* ---------- выбор из 4 вариантов (и режим «на слух») ---------- */
    function showChoice(item) {
      var w = item.w, listen = item.kind === 'listen';
      var dir = listen ? 'en-ru' : item.dir;
      // Применяем выбор и к повторам ошибок, сохраняя исходный порядок для смешанного режима.
      var direction = cfg.chooseDirection && EG.storage.get('wordDirection');
      if (direction && direction !== 'mix') dir = direction;
      var q = WT().question(w, dir);
      var en = dir === 'en-ru';
      var btns = [], locked = false;
      var opts = h('div', { class: 'options' + (en ? '' : ' en') }, q.options.map(function (o, i) {
        var b = h('button', { class: 'option', type: 'button', onclick: function () { pick(i); } },
          h('span', { class: 'opt-key' }, String(i + 1)), h('span', { class: 'opt-text', lang: en ? 'ru' : 'en' }, o));
        btns.push(b);
        return b;
      }));
      var st = WT().status(w.id);
      var promptEl;
      if (listen) {
        var hidden = h('span', { class: 'listen-word hidden', lang: 'en' }, w.en);
        promptEl = h('div', { class: 'word-prompt' },
          h('button', { class: 'listen-btn', type: 'button', 'aria-label': 'Прослушать ещё раз', onclick: function () { EG.ui.speak(w.en); } }, icon('speaker')),
          h('button', { class: 'link-btn', type: 'button', onclick: function () { EG.ui.speak(w.en, null, 0.6); } }, 'медленнее'),
          hidden);
        item.reveal = function () { hidden.classList.remove('hidden'); };
      } else {
        promptEl = h('div', { class: 'word-prompt' }, h('span', { lang: en ? 'en' : 'ru' }, q.prompt), en ? EG.ui.speakBtn(w.en) : null);
      }

      function pick(i) {
        if (locked) return;
        locked = true;
        var ok = i >= 0 && q.options[i] === q.answer;
        item.unknown = i < 0;
        btns.forEach(function (b, j) {
          b.disabled = true;
          if (q.options[j] === q.answer) b.classList.add('correct');
          if (j === i && !ok) b.classList.add('wrong');
        });
        if (item.reveal) item.reveal();
        answer(item, ok, i >= 0 ? q.options[i] : '(не знаю)', q.answer, listen ? 'listen' : dir);
      }
      keyHandler = function (e) {
        var n = parseInt(e.key, 10);
        if (n >= 1 && n <= q.options.length) { e.preventDefault(); pick(n - 1); }
      };

      stage.replaceChildren(h('div', { class: 'card ex-card word-q enter' },
        h('div', { class: 'row between' },
          h('p', { class: 'prompt' }, listen ? 'Прослушайте и выберите перевод' : item.first ? 'Новое слово: как переводится?' : en ? 'Как переводится?' : 'Как сказать по-английски?'),
          badges(w)),
        promptEl,
        h('p', { class: 'muted small center' }, EG.data.wordPos[w.pos] + (st === 'learned' ? ' · повторение' : '')),
        opts,
        h('div', { class: 'center' }, h('button', { class: 'link-btn dont-know', type: 'button', onclick: function () { pick(-1); } },
          en ? 'Не знаю' : "I don't know"))));
      shownAt = Date.now();
      if (listen) setTimeout(function () { if (alive) EG.ui.speak(w.en); }, 250);
      else if (en) EG.ui.autoSpeak(w.en);
    }

    /* ---------- написание ---------- */
    function showType(item) {
      var w = item.w;
      var letters = WT().letterCount(w.en);
      var hints = 1, locked = false;
      var maskEl = h('div', { class: 'type-mask', lang: 'en', 'aria-hidden': 'true' });
      function drawMask() { maskEl.textContent = WT().mask(w.en, hints); }
      drawMask();
      var input = h('input', { class: 'input big type-input', type: 'text', lang: 'en', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
        placeholder: 'Напишите по-английски…', 'aria-label': 'Ответ по-английски' });
      var hintBtn = h('button', { class: 'btn ghost sm', type: 'button', onclick: function () {
        if (hints < letters) { hints++; drawMask(); }
        input.focus();
      } }, icon('bulb'), 'Подсказка');
      var submitBtn = h('button', { class: 'btn primary', type: 'button', onclick: submit }, 'Проверить');
      var giveUp = h('button', { class: 'link-btn dont-know', type: 'button', onclick: function () { input.value = ''; submit(true); } }, 'Не помню');
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); submit(); }
      });

      function submit(gaveUp) {
        if (locked) return;
        var typed = input.value.trim();
        if (!typed && gaveUp !== true) { input.focus(); return; }
        locked = true;
        input.disabled = true; hintBtn.disabled = true; submitBtn.disabled = true; giveUp.disabled = true;
        var verdict = gaveUp === true ? 'wrong' : WT().checkSpelling(w, typed);
        item.unknown = gaveUp === true;
        // больше половины букв подсказано — слово не вспомнили сами
        var helped = hints > 1 && hints * 2 > letters;
        var ok = verdict !== 'wrong' && !helped;
        input.classList.add(verdict === 'wrong' ? 'wrong' : 'correct');
        maskEl.textContent = w.en;
        item.typo = verdict === 'typo';
        item.synonym = verdict === 'synonym' ? typed : null;
        item.helped = helped && verdict !== 'wrong';
        answer(item, ok, typed || '(не помню)', w.en, 'type');
      }

      stage.replaceChildren(h('div', { class: 'card ex-card word-q enter' },
        h('div', { class: 'row between' }, h('p', { class: 'prompt' }, 'Напишите по-английски'), badges(w)),
        h('div', { class: 'word-prompt' }, h('span', { lang: 'ru' }, w.ru)),
        h('p', { class: 'muted small center' }, EG.data.wordPos[w.pos] + ' · ' + letters + ' ' + EG.util.plural(letters, 'буква', 'буквы', 'букв')),
        maskEl,
        h('div', { class: 'type-row' }, input, submitBtn),
        h('div', { class: 'row between wrap' }, hintBtn, giveUp)));
      shownAt = Date.now();
      setTimeout(function () { input.focus(); }, 60);
    }

    var shownAt = 0;

    /* ---------- ответ: прогресс слова, повтор ошибок ---------- */
    function answer(item, ok, user, expected, type) {
      var w = item.w, ms = Date.now() - shownAt;
      answeredAny = true;
      if (ok) res.right++; else res.wrong++;
      if (!ok) errored[w.id] = true;
      var tasks = [EG.progress.recordAnswer({
        itemId: 'word:' + w.id, type: 'word-' + type, correct: ok, userAnswer: user, expected: expected, ms: ms,
        noMistake: true, xpFactor: type === 'type' ? 0.8 : 0.5
      })];
      var had = Object.prototype.hasOwnProperty.call(lastGrade, w.id);
      // в прогресс слова идут: первый ответ за сессию, любая ошибка, верный ответ после ошибки
      // и верное написание без ошибок (активное воспоминание — сильный сигнал, слово переходит дальше)
      var bonus = item.kind === 'type' && ok && had && lastGrade[w.id] === true && !errored[w.id] && !typedBonus[w.id];
      if (!had || !ok || lastGrade[w.id] === false || bonus) {
        if (bonus) typedBonus[w.id] = true;
        lastGrade[w.id] = ok;
        // только что показанное слово не считается «угаданным сразу»; «знаю» с верным ответом — считается
        var gms = had ? 0 : ms;
        tasks.push(WT().grade(w.id, ok, gms));
      }
      item.requeued = WT().retryWord(queue, idx, retries, ok);
      if (!cfg.learn && ok && !errored[w.id] && wasNew[w.id] && !reinforced[w.id] && ms >= 4000 && item.kind !== 'type') {
        reinforced[w.id] = true;
        insertLater({ kind: 'choice', w: w, dir: item.dir === 'ru-en' ? 'en-ru' : 'ru-en' }, 5);
      }
      Promise.all(tasks).then(function (r) {
        res.xp += r[0] || 0;
        var g = r[1];
        // новое слово узнали сразу и быстро — оно уже знакомо, остальные его шаги убираем
        if (item.first && ok && !errored[w.id] && g && !g.before && g.after.box >= WT().KNOWN_BOX) {
          knownNow[w.id] = true;
          dropRest(w);
        }
        var justLearned = g && g.after.box >= WT().LEARNED_BOX && !(g.before && g.before.box >= WT().LEARNED_BOX);
        if (justLearned) learnedNow[w.id] = true;
        if (!ok) delete learnedNow[w.id];
        feedback(item, ok, g, justLearned);
      }).catch(function (e) { console.error(e); feedback(item, ok, null, false); });
      if (!ok || item.dir === 'ru-en' || item.kind === 'type') EG.ui.autoSpeak(w.en);
    }

    function advance() { if (!alive) return; clearTimers(); idx++; show(); }

    function feedback(item, ok, g, justLearned) {
      if (!alive) return;
      var w = item.w;
      var line = h('div', { class: 'item-line' }, h('strong', { class: 'en', lang: 'en' }, w.en), EG.ui.speakBtn(w.en, true), h('span', { class: 'ru' }, '— ' + w.ru));
      var note = knownNow[w.id] && ok ? h('p', { class: 'fb-note' }, icon('check'), 'Вы знаете это слово — пропускаем его. Повтор ' + (g ? EG.ui.relDue(g.after.due) : 'позже') + '.')
        : justLearned ? h('p', { class: 'fb-note' }, icon('check'), 'Слово выучено! Следующий повтор ' + EG.ui.relDue(g.after.due) + '.')
          : item.synonym && ok ? h('p', { class: 'muted small' }, '«' + item.synonym + '» — тоже верно, это синоним. Здесь загадано слово ниже.')
            : item.typo && ok ? h('p', { class: 'muted small' }, 'Засчитано, но с опечаткой — сравните написание.')
            : ok && g && !g.before && g.after.box >= WT().KNOWN_BOX ? h('p', { class: 'muted small' }, 'Слово добавлено в изучение. Плановый повтор ' + EG.ui.relDue(g.after.due) + '.')
              : null;
      if (ok) {
        foot.replaceChildren(h('div', { class: 'feedback good' },
          h('div', { class: 'fb-head' }, h('span', { class: 'fb-verdict good' }, icon('check'), item.typo ? 'Почти верно' : item.synonym ? 'Верно (синоним)' : 'Верно!')), line, note));
        EG.ui.scrollToEnd(foot);
        later(advance, justLearned || knownNow[w.id] || item.typo || item.synonym ? 1700 : item.kind === 'type' ? 1100 : 900);
        keyHandler = function (e) { if (e.key === 'Enter') { e.preventDefault(); advance(); } };
        return;
      }
      var b = h('button', { class: 'btn primary block', type: 'button', onclick: advance }, 'Далее', icon('arrow'));
      var tail = item.requeued ? 'Попробуйте вспомнить перевод ещё раз после других слов.'
        : 'Слово скоро появится в повторении.';
      if (item.unknown && wasNew[w.id]) tail = 'Слово добавлено в изучение. ' + tail;
      foot.replaceChildren(h('div', { class: 'feedback bad' },
        h('div', { class: 'fb-head' }, h('span', { class: 'fb-verdict bad' },
          icon(item.unknown ? 'plus' : 'x'),
          item.helped ? 'С подсказкой' : item.unknown ? 'Учим это слово' : 'Неверно')),
        h('p', { class: 'muted small' }, 'Правильно:'), line,
        exampleBlock(w),
        h('p', { class: 'muted small' }, tail)), b);
      keyHandler = function (e) { if (e.key === 'Enter') { e.preventDefault(); advance(); } };
      setTimeout(function () { b.focus({ preventScroll: true }); }, 30);
      EG.ui.scrollToEnd(foot);
    }

    function finish() {
      keyHandler = null;
      saveMinutes();
      progressEl.firstChild.style.width = '100%';
      var total = res.right + res.wrong;
      var newCount = words.filter(function (w) { return wasNew[w.id]; }).length;
      var learnedCount = Object.keys(learnedNow).length;
      var knownCount = Object.keys(knownNow).length;
      stage.replaceChildren(h('div', { class: 'card finish enter' },
        h('h2', null, 'Сессия завершена'),
        h('div', { class: 'finish-stats' },
          EG.ui.ring(total ? res.right / total * 100 : 0, Math.round(total ? res.right / total * 100 : 0) + '%', 'верно'),
          h('div', { class: 'finish-nums' },
            h('div', null, h('strong', null, res.right + '/' + total), h('span', null, 'верных ответов')),
            h('div', null, h('strong', null, newCount), h('span', null, knownCount ? 'новых (из них знакомых ' + knownCount + ')' : 'новых слов')),
            h('div', null, h('strong', null, learnedCount), h('span', null, 'стали выученными')),
            h('div', null, h('strong', null, '+' + res.xp), h('span', null, 'XP')))),
        h('div', { class: 'learn-list' }, h('span', { class: 'metric-label' }, 'Слова этой сессии'),
          h('div', { class: 'word-list' }, words.map(function (w) {
            return wordRow(w, lastGrade[w.id] === false ? h('span', { class: 'badge bad' }, 'повторим скоро') : statusBadge(w.id));
          }))),
        h('div', { class: 'row gap wrap center' }, cfg.finishActions())));
      foot.replaceChildren();
      counter.textContent = '';
    }

    show();
    return function () {
      alive = false;
      saveMinutes();
      clearTimers();
      document.removeEventListener('keydown', onKey);
    };
  }

  function emptySession(root, title, text) {
    root.append(EG.ui.empty('vocab', title, text, h('a', { class: 'btn', href: '#/vocab' }, 'К словарю')));
  }

  /* ---------- запуск сессий ---------- */

  function learn(root, level, n) {
    var u = WT().unit(level, n);
    if (!u) return emptySession(root, 'Блок не найден', null);
    var plan = learnSteps(u);
    return runSession(root, {
      title: level + ' · блок ' + n + ' · ' + (plan.fresh ? 'новые слова' : 'закрепление'),
      back: '#/vocab/unit/' + level + '/' + n,
      steps: plan.steps, words: plan.words, learn: true,
      finishActions: function () {
        var st = WT().unitStats(u);
        var nextBlock = WT().units(level).find(function (b) { return b.n > n && !WT().unitStats(b).done; });
        var next = st.fresh && !st.marked ? { href: '#/vocab/learn/' + level + '/' + n, label: 'Ещё ' + words(Math.min(LEARN_BATCH, st.fresh)) + ' блока' }
          : nextBlock ? { href: '#/vocab/unit/' + level + '/' + nextBlock.n, label: 'Следующий блок' } : { href: '#/vocab/level/' + level, label: 'К классу ' + level };
        var due = WT().dueAll().length;
        return [
          h('a', { class: 'btn primary', href: next.href, onclick: function () { if (location.hash === next.href) EG.router.refresh(); } }, next.label, icon('arrow')),
          due ? h('a', { class: 'btn ghost', href: '#/vocab/review' }, 'Повторение (' + due + ')') : null,
          h('a', { class: 'btn ghost', href: '#/vocab/unit/' + level + '/' + n }, 'К блоку')];
      }
    });
  }

  function drill(root, level, n, mode) {
    var u = WT().unit(level, n);
    if (!u) return emptySession(root, 'Блок не найден', null);
    var m = modeById(mode);
    var list = EG.util.shuffle(u.words.slice());
    return runSession(root, {
      title: level + ' · блок ' + n + ' · ' + (m.id === 'mix' ? 'проверить себя' : m.title.toLowerCase()),
      back: '#/vocab/unit/' + level + '/' + n,
      steps: stepsFor(list, m.id), words: list,
      finishActions: function () {
        return [
          h('button', { class: 'btn primary', type: 'button', onclick: function () { EG.router.refresh(); } }, 'Ещё раз'),
          m.id !== 'type' ? h('a', { class: 'btn ghost', href: '#/vocab/drill/' + level + '/' + n + '/type' }, 'Написание') : null,
          h('a', { class: 'btn ghost', href: '#/vocab/unit/' + level + '/' + n }, 'К блоку')];
      }
    });
  }

  function allWords(root, level, u) {
    var list = u ? WT().unitSession(u) : WT().buildSession(level || 'all');
    var review = list.every(function (w) { return WT().isLearned(w.id); });
    var back = level === 'IT' ? '#/it' : u ? '#/vocab/unit/' + level + '/' + u.n : level ? '#/vocab/level/' + level : '#/vocab';
    var scope = level === 'IT' ? (u ? u.title : 'Английский для IT') : u ? level + ' · блок ' + u.n : level || 'A1–C1';
    return runSession(root, {
      title: (review ? 'Повторение' : 'Все слова') + ' · ' + scope,
      back: back, steps: stepsFor(list, 'mix'), words: list, learn: true, chooseDirection: true,
      finishActions: function () {
        var c = u ? WT().unitStats(u) : WT().counts(level);
        return [
          h('strong', null, 'Выучено ' + c.learned + ' из ' + c.total),
          h('button', { class: 'btn primary', type: 'button', onclick: EG.router.refresh },
            c.learned === c.total ? 'Повторять слова' : 'Продолжить', icon('arrow')),
          h('a', { class: 'btn ghost', href: back }, level === 'IT' ? 'К разделу IT' : u ? 'К блоку' : level ? 'К уровню ' + level : 'К словарю')];
      }
    });
  }

  function review(root) {
    var list = WT().dueAll().slice(0, WT().REVIEW_SIZE);
    if (!list.length) {
      var c = WT().counts();
      if (c.learned === c.total) return EG.router.go('vocab/all');
      root.append(EG.ui.empty('review', 'Плановых повторений пока нет', 'Вы можете продолжить занятие в общем режиме.',
        h('a', { class: 'btn primary', href: '#/vocab/all' }, 'Учить все слова')));
      return;
    }
    list = EG.util.shuffle(list);
    return runSession(root, {
      title: 'Повторение слов · ' + words(list.length),
      back: '#/vocab',
      steps: reviewSteps(list), words: list,
      finishActions: function () {
        var more = WT().dueAll().length;
        var c = WT().counts();
        return [
          more ? h('button', { class: 'btn primary', type: 'button', onclick: function () { EG.router.refresh(); } }, 'Повторить ещё (' + more + ')')
            : h('a', { class: 'btn primary', href: '#/vocab/all' }, c.learned === c.total ? 'Повторять слова' : 'Учить все слова', icon('arrow')),
          h('a', { class: 'btn ghost', href: '#/vocab' }, 'К словарю')];
      }
    });
  }

  function play(root, mode) {
    var m = modeById(mode);
    var level = EG.storage.get('wordLevel');
    var list = WT().buildSession(level, WT().SESSION_SIZE, 'free');
    if (!list.length) return emptySession(root, 'Нет слов для этого уровня', 'Выберите другой уровень.');
    return runSession(root, {
      title: 'Словарный запас · ' + m.title + ' · ' + freeLabel(level),
      back: '#/vocab',
      steps: stepsFor(list, m.id), words: list,
      finishActions: function () {
        return [
          h('button', { class: 'btn primary', type: 'button', onclick: function () { EG.router.refresh(); } }, 'Ещё ' + WT().SESSION_SIZE + ' слов'),
          h('a', { class: 'btn ghost', href: '#/vocab' }, 'К словарю')];
      }
    });
  }

  EG.views.it = function (root, params) {
    const scenes = EG.data.scenarios.filter(s => s.topic === 'it');
    if (params[0] === 'words') return allWords(root, 'IT', scenes.find(s => s.id === params[1]));
    const all = WT().counts('IT');
    root.append(EG.ui.pageHead('Английский для IT', 'Выберите рабочую ситуацию. Разберите лексику, затем ответьте коллеге своими словами.'),
      h('section', { class: 'card vocab-plan' },
        h('div', { class: 'vocab-plan-text' },
          h('h2', { class: 'card-title' }, 'Словарь IT'),
          h('p', { class: 'muted' }, 'Выучено ' + all.learned + ' из ' + all.total + ' · в работе ' + all.learning + ' · к повторению ' + all.due),
          directionPicker()),
        h('a', { class: 'btn primary', href: '#/it/words' }, all.learned === all.total ? 'Повторять слова' : 'Учить все слова', icon('arrow'))),
      h('div', { class: 'practice-grid' }, scenes.map(sc => {
        const c = WT().unitStats(sc), done = EG.state.dialogues.has(sc.id);
        return h('section', { class: 'card' },
          h('div', { class: 'row between' }, EG.ui.levelBadge(sc.level),
            done ? h('span', { class: 'badge st-mastered' }, icon('check'), 'Пройдено') : sc.partner),
          h('h3', null, sc.title), h('p', { class: 'muted' }, sc.settingRu),
          h('div', { class: 'row wrap gap' },
            h('a', { class: 'btn primary', href: '#/talk/' + sc.id }, 'Диалог'),
            h('a', { class: 'btn ghost', href: '#/it/words/' + sc.id }, 'Учить слова')),
          h('details', null, h('summary', null, 'Словарь · выучено ' + c.learned + ' из ' + c.total),
            h('div', { class: 'word-list' }, sc.words.map(w => wordRow(w)))));
      })));
  };

  function vocabularyTest(root) {
    const saved = EG.mobile?.restore('vocabSize');
    const answers = saved?.answers || [];
    const ids = saved?.ids || WT().sampleVocabulary([]);
    const stage = h('div', { 'aria-live': 'polite' });
    root.append(h('a', { class: 'back-link', href: '#/vocab' }, icon('back'), 'Словарный запас'), stage);

    function show() {
      const i = answers.length;
      window.scrollTo(0, 0);
      if (i === ids.length) return result();
      const q = WT().question(EG.data.wordsById[ids[i]], 'en-ru');
      function answer(value) {
        if (answers.length !== i) return;
        answers.push({ id: q.id, ok: value === q.answer, skip: value == null });
        EG.mobile?.save('vocabSize', { ids, answers });
        show();
      }
      stage.replaceChildren(
        h('div', { class: 'row between wrap' }, h('h1', { class: 'section-title' }, 'Тест словарного запаса'),
          h('strong', null, (i + 1) + ' / ' + ids.length)),
        EG.ui.bar(100 * i / ids.length),
        h('div', { class: 'card ex-card word-q word-choice' },
          h('div', { class: 'row' }, h('p', { class: 'prompt' }, 'Выберите перевод. Если сомневаетесь, нажмите «Не знаю».')),
          h('div', { class: 'word-prompt', lang: 'en' }, q.prompt),
          h('p', { class: 'muted small center' }, EG.data.wordPos[q.word.pos]),
          h('div', { class: 'options' }, q.options.map(text =>
            h('button', { type: 'button', class: 'option', onclick: () => answer(text) }, text))),
          h('div', { class: 'center' }, h('button', { type: 'button', class: 'btn ghost dont-know', onclick: () => answer(null) }, 'Не знаю'))),
        h('p', { class: 'muted small center' }, 'Ошибки снижают оценку. Пропуски не штрафуются. Разбор появится в конце.'));
    }

    function result() {
      EG.mobile?.finish();
      const { rows, total, estimate, low, high } = WT().estimateVocabulary(answers);
      const missed = answers.filter(a => !a.ok);
      const weak = rows.find(row => row.right < row.n * 0.75);
      stage.replaceChildren(
        h('section', { class: 'card' },
          h('h1', null, estimate ? 'Примерно ' + estimate.toLocaleString('ru') + ' из ' + total.toLocaleString('ru') : 'Недостаточно верных ответов для оценки'),
          estimate > 0 ? h('p', null, 'Ориентировочный диапазон · ' + low + '–' + high + ' слов и выражений.') : null,
          h('p', { class: 'muted' }, 'Тест оценивает узнавание значений при чтении по словарю EnglishGo. Он не измеряет устную речь и общий уровень языка.'),
          h('h2', { class: 'section-title' }, 'Верных ответов · ' + (answers.length - missed.length) + ' из ' + answers.length),
          rows.map(row => h('div', { class: 'list-row' }, EG.ui.levelBadge(row.level),
            h('strong', null, row.right + ' из ' + row.n),
            h('span', { class: 'muted small' }, 'Ошибок ' + row.wrong + ' · пропущено ' + (row.n - row.right - row.wrong)))),
          h('details', null, h('summary', null, 'Как получилась оценка'),
            h('p', null, 'За верный ответ начисляется балл, за ошибку вычитается треть балла. При выборе наугад из четырёх вариантов средний результат равен нулю. Пропуск даёт ноль.'),
            h('p', null, 'Долю баллов каждого уровня умножаем на размер его словаря и складываем результаты. Диапазон учитывает небольшой размер выборки. Это грубая оценка, на неё влияет и то, какие слова вам попались.'))),
        h('div', { class: 'row gap wrap' },
          answers.length === 40 ? h('button', { class: 'btn primary', onclick: () => {
            ids.push(...WT().sampleVocabulary(answers));
            EG.mobile?.save('vocabSize', { ids, answers });
            show();
          } }, 'Уточнить · ещё 40 слов') : h('button', { class: 'btn ghost', onclick: EG.router.refresh }, 'Новый тест'),
          weak ? h('a', { class: 'btn ghost', href: '#/vocab/level/' + weak.level }, 'Потренировать ' + weak.level) : null,
          h('a', { class: 'btn ghost', href: '#/vocab' }, 'К словарю')),
        h('div', null, missed.length ? h('details', { class: 'card' }, h('summary', null, 'Ошибки и пропуски · ' + missed.length),
          missed.map(a => wordRow(EG.data.wordsById[a.id], h('span', { class: 'muted small' }, a.skip ? 'Пропуск' : 'Ошибка')))) : null));
    }
    show();
  }

  EG.views.vocab = function (root, params) {
    var p = params[0];
    if (p === 'size') return vocabularyTest(root);
    var lv = EG.LEVELS.indexOf(params[1]) >= 0 ? params[1] : null;
    var n = parseInt(params[2], 10);
    if (p === 'all') {
      if (params.length === 1) return allWords(root);
      if (!lv) return emptySession(root, 'Уровень не найден', null);
      if (params.length === 2) return allWords(root, lv);
      var u = params.length === 3 && String(n) === params[2] && WT().unit(lv, n);
      return u ? allWords(root, lv, u) : emptySession(root, 'Блок не найден', null);
    }
    if (p === 'play') return play(root, params[1]);
    if (p === 'review') return review(root);
    if (p === 'level' && lv) return levelPage(root, lv);
    if (p === 'unit' && lv && n) return unitPage(root, lv, n);
    if (p === 'learn' && lv && n) return learn(root, lv, n);
    if (p === 'drill' && lv && n) return drill(root, lv, n, params[3]);
    overview(root);
  };
})(window.EG = window.EG || {});
