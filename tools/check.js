// tools/check.js — проверка учебных данных и логики EnglishGo в Node (без браузера).
// Запуск из корня проекта: node tools/check.js   → «OK» или список ошибок (код выхода 1).
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ROOT = process.argv[2] || path.join(__dirname, '..');

const store = {};
const ctx = {
  console,
  localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = String(v); } },
  document: { readyState: 'loading', addEventListener() {}, createElement() { return {}; } },
  matchMedia: () => ({ matches: false }),
  navigator: {},
  setTimeout, clearTimeout, setInterval, clearInterval,
};
ctx.window = ctx;
vm.createContext(ctx);
const files = ['data/vocabulary.js', 'data/registers.js', 'data/dialogues.js', 'data/dialogues-more.js', 'data/talks.js', 'data/stories.js', 'data/chats.js', 'data/chats-more.js', 'data/chats-extra.js', 'data/lessons.js', 'data/words/a1.js', 'data/words/a2.js', 'data/words/b1.js', 'data/words/b2.js', 'data/words/c1.js', 'data/wordbank.js', 'data/cues.js', 'data/conversations.js', 'data/it.js', 'data/texts.js', 'data/convos.js', 'js/storage.js', 'js/database.js', 'js/state.js', 'js/srs.js', 'js/progress.js', 'js/exercises.js', 'js/dialogues.js', 'js/chat.js', 'js/games.js', 'js/wordtrainer.js', 'js/lexicon.js'];
const warns=[]; const ow=console.warn; console.warn=(...a)=>{warns.push(a.join(' '));};
for (const f of files) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
const EG = ctx.EG;
console.warn=ow;
let errors = 0;
const err = (...a) => { errors++; console.log('ERR', ...a); };

// Все эти задания сохраняют результат по id в одном хранилище dialogues.
const activityIds = new Set();
for (const catalog of ['dialogues', 'scenarios', 'stories', 'episodes', 'texts', 'convos']) {
  for (const activity of EG.data[catalog]) {
    if (activityIds.has(activity.id)) err('duplicate activity id', catalog, activity.id);
    activityIds.add(activity.id);
  }
}
if (EG.progress.overallProgress().dlgTotal !== activityIds.size) err('activity total in overall progress', activityIds.size);

