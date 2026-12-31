/* dialogues.js — движок ветвящихся диалогов и оценка свободных ответов в режиме «Разговор» */
(function (EG) {
  'use strict';

  var QUALITY = {
    best:    { points: 3, label: 'Отлично', tone: 'good' },
    ok:      { points: 2, label: 'Нормально', tone: 'ok' },
    awkward: { points: 1, label: 'Неестественно', tone: 'warn' },
    wrong:   { points: 0, label: 'Не подходит', tone: 'bad' }
  };

  /* ---------- ветвящиеся диалоги ---------- */

  function getDialogue(id) { return EG.data.dialoguesById[id] || null; }

  function createRun(dlg) {
    return { dlg: dlg, nodeId: dlg.start, history: [], points: 0, max: 0, started: Date.now(), mistakes: [] };
  }

  function currentNode(run) { return run.dlg.nodes[run.nodeId]; }

  /** Выбор варианта: возвращает разбор и переходит к следующему узлу. */
  function choose(run, idx) {
    var node = currentNode(run);
    var opt = node.options[idx];
    var q = QUALITY[opt.q] || QUALITY.ok;
    run.points += q.points;
    run.max += 3;
    run.history.push({ nodeId: run.nodeId, idx: idx, q: opt.q });
    var best = node.options.filter(function (o) { return o.q === 'best'; })[0] || opt;
    var fromNode = run.nodeId;
    run.nodeId = opt.next || null;
    var nextNode = run.nodeId ? run.dlg.nodes[run.nodeId] : null;
    return {
      option: opt, quality: q, best: best, fromNode: fromNode,
      reply: opt.reply || null, replyRu: opt.replyRu || null,
      next: nextNode, finished: !nextNode || !!nextNode.end
    };
  }

  function score(run) { return run.max ? Math.round(run.points / run.max * 100) : 0; }

  /** Id выражений словаря, связанных с диалогом/сценарием. */
  function learnIds(obj) {
    return (obj.learn || []).map(EG.data.resolve).filter(Boolean);
  }

  /* ---------- режим «Разговор»: оценка свободного ответа ---------- */

  // Для разобранной реплики известны конкретные ошибки. Сходство слов не доказывает смысл.
  function assessment(issues, note) {
    var task = !issues.includes('task'), grammar = !issues.includes('grammar'), natural = !issues.includes('style');
    return {
      verdict: !task ? 'miss' : !grammar ? 'partial' : !natural ? 'awkward' : 'great',
      correct: !issues, partial: !!issues && task, task: task, grammar: grammar,
      naturalness: !grammar && natural ? null : natural, note: note || ''
    };
  }

  // Допускаем варианты вежливой просьбы, сохраняя всё содержание и порядок слов.
  function wording(s) {
    return s.replace(/^(?:hi|hello|hey) (?=can |could |may |i |do |is |where |how )/, '')
      .replace(/^(?:can|could|may) i (?:please )?(?:get|have) /, 'can i get ')
      .replace(/^(?:could|can|would) you (?:please )?/, 'could you ')
      .replace(/^(?:i would like(?: to order)?|i will have|i will take) /, 'i would like ')
      .replace(/ (?:please|thanks)$/, '');
  }

  function checkOrder(order, text) {
    var s = wording(text);
    // Оценку мнения даём только для знакомых конструкций. Продолжение может менять смысл.
    if (/^(a |the )?medium latte is (?:disgusting|awful|terrible|great|delicious|good|bad)$/.test(s) ||
        /^i (?:hate|dislike|love|like|do not want|do not like) (?:a |the )?medium latte$/.test(s)) {
      return assessment(s.startsWith('medium latte is ') ? 'task grammar' : 'task',
        'Вы выразили отношение к напитку. Чтобы заказать одну порцию, скажите Can I get a medium latte, please?');
    }
    var m = /^(?:(can i get|(?:can|may|could) i order|i would like|i want|give me|could you bring me|could you make me) )?(?:(a|an|the|one) )?(?:(small|medium|large|big|regular) )?(latte|cappuccino|coffee|tea|espresso|mocha|americano)$/.exec(s);
    if (!m) return null;
    var issues = [], notes = [];
    if (m[4] !== order.drink || m[3] !== order.size) {
      issues.push('task');
      notes.push(m[4] !== order.drink ? 'В задании нужен ' + order.drink + '.' :
        m[3] ? 'Вы выбрали ' + m[3] + '. Нужен размер ' + order.size + '.' : 'Уточните размер напитка — ' + order.size + '.');
    }
    if (m[3] && ((m[1] && !m[2]) || m[2] === 'an')) {
      issues.push('grammar');
      notes.push('Для одной порции используйте a перед «' + m[3] + ' ' + m[4] + '».');
    }
    if (m[1] === 'give me' || m[1] === 'i want') {
      issues.push('style');
      notes.push('Просьба звучит требовательно. Вежливее сказать Can I get…');
    }
    return assessment(issues.join(' '), notes.join(' '));
  }

  // Одно изменённое условие в уже известной конструкции.
  var details = [
    /^(?:small|medium|large)$/, /^(?:hot|iced|cold)$/, /^(?:cash|card)$/, /^(?:left|right)$/,
    /^(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/, /^(?:morning|afternoon|evening)$/,
    /^(?:before|after)$/, /^(?:main|side|back|front)$/, /^(?:single|return)$/,
    /^(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)$/, /^\d+(?:h\d\d)?$/
  ];

  function evaluateTurn(turn, text) {
    var raw = String(text || '').trim();
    if (!raw) return { verdict: 'empty', correct: false, message: 'Напишите ответ.' };
    if (EG.text.hasCyrillic(raw)) return { verdict: 'russian', correct: false, message: 'Попробуйте ответить по-английски.' };
    var norm = EG.text.normalize(raw);
    var unknown = { verdict: 'unverified', correct: false, task: null, grammar: null, naturalness: null, message: 'Не удалось проверить' };
    if (!norm) return unknown;
    var bad = (turn.distractors || []).find(function (d) { return norm === EG.text.normalize(d.t); });
    if (bad) return assessment(bad.issues, bad.note);
    var models = turn.accepted.concat(turn.better ? [{ t: turn.better }] : []);
    var exact = models.find(function (a) { return EG.text.normalize(a.t) === norm; });
    if (exact) return assessment('', exact.note);

    var s = wording(norm);
    if (!s) return unknown;
    var forms = models.map(function (a) { return wording(EG.text.normalize(a.t)); });
    if (forms.includes(s)) return assessment('');
    if (turn.order) {
      var order = checkOrder(turn.order, norm);
      if (order) return order;
    }
    // Диагноз ставим только если после одной правки совпадает вся реплика.
    var modal = norm.replace(/\b(can|could|may|would|will) (i|you|we) (?:to )?(get|have|pay|bring|take|help|make|like|come|meet|order)s?\b/, '$1 $2 $3');
    if (modal !== norm && forms.includes(wording(modal))) {
      return assessment('grammar', 'После модального глагола нужна начальная форма без to и окончания -s.');
    }
    var words = s.split(' ');
    for (var form of forms) {
      var expected = form.split(' ');
      if (expected.length !== words.length) continue;
      var diff = expected.filter(function (w, i) { return w !== words[i]; });
      if (diff.length !== 1) continue;
      var pos = expected.findIndex(function (w, i) { return w !== words[i]; });
      var given = words[pos], required = expected[pos];
      if (details.some(function (re) { return re.test(given) && re.test(required); })) {
        return assessment('task', 'Проверьте условие задания. Вы указали «' + given.replace(/^(\d+)h/, '$1:') + '», требуется «' + required.replace(/^(\d+)h/, '$1:') + '».');
      }
      if (/^(?:is|am|are)$/.test(given) && /^(?:is|am|are)$/.test(required)) {
        return assessment('grammar', 'Проверьте согласование с подлежащим. Здесь нужна форма ' + required + '.');
      }
    }
    return unknown;
  }

  function turnScore(ev) {
    if (ev.task == null) return null;
    return ev.correct ? 100 : ev.task ? 50 : 0;
  }

  /** Варианты для режима подсказки: 2 принятых + неудачные. */
  function hintOptions(turn) {
    var good = turn.accepted.slice().sort(function (a, b) { return (b.n || 0) - (a.n || 0); }).slice(0, 2)
      .map(function (a) { return { t: a.t, n: a.n, note: a.note, good: true }; });
    var bad = (turn.distractors || []).slice(0, 2)
      .map(function (d) { return { t: d.t, note: d.note, good: false }; });
    return EG.util.shuffle(good.concat(bad));
  }

  function getScenario(id) { return EG.data.scenariosById[id] || null; }

  EG.dialogue = {
    QUALITY: QUALITY,
    getDialogue: getDialogue,
    createRun: createRun,
    currentNode: currentNode,
    choose: choose,
    score: score,
    learnIds: learnIds,
    getScenario: getScenario,
    evaluateTurn: evaluateTurn,
    assessment: assessment,
    turnScore: turnScore,
    hintOptions: hintOptions
  };
})(window.EG = window.EG || {});
