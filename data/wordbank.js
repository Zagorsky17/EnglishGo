/* data/wordbank.js — сборка слов для тренажёра «Словарный запас» (перевод с выбором из 4 вариантов, написание).
   Сами слова лежат по уровням в data/words/a1.js … c1.js (подключаются раньше этого файла) и добавляются в D.wordRows:
   ['A1', часть речи, 'english|перевод; english|перевод, синоним']. Часть речи: n — существительное, v — глагол,
   a — прилагательное, d — наречие или устойчивое выражение-наречие, x — служебное слово (предлог, союз, местоимение).
   Пояснение в скобках показывается, но при сравнении переводов не учитывается. Если два слова — синонимы, дайте им
   общий перевод: тогда они не попадут в варианты ответа друг к другу. */
(function (EG) {
  'use strict';

  var D = EG.data = EG.data || {};

  var POS = { n: 'сущ.', v: 'глаг.', a: 'прил.', d: 'нареч.', x: 'служ.' };
  var RAW = D.wordRows || [];

  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  /** Переводы без пояснений в скобках — для сравнения синонимов. */
  function senses(ru) {
    return ru.replace(/\([^)]*\)/g, '').split(',').map(function (s) { return s.trim().toLowerCase().replace(/ё/g, 'е'); }).filter(Boolean);
  }

  /** Основы длинных слов перевода («раздражённый» и «раздражающий» → «раздра»): однокоренные переводы
      почти всегда синонимы, такие слова тоже не должны становиться неверными вариантами друг для друга. */
  function stems(list) {
    var out = [];
    list.forEach(function (s) {
      s.split(/[\s-]+/).forEach(function (w) { if (w.length >= 7 && out.indexOf(w.slice(0, 6)) < 0) out.push(w.slice(0, 6)); });
    });
    return out;
  }

  var words = [], byId = Object.create(null), order = 0;
  function add(row) {
    row[2].split(';').forEach(function (pair) {
      var p = pair.split('|');
      if (p.length !== 2) return;
      var en = p[0].trim(), ru = p[1].trim();
      var id = slug(en);
      if (byId[id]) id += '-' + row[1];
      var sn = senses(ru);
      var w = { id: id, en: en, ru: ru, level: row[0], pos: row[1], order: order++, senses: sn, stems: stems(sn) };
      words.push(w);
      byId[id] = w;
    });
  }
  RAW.forEach(add);

  // rank — место слова внутри своей группы «уровень × часть речи» (0…1): новые слова идут
  // вперемешку по частям речи, но в порядке частотности внутри каждой части
  var groups = {};
  words.forEach(function (w) { (groups[w.level + w.pos] = groups[w.level + w.pos] || []).push(w); });
  Object.keys(groups).forEach(function (k) { groups[k].forEach(function (w, i, a) { w.rank = i / a.length; }); });

  // Номер ранее пройденного блока зависит от исходного уровня и порядка слов.
  words.forEach(w => { w.originalLevel = w.level; });
  const earlier = {
    A1: 'card library price problem town course choose enjoy order repeat stop turn mean let quiet sure better best only really else anything another around back off address neighbour message story song fruit soup sandwich waiter aunt uncle conversation teach introduce how-often',
    A2: 'difference event interview skill subject form partner practice vacation personal discuss imagine false offer trouble extra wake period birth boarding-pass get-back at-least as-well all-the-time on-time at-the-moment clue shadow',
    B1: 'chart symbol strategy enormous background appearance refer catch-up'
  };
  Object.keys(earlier).forEach(level => {
    earlier[level].split(' ').forEach(id => { byId[id].level = level; });
  });

  // Дополнения попадают в отдельные блоки, а в режиме «Учить все» доступны сразу.
  const start = words.length;
  [
    ['A1', 'x', 'a|неопределённый артикль перед согласным звуком; an|неопределённый артикль перед гласным звуком; the|определённый артикль; to|к, в (направление), частица перед глаголом; its|его, её (о предмете или животном); please|пожалуйста (при просьбе); thanks|спасибо; goodbye|до свидания; bye|пока (прощание); okay|хорошо, ладно; hey|эй, привет; oh|ой, о (удивление)'],
    ['A1', 'x', 'zero|ноль; thirteen|тринадцать; fourteen|четырнадцать; sixteen|шестнадцать; seventeen|семнадцать; eighteen|восемнадцать; nineteen|девятнадцать'],
    ['A1', 'n', 'parent|родитель; grandparent|бабушка или дедушка; boot|ботинок, сапог; shoe|туфля, ботинок; actress|актриса; dollar|доллар; euro|евро; cent|цент; metre|метр; kilometre|километр; mile|миля; dialogue|диалог; photograph|фотография; telephone|телефон; pool|бассейн; front|передняя часть; spelling|правописание; swimming|плавание; cooking|приготовление еды; reading|чтение; writing|письмо (навык); dancing|танцы'],
    ['A1', 'a', 'blonde|светловолосая; born|родившийся; final|последний, заключительный'],
    ['A1', 'd', 'a bit|немного, чуть-чуть; see you|увидимся; excuse me|извините (обращение); thank you|спасибо, благодарю; you are welcome|пожалуйста (ответ на благодарность)'],
    ['A2', 'n', 'feeling|чувство, ощущение; paragraph|абзац; section|раздел; reader|читатель; electricity|электричество; training|обучение, тренировка; van|фургон; sheet|лист, простыня; sock|носок (одежда); speaker|выступающий, динамик; bench|скамейка; pond|пруд; throat|горло; clinic|клиника; locker|запирающийся шкафчик; stall|торговый прилавок; booking|бронирование; checkout|касса, выезд из отеля; spare key|запасной ключ; ending|концовка; washing|стирка; driving|вождение; sailing|плавание под парусом; running|бег; sir|сэр, господин'],
    ['A2', 'v', 'pick|выбирать, срывать; get dressed|одеваться; take away|брать с собой (еду)'],
    ['A2', 'x', 'herself|сама, себя (она); himself|сам, себя (он); ourselves|сами, себя (мы); including|включая; wow|ух ты'],
    ['A2', 'd', 'by the way|кстати; once a week|раз в неделю; in a minute|через минуту'],
    ['B1', 'n', 'client|клиент, заказчик; heating|отопление; package|посылка, пакет; translation|перевод (на другой язык); total|общая сумма, итог; studio|студия; entry|вход, запись; base|основа, база; clause|часть сложного предложения, пункт договора; highway|шоссе; recording|запись (звука или видео); confirmation|подтверждение; gig|концерт, разовое выступление; choir|хор; service charge|плата за обслуживание'],
    ['B1', 'a', 'missing|пропавший, недостающий; fixed|фиксированный, неизменный; due|ожидаемый к сроку; spoken|устный, разговорный; written|письменный; relaxing|расслабляющий; expected|ожидаемый'],
    ['B1', 'v', 'be used to|быть привыкшим к'],
    ['B1', 'd', 'frequently|часто, регулярно'],
    ['B2', 'n', 'timeline|график, хронология; screening|показ фильма, проверка; session|занятие, сеанс; caption|подпись к изображению; clip|фрагмент записи; questionnaire|анкета; tag|ярлык, метка; scratch|царапина; trace|след; honesty|честность; terms|условия договора; layout|планировка, макет; rota|график дежурств; follow-up|последующая проверка; trial period|пробный период'],
    ['B2', 'a', 'slight|незначительный; unacceptable|неприемлемый; convinced|убеждённый; associated|связанный (с чем-либо); leading|ведущий, передовой'],
    ['B2', 'v', 'take into account|учитывать; draw a conclusion|делать вывод; meet a deadline|уложиться в срок'],
    ['B2', 'd', 'considerably|значительно; aside|в сторону; downtown|в центре города'],
    ['C1', 'n', 'wording|формулировка; respondent|участник опроса; attribution|указание авторства, приписывание; trade-off|компромисс между преимуществами и потерями; catalogue|каталог; donor|даритель, донор; migration|миграция; buffer|резерв, буфер; analytics|аналитика; margin of error|предел погрешности; conflict of interest|конфликт интересов; sample size|размер выборки'],
    ['C1', 'v', 'circulate|распространять, пускать в обращение; qualify a claim|уточнить границы утверждения; refrain from|воздерживаться от; call into question|ставить под сомнение; draw a distinction|проводить различие; shed light on|проливать свет на; account for|объяснять, составлять долю'],
    ['C1', 'd', 'in the absence of|при отсутствии; on balance|взвесив все доводы; with hindsight|оглядываясь назад; in its own right|сам по себе, по праву'],
    ['A1', 'n', 'tail|хвост; kite|воздушный змей; robot|робот'],
    ['A2', 'n', 'seed|семя; treasure|сокровище'],
    ['B1', 'n', 'sound effect|звуковой эффект; storyteller|рассказчик; plot twist|поворот сюжета'],
    ['B2', 'n', 'rooftop|крыша здания; digital detox|отдых от цифровых устройств; green space|зелёная зона; carbon footprint|углеродный след'],
    ['C1', 'n', 'anonymity|анонимность; counterargument|контраргумент; unintended consequence|непредвиденное последствие; vested interest|личная заинтересованность']
  ].forEach(add);
  words.slice(start).forEach((w, i) => { w.rank = i / (words.length - start); });

  D.words = words;
  D.wordsById = byId;
  D.wordPos = POS;
})(window.EG = window.EG || {});