console.log('vocab', EG.data.vocab.length, 'dialogues', EG.data.dialogues.length, 'scenarios', EG.data.scenarios.length, 'lessons', EG.data.lessons.length);
const lv = {}; EG.data.vocab.forEach(v => lv[v.level] = (lv[v.level] || 0) + 1); console.log('levels', JSON.stringify(lv));
const ids = new Set();
for (const v of EG.data.vocab) {
  if (ids.has(v.id)) err('dup id', v.id); ids.add(v.id);
  if (!EG.exercises.findInExample(v)) err('example lacks phrase:', v.en, '|', v.example);
  if (!v.usage) err('no usage', v.en);
  for (const k of ['en', 'ru', 'example', 'exampleRu', 'level', 'topic']) if (!v[k]) err('missing', k, v.en);
  if (!EG.data.topics[v.topic]) err('unknown topic', v.topic);
  // собственный ответ должен засчитываться
  const m = EG.text.matchAny(v.en, [v.en].concat(v.alt || []));
  if (!m.ok) err('self-match fail', v.en);
}
for (const d of EG.data.dialogues) {
  const visited = new Set(), active = new Set();
  function visit(id) {
    if (active.has(id)) return err('dialogue cycle', d.id, id);
    if (visited.has(id)) return;
    const node = d.nodes[id];
    if (!node) return err('missing node', d.id, id);
    if (!node.npc || !node.ru) err('missing line or translation', d.id, id);
    active.add(id);
    (node.options || []).forEach((o, i) => {
      const run = EG.dialogue.createRun(d);
      run.nodeId = id;
      const result = EG.dialogue.choose(run, i);
      if (!!result.reply !== !!result.replyRu) err('reply translation', d.id, id, i);
      visit(run.nodeId);
    });
    active.delete(id);
    visited.add(id);
  }
  visit(d.start);
  if (visited.size !== Object.keys(d.nodes).length) err('unreachable nodes', d.id);
  for (const [nid, n] of Object.entries(d.nodes)) {
    if (!n.end && (!n.options || !n.options.length)) err('dead node', d.id, nid);
    (n.options || []).forEach(o => { if (!EG.dialogue.QUALITY[o.q]) err('bad q', d.id, nid); });
    if (n.options && !n.options.some(o => o.q === 'best')) err('no best', d.id, nid);
  }
  (d.learn || []).forEach(en => { if (!EG.data.byId[EG.data.slug(en)]) err('dlg learn missing', d.id, en); });
  if (d.scenario && !EG.data.scenariosById[d.scenario]) err('bad scenario link', d.id);
}
for (const s of EG.data.scenarios) {
  if (!s.closing || !s.closingRu) err('missing closing', s.id);
  s.turns.forEach((t, i) => {
    if (!t.npc || !t.npcRu || !EG.dialogue.evaluateTurn(t, t.better).correct) err('invalid model reply', s.id, i);
    (t.learn || []).forEach(en => { if (!EG.data.byId[EG.data.slug(en)]) err('scn learn missing', s.id, en); });
    t.accepted.forEach(a => {
      const ev = EG.dialogue.evaluateTurn(t, a.t);
      if (!ev.correct) err('accepted not correct', s.id, i, a.t, ev.verdict);
      const kwOk = (t.keywords || []).every(g => EG.text.hasKeyword(EG.text.normalize(a.t), g, t.requireKeywords));
      if (!kwOk) err('accepted misses keyword', s.id, i, a.t);
    });
    (t.distractors || []).forEach(dd => {
      const ev = EG.dialogue.evaluateTurn(t, dd.t);
      if (ev.correct) err('distractor accepted', s.id, i, dd.t, ev.verdict);
    });
  });
}
// Ответ должен следовать сразу за вопросом, в том числе при выборе другого варианта.
const taxi = EG.data.scenariosById['s-taxi'].turns;
if (EG.dialogue.evaluateTurn(taxi[2], 'I already paid by card.').correct) err('statement mistaken for a question');
if (!taxi[2].accepted.every(a => /card/i.test(a.t)) || !/pay by card/i.test(taxi[3].npc) || !/карт/.test(taxi[3].npcRu)) err('taxi card payment');
if (!/faster/.test(taxi[4].npc) || !/quiet music/.test(taxi[5].npc)) err('taxi route or music');
const returns = EG.data.dialoguesById['d-return'].nodes;
for (const o of returns.d.options) {
  const ending = returns[o.next];
  if (/exchange/i.test(o.en) ? !/обмен/.test(ending.ru) : !/refund/.test(ending.npc)) err('return outcome', o.en);
}
// Свободные ответы: проверим несколько реалистичных вариантов
const sc = EG.data.scenariosById['s-coffee'];
for (const txt of ["hi can i get a medium latte", "I'd like medium latte please", "I want medium latte", "Give me a latte", "one latte medium size please", "coffee", "латте"]) {
  const ev = EG.dialogue.evaluateTurn(sc.turns[0], txt);
  console.log('  coffee t0:', JSON.stringify(txt), '→', ev.verdict, ev.naturalness);
}
const fd = EG.data.scenariosById['s-first-day'];
for (const txt of ["Hi, I'm Olga. Nice to meet you!", "My name is Petr, nice to meet you", "i am sergey"]) {
  const ev = EG.dialogue.evaluateTurn(fd.turns[0], txt);
  console.log('  first-day t0:', JSON.stringify(txt), '→', ev.verdict, ev.naturalness);
}
// Свободный ввод: отрицание нельзя потерять из-за похожего текста или совпадения ключевых слов.
for (const [u, t, ok] of [["cant i get", "Can I get", false], ["I can come", "I can't come", false],
  ["I can’t come", "I cannot come", true], ["nice to meet u", "Nice to meet you.", true],
  ["I am just looking thanks", "I'm just looking, thanks.", true],
  ["I have no booking", "I have a booking", false]]) {
  if (EG.text.matchAny(u, [t]).ok !== ok) err('typed match verdict', u, t, ok);
}
if (EG.dialogue.evaluateTurn(sc.turns[0], "I don't want a medium latte, please.").correct) err('negation passed via keywords');
const timeTurn = EG.data.scenariosById['s-call-cut-out'].turns[2];
for (const [text, correct] of [["We're meeting at 10:00 at the side gate, right?", true],
  ["We're meeting at 10:30 at the side gate, right?", false], ["We're meeting at 10 at the main gate, right?", false]]) {
  if (EG.dialogue.evaluateTurn(timeTurn, text).correct !== correct) err('meeting details verdict', text, correct);
}
{
  const assert = require('node:assert/strict');
  const grade = text => EG.dialogue.evaluateTurn(sc.turns[0], text);
  for (const [text, task, grammar, style] of [
    ['Can I get a medium latte, please?', true, true, true],
    ['Can I get a small latte, please?', false, true, true],
    ['Medium latte is disgusting', false, false, null],
    ['I want a medium latte.', true, true, false],
    ['Can I to get a medium latte?', true, false, null],
    ['Can I get medium latte?', true, false, null],
    ['A medium latte, please.', true, true, true],
    ['Could I have a medium mocha?', false, true, true]
  ]) {
    const ev = grade(text);
    assert.deepEqual([ev.task, ev.grammar, ev.naturalness], [task, grammar, style], text);
    assert.equal(ev.correct, !!(task && grammar && style));
    assert.equal(EG.dialogue.turnScore(ev), ev.correct ? 100 : task ? 50 : 0);
  }
  for (const text of ['Medium latte is 343 343', 'Medium please latte get', 'Can I get a medium latte, please? No, wait.', 'I think a medium latte might work.']) {
    const ev = grade(text);
    assert.equal(ev.message, 'Не удалось проверить');
    assert.equal(EG.dialogue.turnScore(ev), null);
  }
  for (const s of EG.data.scenarios) for (const t of s.turns) {
    assert.ok(t.better && t.npc && t.intent && t.betterRu && t.explain);
    assert.equal(EG.dialogue.evaluateTurn(t, t.better + ' xyzzy').correct, false);
    for (const d of t.distractors || []) {
      assert.match(d.issues, /task|grammar|style/);
      assert.equal(EG.dialogue.evaluateTurn(t, d.t).correct, false);
    }
  }
}
// SRS
let c = EG.srs.newCard('x', 0);
const seq = [2, 2, 2, 2, 0, 2, 3];
let now = 0;
for (const q of seq) { c = EG.srs.schedule(c, q, now); console.log('  srs q', q, '→', c.state, 'interval', c.interval, 'due+', ((c.due - now) / 3600000).toFixed(2) + 'h', 'ease', c.ease); now = c.due; }
console.log('lessons sample', EG.data.lessons.slice(0, 5).map(l => l.id + ':' + l.items.length).join(', '));
const sizes = EG.data.lessons.map(l => l.items.length); console.log('lesson sizes min/max', Math.min(...sizes), Math.max(...sizes));

