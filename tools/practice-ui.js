// Только для пустого тестового профиля. Запустить как выражение в браузере или через tools/webview.mjs.
(async function () {
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const view = document.getElementById('view');
  const get = selector => view.querySelector(selector);
  const check = (v, msg) => { if (!v) throw Error(msg + ' · ' + location.hash + ' · ' + view.innerText.slice(0, 130)); };
  const button = name => [...view.querySelectorAll('button')].find(x => x.textContent.trim() === name);
  const click = name => { const b = button(name); check(b && !b.disabled, name); b.click(); };
  const ready = async test => {
    for (let i = 0; i < 100; i++) { if (test()) return; await wait(50); }
    check(false, test.toString());
  };
  const go = async route => {
    EG.router.go(route);
    await wait(250);
    await ready(() => location.hash === '#/' + route && view.innerText.trim());
    check(document.documentElement.scrollWidth <= innerWidth + 1, 'Ширина');
  };
  const submit = text => {
    const input = get('.chat-controls textarea');
    check(input && document.activeElement !== input, 'Клавиатура');
    input.value = text;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  };
  document.querySelector('.modal .primary')?.click();
  check(!EG.state.meta.totalAnswers && !(EG.state.meta.spoken || []).length, 'Нужен новый тестовый профиль');
  await go('vocab');
  check(get('a[href="#/vocab/size"]'), 'Тест словарного запаса');
  await go('vocab/size');
  const sampled = new Set(), byLevel = {};
  for (let round = 1; round <= 2; round++) {
    for (let i = 0; i < 40; i++) {
      const en = get('.word-prompt').textContent;
      const w = EG.data.words.find(w => w.en === en);
      check(w && !sampled.has(en) && view.querySelectorAll('.option').length === 4, 'Выборка слов');
      sampled.add(en);
      byLevel[w.level] = (byLevel[w.level] || 0) + 1;
      if (byLevel[w.level] % 2) click(w.ru); else get('.dont-know').click();
    }
    check(get('h1').innerText.replace(/\s/g, '').includes(String(Math.round(EG.data.words.length / 100) * 50)) && view.querySelectorAll('.vocab-row').length === 20 * round, 'Оценка запаса');
    if (round === 1) click('Уточнить · ещё 40 слов');
  }
  check(!EG.state.meta.totalAnswers && !EG.state.words.size, 'Тест не меняет прогресс');
  await go('talk');
  check(get('a[href="#/talk/s-pet-riddle"]') && !get('a[href="#/talk/s-coffee"]'), 'Отдельные темы');
  await go('dialogues/practice');
  check(!get('a[href="#/talk/s-pet-riddle"]') && get('a[href="#/talk/s-coffee"]'), 'Диалоги своими словами');
  await go('talk/s-coffee');
  submit('Perhaps a coffee?');
  check(get('.answer-notice') && !EG.state.meta.totalAnswers && !get('.answer-checks'), 'Неопределённый ответ');
  submit('Can I get a small latte, please?');
  await ready(() => get('.answer-checks'));
  check(get('.answer-checks').textContent.includes('Не выполненаГрамматикаВерно'), 'Размер');
  click('Сказать ещё раз');
  submit('Medium latte is disgusting');
  await ready(() => view.querySelectorAll('.answer-checks').length === 2);
  check(!get('.turn-fb.good'), 'Отрицательное мнение');
  await go('vocab/all/A1/1');
  get('.word-direction input[value="en-ru"]').click();
  const turns = [];
  for (let i = 0; i < 22; i++) {
    await ready(() => get('.word-q .option:enabled'));
    const en = get('.word-prompt span[lang=en]').textContent;
    turns.push(en);
    if (!i) {
      get('.dont-know').click();
      await ready(() => get('.stage-foot .primary'));
      get('.stage-foot .primary').click();
    } else {
      const w = EG.data.words.find(w => w.en === en);
      [...view.querySelectorAll('.opt-text')].find(x => x.textContent === w.ru).parentElement.click();
      await ready(() => get('.stage-foot .feedback.good'));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    }
  }
  await ready(() => get('.stage .finish'));
  const again = turns.indexOf(turns[0], 1), last = turns.lastIndexOf(turns[0]);
  check(new Set(turns).size === 20 && again >= 3 && again <= 5 && last - again >= 6 && last - again <= 9,
    'Два разнесённых повтора');
  check(EG.wordTrainer.status(EG.data.words.find(w => w.en === turns[0]).id) === 'learning', 'Слово ещё учится');
  await go('dialogue/d-coffee');
  const dlg = EG.data.dialoguesById['d-coffee'];
  const best = node => [...view.querySelectorAll('.option')].find(x =>
    x.querySelector('.opt-text')?.textContent === node.options.find(o => o.q === 'best').en);
  best(dlg.nodes[dlg.start]).click();
  get('.chat-controls .primary').click();
  const total = EG.state.meta.totalAnswers;
  check(view.querySelectorAll('.option').length === 2, 'Проверка смысла');
  const [phrase, meaning, trap] = dlg.nodes.b.cue;
  [...view.querySelectorAll('.option')].find(x => x.textContent.includes(trap)).click();
  check(get('.intent').innerText.includes(phrase) && get('.intent').innerText.includes(meaning)
    && best(dlg.nodes.b) && EG.state.meta.totalAnswers === total, 'Разбор детали без штрафа');
  await go('talk/s-pet-riddle');
  const pet = EG.data.scenariosById['s-pet-riddle'];
  get('.chat-controls summary').click();
  check(get('.chat-controls details').open && !get('textarea:focus'), 'Опора для начала');
  for (const [i, t] of pet.turns.entries()) {
    submit(t.better);
    await ready(() => view.querySelectorAll('.turn-fb.good').length === i + 1);
    get('.chat-controls .primary').click();
  }
  await ready(() => view.innerText.includes(pet.followup));
  check(EG.data.conversations.some(s => s.id === get('.finish .primary').hash.split('/').pop()), 'Продолжение в том же разделе');
  await go('it');
  check(view.querySelectorAll('.practice-grid summary').length === 8, 'Словари IT');
  get('.practice-grid summary').click();
  check(view.querySelectorAll('details[open] .vocab-row').length === 10, 'Слова темы');
  await go('it/words/s-it-bug');
  check(view.querySelectorAll('.option').length === 4, 'Варианты слов');
  await go('talk/s-it-bug');
  for (const [i, t] of EG.data.scenariosById['s-it-bug'].turns.entries()) {
    submit(t.better);
    await ready(() => view.querySelectorAll('.turn-fb.good').length === i + 1);
    get('.chat-controls .primary').click();
  }
  await ready(() => EG.state.dialogues.has('s-it-bug'));
  check(EG.state.dialogues.get('s-it-bug').bestScore === 100, 'Итог диалога');
  await go('grammar');
  check(get('a[href="#/grammar/questions"]') && view.innerText.includes('Как построить вопрос'), 'Теория');
  await go('grammar/questions');
  const bank = EG.grammar.tenseBank(true);
  for (let n = 0; n < 20; n++) {
    const found = bank.find(q => EG.grammar.ui.plain(q.text) === get('.gr-q').textContent.trim() && q.task === get('.gr-card .prompt').textContent);
    check(found && get('.gr-actions .primary').disabled, 'Задание ' + n);
    get('.gr-card summary').click();
    check(get('.gr-card details[open]').innerText.includes(found.formula), 'Конструкция');
    const words = found.parts.slice();
    if (!n) words[found.wh ? 1 : 0] = found.extraWords[0];
    for (const word of words) {
      const tile = [...view.querySelectorAll('.build-bank button:enabled')].find(b => b.textContent.toLowerCase() === word.toLowerCase());
      check(tile, 'Нет ' + word);
      tile.click();
    }
    click('Проверить');
    if (!n) check(get('.gr-analysis')?.innerText.includes(found.explain) && get('.fb-answer').innerText.includes(found.answer), 'Разбор ошибки');
    else check(get('.gr-fb.good'), 'Правильный ответ');
    get('.gr-foot .primary').click();
  }
  check(get('.gr-finish-score').innerText.includes('19 из 20'), 'Длина теста');
  check(EG.grammar.questionTest.progress().reduce((s, x) => s + x.rec.attempts, 0) === 20, 'Счётчик вопросов');
  check(EG.grammar.tenseTest.progress().every(x => !x.n), 'Независимость статистики');

  const voice = EG.recognition, original = { ...voice };
  let stops = 0, release;
  try {
    voice.start = async () => { throw Error('Нет микрофона'); };
    await go('speaking/IT/echo/s-it-daily');
    click('Скрыть образец');
    click('Говорить');
    await ready(() => view.innerText.includes('Нет микрофона'));
    check(!EG.state.meta.spoken?.length, 'Сбой распознавания');
    for (let i = 0; i < 4; i++) { click('Ответил вслух · сверить'); click('Повторил · дальше'); }
    check(EG.state.meta.spoken.join() === 's-it-daily', 'Повтор с образцом');
    await go('speaking/IT/dialog/s-it-daily');
    const sc = EG.data.scenariosById['s-it-daily'];
    const first = sc.turns[0].better;
    voice.start = async () => ['Unclear transcript', first];
    click('Говорить');
    await ready(() => get('.oral-controls textarea'));
    check(!get('.oral-controls textarea:focus'), 'Автофокус');
    click(first);
    click('Проверить ответ');
    check(get('.turn-fb.good'), 'Распознанная реплика');
    click('Справился сам');
    [...view.querySelectorAll('summary')].find(b => b.textContent === 'Подсказка').click();
    click('Ответил вслух · сверить');
    check(!button('Справился сам'), 'Подсказка не даёт самостоятельный ответ');
    click('Повторить в конце');
    for (let i = 0; i < 2; i++) { click('Ответил вслух · сверить'); click('Справился сам'); }
    check(view.innerText.includes(sc.turns[1].npc), 'Отложенный повтор');
    click('Ответил вслух · сверить');
    click('Справился сам');
    check(view.innerText.includes('3 из 4'), 'Результат без подсказок');
    check(EG.state.meta.spoken.length === 5 && EG.state.meta.spoken.every(id => /^s-it-daily(\/\d)?$/.test(id)), 'Хранятся только идентификаторы');
    await go('speaking/A1/quick');
    voice.start = () => new Promise(resolve => { release = resolve; });
    voice.cancel = () => { stops++; };
    click('Говорить');
    EG.bus.emit('pause');
    release(['Late response']);
    await wait(100);
    check(stops === 1 && !get('.oral-controls textarea'), 'Остановка при сворачивании');
    click('Говорить');
    await go('home');
    release(['Late response']);
    check(stops === 2 && !get('.oral-controls textarea'), 'Выход во время записи');
  } finally { Object.assign(voice, original); }
  return 'OK · 80 слов, два возврата ошибки, диалоги, разговор, оценка, IT, 20 вопросов, прогресс, говорение, повтор и отмена';
})()
