/* Тест в разделе «Грамматика». Статистика распознавания хранится отдельно от уроков. */
(function (EG) {
  'use strict';
  const G = EG.grammar, U = G.ui, h = EG.ui.h;
  function create(formation) {
    const title = formation ? 'Составьте вопрос' : 'Определите время';
    const route = formation ? '#/grammar/questions' : '#/grammar/tense-test';
    const tenses = EG.tenses.data.list;
    let bank;
    function phrases() { return bank || (bank = G.tenseBank(formation)); }
    function topic(id) { return (formation ? 'questions-' : 'tense-test-') + id; }

    function progress() {
      return tenses.map(t => {
        const rec = G.logic.store.ensure(topic(t.id));
        const n = rec.recent.length;
        const right = rec.recent.reduce((sum, x) => sum + x, 0);
        // Сглаживание ограничивает влияние одной ошибки в самом начале.
        return { t, rec, n, right, difficulty: (n - right) / (n + 2) };
      });
    }

    // Два времени и два вида действия. Верный ответ нельзя найти по единственному
    // варианту с нужным словом Past или Perfect.
    function options(t) {
      const otherTime = U.shuffle(tenses.filter(x => x.aspect === t.aspect && x !== t))[0];
      const otherAspect = U.shuffle(tenses.filter(x => x.time === t.time && x !== t))[0];
      const fourth = tenses.find(x => x.time === otherTime.time && x.aspect === otherAspect.aspect);
      return [t.name, otherTime.name, otherAspect.name, fourth.name];
    }

    function question(t, queue, extra) {
      const used = new Set(queue.map(x => x.scene));
      const pool = phrases().filter(x => x.tense === t.id && !used.has(x.scene));
      const special = formation && ['simple', 'perfcont'].includes(t.aspect);
      const askWh = special && (t.time === 'present' && !extra || Math.random() < 0.45);
      const candidates = special ? pool.filter(x => !!x.wh === askWh) : pool;
      const item = candidates[Math.floor(Math.random() * candidates.length)];
      if (formation) return { ...item, type: 'build', topic: topic(t.id), key: item.answer, extra };
      return { ...item, type: 'tense', topic: topic(t.id), key: U.plain(item.text), options: options(t), extra };
    }

    function plan() {
      const rows = progress();
      const queue = [];
      U.shuffle(tenses).forEach(t => queue.push(question(t, queue, false)));
      // 12 обязательных заданий и 8 дополнительных. После каждого выбора снижаем
      // приоритет этого времени, чтобы даже при частых ошибках оно не вытеснило остальные.
      for (const pos of [3, 5, 7, 10, 12, 14, 17, 19]) {
        let best, max = -1;
        for (const { t, difficulty } of rows) {
          if (queue[pos - 1].tense === t.id || queue[pos]?.tense === t.id) continue;
          const count = queue.filter(x => x.tense === t.id).length;
          if (count >= 5) continue;
          const score = (1 + 16 * difficulty) * (1 + Math.random()) / (count * count);
          if (score > max) { best = t; max = score; }
        }
        queue.splice(pos, 0, question(best, queue, true));
      }
      return queue;
    }

    // При ошибке меняем только одно из будущих дополнительных заданий.
    function reinforce(queue, pos) {
      const id = queue[pos].tense;
      if (queue.slice(pos + 1, pos + 7).some(x => x.tense === id) ||
          queue.filter(x => x.tense === id).length >= 5) return;
      const slot = queue.findIndex((x, i) => x.extra && i >= pos + 3 && i <= pos + 5);
      if (slot !== -1) queue[slot] = question(EG.tenses.data.byId[id], queue, false);
    }

    function hint(ex) {
      const t = EG.tenses.data.byId[ex.tense];
      const pair = t.ex.find(([text]) => U.plain(text) !== ex.key);
      return U.fold('Подсказка', [h('p', null, t.ru), U.example(pair), EG.tenses.timeline(t)]);
    }

    function feedback(ex, user) {
      const t = EG.tenses.data.byId[ex.tense];
      const verb = ex.text.match(/\[([^\]]+)\]/)[1];
      const form = /n't|\bnot\b/.test(verb) ? 1 : /\][^.!?]*\?/.test(ex.text) ? 2 : 0;
      const other = tenses.find(x => x.name === user);
      const parallel = other && phrases().find(x => x.tense === other.id && x.scene === ex.scene);
      return h('div', { class: 'gr-analysis' },
        h('p', null, h('strong', { lang: 'en' }, verb), ' · ',
          t.formula[form].replace('V3', 'третья форма глагола')),
        h('p', null, ex.explain),
        other ? h('div', { class: 'gr-contrast' },
          h('strong', null, 'Вы выбрали ', other.name),
          h('div', { class: 'small muted' }, other.ru),
          U.example(parallel ? [parallel.text, parallel.ru] : other.ex[0])) : null);
    }

    function summary(queue) {
      const misses = new Map();
      queue.filter(x => !x.correct).forEach(x => misses.set(x.tense, (misses.get(x.tense) || 0) + 1));
      if (!misses.size) return formation ? 'Все вопросы составлены верно.' : 'Все 12 времён определены без ошибок.';
      const weak = [...misses.keys()].sort((a, b) => misses.get(b) - misses.get(a)).slice(0, 3);
      return 'Стоит повторить ' + weak.map(id => EG.tenses.data.byId[id].name).join(', ') + '.';
    }

    function stats(rows, open) {
      return U.fold('Прогресс по временам',
        h('div', null, h('p', { class: 'muted small' },
          'Верные ответы из последних десяти по каждому времени. Нажмите на название, чтобы открыть правило.'),
        h('div', { class: 'gr-tense-grid' }, rows.map(({ t, n, right }) => {
          const pct = n ? Math.round(right / n * 100) : 0;
          return h('a', { class: 'gr-tense-row', href: '#/tenses/' + t.id },
            h('strong', { lang: 'en' }, t.name),
            h('span', { class: 'small muted' }, n ? right + ' из ' + n + ' · ' + pct + '%' : 'Нет ответов'),
            EG.ui.bar(pct, pct >= 80 ? 'good' : ''));
        }))), open);
    }

    function card(rows) {
      const total = rows.reduce((sum, row) => sum + row.rec.attempts, 0);
      const correct = rows.reduce((sum, row) => sum + row.rec.correct, 0);
      return h('section', { class: 'card gr-test' },
        h('div', { class: 'gr-test-head' },
          h('div', null, h('h2', null, title),
            h('p', { class: 'muted' }, formation ? '20 вопросов · 12 времён · A2–B1' : '20 предложений · 12 времён · лексика A2–B1'),
            h('p', { class: 'small' }, total ? 'Верно за всё время — ' + correct + ' из ' + total :
              formation ? 'Соберите вопрос из частей. Выберите глагол и поставьте его на нужное место.' :
              'После ошибки вы увидите разбор. Сложные времена будут встречаться чаще.')),
          h('a', { class: 'btn primary', href: route }, 'Начать тест', EG.ui.icon('arrow'))),
        formation ? G.questions.theory() : null,
        total ? stats(rows, false) : null);
    }

    function start(root, record) {
      const box = h('div', { class: 'gr-test-run' });
      root.append(box);
      return U.run(box, plan(), {
        title, onAnswer: record, test: { reinforce, summary,
          hint: formation ? G.questions.hint : hint, feedback: formation ? G.questions.feedback : feedback },
        finish: { title: 'Тест завершён', actions: [
          { label: 'Ещё 20 заданий', href: route, primary: true },
          { label: 'К грамматике', href: '#/grammar' }
        ] },
        onFinish() {
          const rows = progress().sort((a, b) => b.difficulty - a.difficulty);
          box.querySelector('.gr-finish').append(stats(rows, true));
        }
      });
    }

    return { progress, card, start, plan, reinforce };
  }

  G.tenseTest = create(false);
  G.questionTest = create(true);
})(window.EG);