warns.forEach(w=>err('warn:',w));
console.log('forms attached:', EG.data.formsCount, '| stories', EG.data.stories.length, '| contacts', EG.data.contacts.length, '| episodes', EG.data.episodes.length);
for (const st of EG.data.stories) {
  st.questions.forEach((q,i)=>{ if(!(q.answer>=0 && q.answer<q.options.length)) err('story answer idx', st.id, i); });
  (st.learn||[]).forEach(en=>{ if(!EG.data.byId[EG.data.slug(en)]) err('story learn missing', st.id, en); });
}
for (const ep of EG.data.episodes) {
  const c = EG.data.contactsById[ep.contactId]; if(!c) err('no contact', ep.id);
  if(!ep.nodes[ep.start]) err('no start', ep.id);
  const seen=new Set(); const stack=[ep.start];
  while(stack.length){ const id=stack.pop(); if(seen.has(id)) continue; seen.add(id); const n=ep.nodes[id]; if(!n){err('missing node',ep.id,id);continue;}
    if(!n.end && !n.reply) err('node w/o reply and not end', ep.id, id);
    if(!n.end && !n.next) err('node w/o next', ep.id, id);
    if(n.next) stack.push(n.next);
    (n.reply&&n.reply.branches||[]).forEach(b=>stack.push(b.next)); }
  Object.keys(ep.nodes).forEach(id=>{ if(!seen.has(id)) err('unreachable node', ep.id, id); });
  (ep.learn||[]).forEach(en=>{ if(!EG.data.byId[EG.data.slug(en)]) err('episode learn missing', ep.id, en); });
  Object.entries(ep.nodes).forEach(([id,n])=>{ if(!n.reply) return;
    if (n.reply.npc !== n.them.join(' ') || n.reply.npcRu !== n.ru.join(' ')) err('incomplete chat context', ep.id, id);
    if (n.reply.branches) {
      for (const text of ['No, thanks.', "Sorry, I can't make it.", 'sorry cant tonight, busy']) {
        if (EG.chat.nextNode(n, text) !== n.reply.branches[0].next) err('missed refusal', ep.id, id, text);
      }
      for (const text of ["Can't wait!", "I'm not busy, I'm in!", 'No problem!']) {
        if (EG.chat.nextNode(n, text) !== n.next) err('false refusal', ep.id, id, text);
      }
    }
    n.reply.accepted.forEach(a=>{ const ev=EG.chat.evaluate(n.reply,a.t,c); if(!ev.correct) err('chat accepted not correct', ep.id,id,a.t,ev.verdict,ev.note||'');
      const nx=EG.chat.nextNode(n,a.t); if(nx!==n.next) err('accepted goes to branch', ep.id, id, a.t, nx); });
    (n.reply.distractors||[]).forEach(d=>{ const ev=EG.chat.evaluate(n.reply,d.t,c); if(ev.verdict==='great'||ev.verdict==='good') err('chat distractor accepted', ep.id,id,d.t); });
  });
}
// регистр: сленг коллеге/арендодателю
const dv=EG.data.contactsById['davis'], ep1=EG.data.episodesById['davis-1'];
console.log('  davis slang:', JSON.stringify(EG.chat.evaluate(ep1.nodes.c.reply,'thx u r the best',dv)));
const jk=EG.data.contactsById['jake'], je=EG.data.episodesById['jake-1'];
if (!EG.chat.evaluate(je.nodes.b.reply, "Can't wait!", EG.data.contactsById.jake).correct) err('enthusiastic acceptance');
if (EG.chat.evaluate(je.nodes.b.reply, "Sorry, I can't come tonight.", jk).task !== false ||
    EG.chat.nextNode(je.nodes.b, "Sorry, I can't come tonight.") !== 'x') err('decline intent');
if (EG.chat.evaluate(je.nodes.b.reply, "I'm busy now, but I can come", jk).task !== null ||
    EG.chat.nextNode(je.nodes.b, "I'm busy now, but I can come") !== je.nodes.b.next) err('ambiguous refusal');
