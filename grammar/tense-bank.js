/* Ситуации для тренировки времён. У каждой шесть вариантов в разных контекстах.
   В одной сессии встречается только один вариант каждой ситуации. */
(function (EG) {
  'use strict';

  // Подлежащее, V1 / V2 / V3, дополнение, перевод с тремя формами глагола.
  // Знак ? задаёт вопрос, минус — отрицание. Оба относятся ко всей строке.
  const results = [
    'Mia|open|opened|opened|the shop|Мия|открывает|открыла|откроет|магазин',
    'we|clean|cleaned|cleaned|the kitchen|мы|убираем|убрали|уберём|кухню',
    '?you|weigh|weighed|weighed|the cat|вы|взвешиваете|взвесили|взвесите|кота',
    'Sam|wash|washed|washed|his car|Сэм|моет|помыл|помоет|машину',
    '-they|check|checked|checked|the prices|они|проверяют|проверили|проверят|цены',
    'I|write|wrote|written|a short report|я|пишу|написал|напишу|короткий отчёт',
    '?she|send|sent|sent|the photos|она|отправляет|отправила|отправит|фотографии',
    'they|build|built|built|a new house|они|строят|построили|построят|новый дом',
    'he|take|took|taken|the dog for a walk|он|выводит|вывел|выведет|собаку на прогулку',
    'I|make|made|made|breakfast|я|готовлю|приготовил|приготовлю|завтрак',
    'Anna|pick|picked|picked|fresh flowers|Анна|собирает|собрала|соберёт|свежие цветы',
    '?you|book|booked|booked|a table|вы|бронируете|забронировали|забронируете|столик',
    'we|buy|bought|bought|fruit at the market|мы|покупаем|купили|купим|фрукты на рынке',
    '-Alex|call|called|called|the doctor|Алекс|звонит|позвонил|позвонит|врачу',
    'they|visit|visited|visited|their grandparents|они|навещают|навестили|навестят|бабушку и дедушку',
    '?he|change|changed|changed|the oil|он|меняет|заменил|заменит|масло',
    'Ben|check|checked|checked|the mail|Бен|проверяет|проверил|проверит|почту',
    '?they|choose|chose|chosen|a new song|они|выбирают|выбрали|выберут|новую песню',
    'I|put|put|put|the tools away|я|убираю|убрал|уберу|инструменты на место',
    'she|sell|sold|sold|all the cakes|она|продаёт|продала|продаст|все торты',
    'Leo|bring|brought|brought|the mail inside|Лео|заносит|занёс|занесёт|почту в дом',
    '-we|lock|locked|locked|the garage|мы|запираем|заперли|запрём|гараж',
    '?you|answer|answered|answered|all the emails|вы|отвечаете|ответили|ответите|на все письма',
    'we|plan|planned|planned|a family trip|мы|планируем|спланировали|спланируем|семейную поездку',
    'Nina|water|watered|watered|the plants|Нина|поливает|полила|польёт|растения',
    '?he|sweep|swept|swept|the floor|он|подметает|подмёл|подметёт|пол',
    'they|paint|painted|painted|road signs|они|красят|покрасили|покрасят|дорожные знаки',
    'she|bake|baked|baked|a cake|она|печёт|испекла|испечёт|торт',
    '-I|use|used|used|the printer|я|пользуюсь|воспользовался|воспользуюсь|принтером',
    'Dan|pack|packed|packed|his bag|Дэн|собирает|собрал|соберёт|сумку',
    'we|order|ordered|ordered|a pizza|мы|заказываем|заказали|закажем|пиццу',
    '?you|plant|planted|planted|tomatoes|вы|сажаете|посадили|посадите|помидоры',
    'I|take|took|taken|my medicine|я|принимаю|принял|приму|лекарство',
    'she|leave|left|left|a note for Max|она|оставляет|оставила|оставит|записку для Макса',
    '?they|print|printed|printed|the tickets|они|печатают|напечатали|напечатают|билеты',
    'Tom|close|closed|closed|the windows|Том|закрывает|закрыл|закроет|окна',
    'we|give|gave|given|a short talk|мы|выступаем|выступили|выступим|с коротким докладом',
    '?she|finish|finished|finished|her homework|она|заканчивает|закончила|закончит|домашнее задание',
    '-he|tell|told|told|his friends about it|он|рассказывает|рассказал|расскажет|об этом друзьям',
    'they|raise|raised|raised|money for the school|они|собирают|собрали|соберут|деньги для школы',
    'Kate|walk|walked|walked|five kilometres|Кейт|проходит|прошла|пройдёт|пять километров',
    'I|drink|drank|drunk|a glass of water|я|выпиваю|выпил|выпью|стакан воды',
    '?you|return|returned|returned|the books|вы|возвращаете|вернули|вернёте|книги',
    'he|cut|cut|cut|the grass|он|косит|скосил|скосит|траву',
    'we|invite|invited|invited|our neighbours|мы|приглашаем|пригласили|пригласим|соседей',
    '-she|share|shared|shared|the results|она|делится|поделилась|поделится|результатами',
    'Max|draw|drew|drawn|a map|Макс|рисует|нарисовал|нарисует|карту',
    '?they|organise|organised|organised|a concert|они|организуют|организовали|организуют|концерт',
    'she|collect|collected|collected|the keys|она|забирает|забрала|заберёт|ключи',
    '?you|charge|charged|charged|your phone|вы|заряжаете|зарядили|зарядите|телефон',
    'I|learn|learnt|learnt|five new words|я|учу|выучил|выучу|пять новых слов',
    'Lily|cook|cooked|cooked|dinner for the family|Лили|готовит|приготовила|приготовит|ужин для семьи',
    '-they|show|showed|shown|the film|они|показывают|показали|покажут|фильм',
    'we|find|found|found|a quiet place|мы|находим|нашли|найдём|тихое место',
    '?he|meet|met|met|the new students|он|встречает|встретил|встретит|новых учеников',
    'they|take|took|taken|a group photo|они|делают|сделали|сделают|групповое фото',
    'Jack|do|did|done|the shopping|Джек|делает|сделал|сделает|покупки',
    '?she|check|checked|checked|the timetable|она|проверяет|проверила|проверит|расписание',
    'we|eat|ate|eaten|lunch together|мы|обедаем|пообедали|пообедаем|вместе',
    '-I|watch|watched|watched|the news|я|смотрю|посмотрел|посмотрю|новости',
    'Eva|translate|translated|translated|a short story|Ева|переводит|перевела|переведёт|короткий рассказ',
    'I|save|saved|saved|a copy|я|сохраняю|сохранил|сохраню|копию',
    '?you|fill|filled|filled|the water bottles|вы|наполняете|наполнили|наполните|бутылки водой',
    'they|pick|picked|picked|apples in the garden|они|собирают|собрали|соберут|яблоки в саду',
    'he|run|ran|run|three kilometres|он|пробегает|пробежал|пробежит|три километра',
    'we|send|sent|sent|the orders|мы|отправляем|отправили|отправим|заказы',
    '?they|bring|brought|brought|enough chairs|они|приносят|принесли|принесут|достаточно стульев',
    'Grace|prepare|prepared|prepared|a new menu|Грейс|готовит|подготовила|подготовит|новое меню',
    'I|call|called|called|my parents|я|звоню|позвонил|позвоню|родителям',
    '-he|turn|turned|turned|the lights off|он|выключает|выключил|выключит|свет',
    'she|put|put|put|the children to bed|она|укладывает|уложила|уложит|детей спать',
    '?you|choose|chose|chosen|the team leader|вы|выбираете|выбрали|выберете|капитана команды',
    'they|take|took|taken|the rubbish out|они|выносят|вынесли|вынесут|мусор',
    'Luke|fix|fixed|fixed|the bikes|Люк|чинит|починил|починит|велосипеды',
    'I|write|wrote|written|a letter to my aunt|я|пишу|написал|напишу|письмо тёте',
    '?we|cover|covered|covered|all the topics|мы|проходим|прошли|пройдём|все темы',
    'she|post|posted|posted|a new photo|она|публикует|опубликовала|опубликует|новое фото',
    'they|sign|signed|signed|the papers|они|подписывают|подписали|подпишут|документы',
    'we|make|made|made|a list of goals|мы|составляем|составили|составим|список целей',
    '?he|visit|visited|visited|the museum|он|посещает|посетил|посетит|музей'
  ];

  // Процессы. Длительность подобрана под действие, от минут до нескольких лет.
  const activities = [
    'Tom|waiting for the bus|Том|ждёт|ждал|будет ждать|автобус|ten minutes|десять минут',
    'I|reading a book|я|читаю|читал|буду читать|книгу|an hour|час',
    '?you|working from home|вы|работаете|работали|будете работать|из дома|six months|полгода',
    'they|playing tennis|они|играют|играли|будут играть|в теннис|two hours|два часа',
    'she|making soup|она|готовит|готовила|будет готовить|суп|half an hour|полчаса',
    'we|staying with friends|мы|живём|жили|будем жить|у друзей|a week|неделю',
    '?he|talking to the manager|он|разговаривает|разговаривал|будет разговаривать|с управляющим|twenty minutes|двадцать минут',
    'Lisa|studying French|Лиза|изучает|изучала|будет изучать|французский|a year|год',
    'we|driving through the mountains|мы|едем|ехали|будем ехать|через горы|three hours|три часа',
    'he|washing the dishes|он|моет|мыл|будет мыть|посуду|fifteen minutes|пятнадцать минут',
    'Liam|working at a hotel|Лиам|работает|работал|будет работать|в отеле|two years|два года',
    '?they|watching a film|они|смотрят|смотрели|будут смотреть|фильм|an hour|час',
    'I|writing an email|я|пишу|писал|буду писать|письмо|ten minutes|десять минут',
    'she|taking guitar lessons|она|берёт|брала|будет брать|уроки игры на гитаре|a month|месяц',
    'they|painting the kitchen|они|красят|красили|будут красить|кухню|two hours|два часа',
    'we|looking for a flat|мы|ищем|искали|будем искать|квартиру|three weeks|три недели',
    'Ben|playing the piano|Бен|играет|играл|будет играть|на пианино|half an hour|полчаса',
    '?you|waiting for a taxi|вы|ждёте|ждали|будете ждать|такси|twenty minutes|двадцать минут',
    'I|learning to drive|я|учусь|учился|буду учиться|водить машину|two months|два месяца',
    'Nora|walking in the park|Нора|гуляет|гуляла|будет гулять|в парке|an hour|час',
    'we|having lunch|мы|обедаем|обедали|будем обедать||half an hour|полчаса',
    '?she|teaching at this school|она|преподаёт|преподавала|будет преподавать|в этой школе|five years|пять лет',
    'they|cleaning the beach|они|убирают|убирали|будут убирать|пляж|two hours|два часа',
    'he|training for a race|он|готовится|готовился|будет готовиться|к забегу|four months|четыре месяца',
    'she|swimming in the pool|она|плавает|плавала|будет плавать|в бассейне|twenty minutes|двадцать минут',
    'we|standing in line|мы|стоим|стояли|будем стоять|в очереди|half an hour|полчаса',
    'they|living near the sea|они|живут|жили|будут жить|у моря|three years|три года',
    'I|cooking dinner|я|готовлю|готовил|буду готовить|ужин|an hour|час',
    '?he|fixing the sink|он|чинит|чинил|будет чинить|раковину|two hours|два часа',
    'Kate|working on a new book|Кейт|работает|работала|будет работать|над новой книгой|a year|год',
    'he|listening to music|он|слушает|слушал|будет слушать|музыку|an hour|час',
    'they|building a bridge|они|строят|строили|будут строить|мост|six months|полгода',
    '?you|riding your bike|вы|едете|ехали|будете ехать|на велосипеде|an hour|час',
    'Amy|feeding the baby|Эми|кормит|кормила|будет кормить|малыша|ten minutes|десять минут',
    'we|running a small café|мы|управляем|управляли|будем управлять|небольшим кафе|two years|два года',
    'she|drawing a picture|она|рисует|рисовала|будет рисовать|картину|forty minutes|сорок минут',
    'they|practising a new song|они|репетируют|репетировали|будут репетировать|новую песню|half an hour|полчаса',
    '?they|travelling around Europe|они|путешествуют|путешествовали|будут путешествовать|по Европе|a month|месяц',
    'I|sorting old photos|я|разбираю|разбирал|буду разбирать|старые фотографии|an hour|час',
    'Ella|taking a cooking course|Элла|проходит|проходила|будет проходить|кулинарные курсы|six weeks|шесть недель',
    'Jack|playing football|Джек|играет|играл|будет играть|в футбол|an hour|час',
    'you|talking on the phone|вы|говорите|говорили|будете говорить|по телефону|ten minutes|десять минут',
    '?he|working nights|он|работает|работал|будет работать|по ночам|a month|месяц',
    'we|hiking in the hills|мы|идём|шли|будем идти|по холмам|four hours|четыре часа',
    'she|packing her suitcase|она|собирает|собирала|будет собирать|чемодан|twenty minutes|двадцать минут',
    'he|saving up for a car|он|копит|копил|будет копить|на машину|a year|год',
    '?you|looking for your glasses|вы|ищете|искали|будете искать|очки|fifteen minutes|пятнадцать минут',
    'I|studying at this college|я|учусь|учился|буду учиться|в этом колледже|two years|два года',
    'they|playing cards|они|играют|играли|будут играть|в карты|two hours|два часа',
    'we|sitting by the lake|мы|сидим|сидели|будем сидеть|у озера|an hour|час',
    'Olivia|learning to skate|Оливия|учится|училась|будет учиться|кататься на коньках|a month|месяц',
    '?she|baking bread|она|печёт|пекла|будет печь|хлеб|half an hour|полчаса',
    'I|helping my brother|я|помогаю|помогал|буду помогать|брату|two hours|два часа',
    'they|repairing the road|они|ремонтируют|ремонтировали|будут ремонтировать|дорогу|three weeks|три недели',
    'Noah|running in the park|Ноа|бегает|бегал|будет бегать|в парке|twenty minutes|двадцать минут',
    '?you|renting this house|вы|снимаете|снимали|будете снимать|этот дом|a year|год',
    'I|working in the garden|я|работаю|работал|буду работать|в саду|an hour|час',
    'they|singing together|они|поют|пели|будут петь|вместе|half an hour|полчаса',
    'he|living with his uncle|он|живёт|жил|будет жить|у дяди|two months|два месяца',
    'Sara|doing her homework|Сара|делает|делала|будет делать|домашнее задание|an hour|час',
    '?they|dancing on stage|они|танцуют|танцевали|будут танцевать|на сцене|ten minutes|десять минут',
    'we|preparing for the show|мы|готовимся|готовились|будем готовиться|к представлению|a month|месяц',
    'she|working on the puzzle|она|собирает|собирала|будет собирать|пазл|two hours|два часа',
    'Ben|coaching the team|Бен|тренирует|тренировал|будет тренировать|команду|three years|три года',
    'we|watching the birds|мы|наблюдаем|наблюдали|будем наблюдать|за птицами|half an hour|полчаса',
    '?he|waiting outside|он|ждёт|ждал|будет ждать|на улице|ten minutes|десять минут',
    'I|writing a travel blog|я|веду|вёл|буду вести|блог о путешествиях|a year|год',
    'Maya|practising her speech|Майя|репетирует|репетировала|будет репетировать|речь|twenty minutes|двадцать минут',
    'he|reading the newspaper|он|читает|читал|будет читать|газету|half an hour|полчаса',
    'they|staying at a campsite|они|живут|жили|будут жить|в кемпинге|a week|неделю',
    '?she|looking after the children|она|присматривает|присматривала|будет присматривать|за детьми|three hours|три часа',
    'we|planning our wedding|мы|планируем|планировали|будем планировать|свадьбу|six months|полгода',
    'they|fishing on the river|они|рыбачат|рыбачили|будут рыбачить|на реке|two hours|два часа',
    'she|walking the dog|она|гуляет|гуляла|будет гулять|с собакой|twenty minutes|двадцать минут',
    'we|working together|мы|работаем|работали|будем работать|вместе|five years|пять лет',
    '?you|fixing the computer|вы|чините|чинили|будете чинить|компьютер|an hour|час',
    'Hugo|taking photos|Хьюго|фотографирует|фотографировал|будет фотографировать||half an hour|полчаса',
    'she|studying for her exams|она|готовится|готовилась|будет готовиться|к экзаменам|a month|месяц',
    'I|painting the walls|я|крашу|красил|буду красить|стены|three hours|три часа',
    'they|learning English|они|учат|учили|будут учить|английский|two years|два года'
  ];

  function upper(word) { return word[0].toUpperCase() + word.slice(1); }
  function sentence(words) { return words.filter(Boolean).join(' '); }

  function build(formation) {
    // Здесь и далее задание относится только к выделенной части, даже если в предложении два глагола.
    const bank = formation ? [] : EG.gtoday.data.items.filter(it => it.kind === 'sentence').map(it => ({
      scene: it.id, tense: it.tense, text: it.en, ru: it.ru, explain: it.why
    }));

    function scene(subject, who, verbKey, simple = {}) {
      const question = formation || subject.startsWith('?'), negative = !formation && subject.startsWith('-');
      const name = subject.replace(/^[?-]/, '');
      const third = !['I', 'you', 'we', 'they'].includes(name);
      const key = name + ' ' + verbKey;
      function add(tense, aux, verb, object, when, ruVerb, ruObject, ruWhen, why) {
        const end = question ? '?' : '.';
        const form = question ? sentence([upper(aux), name, verb]) :
          sentence([negative ? (aux === 'will' ? "won't" : aux + "n't") : aux, verb]);
        const text = sentence([!question && upper(name), '[' + form + ']', object, when]) + end;
        const deadline = /^(past|future)-perfect/.test(tense);
        const ru = upper(sentence([deadline && ruWhen, who,
          negative && (tense === 'present-perfect' ? 'ещё не' : 'не'), ruVerb, ruObject,
          !deadline && ruWhen]).replace(' когда ', ', когда ')) + end;
        if (formation) {
          const whRu = sentence([who, ruVerb, ruObject.replace(/(^| )уже .*/, ''), deadline && ruWhen]) + '?';
          EG.grammar.questions.forms(bank, key, tense, name, aux, verb, object, when, ru, simple, whRu);
        } else bank.push({ scene: key, tense, text, ru, explain: why });
      }
      return { add, third, name, question, negative };
    }

    results.forEach((row, i) => {
      const [subject, base, past, participle, object, who, presentRu, pastRu, futureRu, objRu] = row.split('|');
      const simple = { 'past-simple': past };
      const { add, third, question, negative } = scene(subject, who, base + ' ' + object, simple);
      const needsAux = question || negative;
      const thirdForm = /[^aeiou]y$/.test(base) ? base.slice(0, -1) + 'ies' :
        base + (/(s|x|z|ch|sh|o)$/.test(base) ? 'es' : 's');
      simple['present-simple'] = third ? thirdForm : base;
      const [routine, routineRu] = [
        ['every morning', 'каждое утро'], ['at weekends', 'по выходным'], ['every week', 'каждую неделю'],
        ['on Saturdays', 'по субботам'], ['on Fridays', 'по пятницам'], ['on Mondays', 'по понедельникам'],
        ['on Sundays', 'по воскресеньям'], ['every year', 'каждый год']
      ][i % 8];
      const [then, thenRu, later, laterRu] = [
        ['yesterday', 'вчера', 'tomorrow', 'завтра'], ['last Friday', 'в прошлую пятницу', 'next Friday', 'в следующую пятницу'],
        ['two days ago', 'два дня назад', 'tomorrow', 'завтра'], ['last week', 'на прошлой неделе', 'next week', 'на следующей неделе'],
        ['last Monday', 'в прошлый понедельник', 'this weekend', 'в эти выходные'], ['last night', 'вчера вечером', 'tonight', 'сегодня вечером'],
        ['last Sunday', 'в прошлое воскресенье', 'next Sunday', 'в следующее воскресенье'], ['last year', 'в прошлом году', 'next year', 'в следующем году']
      ][i % 8];
      const [before, beforeRu, by, byRu] = [
        ['by noon yesterday', 'вчера к полудню', 'by noon tomorrow', 'завтра к полудню'],
        ['by that afternoon', 'к середине того дня', 'by tomorrow afternoon', 'к завтрашнему дню'],
        ['by then', 'к тому моменту', 'by tomorrow', 'к завтрашнему дню'],
        ['by yesterday evening', 'вчера к вечеру', 'by Friday', 'к пятнице'],
        ['by the end of the day', 'к концу дня', 'by the end of the day', 'к концу дня'],
        ['by that night', 'к той ночи', 'by tonight', 'к сегодняшнему вечеру'],
        ['by that evening', 'к тому вечеру', 'by tomorrow evening', 'к завтрашнему вечеру'],
        ['by last summer', 'к прошлому лету', 'by next summer', 'к следующему лету']
      ][i % 8];
      add('present-simple', needsAux ? (third ? 'does' : 'do') : '', needsAux || !third ? base : thirdForm,
        object, routine, presentRu, objRu, routineRu, 'Оборот «' + routine + '» показывает, как часто это бывает. Речь о привычке или распорядке.');
      add('past-simple', needsAux ? 'did' : '', needsAux ? base : past, object, then, pastRu, objRu, thenRu,
        '«' + then + '» указывает на конкретный период в прошлом. Сообщаем о событии в этот период.');
      add('future-simple', 'will', base, object, later, futureRu, objRu, laterRu,
        'Речь о будущем действии (' + later + '). С «' + (negative ? "won't" : 'will') + '» используется начальная форма «' + base + '».');
      const marker = needsAux ? '' : i % 2 ? 'just ' : 'already ';
      add('present-perfect', third ? 'has' : 'have', marker + participle, object, needsAux && !formation ? 'yet' : '',
        (negative ? '' : marker === 'just ' ? 'только что ' : 'уже ') + pastRu, objRu, '',
        'Важен результат к настоящему моменту. ' + (needsAux ? 'Слово yet в вопросе означает «уже», в отрицании — «ещё не».' :
          marker === 'just ' ? 'Слово just означает «только что».' : 'Слово already означает «уже».'));
      add('past-perfect', 'had', participle, object, before, pastRu, objRu, beforeRu,
        '«' + before + '» задаёт момент в прошлом. Важно, было ли действие выполнено к этому моменту.');
      add('future-perfect', 'will', 'have ' + participle, object, by, futureRu, objRu, byRu,
        '«' + by + '» задаёт срок в будущем. Важно, будет ли результат к этому сроку.');
    });

    activities.forEach((row, i) => {
      const [subject, action, who, presentRu, pastRu, futureRu, objRu, duration, durationRu] = row.split('|');
      const { add, name, third } = scene(subject, who, action);
      const [ing, ...rest] = action.split(' ');
      const object = rest.join(' ');
      const long = /week|month|year/.test(duration);
      const [now, nowRu, then, thenRu, later, laterRu, before, beforeRu, by, byRu] = long ? [
        'at the moment', 'сейчас', 'this time last year', 'в это время в прошлом году',
        'this time next year', 'в это время в следующем году', 'by last May', 'к маю прошлого года', 'by next May', 'к маю следующего года'
      ] : [
        ['right now', 'прямо сейчас', 'at six yesterday', 'вчера в шесть', 'at six tomorrow', 'завтра в шесть',
          'by six yesterday', 'вчера к шести', 'by six tomorrow', 'завтра к шести'],
        ['at the moment', 'сейчас', 'when the phone rang', 'когда зазвонил телефон', 'this time tomorrow', 'завтра в это время',
          'by then', 'к тому моменту', 'by then', 'к тому моменту'],
        ['now', 'сейчас', 'at that moment', 'в тот момент', 'at ten tomorrow', 'завтра в десять',
          'by ten yesterday', 'вчера к десяти', 'by ten tomorrow', 'завтра к десяти'],
        ['right now', 'прямо сейчас', 'at noon yesterday', 'вчера в полдень', 'at noon tomorrow', 'завтра в полдень',
          'by noon yesterday', 'вчера к полудню', 'by noon tomorrow', 'завтра к полудню']
      ][i % 4];
      add('present-continuous', name === 'I' ? 'am' : third ? 'is' : 'are', ing, object, now,
        presentRu, objRu, nowRu, long ? 'Это временная ситуация в текущий период.' : 'Действие происходит прямо в момент речи.');
      add('past-continuous', name === 'I' || third ? 'was' : 'were', ing, object, then, pastRu, objRu, thenRu,
        'В указанный момент в прошлом (' + then + ') действие ещё шло.');
      add('future-continuous', 'will', 'be ' + ing, object, later, futureRu, objRu, laterRu,
        'Представьте момент в будущем (' + later + '). В этот момент действие будет в процессе.');
      const span = 'for ' + duration;
      const length = '«' + span + '» показывает длительность действия';
      add('present-perfect-continuous', third ? 'has' : 'have', 'been ' + ing, object, span, presentRu, objRu,
        'уже ' + durationRu, length + ' к настоящему моменту. Поэтому в переводе часто используется настоящее время.');
      add('past-perfect-continuous', 'had', 'been ' + ing, object, span + ' ' + before, pastRu, sentence([objRu, 'уже', durationRu]),
        beforeRu, 'Действие началось раньше и длилось ' + durationRu + ' к моменту в прошлом (' + before + ').');
      add('future-perfect-continuous', 'will', 'have been ' + ing, object, span + ' ' + by, futureRu, sentence([objRu, 'уже', durationRu]),
        byRu, 'К моменту в будущем (' + by + ') действие будет длиться уже ' + durationRu + '.');
    });
    return bank;
  }

  EG.grammar.tenseBank = build;
})(window.EG);
