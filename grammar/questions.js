/* Постановка вопросов. Утверждение и вопрос собираются из одних и тех же форм глагола. */
(function (EG) {
  'use strict';
  const G = EG.grammar, U = G.ui, h = EG.ui.h;
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const join = parts => parts.filter(Boolean).join(' ');
  const alternatives = { do: 'does', does: 'do', did: 'does', am: 'is', is: 'are', are: 'is',
    was: 'were', were: 'was', has: 'have', have: 'has', had: 'have', will: 'would' };

  function forms(bank, scene, tense, name, aux, verb, object, when, ru, simple, whRu) {
    const t = EG.tenses.data.byId[tense];
    const stem = simple[tense] || aux + ' ' + verb;
    const statement = cap(join([name, '[' + stem + ']', object, when])) + '.';
    function add(wh, tail, translation, task) {
      const first = wh ? [wh, aux] : [cap(aux)];
      const parts = [...first, name, ...verb.split(' '), join([object, tail])].filter(Boolean);
      const answer = join(parts) + '?';
      const other = alternatives[aux] === verb ? 'did' : alternatives[aux];
      const rule = simple[tense]
        ? 'В «' + name + ' ' + stem + '» стоит глагол действия. Вынесите перед подлежащим ' +
          aux + (aux === 'does' ? ' для третьего лица единственного числа' : aux === 'do' ? ' для I, you, we или they' : ' для прошедшего времени') +
          '. После «' + aux + ' ' + name + '» используйте начальную форму ' + verb + '.'
        : 'В «' + name + ' ' + stem + '» перенесите только ' + aux + ' перед ' + name +
          '. После подлежащего остаётся ' + verb + '.';
      bank.push({ scene, tense, text: statement, task, parts, answer, ru: translation, wh,
        extraWords: [other], formula: (wh ? wh + ' + ' + t.formula[2].replace(/^[A-Z][a-z]+(?: \/ [A-Z][a-z]+)*/, s => s.toLowerCase()) : t.formula[2]),
        explain: rule + (wh ? ' Вместо «' + (wh === 'How long' ? when.split(' by ')[0] : when) + '» в начале стоит ' + wh + '.' : '') });
    }
    add('', when, ru, 'Задайте общий вопрос. Сохраните время и все детали.');
    if (t.aspect === 'simple') {
      const routine = t.time === 'present';
      add(routine ? 'How often' : 'When', '', (routine ? 'Как часто ' : 'Когда ') + whRu,
        routine ? 'Спросите, как часто это бывает. Начните с How often.' : 'Спросите о времени действия. Начните с When.');
    }
    if (t.aspect === 'perfcont') {
      const deadline = when.includes(' by ') ? 'by ' + when.split(' by ')[1] : '';
      add('How long', deadline, 'Как долго ' + whRu, 'Спросите о длительности. Начните с How long.' +
        (deadline ? ' Сохраните указание на момент времени с by.' : ''));
    }
  }

  const examples = {
    'past-continuous': ['[Were] they [working] at noon?', 'Они работали в полдень?'],
    'past-perfect-continuous': ['[Had] they [been waiting] long when you arrived?', 'Они долго ждали к моменту вашего приезда?'],
    'present-continuous': ['[Are] they [waiting] outside?', 'Они ждут на улице?'],
    'future-perfect-continuous': ['[Will] you [have been working] here for a year by June?', 'К июню вы проработаете здесь уже год?']
  };
  const specialExamples = {
    'present-simple': ['[How often do] you [go] swimming?', 'Как часто вы ходите плавать?'],
    'past-simple': ['[When did] the concert [end]?', 'Когда закончился концерт?'],
    'future-simple': ['[When will] the shop [close]?', 'Когда закроется магазин?'],
    'present-perfect-continuous': ['[How long have] you [been studying] French?', 'Как долго вы изучаете французский?'],
    'past-perfect-continuous': ['[How long had] you [been waiting] by noon?', 'Сколько времени вы уже ждали к полудню?'],
    'future-perfect-continuous': ['[How long will] you [have been working] here by June?', 'Как долго вы будете здесь работать к июню?']
  };

  function example(t, wh) {
    return wh ? specialExamples[t.id] : examples[t.id] || t.ex.find(p => p[0].endsWith('?'));
  }

  function theory() {
    return U.fold('Как построить вопрос', [
      h('p', null, 'Общий вопрос допускает ответ yes или no. Найдите подлежащее и вынесите первый вспомогательный глагол перед ним. Постарайтесь сохранить время исходной фразы.'),
      U.example(['She has been waiting. → [Has] she [been waiting]?', 'Она ждёт уже какое-то время?']),
      h('p', null, 'В Present Simple и Past Simple с глаголом действия добавьте do, does или did. Окончание -s или форма прошедшего времени у основного глагола исчезает. Глагол be сам встаёт перед подлежащим.'),
      U.example(['He went home. → [Did] he [go] home?', 'Он пошёл домой?']),
      U.example(['You are ready. → [Are] you ready?', 'Вы готовы?']),
      h('p', null, 'В специальном вопросе замените нужную деталь вопросительным словом. Дальше идёт порядок слов общего вопроса. Если спрашиваете о самом подлежащем, сохраняйте прямой порядок.'),
      U.example(['[When did] he leave?', 'Когда он ушёл?']),
      U.example(['[Who left] early?', 'Кто ушёл рано?']),
      h('p', null, 'V — начальная форма, V3 — третья форма глагола, V-ing — форма с окончанием -ing.'),
      EG.tenses.data.list.map(t => U.fold(t.name, [h('p', null, t.formula[2]), U.example(example(t))]))
    ]);
  }

  function hint(ex) {
    const t = EG.tenses.data.byId[ex.tense];
    return U.fold('Подсказка', [h('p', null, h('strong', null, t.name), ' · ', t.ru),
      h('p', null, ex.formula), h('p', null, ex.wh ? 'Часть ответа, о которой спрашиваете, в вопрос не включайте.' :
        (t.aspect === 'simple' && t.time !== 'future' ?
          'После do, does или did используйте начальную форму глагола без окончания -s или -ed.' :
          'Перенесите первый вспомогательный глагол перед подлежащим. Остальные части глагола оставьте после него.')),
      U.example(example(t, ex.wh))]);
  }

  function feedback(ex, user) {
    const actual = user.replace(/\?$/, '').split(' ');
    const target = ex.answer.slice(0, -1).split(' ');
    const i = target.findIndex((w, j) => w.toLowerCase() !== actual[j]?.toLowerCase());
    return h('div', { class: 'gr-analysis' },
      user && i !== -1 && actual[i] ? h('p', null, 'На месте «' + actual[i] + '» нужно «' + target[i] + '».') : null,
      h('p', null, h('strong', null, EG.tenses.data.byId[ex.tense].name), ' · ', ex.formula),
      h('p', null, ex.explain), U.speak(ex.answer));
  }

  G.questions = { forms, theory, hint, feedback, example };
})(window.EG);