if (EG.chat.evaluate(je.nodes.b.reply, 'да', EG.data.contactsById.jake).verdict !== 'russian') err('chat language check');
console.log('  jake branch decline:', EG.chat.nextNode(je.nodes.b, "sorry cant tonight, busy"), '| accept:', EG.chat.nextNode(je.nodes.b, "i'm down!"));
console.log('  decode:', JSON.stringify(EG.chat.decodeMessage('ngl idk if i can make it 2nite, lmk if u guys r still going')));
// генераторы игр
ctx.EG.state.games=new Map();
for (const gid of ['decode','blitz','truefalse','reply','build']) { for(let i=0;i<200;i++){ const q=EG.games.GEN[gid](); if(q.kind==='choice'){ if(q.options.filter(o=>o.correct).length<1||q.options.length<2) err('game q bad',gid,JSON.stringify(q).slice(0,200)); if(new Set(q.options.map(o=>o.label)).size!==q.options.length) err('game dup opts',gid,q.options.map(o=>o.label).join('|')); } } }
const pr=EG.games.pairsRound(6); console.log('  pairs round:', pr.map(p=>p.left+' ↔ '+p.right).join(' ; '));
// упражнения
let cnt={}; for(const v of EG.data.vocab){ for(const t of ['slangify','formalize','decode','texting']){ const ex=EG.exercises.make(t,v); if(ex){cnt[t]=(cnt[t]||0)+1; if(ex.options && new Set(ex.options).size!==ex.options.length) err('dup options',t,v.en); if(ex.answers){ const m=EG.text.matchAny(ex.answer, ex.answers, .8); if(!m.ok) err('texting self fail', v.en, ex.answer);} } } }
console.log('  exercise availability:', JSON.stringify(cnt));
// тренажёр слов: уникальность, варианты ответа, интервалы
{
  const W = EG.data.words, seenEn = new Set(), pos = {};
  for (const w of W) {
    const k = w.en.toLowerCase();
    if (seenEn.has(k)) err('word dup', w.en); seenEn.add(k);
    if (!w.ru || !w.en || !w.senses.length) err('word empty', w.en);
    if (!EG.data.wordPos[w.pos]) err('word pos', w.en, w.pos);
    if (!EG.LEVELS.includes(w.level)) err('word level', w.en);
    pos[w.pos] = (pos[w.pos] || 0) + 1;
  }
  ctx.EG.state.words = new Map();
  for (const w of W) for (const dir of ['ru-en', 'en-ru']) {
    const q = EG.wordTrainer.question(w, dir);
    if (q.options.length !== 4) err('word options < 4', w.en, dir);
    if (new Set(q.options).size !== q.options.length) err('word dup options', w.en, dir, q.options.join('|'));
    if (q.options.filter(o => o === q.answer).length !== 1) err('word answer missing', w.en, dir);
  }
  let r = null, t = 0; const boxes = [];
  for (const ok of [true, true, true, true, false, true]) { r = EG.wordTrainer.schedule(r, ok, 6000, t); boxes.push(r.box); t = r.due; }
  if (boxes.join() !== '1,2,3,4,1,2') err('word boxes', boxes.join());
  if (EG.wordTrainer.schedule(null, true, 2000, 0).box !== EG.wordTrainer.KNOWN_BOX) err('known word should jump');
  console.log('words', W.length, JSON.stringify(pos), '| boxes', boxes.join(','));
}

