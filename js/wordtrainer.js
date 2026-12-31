/* wordtrainer.js — тренажёр словарного запаса: отдельные слова, перевод с выбором из 4 вариантов,
   интервальное повторение по «коробкам» (выученные слова появляются всё реже) */
(function (EG) {
  'use strict';

  var MIN = 60000, DAY = 86400000;
  // через сколько снова показать слово, попавшее в коробку n
  var BOX_MS = [MIN, 10 * MIN, DAY, 3 * DAY, 7 * DAY, 16 * DAY, 40 * DAY, 90 * DAY];
  var MAX_BOX = BOX_MS.length - 1;
  var LEARNED_BOX = 4;   // с этой коробки слово считается выученным (интервал ≥ недели)
  var KNOWN_BOX = 3;     // слово угадано с первого раза и быстро — уже знакомо, сразу в коробку 3
  var FAST_MS = 5000;    // «сразу» — с учётом времени на чтение четырёх вариантов
  var SESSION_SIZE = 20;
  var UNIT_SIZE = 20;    // слов в блоке «класса»
  var REVIEW_SIZE = 25;  // слов в общем повторении
  var NEW_MIN = 6, NEW_MAX = 10; // новых слов за сессию: интенсивное пополнение, но без перегруза

  function S() { return EG.state; }
  function W() { return EG.data.words; }

  function rec(id) { return S().words.get(id) || null; }
  function isLearned(id) { var r = rec(id); return !!r && r.box >= LEARNED_BOX; }
  /** 'new' — ещё не встречалось, 'learning' — изучается, 'learned' — выучено. */
  function status(id) { var r = rec(id); return !r ? 'new' : r.box >= LEARNED_BOX ? 'learned' : 'learning'; }

  /** Чистая функция: новое состояние слова после ответа. */
  function schedule(r, correct, ms, now) {
    if (now == null) now = Date.now();
    var first = !r;
    r = Object.assign({ box: 0, correct: 0, wrong: 0, streak: 0, firstTs: now, lastTs: 0, learnedTs: 0 }, r || {});
    if (correct) {
      r.correct++; r.streak++;
      r.box = first && ms && ms < FAST_MS ? KNOWN_BOX : Math.min(MAX_BOX, r.box + 1);
      if (r.box >= LEARNED_BOX && !r.learnedTs) r.learnedTs = now;
    } else {
      r.wrong++; r.streak = 0;
      r.box = r.box >= LEARNED_BOX ? 1 : 0; // забытое выученное слово возвращается в изучение
      r.learnedTs = 0;
    }
    r.due = now + BOX_MS[r.box];
    r.lastTs = now;
    return r;
  }

  // Два извлечения из памяти после первой ошибки. Уже запланированный шаг тоже считается.
  function retryWord(queue, idx, retries, ok) {
    const { w, kind, dir } = queue[idx];
    const count = retries[w.id] || 0;
    if (count >= 2 || (ok && !count)) return false;
    const pending = queue.findIndex((step, i) => i > idx && step.w.id === w.id);
    const step = pending > idx ? queue.splice(pending, 1)[0]
      : kind === 'type' ? { w, kind } : { w, kind: 'choice', dir };
    const left = queue.length - idx - 1;
    if (!left) return false;
    // В коротком хвосте оставляем хотя бы одну другую карточку перед вторым возвратом.
    const gap = count ? 5 + Math.floor(Math.random() * 4) : 2 + Math.floor(Math.random() * 3);
    const limit = count ? left : Math.max(1, left - (left >= 4 ? 2 : 1));
    queue.splice(idx + 1 + Math.min(gap, limit), 0, step);
    retries[w.id] = count + 1;
    return true;
  }

  function grade(id, correct, ms) {
    var prev = rec(id);
    var next = Object.assign(schedule(prev, correct, ms), { id: id });
    var t = S().today();
    t.reviews += 1;
    if (!prev) t.newItems += 1;
    return Promise.all([S().saveWord(next), S().saveToday()]).then(function () {
      EG.bus.emit('words');
      return { before: prev, after: next };
    });
  }

  /* ---------- выбор слов ---------- */

  /** Все блоки, конкретный уровень или всё до уровня из настроек
      (не адаптивного: набор слов не должен «прыгать» от серии ошибок). */
  function poolFor(level) {
    if (level === 'IT') return EG.data.itWords;
    if (level === 'all') return W();
    if (level) return W().filter(function (w) { return w.level === level; });
    var max = EG.progress.baseLevelIndex();
    return W().filter(function (w) { return EG.util.levelIndex(w.level) <= max; });
  }

  function dueList(level, now) {
    now = now || Date.now();
    return poolFor(level).filter(function (w) { var r = rec(w.id); return r && r.due <= now; });
  }

  /** Состав сессии: сначала слова «к повторению», затем новые, затем ближайшие по сроку; выученные — только в крайнем случае. */
  function buildSession(level, size, mode) {
    size = size || SESSION_SIZE;
    var now = Date.now();
    var mixed = mode !== 'free';
    var pool = poolFor(level);
    var due = [], fresh = [], waiting = [], learned = [];
    pool.forEach(function (w) {
      var r = rec(w.id);
      if (!r) fresh.push(w);
      else if (mixed && r.box >= LEARNED_BOX) learned.push(w);
      else if (r.due <= now) due.push(w);
      else if (r.box < LEARNED_BOX) waiting.push(w);
      else learned.push(w);
    });
    // невыученные раньше выученных, затем по сроку
    due.sort(function (a, b) {
      var ra = rec(a.id), rb = rec(b.id);
      if (mixed) return ra.box - rb.box || ra.due - rb.due;
      return (ra.box >= LEARNED_BOX) - (rb.box >= LEARNED_BOX) || ra.due - rb.due;
    });
    // Для словаря и уровня перемешиваем весь набор до отбора. В свободной тренировке сохраняем порядок по частотности.
    if (mixed) fresh = EG.util.shuffle(fresh);
    else fresh.sort(function (a, b) {
      return EG.util.levelIndex(b.level) - EG.util.levelIndex(a.level) || a.rank - b.rank || a.order - b.order;
    });
    var byDue = function (a, b) { return rec(a.id).due - rec(b.id).due; };
    waiting.sort(byDue);
    learned.sort(byDue);

    var out = [];
    function take(list, n) { while (list.length && out.length < size && n-- > 0) out.push(list.shift()); }
    take(due, size - Math.min(NEW_MIN, fresh.length));
    take(fresh, mixed ? size : NEW_MAX);
    take(due, size);
    take(waiting, size);
    take(fresh, size);
    // После последнего слова уровня или словаря можно повторять, даже если срок ещё не наступил.
    if (!mixed || !out.length) take(learned, size);
    return EG.util.shuffle(out);
  }

  /* ---------- вопросы ---------- */

  /** Общий перевод или однокоренные переводы — такие слова не годятся в неверные варианты друг для друга. */
  function overlaps(a, b) {
    return a.senses.some(function (s) { return b.senses.indexOf(s) >= 0; }) ||
      (a.stems || []).some(function (s) { return (b.stems || []).indexOf(s) >= 0; });
  }

  /** 3 неверных варианта: та же часть речи, близкий уровень, без общих переводов. */
  function distractors(w, dir) {
    var li = EG.util.levelIndex(w.level);
    var label = function (x) { return dir === 'ru-en' ? x.en : x.ru; };
    var ok = function (x) { return x.id !== w.id && x.pos === w.pos && !overlaps(x, w) && label(x) !== label(w); };
    var source = w.pos === 'it' ? EG.data.itWords : W();
    var near = source.filter(function (x) { return ok(x) && Math.abs(EG.util.levelIndex(x.level) - li) <= 1; });
    var picked = [], used = {};
    used[label(w)] = 1;
    function add(list) {
      EG.util.shuffle(list).forEach(function (x) {
        if (picked.length >= 3 || used[label(x)] || picked.some(function (p) { return overlaps(p, x); })) return;
        used[label(x)] = 1;
        picked.push(x);
      });
    }
    add(near);
    if (picked.length < 3) add(source.filter(ok));
    return picked;
  }

  /** Вопрос: dir 'ru-en' — русское слово → выбрать английское; 'en-ru' — наоборот. */
  function question(w, dir) {
    var opts = EG.util.shuffle([w].concat(distractors(w, dir)));
    return {
      id: w.id, word: w, dir: dir,
      prompt: dir === 'ru-en' ? w.ru : w.en,
      options: opts.map(function (x) { return dir === 'ru-en' ? x.en : x.ru; }),
      answer: dir === 'ru-en' ? w.en : w.ru
    };
  }

  // Одинаковая выборка с каждого уровня, без повторов при уточнении результата.
  function sampleVocabulary(previous) {
    const seen = new Set(previous.map(a => a.id));
    return EG.util.shuffle(EG.LEVELS.flatMap(level =>
      EG.util.shuffle(poolFor(level).filter(w => !seen.has(w.id))).slice(0, 8).map(w => w.id)));
  }

  function estimateVocabulary(answers) {
    let estimate = 0, variance = 0;
    const rows = EG.LEVELS.map(level => {
      const group = answers.filter(a => EG.data.wordsById[a.id].level === level);
      const n = group.length, size = poolFor(level).length;
      const right = group.filter(a => a.ok).length;
      const wrong = group.filter(a => !a.ok && !a.skip).length;
      // При четырёх вариантах случайный ответ в среднем даёт 0. Пропуск тоже даёт 0.
      estimate += size * (right - wrong / 3) / n;
      // Для балла от -1/3 до 1 стандартное отклонение не больше 2/3.
      variance += size * size * 4 / (9 * n);
      return { level, n, right, wrong };
    });
    estimate = Math.max(0, estimate);
    const spread = 2 * Math.sqrt(variance);
    const total = W().length;
    const round = x => x >= total ? total : Math.max(0, Math.round(x / 50) * 50);
    return { rows, total, estimate: round(estimate), low: round(estimate - spread), high: round(estimate + spread) };
  }

  function counts(level) {
    var pool = level === undefined ? W() : poolFor(level);
    var now = Date.now();
    var r = { total: pool.length, learned: 0, learning: 0, fresh: 0, due: 0 };
    pool.forEach(function (w) {
      var x = rec(w.id);
      if (!x) { r.fresh++; return; }
      if (x.box >= LEARNED_BOX) r.learned++; else r.learning++;
      if (x.due <= now) r.due++;
    });
    return r;
  }

  /* ---------- классы (уровни) и блоки ---------- */

  var unitCache = {};

  /** Блоки уровня по UNIT_SIZE слов: сначала частотные, части речи вперемешку. */
  function units(level) {
    if (unitCache[level]) return unitCache[level];
    const out = [];
    function append(list) {
      list.sort((a, b) => a.rank - b.rank || a.order - b.order);
      for (let i = 0; i < list.length; i += UNIT_SIZE) {
        const end = list.length - i < UNIT_SIZE * 1.5 ? list.length : i + UNIT_SIZE;
        const words = list.slice(i, end).filter(w => w.level === level);
        out.push({ level, n: out.length + 1, words });
        if (end === list.length) break;
      }
    }
    // Сначала делим исходный набор, затем убираем перенесённые слова без сдвига остальных.
    append(W().filter(w => w.originalLevel === level));
    append(W().filter(w => w.level === level && w.originalLevel !== level));
    unitCache[level] = out;
    return out;
  }

  function unit(level, n) { return units(level)[n - 1] || null; }

  // Берём весь остаток блока, включая длинный последний блок уровня. После освоения повторяем его целиком.
  function unitSession(u) {
    var pending = u.words.filter(function (w) { return !isLearned(w.id); });
    return EG.util.shuffle(pending.length ? pending : u.words);
  }

  /** Состояние блока: сколько новых, изучаемых, выученных; mastery — 0…1 по «коробкам». */
  function unitStats(u, now) {
    now = now || Date.now();
    var r = { total: u.words.length, fresh: 0, learning: 0, learned: 0, due: 0, mastery: 0 };
    var sum = 0;
    u.words.forEach(function (w) {
      var x = rec(w.id);
      if (!x) { r.fresh++; return; }
      if (x.box >= LEARNED_BOX) r.learned++; else r.learning++;
      if (x.due <= now) r.due++;
      sum += Math.min(x.box, LEARNED_BOX);
    });
    r.mastery = r.total ? sum / (r.total * LEARNED_BOX) : 0;
    r.started = r.fresh < r.total;
    r.marked = (S().meta.passedUnits || []).includes(u.level + '/' + u.n);
    r.done = r.fresh === 0 || r.marked;
    return r;
  }

  /** Текущий блок уровня: первый непропущенный блок с новыми словами (или null — все пройдены). */
  function currentUnit(level) {
    var list = units(level);
    for (var i = 0; i < list.length; i++) if (!unitStats(list[i]).done) return list[i];
    return null;
  }

  /** Уровень-«класс», который сейчас проходится: первый от A1 с непройденными словами. */
  function currentClass() {
    for (var i = 0; i < EG.LEVELS.length; i++) if (currentUnit(EG.LEVELS[i])) return EG.LEVELS[i];
    return EG.LEVELS[EG.LEVELS.length - 1];
  }

  /** Следующий блок курса A1 → C1. */
  function nextUnit() { return currentUnit(currentClass()); }

  /** Все слова к повторению (любых уровней): сначала невыученные и самые просроченные. */
  function dueAll(now) {
    now = now || Date.now();
    var out = [];
    S().words.forEach(function (r) {
      if (r.due <= now && EG.data.wordsById[r.id] && EG.data.wordsById[r.id].pos !== 'it') out.push(r);
    });
    out.sort(function (a, b) { return (a.box >= LEARNED_BOX) - (b.box >= LEARNED_BOX) || a.due - b.due; });
    return out.map(function (r) { return EG.data.wordsById[r.id]; });
  }

  /** Сколько новых слов начато сегодня (для дневной сводки). */
  function startedToday() {
    var start = new Date(); start.setHours(0, 0, 0, 0);
    var n = 0;
    S().words.forEach(function (r) { if (r.firstTs >= start.getTime()) n++; });
    return n;
  }

  /** Отметить слово «на изучение» (например, из текста для чтения): появится в ближайшем повторении. */
  function addToLearning(id) {
    if (rec(id) || !EG.data.wordsById[id]) return Promise.resolve(false);
    var now = Date.now();
    var r = { id: id, box: 0, correct: 0, wrong: 0, streak: 0, firstTs: now, lastTs: now, learnedTs: 0, due: now };
    return S().saveWord(r).then(function () { EG.bus.emit('words'); return true; });
  }

  /* ---------- написание ---------- */

  /** Нормализация для сравнения написания: регистр, апострофы, британские/американские варианты. */
  function spell(s) {
    return String(s || '').toLowerCase()
      .replace(/[’‘`´]/g, "'").replace(/…|\.\.\./g, ' ')
      .replace(/[^a-z0-9'\s-]/g, ' ').replace(/-/g, ' ')
      .replace(/\s+/g, ' ').trim()
      .replace(/\b(col|fav|neighb|behavi|rum|flav|hum|lab|endeav|cand|ferv|rig|harb|sav)our/g, '$1or')
      .replace(/\b(cent|theat|lit|met|kilomet|calib|meag|somb)re\b/g, '$1er')
      .replace(/\b(apolog|emphas)is(e|ed|ing)\b/g, '$1iz$2')
      .replace(/\banalyse\b/g, 'analyze').replace(/\b(travel|gruel)l(er|ing)\b/g, '$1$2');
  }

  var bySpelling = null;
  /** Другое слово с тем же переводом (синоним), которое ввёл ученик, или null. */
  function synonymTyped(w, a) {
    if (!bySpelling) {
      bySpelling = Object.create(null);
      W().forEach(function (x) { (bySpelling[spell(x.en)] = bySpelling[spell(x.en)] || []).push(x); });
    }
    return (bySpelling[a] || []).filter(function (x) {
      return x.id !== w.id && x.senses.some(function (s) { return w.senses.indexOf(s) >= 0; });
    })[0] || null;
  }

  /** Проверка написанного слова: 'exact' | 'typo' (одна-две опечатки) | 'synonym' (другое слово с тем же переводом) | 'wrong'. */
  function checkSpelling(w, typed) {
    var a = spell(typed), b = spell(w.en);
    if (!a) return 'wrong';
    if (a === b) return 'exact';
    if (w.en === 'practise' && a === 'practice') return 'exact';
    if (synonymTyped(w, a)) return 'synonym';
    // Самостоятельное слово с другим значением (house → mouse) не считаем опечаткой.
    if (bySpelling[a]) return 'wrong';
    var d = EG.text.lev(a, b);
    if (b.length >= 5 && d <= (b.length >= 9 ? 2 : 1)) return 'typo';
    return 'wrong';
  }

  /** Подсказка к написанию: открыты первые n букв, остальные — «_» (пробелы и дефисы сохраняются). */
  function mask(en, n) {
    var k = 0;
    return en.split('').map(function (ch) {
      if (!/[a-z]/i.test(ch)) return ch;
      return k++ < n ? ch : '_';
    }).join('');
  }

  function letterCount(en) { return (en.match(/[a-z]/gi) || []).length; }

  /* ---------- примеры употребления ---------- */

  var exIndex = null;
  function buildExIndex() {
    exIndex = [];
    (EG.data.vocab || []).forEach(function (v) {
      if (v.example) exIndex.push({ en: v.example, ru: v.exampleRu || '', low: ' ' + v.example.toLowerCase().replace(/[^a-z']+/g, ' ') + ' ' });
    });
    (EG.data.texts || []).forEach(function (t) {
      t.paragraphs.forEach(function (p) {
        p.replace(/([.!?])\s+/g, '$1\n').split('\n').forEach(function (sent) {
          if (sent.length < 30 || sent.length > 160) return;
          exIndex.push({ en: sent, ru: '', src: t.title, low: ' ' + sent.toLowerCase().replace(/[^a-z']+/g, ' ') + ' ' });
        });
      });
    });
  }

  /** До n предложений, где встречается слово (из выражений курса и текстов для чтения). */
  function examples(w, n) {
    if (w.pos === 'it') {
      var scene = EG.data.scenarios.find(s => s.words && s.words.some(x => x.id === w.id));
      return scene.turns.flatMap(t => [{ en: t.better, ru: t.betterRu }, { en: t.npc, ru: t.npcRu }])
        .filter(p => p.en.toLowerCase().includes(w.en.toLowerCase())).slice(0, n || 1);
    }
    if (!exIndex) buildExIndex();
    var key = ' ' + w.en.toLowerCase().replace(/[^a-z']+/g, ' ').trim() + ' ';
    if (key.trim().length < 2) return [];
    var out = [];
    for (var i = 0; i < exIndex.length && out.length < (n || 1); i++) {
      if (exIndex[i].low.indexOf(key) >= 0) out.push(exIndex[i]);
    }
    // предложения с переводом — вперёд
    return out.sort(function (a, b) { return (b.ru ? 1 : 0) - (a.ru ? 1 : 0); });
  }

  EG.wordTrainer = {
    LEARNED_BOX: LEARNED_BOX,
    KNOWN_BOX: KNOWN_BOX,
    SESSION_SIZE: SESSION_SIZE,
    UNIT_SIZE: UNIT_SIZE,
    REVIEW_SIZE: REVIEW_SIZE,
    rec: rec,
    status: status,
    isLearned: isLearned,
    schedule: schedule,
    retryWord: retryWord,
    grade: grade,
    poolFor: poolFor,
    dueList: dueList,
    buildSession: buildSession,
    distractors: distractors,
    question: question,
    counts: counts,
    sampleVocabulary, estimateVocabulary,
    units: units,
    unit: unit,
    unitSession: unitSession,
    unitStats: unitStats,
    currentUnit: currentUnit,
    currentClass: currentClass,
    nextUnit: nextUnit,
    dueAll: dueAll,
    startedToday: startedToday,
    addToLearning: addToLearning,
    checkSpelling: checkSpelling,
    mask: mask,
    letterCount: letterCount,
    examples: examples
  };
})(window.EG = window.EG || {});