// тексты для чтения: переводы, ответы, глоссарий встречается в тексте, покрытие словарём
{
  const ids = new Set();
  let tokens = 0, known = 0;
  const unknown = {};
  for (const t of EG.data.texts) {
    if (ids.has(t.id)) err('text dup id', t.id); ids.add(t.id);
    if (!EG.LEVELS.includes(t.level)) err('text level', t.id);
    if (!EG.data.textTopics[t.topic]) err('text topic', t.id, t.topic);
    if (!t.paragraphs.length || !t.questions.length) err('text empty', t.id);
    if (!Array.isArray(t.paragraphsRu) || t.paragraphsRu.length !== t.paragraphs.length ||
        t.paragraphs.some((_, i) => typeof t.paragraphsRu[i] !== 'string' || !/[а-яё]/i.test(t.paragraphsRu[i]))) {
      err('text paragraph translation', t.id);
    }
    if (t.practice && EG.data.convosById[t.practice]?.level !== t.level) err('text practice link', t.id, t.practice);
    t.questions.forEach((q, i) => {
      if (!(q.answer >= 0 && q.answer < q.options.length)) err('text answer idx', t.id, i);
      if (new Set(q.options).size !== q.options.length) err('text dup options', t.id, i);
      if (!q.qRu || !q.optionsRu || q.optionsRu.length !== q.options.length) err('text question translation', t.id, i);
      if (/[а-яё]/i.test(q.q + q.options.join(''))) err('text question not in English', t.id, i);
    });
    const low = t.paragraphs.join(' ').toLowerCase().replace(/’/g, "'");
    t.glossary.forEach(g => { if (low.indexOf(g[0].toLowerCase()) < 0) err('glossary not in text', t.id, g[0]); });
    for (const tok of t.paragraphs.join(' ').match(/[A-Za-zÀ-ÿ]+(?:[-'’][A-Za-zÀ-ÿ]+)*/g)) {
      tokens++;
      if (EG.lexicon.lookup(tok).length) known++; else unknown[tok.toLowerCase()] = (unknown[tok.toLowerCase()] || 0) + 1;
    }
  }
  const top = Object.entries(unknown).sort((a, b) => b[1] - a[1]).slice(0, 25).map(e => e[0] + ':' + e[1]).join(' ');
  console.log('texts', EG.data.texts.length, '| словарь покрывает', Math.round(known / tokens * 100) + '% слов текстов | чаще всего без перевода:', top);
  for (const [f, lemma] of [['went', 'go'], ['cities', 'city'], ['stopped', 'stop'], ['children', 'child'], ['happier', 'happy'], ['making', 'make'], ["doesn't", 'do']]) {
    const hit = EG.lexicon.lookup(f).map(w => w.en);
    if (!hit.includes(lemma)) err('lemma', f, '→', hit.join(','));
  }
  // сокращённое will не должно переводиться как «воля»
  for (const f of ["I'll", "we'll", "won't", 'Will']) {
    if (EG.lexicon.lookup(f).some(w => w.en === 'will') && !EG.lexicon.basic(f)) err('will contraction', f);
    if (!EG.lexicon.basic(f)) err('no basic note', f);
  }
  if (EG.lexicon.lookup("I'll").length) err("I'll should not hit the word bank");
  if (!EG.lexicon.idiomAt(['Oh', 'of', 'course', 'yes'], 2)) err('idiom of course');
  if (EG.lexicon.idiomAt(['a', 'Spanish', 'course'], 2)) err('idiom false hit');
  const toks = 'I was looking for my keys in front of the house'.split(' ');
  const ph = EG.lexicon.phraseAt(toks, 3).map(w => w.en);
  if (!ph.includes('look for')) err('phraseAt look for', ph.join(','));
}
// чтение диалогов: реплики, заметки о временах и глоссарий встречаются в диалоге, вопросы, порядок уровней
{
  const ids = new Set(EG.data.texts.map(t => t.id));
  let prevLevel = 0, tokens = 0, known = 0;
  const grams = new Set();
  for (const c of EG.data.convos) {
    if (ids.has(c.id)) err('convo dup id', c.id); ids.add(c.id);
    if (!EG.LEVELS.includes(c.level)) err('convo level', c.id);
    const li = EG.LEVELS.indexOf(c.level);
    if (li < prevLevel) err('convo order: уровни должны идти по возрастанию', c.id); prevLevel = li;
    if (!EG.data.textTopics[c.topic]) err('convo topic', c.id, c.topic);
    if (!c.setting || !c.settingRu || /[а-яё]/i.test(c.setting)) err('convo setting', c.id);
    if (c.lines.length < 8 || !c.questions.length) err('convo too short', c.id);
    if (new Set(c.lines.map(l => l.who)).size < 2) err('convo speakers', c.id);
    if (c.practice) {
      const scene = EG.data.scenariosById[c.practice];
      if (!scene || scene.level !== c.level || !scene.followup) err('convo practice link', c.id, c.practice);
    }
    c.lines.forEach((l, i) => {
      if (!l.who || !l.en || !l.ru) err('convo line', c.id, i);
      if (/[а-яё]/i.test(l.en)) err('convo line not in English', c.id, i);
      if (!/[а-яё]/i.test(l.ru)) err('convo line translation', c.id, i);
    });
    // выражение должно целиком стоять в одной реплике — подсветка в попапе ищет его внутри реплики
    const lows = c.lines.map(l => l.en.toLowerCase().replace(/’/g, "'"));
    const inLine = ph => lows.some(x => x.indexOf(ph.toLowerCase()) >= 0);
    c.glossary.forEach(g => { if (!inLine(g[0])) err('convo glossary not in dialogue', c.id, g[0]); });
    if (c.notes.length < 3) err('convo notes: нужно хотя бы 3 заметки о временах', c.id);
    c.notes.forEach(n => {
      if (!EG.data.convoGrammar[n.gram]) err('convo note grammar', c.id, n.gram);
      if (!inLine(n.phrase)) err('convo note phrase not in dialogue', c.id, n.phrase);
      if (!n.note) err('convo note text', c.id, n.phrase);
      grams.add(n.gram);
    });
    if (new Set(c.notes.map(n => n.gram)).size < 2) err('convo: нужно хотя бы 2 разных времени', c.id);
    c.questions.forEach((q, i) => {
      if (!(q.answer >= 0 && q.answer < q.options.length)) err('convo answer idx', c.id, i);
      if (new Set(q.options).size !== q.options.length) err('convo dup options', c.id, i);
      if (!q.qRu || !q.optionsRu || q.optionsRu.length !== q.options.length) err('convo question translation', c.id, i);
      if (/[а-яё]/i.test(q.q + q.options.join(''))) err('convo question not in English', c.id, i);
    });
    for (const tok of c.lines.map(l => l.en).join(' ').match(/[A-Za-zÀ-ÿ]+(?:[-'’][A-Za-zÀ-ÿ]+)*/g)) {
      tokens++;
      if (EG.lexicon.lookup(tok).length) known++;
    }
  }
  const unused = Object.keys(EG.data.convoGrammar).filter(g => !grams.has(g));
  if (unused.length) err('convo grammar never used', unused.join(','));
  console.log('convos', EG.data.convos.length, EG.LEVELS.map(l => l + ':' + EG.data.convos.filter(c => c.level === l).length).join(' '),
    '| словарь покрывает', Math.round(known / tokens * 100) + '% слов диалогов');
}
{
  const assert = require('node:assert/strict');
  const { data: d, wordTrainer: wt } = EG;
  const standalone = new Set(d.conversations.map(s => s.id));
  const practice = new Set(d.dialoguePractice.map(s => s.id));
  for (const scene of d.scenarios) {
    assert.equal(+standalone.has(scene.id) + +practice.has(scene.id), scene.topic === 'it' ? 0 : 1);
    if (standalone.has(scene.id)) assert.ok(scene.followup);
    for (const t of scene.turns) {
      const options = EG.dialogue.hintOptions(t);
      assert.equal(new Set(options.map(o => EG.text.normalize(o.t))).size, options.length, scene.id);
      assert.ok(t.betterRu && t.npcRu && t.intent && t.explain, scene.id);
      assert.doesNotMatch(t.better + t.npc, /[а-яё]/i);
      for (const o of options) assert.equal(EG.dialogue.evaluateTurn(t, o.t).correct, o.good, scene.id);
    }
    if (scene.topic === 'conversation') for (const t of scene.turns) {
      assert.ok(t.better.startsWith(t.starter) && t.starter && t.starter !== t.better && t.explain && t.intent);
    }
  }
  for (const scene of d.dialogues) {
    if (scene.scenario) assert.ok(practice.has(scene.scenario));
    const b = scene.nodes.b, [phrase, meaning, trap] = b.cue;
    assert.ok(b.options && b.npc.includes(phrase) && meaning && trap && meaning !== trap, scene.id);
    assert.ok(!d.conversations.some(s => s.title === scene.title));
  }
  assert.equal(new Set(d.words.map(w => w.en.toLowerCase())).size, d.words.length);
  for (const id of 'thirteen fourteen sixteen seventeen eighteen nineteen please thanks card sure anything'.split(' '))
    assert.equal(d.wordsById[id].level, 'A1', id);
  const old = { A1: 37, A2: 45, B1: 58, B2: 70, C1: 65 };
  const ids = new Set();
  for (const l of EG.LEVELS) {
    assert.ok(d.conversations.filter(s => s.level === l && s.topic === 'conversation').length >= 4);
    for (const u of wt.units(l)) for (const w of u.words) {
      assert.equal(w.level, l);
      assert.equal(u.n <= old[l], w.originalLevel === l);
      assert.ok(!ids.has(w.id));
      ids.add(w.id);
    }
  }
  assert.equal(ids.size, d.words.length);
  for (const w of [...d.words, ...d.itWords]) {
    assert.equal(d.wordsById[w.id], w, w.en);
    assert.ok(w.ru && w.senses.length);
    assert.equal(wt.checkSpelling(w, w.en), 'exact', w.en);
    for (const dir of ['en-ru', 'ru-en']) {
      const q = wt.question(w, dir);
      assert.equal(new Set(q.options.map(x => x.toLowerCase())).size, 4, w.id);
      assert.equal(q.options.filter(v => v === q.answer).length, 1, w.id);
    }
  }
  for (const [id, other] of [['four', 'for'], ['our', 'or'], ['house', 'mouse'], ['advice', 'advise'], ['thing', 'think']])
    assert.equal(wt.checkSpelling(d.wordsById[id], other), 'wrong', id);
  for (const [id, other] of [['favourite', 'favorite'], ['centre', 'center'], ['theatre', 'theater'], ['practise', 'practice']])
    assert.equal(wt.checkSpelling(d.wordsById[id], other), 'exact', id);
  const results = [];
  for (let round = 1; round <= 2; round++) {
    const sample = wt.sampleVocabulary(results);
    assert.equal(sample.length, 40);
    for (const level of EG.LEVELS) {
      const group = sample.filter(id => d.wordsById[id].level === level);
      assert.equal(group.length, 8);
      group.forEach((id, i) => results.push({ id, ok: i < 2 }));
    }
    assert.equal(new Set(results.map(a => a.id)).size, 40 * round);
    assert.equal(wt.estimateVocabulary(results).estimate, 0);
    assert.equal(wt.estimateVocabulary(results.map(a => ({ id: a.id, skip: true }))).estimate, 0);
    assert.equal(wt.estimateVocabulary(results.map(a => ({ ...a, ok: true }))).estimate, d.words.length);
    const half = wt.estimateVocabulary(results.map((a, i) => ({ id: a.id, ok: i % 2, skip: i % 2 === 0 })));
    assert.ok(Math.abs(half.estimate - d.words.length / 2) <= 25);
    assert.ok(half.low < half.estimate && half.high > half.estimate);
    if (round === 2) assert.ok(half.high < wt.estimateVocabulary(results.slice(0, 40).map((a,i) =>
      ({id:a.id, ok:i % 2, skip:i % 2 === 0}))).high);
  }
  for (let n = 1; n <= 20; n++) for (const corrected of [true, false]) {
    const queue = d.words.slice(0, n).map(w => ({ w, kind: 'choice', dir: 'ru-en' }));
    const first = queue[0].w, retries = {}, positions = [];
    for (let i = 0; i < queue.length; i++) {
      if (queue[i].w !== first) continue;
      assert.equal(queue[i].dir, 'ru-en');
      positions.push(i);
      wt.retryWord(queue, i, retries, i > 0 && corrected);
      assert.ok(queue.length <= n + 2);
    }
    assert.equal(positions.length, Math.min(3, n));
    for (let i = 1; i < positions.length; i++) assert.ok(positions[i] > positions[i-1] + 1);
    if (n === 20) {
      assert.ok(positions[1] >= 3 && positions[1] <= 5);
      assert.ok(positions[2] - positions[1] >= 6 && positions[2] - positions[1] <= 9);
    }
  }
  const repeated = d.words.slice(0, 15).map(w => ({ w, kind: 'type' }));
  repeated.splice(1, 0, repeated[0]);
  assert.ok(wt.retryWord(repeated, 0, {}, false));
  assert.equal(repeated.length, 16);
  assert.equal(repeated.filter(s => s.w === repeated[0].w).length, 2);
  console.log('Раздельные темы, подсказки, словарь, выборка и два повтора — OK');
}
// блоки тренажёра слов
{
  for (const l of EG.LEVELS) {
    const us = EG.wordTrainer.units(l);
    const n = us.reduce((s, u) => s + u.words.length, 0);
    if (n !== EG.data.words.filter(w => w.level === l).length) err('units lose words', l);
    if (us.some(u => u.words.length < 10 || u.words.length > 30)) err('unit size', l);
  }
  const w = EG.data.words.find(x => x.en === 'colour');
  if (EG.wordTrainer.checkSpelling(w, 'color') === 'wrong') err('spelling color');
  if (EG.wordTrainer.checkSpelling(w, 'colr') !== 'typo') err('spelling typo');
  if (EG.wordTrainer.checkSpelling(w, 'red') !== 'wrong') err('spelling wrong');
  if (EG.wordTrainer.checkSpelling(EG.data.wordsById['compulsory'], 'mandatory') !== 'synonym') err('spelling synonym');
  if (EG.wordTrainer.mask('ice cream', 2) !== 'ic_ _____') err('mask', EG.wordTrainer.mask('ice cream', 2));
  console.log('units', EG.LEVELS.map(l => l + ':' + EG.wordTrainer.units(l).length).join(' '));
}

async function checkBackup() {
  const warn = console.warn;
  console.warn = () => {}; // в Node проверяем предусмотренный режим работы без IndexedDB
  try { await EG.db.open(); } finally { console.warn = warn; }
  const answer = { id: 1, ts: 1, itemId: 'test', correct: true };
  await EG.db.put('answers', answer);
  const snapshot = await EG.db.exportAll();
  await EG.db.wipe(snapshot);
  const saved = await EG.db.get('meta', 'preImportBackup');
  if (!saved || await EG.db.count('answers') !== 0) return err('wipe and undo snapshot');
  const validated = EG.db.validateBackup(saved.value);
  if (!validated.ok) return err('invalid undo snapshot');
  await EG.db.importValidated(validated);
  if (await EG.db.get('meta', 'preImportBackup')) err('undo snapshot left after restore');
  await EG.db.put('answers', { ts: 2, itemId: 'test-next', correct: true });
  if ((await EG.db.getAll('answers')).length !== 2) err('history overwritten after restore');
}

// Один и тот же словарь в блоках, на уровне и в общем режиме, включая последнее слово и досрочное повторение.
async function checkPractice() {
  const assert = require('node:assert/strict');
  const { wordTrainer: wt, progress, state, data } = EG;
  assert.equal(EG.storage.get('wordDirection'), 'mix');
  for (const dir of ['ru-en', 'en-ru', 'mix']) {
    assert.equal(EG.storage.sanitize({ wordDirection: dir }).wordDirection, dir);
  }
  for (const invalid of ['', 'listen', 'type', 'unknown']) {
    assert.equal(EG.storage.sanitize({ wordDirection: invalid }).wordDirection, undefined);
  }
  for (const level of EG.LEVELS) {
    const pool = wt.units(level).flatMap(u => u.words);
    const mixed = wt.buildSession(level);
    assert.equal(new Set(mixed).size, wt.SESSION_SIZE);
    assert.ok(mixed.every(w => w.level === level));
    assert.deepEqual(new Set(wt.buildSession(level, pool.length)), new Set(pool));
    for (const block of wt.units(level)) {
      const expected = [...block.words];
      const list = wt.unitSession(block);
      assert.equal(list.length, expected.length);
      assert.deepEqual(new Set(list), new Set(expected));
      assert.deepEqual([...block.words], expected);
    }
  }
  // Фиксируем перемешивание, чтобы отличить выбор из всего уровня от первых 20 слов.
  const shuffle = EG.util.shuffle;
  EG.util.shuffle = list => [...list].reverse();
  try {
    const tail = wt.poolFor('A2').at(-1);
    assert.ok(wt.buildSession('A2').includes(tail));
    assert.ok(!wt.buildSession('A2', wt.SESSION_SIZE, 'free').includes(tail));
  } finally { EG.util.shuffle = shuffle; }

  const scenes = data.scenarios.filter(s => s.topic === 'it');
  assert.equal(scenes.length, 8);
  assert.equal(data.itWords.length, 80);
  assert.equal(new Set(data.itWords.map(w => w.id)).size, 80);
  assert.equal(wt.counts('IT').total, 80);
  assert.deepEqual(new Set(wt.buildSession('IT', 80)), new Set(data.itWords));
  for (const scene of scenes) {
    assert.equal(scene.turns.length, 4);
    assert.equal(scene.words.length, 10);
    for (const w of scene.words) {
      assert.equal(data.wordsById[w.id], w);
      assert.ok(w.ru && w.en && !wt.poolFor('all').includes(w));
      for (const dir of ['en-ru', 'ru-en']) {
        const q = wt.question(w, dir);
        assert.equal(new Set(q.options).size, 4);
        assert.ok(q.options.includes(q.answer));
      }
    }
  }
  const term = scenes[0].words[0];
  await wt.grade(term.id, false, 1000);
  wt.rec(term.id).due = 1;
  assert.ok(wt.buildSession('IT').includes(term));
  assert.ok(!wt.dueAll().includes(term));
  for (let i = 0; i < wt.LEARNED_BOX; i++) await wt.grade(term.id, true, 1000);
  assert.equal(wt.unitStats(scenes[0]).learned, 1);
  assert.equal(wt.counts('IT').learned, 1);
  assert.ok(!wt.unitSession(scenes[0]).includes(term));
  state.words.delete(term.id);
  assert.deepEqual([...EG.db.sanitizeMeta('spoken', ['s-it-daily/1', 's-it-daily/1', {}])], ['s-it-daily/1']);
  const unit = wt.unit('C1', 1);
  const [hard, easy] = unit.words;
  const all = wt.buildSession('all', data.words.length);
  assert.equal(new Set(all.map(w => w.id)).size, data.words.length);
  assert.ok(all.includes(hard) && !wt.poolFor('A1').includes(hard));

  await wt.grade(easy.id, true, 1000);
  await wt.grade(hard.id, false, 1000);
  assert.ok(wt.rec(hard.id).due < wt.rec(easy.id).due);
  wt.rec(hard.id).due = 1;
  for (const w of data.words.slice(0, 30)) state.words.set(w.id, { id: w.id, box: 3, due: 0 });
  const session = wt.buildSession('all');
  assert.equal(session.length, wt.SESSION_SIZE);
  assert.ok(session.includes(hard) && !session.includes(easy));
  assert.equal(wt.unitStats(unit).learning, 2);
  assert.ok(wt.buildSession('C1').includes(hard));
  assert.equal(wt.counts('C1').learning, 2);

  for (const w of data.words) {
    if (w !== hard) state.words.set(w.id, { id: w.id, box: 4, due: Date.now() + 86400000 });
  }
  assert.equal(wt.buildSession('all').length, 1);
  assert.deepEqual([...wt.unitSession(unit)], [hard]);
  assert.deepEqual([...wt.buildSession('C1')], [hard]);
  for (let i = 0; i < wt.LEARNED_BOX; i++) await wt.grade(hard.id, true, 1000);
  assert.equal(wt.unitStats(unit).learned, unit.words.length);
  assert.equal(wt.counts().learned, data.words.length);
  assert.equal(wt.dueAll().length, 0);
  const levelReview = wt.buildSession('C1');
  assert.equal(levelReview.length, wt.SESSION_SIZE);
  assert.ok(levelReview.every(w => w.level === 'C1' && wt.isLearned(w.id)));
  const blockReview = wt.unitSession(unit);
  assert.deepEqual(new Set(blockReview), new Set(unit.words));
  const review = wt.buildSession('all');
  assert.equal(review.length, wt.SESSION_SIZE);
  await wt.grade(blockReview[0].id, false, 1000);
  assert.deepEqual([...wt.unitSession(unit)], [blockReview[0]]);
  assert.deepEqual([...wt.buildSession('all')], [blockReview[0]]);
  assert.deepEqual([...wt.buildSession('C1')], [blockReview[0]]);
  assert.equal(wt.unitStats(unit).learned, unit.words.length - 1);
  assert.equal(wt.counts('C1').learning, 1);

  state.words.clear();
  const lesson = data.lessons[0].id, text = data.texts[0].id;
  await progress.setPassed('unit', 'A1/1', true);
  await progress.setPassed('lesson', lesson, true);
  await progress.setPassed('text', text, true);
  assert.equal(wt.nextUnit().n, 2);
  const skipped = wt.unit('A1', 1);
  assert.deepEqual(new Set(wt.unitSession(skipped)), new Set(skipped.words));
  assert.ok(wt.buildSession('A1', data.words.length).includes(skipped.words[0]));
  assert.equal(wt.counts().fresh, data.words.length);
  assert.equal(progress.overallProgress().lessonsDone, 1);
  assert.equal(progress.overallProgress().dlgDone, 1);
  assert.equal(state.meta.totalXp + state.meta.totalAnswers + state.today().dialogues, 0);
  assert.equal(state.cards.size, 0);
  assert.equal(EG.db.sanitizeMeta('passedUnits', state.meta.passedUnits)[0], 'A1/1');
  await progress.setPassed('unit', 'A1/1', false);
  await progress.setPassed('text', text, false);
  assert.equal(wt.nextUnit().n, 1);
  assert.equal(progress.overallProgress().dlgDone, 0);
  await progress.setPassed('text', text, true);
  await progress.completeDialogue(text, 'text', 80);
  await progress.completeLesson(lesson, 90);
  assert.equal(state.meta.totalXp, progress.XP.lesson + progress.XP.dialogue + 8);
  await progress.setPassed('text', text, false);
  await progress.setPassed('lesson', lesson, false);
  assert.equal(state.dialogues.get(text).bestScore, 80);
  assert.equal(state.lessons.get(lesson).score, 90);
  console.log('Общий режим, повторение и ручные отметки — OK');
}

checkBackup().then(checkPractice).catch(e => err('backup or practice', e)).then(() => {
  console.log(errors ? `\n${errors} ERRORS` : '\nOK');
  process.exitCode = errors ? 1 : 0;
});
