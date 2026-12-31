/* data/dialogues-more.js — дополнительные диалоги и сценарии «Разговор» всех уровней.
   Формат тот же, что в data/dialogues.js; файл подключается сразу после него и дополняет списки и индексы. */
(function (EG) {
  'use strict';

  var D = EG.data = EG.data || {};

  function O(q, en, ru, fb, next, reply, replyRu) {
    var o = { q: q, en: en, ru: ru, fb: fb || '', next: next };
    if (reply) { o.reply = reply; o.replyRu = replyRu || ''; }
    return o;
  }
  function A(t, n, note) { return { t: t, n: n, note: note || '' }; }
  function X(t, issues, note) { return { t: t, issues: issues, note: note }; }

  var dialogues = [
    /* ---------------- A1 ---------------- */
    {
      id: 'd-bakery', topic: 'cafe', level: 'A1', title: 'В пекарне', partner: 'Baker', scenario: 's-bakery',
      setting: 'You are buying bread and something sweet in a small bakery.', settingRu: 'Вы покупаете хлеб и что-нибудь сладкое в маленькой пекарне.',
      learn: ["I'll have", 'How much is this?', "That's it, thanks.", 'Can I pay by card?'],
      start: 'a',
      nodes: {
        a: { npc: 'Good morning! What would you like?', ru: 'Доброе утро! Что желаете?', options: [
          O('best', "Morning! I'll have a loaf of brown bread, please.", 'Доброе утро! Мне буханку чёрного хлеба, пожалуйста.', 'Отлично: I\'ll have… + please — естественный заказ.', 'b'),
          O('ok', 'I want brown bread.', 'Я хочу чёрный хлеб.', 'Понятно, но I want звучит резковато. Лучше I\'ll have… / Can I get…', 'b'),
          O('wrong', 'Bread. Brown.', 'Хлеб. Чёрный.', 'Слишком отрывисто — похоже на приказ. Скажите полным предложением с please.', 'b', 'Brown bread? Sure…', 'Чёрный хлеб? Конечно…')] },
        b: { npc: 'Here you are. Anything else?', ru: 'Пожалуйста. Что-нибудь ещё?', options: [
          O('best', 'Yes, how much are the cinnamon rolls?', 'Да, сколько стоят булочки с корицей?', 'Хорошо: how much are… — для множественного числа.', 'c'),
          O('ok', 'What is the price of the rolls?', 'Какая цена у булочек?', 'Правильно, но How much are…? звучит естественнее.', 'c'),
          O('awkward', 'How much cost the rolls?', 'Сколько стоят булочки?', 'Ошибка порядка слов: How much do the rolls cost? / How much are the rolls?', 'c')] },
        c: { npc: "They're two pounds each, or five for eight pounds.", ru: "Два фунта за штуку или пять за восемь фунтов.", options: [
          O('best', "Great, I'll take five, then.", 'Отлично, тогда возьму пять.', 'Естественно: then — «тогда, в таком случае».', 'd'),
          O('ok', 'Okay. Five, please.', 'Хорошо. Пять, пожалуйста.', 'Хорошо и вежливо.', 'd'),
          O('awkward', 'I take five.', 'Я беру пять.', 'Решение в момент разговора — I\'ll take…', 'd')] },
        d: { npc: 'Lovely. Is that everything?', ru: 'Прекрасно. Это всё?', options: [
          O('best', "That's it, thanks. Can I pay by card?", 'Это всё, спасибо. Можно картой?', 'Отлично: That\'s it — «это всё» + вопрос об оплате.', 'end'),
          O('ok', 'Yes, everything.', 'Да, всё.', 'Понятно, но That\'s it, thanks — привычнее.', 'end'),
          O('wrong', 'Yes, it is all of me.', 'Да, это всё от меня.', 'Так не говорят. That\'s it / That\'s all, thanks.', 'end', 'Er… okay, that\'s everything then.', 'Э… хорошо, значит, всё.')] },
        end: { npc: "That's nine pounds fifty. You can tap your card here. Have a nice day!", ru: "С вас девять фунтов пятьдесят пенсов. Карту можно приложить здесь. Хорошего дня!", end: true }
      }
    },
    {
      id: 'd-bus', topic: 'city', level: 'A1', title: 'Билет на автобус', partner: 'Bus driver', scenario: 's-day-ticket',
      setting: 'You get on a bus in Dublin and want to go to the city centre.', settingRu: 'Вы садитесь в автобус в Дублине и хотите доехать до центра.',
      learn: ['Does this train stop at', 'How much is this?', 'get off', 'Is it far from here?'],
      start: 'a',
      nodes: {
        a: { npc: 'Morning! Where are you going?', ru: 'Доброе утро! Куда едете?', options: [
          O('best', 'Hi! Does this bus stop at the city centre?', 'Здравствуйте! Этот автобус останавливается в центре?', 'Идеально: Does this bus stop at…?', 'b'),
          O('ok', 'City centre, please.', 'В центр, пожалуйста.', 'Коротко и понятно — так тоже говорят.', 'b'),
          O('wrong', 'I go centre.', 'Я еду центр.', 'Не хватает предлога и артикля: to the city centre.', 'b', 'The city centre? Yes, we go there.', 'В центр? Да, едем туда.')] },
        b: { npc: 'Yes, it does. A single or a return?', ru: 'Да. В одну сторону или туда и обратно?', options: [
          O('best', 'A single, please. How much is it?', 'В одну сторону, пожалуйста. Сколько стоит?', 'Отлично: single — в одну сторону, return — туда-обратно (брит.).', 'c'),
          O('ok', 'One way, please.', 'В одну сторону, пожалуйста.', 'Понятно; в Великобритании чаще говорят a single.', 'c'),
          O('awkward', 'A single man.', 'Одинокий мужчина.', 'Смешная ошибка: a single man — «холостяк». Нужно: A single ticket, please.', 'c', 'Ha! You mean a single ticket?', 'Ха! Вы имеете в виду билет в одну сторону?')] },
        c: { npc: "It's two euros forty. You can tap your card here.", ru: 'Два евро сорок. Можно приложить карту здесь.', options: [
          O('best', 'Thanks. Could you tell me when to get off?', 'Спасибо. Не подскажете, когда мне выходить?', 'Отлично: вежливая просьба Could you tell me…', 'd'),
          O('ok', 'Where do I get off?', 'Где мне выходить?', 'Хорошо и понятно.', 'd'),
          O('awkward', 'Say me the stop.', 'Скажите мне остановку.', 'say me — ошибка. Tell me / Could you tell me…', 'd')] },
        d: { npc: "I'll let you know. It's the fifth stop, next to the big bridge.", ru: "Я вам подскажу. Это пятая остановка, у большого моста.", options: [
          O('best', 'The fifth stop, next to the bridge. Thank you!', 'Пятая, у моста. Спасибо!', 'Отлично: повторить информацию — хорошая привычка.', 'end'),
          O('ok', 'Okay, thanks.', 'Хорошо, спасибо.', 'Нормально.', 'end'),
          O('awkward', 'Why the fifth?', 'Почему пятая?', 'Странный вопрос — водитель просто подсказал остановку.', 'end', 'Er… because that is where the centre is!', 'Э… потому что там центр!')] },
        end: { npc: 'No problem. Take a seat!', ru: 'Не за что. Садитесь!', end: true }
      }
    },
    {
      id: 'd-classmate', topic: 'greetings', level: 'A1', title: 'Новая одногруппница', partner: 'Yuki', scenario: 's-first-day',
      setting: 'It is the first lesson of an English course. The student next to you starts talking.', settingRu: 'Первое занятие на курсах английского. С вами заговаривает соседка.',
      learn: ['Nice to meet you.', 'Where are you from?', 'What do you do?', 'See you later!'],
      start: 'a',
      nodes: {
        a: { npc: "Hi! Is this seat free? I'm Yuki.", ru: 'Привет! Это место свободно? Я Юки.', options: [
          O('best', "Sure, sit down! I'm Ivan. Nice to meet you.", 'Конечно, садись! Я Иван. Приятно познакомиться.', 'Отлично: ответили на вопрос, представились, Nice to meet you.', 'b'),
          O('ok', 'Yes. My name is Ivan.', 'Да. Меня зовут Иван.', 'Правильно, но суховато. Добавьте Nice to meet you.', 'b'),
          O('wrong', 'Yes, free. Sit.', 'Да, свободно. Сиди.', 'Звучит как команда. Sure, sit down! — дружелюбнее.', 'b', 'Oh… thanks.', 'Ой… спасибо.')] },
        b: { npc: "Nice to meet you! Where are you from?", ru: "Приятно познакомиться! Откуда вы?", options: [
          O('best', "I'm from Novosibirsk, in Russia. What about you?", 'Я из Новосибирска, в России. А ты?', 'Отлично: ответ + встречный вопрос.', 'c'),
          O('ok', 'From Russia.', 'Из России.', 'Понятно, но односложно. Задайте вопрос в ответ.', 'c'),
          O('awkward', 'I am from the Russia.', 'Я из России.', 'Без артикля: from Russia.', 'c')] },
        c: { npc: "I'm from Osaka, in Japan. I work in a hotel. What do you do?", ru: 'Я из Осаки, в Японии. Работаю в отеле. А кем ты работаешь?', options: [
          O('best', "I'm an engineer. I need English for my job.", 'Я инженер. Мне нужен английский для работы.', 'Отлично: I\'m an + профессия (an — перед гласным звуком).', 'd'),
          O('ok', 'I work as engineer.', 'Я работаю инженером.', 'Почти: нужен артикль — as an engineer.', 'd'),
          O('wrong', 'I am engineer man.', 'Я инженер-мужчина.', 'Так не говорят. I\'m an engineer.', 'd', 'Oh, an engineer? Cool!', 'А, инженер? Круто!')] },
        d: { npc: 'Cool! Oh, the teacher is here. Talk later?', ru: 'Круто! О, учитель пришёл. Поговорим потом?', options: [
          O('best', 'Sure! See you after class.', 'Конечно! Увидимся после занятия.', 'Естественное дружеское завершение.', 'end'),
          O('ok', 'Yes. Bye.', 'Да. Пока.', 'Понятно, но можно теплее: See you later!', 'end'),
          O('awkward', 'Goodbye, Yuki. Have a nice life.', 'До свидания, Юки. Хорошей жизни.', 'Звучит так, будто вы прощаетесь навсегда!', 'end', 'Ha-ha, we will see each other in an hour!', 'Ха-ха, мы увидимся через час!')] },
        end: { npc: 'See you!', ru: 'Увидимся!', end: true }
      }
    },
    {
      id: 'd-weather', topic: 'smalltalk', level: 'A1', title: 'Разговор о погоде', partner: 'Neighbour',
      setting: 'You meet your neighbour at the bus stop on a cold morning.', settingRu: 'Холодным утром вы встречаете соседку на остановке.',
      learn: ["It's freezing!", 'Crazy weather, huh?', 'How was your weekend?', 'Me neither.'],
      start: 'a',
      nodes: {
        a: { npc: "Morning! It's so cold today, isn't it?", ru: 'Доброе утро! Сегодня так холодно, правда?', options: [
          O('best', "Morning! Yes, it's freezing!", 'Доброе утро! Да, просто мороз!', 'Отлично: согласились и добавили эмоцию.', 'b'),
          O('ok', 'Yes, it is cold.', 'Да, холодно.', 'Правильно, но немного сухо.', 'b'),
          O('awkward', 'I have cold.', 'У меня холод.', 'I have a cold — «я простужен». Про погоду: It\'s cold.', 'b', "Oh, I hope you feel better soon.", "Ой, надеюсь, вы скоро поправитесь.")] },
        b: { npc: 'Yesterday it was sunny and warm. Crazy weather, huh?', ru: 'Вчера было солнечно и тепло. Безумная погода, да?', options: [
          O('best', 'I know! I never know what to wear.', 'Точно! Никогда не знаю, что надеть.', 'I know! — «вот именно!». Хорошее продолжение разговора.', 'c'),
          O('ok', 'Yes, crazy.', 'Да, безумная.', 'Нормально, но коротко.', 'c'),
          O('awkward', 'The weather is not crazy, it is weather.', 'Погода не безумная, это погода.', 'Слишком буквально: crazy weather — просто «странная, переменчивая погода».', 'c')] },
        c: { npc: "I never know whether to bring a coat. How was your weekend?", ru: "Никогда не знаю, брать ли пальто. Как прошли выходные?", options: [
          O('best', 'It was great, thanks! I went to the mountains. How about yours?', 'Отлично, спасибо! Ездил в горы. А твои?', 'Отлично: ответ + деталь + встречный вопрос.', 'd'),
          O('ok', 'Good, thank you.', 'Хорошо, спасибо.', 'Вежливо, но разговор может закончиться. Добавьте деталь.', 'd'),
          O('wrong', 'It is Monday.', 'Сегодня понедельник.', 'Это не ответ на вопрос о выходных.', 'd', 'Er, yes… it is.', 'Э, да… понедельник.')] },
        d: { npc: "I had a quiet weekend. I stayed home and watched films. Oh, here's our bus!", ru: "У меня выходные прошли спокойно. Я был дома, смотрел фильмы. О, вот и наш автобус!", options: [
          O('best', 'Sounds nice and relaxing. Finally, the bus!', 'Звучит уютно. Наконец-то автобус!', 'Отлично: реакция на рассказ собеседника.', 'end'),
          O('ok', 'Okay. The bus.', 'Хорошо. Автобус.', 'Понятно, но реакция на её рассказ сделала бы беседу теплее.', 'end'),
          O('awkward', 'Films are boring.', 'Фильмы скучные.', 'Невежливо оценивать чужой отдых.', 'end', 'Oh… well, I liked them.', 'Ох… ну, мне понравились.')] },
        end: { npc: 'Finally! Let\'s get on — it\'s warm inside.', ru: 'Наконец-то! Садимся — внутри тепло.', end: true }
      }
    },

    /* ---------------- A2 ---------------- */
    {
      id: 'd-cinema', topic: 'plans', level: 'A2', title: 'Поход в кино', partner: 'Chris', scenario: 's-cinema',
      setting: 'Your friend Chris calls to invite you to the cinema.', settingRu: 'Друг Крис звонит и зовёт вас в кино.',
      learn: ['Are you free', 'What time works for you?', 'Sounds good!', 'Let me know.'],
      start: 'a',
      nodes: {
        a: { npc: 'Hey! Are you free on Friday evening? There is a new comedy at the cinema.', ru: 'Привет! Ты свободен в пятницу вечером? В кино новая комедия.', options: [
          O('best', 'Hey! Yes, I think so. What time does it start?', 'Привет! Да, вроде бы. Во сколько начало?', 'Отлично: согласие + уточняющий вопрос.', 'b'),
          O('ok', 'Yes, I am free.', 'Да, я свободен.', 'Правильно, но можно сразу спросить детали.', 'b'),
          O('awkward', 'Yes, I am free on Friday evening at the cinema.', 'Да, я свободен в пятницу вечером в кино.', 'Повторять весь вопрос не нужно — звучит неестественно.', 'b')] },
        b: { npc: "There's a show at seven and one at nine thirty.", ru: 'Есть сеанс в семь и в девять тридцать.', options: [
          O('best', "Seven is better for me — I have to get up early on Saturday.", 'Мне лучше в семь — в субботу рано вставать.', 'Отлично: выбор + причина.', 'c'),
          O('ok', 'Seven, please.', 'В семь, пожалуйста.', 'Понятно; please здесь лишнее — это же друг, а не касса.', 'c'),
          O('awkward', 'I want the early one because the late is late.', 'Хочу ранний, потому что поздний — поздно.', 'Нелогичное объяснение. Seven works better for me.', 'c')] },
        c: { npc: 'Cool. Should I buy the tickets online?', ru: 'Круто. Мне купить билеты онлайн?', options: [
          O('best', "Yes, please! I'll pay you back on Friday.", 'Да, пожалуйста! Верну деньги в пятницу.', 'pay back — вернуть деньги. Вежливо и честно.', 'd'),
          O('ok', 'Okay, thanks.', 'Хорошо, спасибо.', 'Нормально, но хорошо бы предложить вернуть деньги.', 'd'),
          O('wrong', 'Yes, and you pay.', 'Да, и ты платишь.', 'Звучит как требование. Предложите заплатить за себя.', 'd', 'Er… okay, you can pay me later.', 'Э… ладно, потом отдашь.')] },
        d: { npc: 'No problem. Let\'s meet at the entrance at quarter to seven?', ru: 'Без проблем. Встретимся у входа без четверти семь?', options: [
          O('best', 'Sounds good! See you there.', 'Отлично! Увидимся там.', 'Идеальное подтверждение встречи.', 'end'),
          O('ok', 'Okay, 6:45.', 'Хорошо, 6:45.', 'Понятно и коротко.', 'end'),
          O('awkward', 'What is quarter?', 'Что такое четверть?', 'quarter to seven = 6:45. Полезно знать!', 'end', 'Quarter to seven — six forty-five!', 'Без четверти семь — 6:45!')] },
        end: { npc: 'Great, see you on Friday!', ru: 'Отлично, до пятницы!', end: true }
      }
    },
    {
      id: 'd-doctor-call', topic: 'health', level: 'A2', title: 'Запись к врачу', partner: 'Receptionist', scenario: 's-phone-doctor',
      setting: 'You call a clinic because you have had a sore throat for three days.', settingRu: 'Вы звоните в клинику: три дня болит горло.',
      learn: ["I'd like to make an appointment.", 'My throat hurts', 'Hi, this is', 'What time works for you?'],
      start: 'a',
      nodes: {
        a: { npc: 'Green Street Clinic, how can I help?', ru: 'Клиника на Грин-стрит, чем могу помочь?', options: [
          O('best', "Hello, this is Maria Petrova. I'd like to make an appointment, please.", 'Здравствуйте, это Мария Петрова. Я бы хотела записаться на приём.', 'Отлично: по телефону представляются через this is…', 'b'),
          O('ok', 'Hello, I need a doctor.', 'Здравствуйте, мне нужен врач.', 'Понятно, но make an appointment — точнее и вежливее.', 'b'),
          O('awkward', 'Hello, I am Maria and I am ill person.', 'Здравствуйте, я Мария и я больной человек.', 'Неестественно. I\'m not feeling well / I\'d like to make an appointment.', 'b')] },
        b: { npc: 'Of course. What seems to be the problem?', ru: 'Конечно. На что жалуетесь?', options: [
          O('best', "My throat hurts, and I've had a slight fever for three days.", 'Болит горло, и три дня небольшая температура.', 'Отлично: have had — длится до сих пор.', 'c'),
          O('ok', 'I have throat pain.', 'У меня боль в горле.', 'Понятно; естественнее My throat hurts / I have a sore throat.', 'c'),
          O('awkward', 'My throat is ill.', 'Моё горло больное.', 'Так не говорят. My throat hurts / I have a sore throat.', 'c')] },
        c: { npc: 'I see. Dr Hughes can see you tomorrow at ten or at four.', ru: 'Понятно. Доктор Хьюз может принять вас завтра в десять или в четыре.', options: [
          O('best', "Four o'clock would be perfect, thank you.", 'Четыре часа — идеально, спасибо.', 'would be perfect — вежливо и естественно.', 'd'),
          O('ok', 'At four.', 'В четыре.', 'Понятно, но коротко.', 'd'),
          O('awkward', 'Can he come to my house?', 'Он может прийти ко мне домой?', 'Для лёгкой простуды это необычная просьба.', "home")] },
        d: { npc: 'Great. Can I have your date of birth, please?', ru: 'Отлично. Назовите, пожалуйста, дату рождения.', options: [
          O('best', "Sure, it's the fourteenth of May, 1995.", 'Конечно, четырнадцатое мая 1995 года.', 'Даты: the fourteenth of May — порядковое числительное.', 'end'),
          O('ok', 'Fourteen May, 1995.', 'Четырнадцать мая 1995.', 'Понятно, но правильнее: the fourteenth of May.', 'end'),
          O('wrong', 'I am thirty years.', 'Мне тридцать лет.', 'Спросили дату рождения, а не возраст.', "date")] },
        end: { npc: 'Thank you. See you tomorrow at four. Get well soon!', ru: 'Спасибо. Ждём вас завтра в четыре. Выздоравливайте!', end: true },
        date: { npc: "I need your full date of birth to book the appointment. Please call back with it.", ru: "Для записи нужна полная дата рождения. Уточните её и перезвоните, пожалуйста.", end: true },
        home: { npc: "We only offer home visits in emergencies. Please call back when you know which time works.", ru: "Выезд на дом возможен только в экстренных случаях. Перезвоните, когда определитесь со временем приёма.", end: true }
      }
    },
    {
      id: 'd-market', topic: 'shop', level: 'A2', title: 'На рынке', partner: 'Stallholder',
      setting: 'You are at a farmers\' market and want to buy fruit.', settingRu: 'Вы на фермерском рынке и хотите купить фруктов.',
      learn: ['How much is this?', 'a good deal', "I'll take it.", 'Do you need a bag?'],
      start: 'a',
      nodes: {
        a: { npc: 'Fresh strawberries today! Want to try one?', ru: 'Сегодня свежая клубника! Хотите попробовать?', options: [
          O('best', 'Oh, yes please! Mmm, they are really sweet. How much are they?', 'О, да, спасибо! Ммм, очень сладкая. Сколько стоит?', 'Отлично: благодарность, реакция и вопрос о цене.', 'b'),
          O('ok', 'Yes. How much?', 'Да. Сколько?', 'Понятно, но коротко.', 'b'),
          O('awkward', 'No, thank you, I only buy.', 'Нет, спасибо, я только покупаю.', 'Странно отказываться от бесплатной пробы — это вежливость продавца.', 'b')] },
        b: { npc: 'Three pounds a box, or two boxes for five.', ru: 'Три фунта за коробку или две за пять.', options: [
          O('best', "That's a good deal. I'll take two boxes.", 'Выгодно. Возьму две коробки.', 'a good deal — «выгодная сделка».', 'c'),
          O('ok', 'Two boxes, please.', 'Две коробки, пожалуйста.', 'Хорошо.', 'c'),
          O('awkward', 'It is too cheap.', 'Слишком дёшево.', 'Звучит странно — будто вы жалуетесь на низкую цену.', 'c', "It's our special offer. I'll put two boxes aside for you.", "У нас акция. Отложу для вас две коробки.")] },
        c: { npc: 'Here you go. Do you need a bag?', ru: 'Держите. Нужен пакет?', options: [
          O('best', "No, thanks. I've got my own.", 'Нет, спасибо. У меня свой.', 'Отлично: I\'ve got my own — «у меня свой».', 'd'),
          O('ok', 'No, I have bag.', 'Нет, у меня пакет.', 'Понятно, но не хватает артикля: I have a bag.', 'd'),
          O('wrong', 'I need no.', 'Мне нужно нет.', 'Неправильный порядок слов. No, thanks.', 'd', 'Sorry? Oh — no bag. Okay.', 'Простите? А, без пакета. Хорошо.')] },
        d: { npc: 'Great. That\'s five pounds, then.', ru: 'Отлично. Тогда с вас пять фунтов.', options: [
          O('best', 'Here you are. Have a nice day!', 'Вот, пожалуйста. Хорошего дня!', 'Here you are — когда что-то передаёте.', 'end'),
          O('ok', 'Take.', 'Возьмите.', 'Грубовато. Here you are.', 'end'),
          O('awkward', 'Can I pay four?', 'Можно заплатить четыре?', 'Торговаться после согласия с ценой — невежливо.', "price")] },
        end: { npc: 'Thanks! Enjoy the strawberries!', ru: 'Спасибо! Приятного аппетита!', end: true },
        price: { npc: "Sorry, the lowest price for two boxes is five pounds.", ru: "К сожалению, две коробки стоят минимум пять фунтов.", end: true }
      }
    },
    {
      id: 'd-train', topic: 'travel', level: 'A2', title: 'Отменённый поезд', partner: 'Station staff',
      setting: 'Your train to Edinburgh has been cancelled. You go to the information desk.', settingRu: 'Ваш поезд до Эдинбурга отменили. Вы идёте в справочную.',
      learn: ['Excuse me', 'is delayed', 'Is there any way', 'a round-trip ticket'],
      start: 'a',
      nodes: {
        a: { npc: 'Hello, how can I help you?', ru: 'Здравствуйте, чем могу помочь?', options: [
          O('best', 'Hi. My train to Edinburgh was cancelled. What should I do?', 'Здравствуйте. Мой поезд до Эдинбурга отменили. Что мне делать?', 'Отлично: проблема + вопрос.', 'b'),
          O('ok', 'My train is cancelled.', 'Мой поезд отменён.', 'Понятно, но стоит сразу спросить, что делать.', 'b'),
          O('wrong', 'Why you cancel my train?!', 'Почему вы отменили мой поезд?!', 'Агрессивно и с ошибкой. Сотрудник не виноват.', 'b', "I'm sorry, it's because of a problem on the line.", 'Простите, это из-за неполадок на линии.')] },
        b: { npc: "I'm sorry about that. There's another train at 2:15, but it's quite full.", ru: 'Сожалею. Есть другой поезд в 14:15, но он довольно заполнен.', options: [
          O('best', 'Can I use my ticket on that train?', 'Можно поехать на нём по моему билету?', 'Правильный практический вопрос.', 'c'),
          O('ok', 'I take it.', 'Беру.', 'Лучше I\'ll take it — и уточнить про билет.', 'c'),
          O('awkward', 'Full is not good for me.', 'Полный мне не подходит.', 'Непонятно, что вы предлагаете. Спросите об альтернативах.', 'c')] },
        c: { npc: "Your ticket is valid on any train today, including the 2:15.", ru: "Ваш билет действует на любой сегодняшний поезд, в том числе на поезд в 14:15.", options: [
          O('best', 'Great. And which platform does it leave from?', 'Отлично. А с какой платформы он отходит?', 'Отлично: leave from — отправляться откуда-то.', 'd'),
          O('ok', 'Which platform?', 'Какая платформа?', 'Коротко, но нормально.', 'd'),
          O('awkward', 'Where is the train house?', 'Где дом поезда?', 'Так не говорят. Which platform…?', 'd')] },
        d: { npc: 'Platform six. It might be delayed by ten minutes, so check the screens.', ru: 'Шестая платформа. Может задержаться минут на десять — следите за табло.', options: [
          O('best', 'Platform six. Thank you so much for your help!', 'Шестая. Большое спасибо за помощь!', 'Тепло и естественно.', 'end'),
          O('ok', 'Okay, thanks.', 'Хорошо, спасибо.', 'Нормально.', 'end'),
          O('awkward', 'Ten minutes is terrible!', 'Десять минут — это ужасно!', 'Сотрудник вам помог — лучше поблагодарить.', 'end')] },
        end: { npc: "You're welcome. Have a good trip!", ru: 'Пожалуйста. Хорошей поездки!', end: true }
      }
    },
    {
      id: "d-pool-locker", topic: "problems", level: "A2", title: "Попросить ключ от шкафчика", partner: "Clerk", scenario: "s-pool-locker",
      setting: "Your locker key is missing after your swim. Your towel is inside locker twelve.", settingRu: "После плавания вы не нашли ключ. Ваше полотенце в шкафчике номер двенадцать.",
      start: "a",
      nodes: {
        a: { npc: "Can I help you?", ru: "Вам помочь?", options: [
          O("best", "I can't find my locker key.", "Я не могу найти ключ от шкафчика.", "Так сотрудник сразу понимает, какой предмет пропал.", "b"),
          O("ok", "I need a towel.", "Мне нужно полотенце.", "Сотрудник пока не знает, что ваше полотенце уже лежит в закрытом шкафчике.", "clarify")] },
        clarify: { npc: "Are you asking to buy a towel?", ru: "Вы хотите купить полотенце?", options: [
          O("best", "No, my towel is in my locker and I've lost the key.", "Нет, моё полотенце в шкафчике, а я потерял ключ.", "Уточнение связывает полотенце с потерянным ключом.", "b"),
          O("wrong", "Yes, a new towel, please.", "Да, новое полотенце, пожалуйста.", "Покупка не поможет открыть ваш шкафчик.", "pause")] },
        b: { npc: "Which locker is yours?", ru: "Какой шкафчик ваш?", options: [
          O("best", "Number twelve, next to the door.", "Двенадцатый, рядом с дверью.", "Назовите номер шкафчика и ориентир.", "end"),
          O("wrong", "I have twelve lockers.", "У меня двенадцать шкафчиков.", "Twelve lockers означает количество. Для номера скажите locker twelve.", "pause")] },
        end: { npc: "Let's go to number twelve together.", ru: "Давайте вместе подойдём к двенадцатому шкафчику.", end: true },
        pause: { npc: "Come to the desk and show me which locker you mean.", ru: "Подойдите к стойке и покажите, какой шкафчик вы имеете в виду.", end: true }
      }
    },
    {
      id: "d-egg-stall", topic: "shop", level: "A2", title: "Проверить сдачу на рынке", partner: "Seller", scenario: "s-egg-stall", learn: ["Excuse me"],
      setting: "You paid five pounds for a box that costs two. The seller gives you two pounds back.", settingRu: "Вы дали пять фунтов за коробку стоимостью два фунта. Продавец вернул вам два фунта.",
      start: "a",
      nodes: {
        a: { npc: "Two pounds back. Here you are.", ru: "Ваша сдача — два фунта. Держите.", options: [
          O("best", "Excuse me, I think my change is one pound short.", "Извините, кажется, в сдаче не хватает одного фунта.", "My change is one pound short точно передаёт, сколько не хватает.", "b"),
          O("ok", "Is that two pounds?", "Это два фунта?", "Продавец может подумать, что вы спрашиваете о цене коробки.", "clarify")] },
        clarify: { npc: "Do you mean the price of the eggs?", ru: "Вы про цену яиц?", options: [
          O("best", "No, the change. I gave you five pounds.", "Нет, про сдачу. Я дал вам пять фунтов.", "Слово change и сумма оплаты объясняют вопрос.", "b"),
          O("wrong", "Yes, I'd like two more boxes.", "Да, мне ещё две коробки.", "Это новый заказ, а вы хотели проверить сдачу.", "pause")] },
        b: { npc: "The eggs cost two pounds. How much change should that be?", ru: "Яйца стоят два фунта. Сколько тогда должно быть сдачи?", options: [
          O("best", "Three pounds, please.", "Три фунта, пожалуйста.", "Пять минус два — три.", "end"),
          O("wrong", "Five pounds, please.", "Пять фунтов, пожалуйста.", "Пять фунтов — вся сумма до оплаты яиц.", "pause")] },
        end: { npc: "You're right. Here's the extra pound.", ru: "Вы правы. Вот недостающий фунт.", end: true },
        pause: { npc: "Let's check your receipt together.", ru: "Давайте вместе проверим ваш чек.", end: true }
      }
    },
    {
      id: "d-day-ticket", topic: "travel", level: "A2", title: "Купить билет ребёнку", partner: "Driver", scenario: "s-day-ticket",
      setting: "You and your eight-year-old daughter need tickets for one trip into town.", settingRu: "Вам и вашей восьмилетней дочери нужны билеты на одну поездку в центр.",
      start: "a",
      nodes: {
        a: { npc: "Where to?", ru: "Куда едете?", options: [
          O("best", "Two singles to the town centre, please. One adult and one child.", "Два разовых до центра, пожалуйста. Один взрослый и один детский.", "Вы назвали и вид билета, и пассажиров.", "b"),
          O("ok", "Two tickets, please.", "Два билета, пожалуйста.", "Водителю ещё нужны пункт назначения и тип билетов.", "clarify")] },
        clarify: { npc: "Are you both coming back on this bus?", ru: "Вы оба поедете обратно на этом автобусе?", options: [
          O("best", "No, just one way to the town centre, please.", "Нет, только в одну сторону до центра, пожалуйста.", "One way означает поездку в одном направлении.", "b"),
          O("wrong", "Yes, two returns to the airport.", "Да, два туда и обратно до аэропорта.", "Это другой маршрут и другой тип билетов.", "pause")] },
        b: { npc: "How old is your daughter?", ru: "Сколько лет вашей дочери?", options: [
          O("best", "She's eight.", "Ей восемь.", "Для возраста нужен глагол be.", "end"),
          O("wrong", "She has eight tickets.", "У неё восемь билетов.", "Эта фраза сообщает число билетов вместо возраста.", "pause")] },
        end: { npc: "Here's your adult ticket and her child ticket.", ru: "Вот ваш взрослый билет и её детский.", end: true },
        pause: { npc: "I'll wait while you check which tickets you need.", ru: "Я подожду, пока вы уточните, какие билеты нужны.", end: true }
      }
    },
    {
      id: "d-wash-bag", topic: "shop", level: "A2", title: "Забрать свою рубашку", partner: "Assistant", scenario: "s-wash-bag", learn: ["there's been a mix-up"],
      setting: "At the laundry you see a blue shirt in your bag. Your white shirt has long sleeves and your name inside.", settingRu: "В прачечной вы видите в своём пакете синюю рубашку. Ваша рубашка белая, с длинными рукавами и вашим именем на бирке.",
      start: "a",
      nodes: {
        a: { npc: "Is everything in the bag?", ru: "Всё в пакете?", options: [
          O("best", "I think there's been a mix-up. My shirt is white, and this one's blue.", "Кажется, произошла путаница. Моя рубашка белая, а эта синяя.", "There's been a mix-up помогает указать на путаницу, не обвиняя сотрудника.", "b"),
          O("awkward", "There's a shirt in here.", "Здесь есть рубашка.", "Этого мало, чтобы понять, что произошла ошибка.", "clarify")] },
        clarify: { npc: "Is there a problem with the shirt?", ru: "С рубашкой что-то не так?", options: [
          O("best", "Yes, it's the wrong colour. I brought a white shirt.", "Да, цвет не тот. Я принёс белую рубашку.", "Вы объясняете, как отличить вашу вещь.", "b"),
          O("wrong", "No, blue is my favourite colour.", "Нет, синий — мой любимый цвет.", "Любимый цвет не помогает вернуть нужную рубашку.", "pause")] },
        b: { npc: "I have two white shirts. Does yours have long or short sleeves?", ru: "Здесь две белые рубашки. У вашей длинные рукава или короткие?", options: [
          O("best", "Long sleeves, and my name is inside.", "Длинные рукава, а внутри моё имя.", "Две приметы помогают проверить, кому принадлежит вещь.", "end"),
          O("wrong", "Yes, I like white.", "Да, мне нравится белый цвет.", "Обе рубашки белые, поэтому цвет уже не поможет.", "pause")] },
        end: { npc: "I can see your name. Here you are.", ru: "Вижу ваше имя. Вот, держите.", end: true },
        pause: { npc: "I'll keep these shirts here until we can identify yours.", ru: "Я оставлю рубашки здесь, пока мы не найдём вашу.", end: true }
      }
    },
    {
      id: "d-picnic-map", topic: "city", level: "A2", title: "Объяснить дорогу к скамейке", partner: "Grandpa", scenario: "s-picnic-map",
      setting: "Your family is on a bench under a tree behind the café. You are wearing a red hat. Grandpa calls from the café door.", settingRu: "Вы в красной шапке и сидите с семьёй на скамейке под деревом за кафе. Дедушка звонит от входа в кафе.",
      start: "a",
      nodes: {
        a: { npc: "I'm outside the café. Where are you?", ru: "Я у входа в кафе. Вы где?", options: [
          O("best", "Walk round the café. We're on the bench behind it.", "Обойди кафе. Мы на скамейке за ним.", "Behind указывает, с какой стороны здания искать.", "b"),
          O("ok", "We're near the café.", "Мы рядом с кафе.", "Дедушка уже у кафе. Ему нужна сторона здания.", "clarify")] },
        clarify: { npc: "Near the door or on the other side?", ru: "У входа или с другой стороны?", options: [
          O("best", "On the other side, behind the café.", "С другой стороны, за кафе.", "Behind the café уточняет положение скамейки.", "b"),
          O("wrong", "Inside the café, please.", "Внутри кафе, пожалуйста.", "Дедушка уйдёт от скамейки в помещение.", "pause")] },
        b: { npc: "I see two benches. Are you by the tree or by the wall?", ru: "Вижу две скамейки. Вы у дерева или у стены?", options: [
          O("best", "By the tree. Look for my red hat.", "У дерева. Ищи мою красную шапку.", "Ответ называет одну скамейку и заметную вещь.", "end"),
          O("wrong", "Yes, two benches.", "Да, две скамейки.", "Ответ повторяет количество и не помогает выбрать.", "pause")] },
        end: { npc: "I see your hat now!", ru: "Теперь вижу твою шапку!", end: true },
        pause: { npc: "Stay there. I'll call you again when I reach the tree.", ru: "Оставайтесь там. Позвоню ещё раз, когда дойду до дерева.", end: true }
      }
    },

    /* ---------------- B1 ---------------- */
    {
      id: 'd-flatmate', topic: 'problems', level: 'B1', title: 'Разговор с соседом по квартире', partner: 'Sam', scenario: 's-flatmate',
      setting: 'Your flatmate Sam often leaves dirty dishes in the sink. You decide to talk about it.', settingRu: 'Сосед по квартире Сэм часто оставляет грязную посуду в раковине. Вы решаете поговорить.',
      learn: ['Do you have a minute?', "It's not a big deal.", 'I was wondering if', 'That makes sense.'],
      start: 'a',
      nodes: {
        a: { npc: 'Hey! What\'s up?', ru: 'Привет! Что такое?', options: [
          O('best', 'Hey, do you have a minute? I wanted to talk about the kitchen.', 'Привет, есть минутка? Хотел поговорить о кухне.', 'Отлично: мягкое начало непростого разговора.', 'b'),
          O('ok', 'We need to talk about the dishes.', 'Нам надо поговорить о посуде.', 'Понятно, но звучит напряжённо. Do you have a minute? — мягче.', 'b'),
          O('wrong', 'You are so dirty!', 'Ты такой грязнуля!', 'Обвинение сразу ставит собеседника в защиту.', 'b', "That sounded harsh.", "Это прозвучало грубо.")] },
        b: { npc: 'Sure. Is something wrong?', ru: 'Конечно. Что-то не так?', options: [
          O('best', "It's not a big deal, but the dishes often stay in the sink for a few days.", 'Ничего страшного, но посуда часто по несколько дней лежит в раковине.', 'Отлично: смягчение + конкретный факт без обвинений.', 'c'),
          O('ok', 'You never wash your dishes.', 'Ты никогда не моешь посуду.', 'Never — преувеличение, которое обижает. Говорите о фактах.', 'c'),
          O('awkward', 'The sink is crying.', 'Раковина плачет.', 'Шутка может не сработать — лучше сказать прямо.', 'c')] },
        c: { npc: "Oh, sorry. I've been really busy with work lately.", ru: 'Ой, извини. В последнее время очень загружен на работе.', options: [
          O('best', 'I understand. I was wondering if we could make a cleaning schedule?', 'Понимаю. Может, составим график уборки?', 'Отлично: понимание + конструктивное предложение.', 'd'),
          O('ok', 'Okay, but please wash them.', 'Ладно, но, пожалуйста, мой её.', 'Нормально, но без предложения решения.', 'd'),
          O('awkward', "Everybody is busy. It's not an excuse.", 'Все заняты. Это не оправдание.', 'Жёстко — разговор может перейти в ссору.', 'd', "I get it. We need a better way to share the work.", "Понимаю. Нужно лучше распределить обязанности.")] },
        d: { npc: "That makes sense. Maybe I do the dishes on weekdays, and you do them at weekends?", ru: 'Логично. Может, я мою посуду по будням, а ты по выходным?', options: [
          O('best', "Sounds fair. Thanks for being so easy to talk to!", 'Справедливо. Спасибо, что с тобой так легко договориться!', 'Отлично: согласие и благодарность — отношения сохранены.', 'end'),
          O('ok', 'Okay, deal.', 'Хорошо, договорились.', 'Нормально.', 'end'),
          O('awkward', 'Weekends are too much work for me.', 'Выходные — слишком много работы для меня.', 'Вы сами просили — теперь отказываетесь от честного предложения.', 'end', 'Hmm… okay, let\'s think again then.', 'Хм… ладно, тогда подумаем ещё.')] },
        end: { npc: "I'll wash everything tonight. We can work out the rest tomorrow.", ru: "Сегодня вечером я всё помою. Об остальном договоримся завтра.", end: true }
      }
    },
    {
      id: 'd-bike', topic: 'city', level: 'B1', title: 'Прокат велосипеда', partner: 'Rental assistant',
      setting: 'You want to rent a bike for a day in Amsterdam.', settingRu: 'Вы хотите взять велосипед напрокат на день в Амстердаме.',
      learn: ['Would it be possible to', 'Is it far from here?', 'within walking distance', 'Just to clarify'],
      start: 'a',
      nodes: {
        a: { npc: 'Hi there! Looking for a bike?', ru: 'Здравствуйте! Ищете велосипед?', options: [
          O('best', "Yes, I'd like to rent one for the whole day. How much would that be?", 'Да, хочу взять на весь день. Сколько это будет стоить?', 'Отлично: I\'d like to rent… + вопрос о цене.', 'b'),
          O('ok', 'Yes, one bike for one day.', 'Да, один велосипед на один день.', 'Понятно, но telegraphic — лучше полным предложением.', 'b'),
          O('awkward', 'I want to borrow a bike.', 'Хочу одолжить велосипед.', 'borrow — бесплатно у знакомого. В прокате — rent / hire.', 'b', 'You mean rent? Sure!', 'Вы имеете в виду напрокат? Конечно!')] },
        b: { npc: "It's fifteen euros a day, including a lock. We need a deposit of fifty euros.", ru: 'Пятнадцать евро в день, замок включён. Нужен залог пятьдесят евро.', options: [
          O('best', 'Just to clarify, do I get the deposit back when I return the bike?', 'Уточню: залог вернут, когда я сдам велосипед?', 'Отлично: Just to clarify — вежливое уточнение.', 'c', "Yes, you do.", "Да, конечно."),
          O('ok', 'Is the deposit returned?', 'Залог возвращается?', 'Понятно.', 'c', "Yes, it is.", "Да, возвращается."),
          O('awkward', "I don't want to give a deposit.", 'Я не хочу давать залог.', 'Залог — стандартное правило. Лучше уточнить условия.', 'c', "We do need a deposit. You get it back when you return the bike.", "Залог обязателен. Вы получите его обратно, когда вернёте велосипед.")] },
        c: { npc: "We just ask that you return the bike in good condition. Anything else?", ru: "Главное, верните велосипед в хорошем состоянии. Что-нибудь ещё?", options: [
          O('best', 'Would it be possible to get a map with some cycling routes?', 'Можно получить карту с велосипедными маршрутами?', 'Would it be possible to… — очень вежливая просьба.', 'd'),
          O('ok', 'Do you have a map?', 'У вас есть карта?', 'Нормально.', 'd'),
          O('awkward', 'Give me a map, please.', 'Дайте мне карту, пожалуйста.', 'Повелительное наклонение звучит резко даже с please.', 'd')] },
        d: { npc: "Of course. I'd recommend the route along the river to the windmills.", ru: 'Конечно. Советую маршрут вдоль реки к мельницам.', options: [
          O('best', 'That sounds lovely. Is it far from here?', 'Звучит чудесно. Это далеко отсюда?', 'Отлично: реакция + практичный вопрос.', 'e'),
          O('ok', 'Okay. How long is it?', 'Хорошо. Какой длины?', 'Нормально.', 'e'),
          O('awkward', "I don't like windmills.", 'Я не люблю мельницы.', 'Можно, но вежливее: Thanks, maybe. Any other ideas?', 'e', "Then take the river path to the park. It's the same distance.", "Тогда поезжайте вдоль реки до парка. Расстояние такое же.")] },
        e: { npc: "About ten kilometres — an easy ride, around forty minutes.", ru: 'Около десяти километров — лёгкая поездка, минут сорок.', options: [
          O('best', "Perfect. I'll take the bike, then. Here's my card for the deposit.", 'Отлично. Тогда беру велосипед. Вот карта для залога.', 'Отлично: решение + действие.', 'end'),
          O('ok', 'Good. I take it.', 'Хорошо. Беру.', 'Лучше I\'ll take it.', 'end'),
          O('wrong', 'Forty minutes by walking?', 'Сорок минут пешком?', 'Сотрудник говорил про велосипед (ride).', 'end', 'No, no — by bike!', 'Нет-нет — на велосипеде!')] },
        end: { npc: 'Great. Enjoy your ride, and watch out for the trams!', ru: 'Отлично. Приятной поездки, и осторожнее с трамваями!', end: true }
      }
    },
    {
      id: 'd-gym', topic: 'health', level: 'B1', title: 'Первый раз в спортзале', partner: 'Trainer', scenario: 's-gym',
      setting: 'It is your first visit to a new gym. A trainer comes to talk to you.', settingRu: 'Вы впервые в новом спортзале. К вам подходит тренер.',
      learn: ['pulled a muscle', 'get the hang of', "I'm up for it.", 'How often should I take it?'],
      start: 'a',
      nodes: {
        a: { npc: "Hi, I'm Dan, one of the trainers. Is this your first time here?", ru: 'Привет, я Дэн, один из тренеров. Вы здесь впервые?', options: [
          O('best', "Yes, it is. To be honest, I haven't done any sport for years.", 'Да. Честно говоря, я много лет не занимался спортом.', 'Отлично: честно и с Present Perfect.', 'b'),
          O('ok', 'Yes, first time.', 'Да, первый раз.', 'Нормально, но коротко.', 'b'),
          O('awkward', 'Yes, I am first.', 'Да, я первый.', 'I am first — «я первый (в очереди)». Нужно: It\'s my first time.', 'b')] },
        b: { npc: 'No problem at all. What are your goals?', ru: 'Ничего страшного. Какие у вас цели?', options: [
          O('best', "I'd like to get fitter and have more energy. Maybe lose a few kilos.", 'Хочу быть в лучшей форме и бодрее. Может, сбросить пару кило.', 'Отлично: конкретные цели.', 'c'),
          O('ok', 'I want to be strong.', 'Хочу быть сильным.', 'Понятно.', 'c'),
          O('awkward', 'My goal is the gym.', 'Моя цель — спортзал.', 'Непонятно. Опишите, чего хотите добиться.', 'c')] },
        c: { npc: "Good. I'd start with three short sessions a week. Any injuries I should know about?", ru: 'Хорошо. Я бы начал с трёх коротких тренировок в неделю. Есть травмы, о которых мне надо знать?', options: [
          O('best', 'I pulled a muscle in my back last year, but it\'s fine now.', 'В прошлом году потянул мышцу спины, но сейчас всё в порядке.', 'pull a muscle — потянуть мышцу. Важно сообщить тренеру.', 'd', "We'll go easy on your back, then.", "Тогда не будем сильно нагружать спину."),
          O('ok', 'No, nothing.', 'Нет, ничего.', 'Нормально, если это правда.', 'd'),
          O('awkward', 'I broke my heart.', 'Я разбил сердце.', 'Это про любовь, а не про травмы!', 'd', 'Ha, that one I can\'t fix!', 'Ха, такое я не вылечу!')] },
        d: { npc: "Let's start slowly. Shall I show you the machines?", ru: "Начнём постепенно. Показать вам тренажёры?", options: [
          O('best', "Yes, please. I'm sure it'll take me a while to get the hang of them.", 'Да, пожалуйста. Уверен, мне понадобится время, чтобы освоиться.', 'get the hang of — «приноровиться, освоиться».', 'end'),
          O('ok', 'Yes, show me.', 'Да, покажите.', 'Понятно, но please было бы вежливее.', 'end'),
          O('awkward', 'No, I know everything.', 'Нет, я всё знаю.', 'Вы только что сказали, что давно не занимались.', "solo")] },
        end: { npc: "Don't worry, everyone starts somewhere. Let's go!", ru: 'Не волнуйтесь, все с чего-то начинают. Пойдём!', end: true },
        solo: { npc: "All right. I'll be at the desk if you need help.", ru: "Хорошо. Если понадобится помощь, я на стойке.", end: true }
      }
    },
    {
      id: 'd-dinner', topic: 'smalltalk', level: 'B1', title: 'Ужин у друзей', partner: 'Olivia',
      setting: 'You are invited to dinner at your colleague Olivia\'s house.', settingRu: 'Вас пригласили на ужин к коллеге Оливии.',
      learn: ['Good to see you!', 'It was great, thanks.', 'That sounds fun!', "I'd better get going."],
      start: 'a',
      nodes: {
        a: { npc: 'Hi! Come in, come in! So glad you could make it.', ru: 'Привет! Заходи! Так рада, что ты смог прийти.', options: [
          O('best', 'Thanks for having me! I brought some wine and dessert.', 'Спасибо за приглашение! Я принёс вино и десерт.', 'Thanks for having me — классическая фраза гостя.', 'b', "Oh, you shouldn't have! Thank you.", "Ну что ты, совсем не стоило! Спасибо."),
          O('ok', 'Thank you for inviting me.', 'Спасибо, что пригласила.', 'Вежливо, чуть формальнее.', 'b'),
          O('awkward', 'Yes, I made it. Where is the food?', 'Да, я пришёл. Где еда?', 'Звучит так, будто вы пришли только поесть.', 'b', 'Ha-ha, it\'s almost ready!', 'Ха-ха, почти готово!')] },
        b: { npc: "Before I serve dinner, do you have any allergies?", ru: "Прежде чем я подам ужин, скажи, у тебя есть аллергия на что-нибудь?", options: [
          O('best', "No, I eat pretty much everything. It smells amazing!", 'Нет, я ем почти всё. Пахнет потрясающе!', 'Отлично: ответ + комплимент хозяйке.', 'c'),
          O('ok', 'No allergies.', 'Аллергий нет.', 'Нормально.', 'c'),
          O('awkward', 'I am allergic to boring food.', 'У меня аллергия на скучную еду.', 'Шутка может задеть хозяйку, которая готовила весь день.', 'c')] },
        c: { npc: "I'm making my grandmother's soup. How was your trip to Scotland?", ru: "Готовлю суп по бабушкиному рецепту. Как прошла поездка в Шотландию?", options: [
          O('best', 'It was great, thanks! The weather was awful, but the mountains were beautiful.', 'Отлично, спасибо! Погода была ужасная, но горы — красота.', 'Отлично: ответ с деталями — разговор продолжается.', 'd'),
          O('ok', 'Good. I liked it.', 'Хорошо. Мне понравилось.', 'Суховато для дружеского ужина.', 'd'),
          O('awkward', 'Scotland is in the north of Britain.', 'Шотландия находится на севере Британии.', 'Вас спросили о впечатлениях, а не о географии.', 'd')] },
        d: { npc: "Sounds amazing. We're thinking of going next summer.", ru: 'Звучит здорово. Мы думаем съездить следующим летом.', options: [
          O('best', "You should! I can send you a list of places we loved.", 'Обязательно поезжайте! Могу прислать список мест, которые нам понравились.', 'Дружелюбно и полезно.', 'e', "I'd love that list, thanks!", "С удовольствием посмотрю список, спасибо!"),
          O('ok', 'Good idea.', 'Хорошая идея.', 'Нормально.', 'e'),
          O('awkward', 'Summer there is also bad.', 'Летом там тоже плохо.', 'Звучит пессимистично — поддержите идею.', 'e')] },
        e: { npc: "We've got plenty of time to plan. … Oh, it's nearly eleven already!", ru: "У нас ещё много времени, чтобы всё спланировать. … Ой, уже почти одиннадцать!", options: [
          O('best', "Wow, time flies! I'd better get going. Thanks for a lovely evening.", 'Ого, время летит! Мне пора. Спасибо за чудесный вечер.', 'I\'d better get going — вежливо, что пора уходить.', 'end'),
          O('ok', 'I must go now. Thank you.', 'Мне нужно идти. Спасибо.', 'Правильно, но немного резко.', 'end'),
          O('awkward', 'Yes, you are right, it is late. Bye.', 'Да, ты права, поздно. Пока.', 'Нужно поблагодарить хозяйку за вечер.', 'end')] },
        end: { npc: 'Thank you for coming! Get home safe.', ru: 'Спасибо, что пришёл! Хорошо добраться.', end: true }
      }
    },
    {
      id: "d-costume-loan", topic: "problems", level: "B1", title: "Сообщить об оторванной пуговице", partner: "Kit", scenario: "s-costume-loan",
      setting: "One button came off a borrowed jacket during rehearsal. You have the button in your pocket.", settingRu: "На репетиции от взятого напрокат пиджака оторвалась пуговица. Она лежит у вас в кармане.",
      start: "a",
      nodes: {
        a: { npc: "How did the jacket work out?", ru: "Ну как пиджак?", options: [
          O("best", "It fitted well, but a button came off during rehearsal.", "Он хорошо сидел, но на репетиции оторвалась пуговица.", "Came off описывает, что деталь отделилась от вещи.", "b"),
          O("ok", "Something happened to it.", "С ним кое-что случилось.", "Сотруднику придётся выяснить, что именно повреждено.", "clarify")] },
        clarify: { npc: "What sort of damage are we talking about?", ru: "О каком повреждении речь?", options: [
          O("best", "One button came off. The fabric is fine.", "Оторвалась одна пуговица. Ткань цела.", "Вы называете повреждённую деталь и состояние ткани.", "b"),
          O("wrong", "The whole jacket is missing.", "Весь пиджак пропал.", "Вы принесли пиджак, так что это описание вводит в заблуждение.", "pause")] },
        b: { npc: "Have you still got the button?", ru: "Пуговица сохранилась?", options: [
          O("best", "Yes, here it is. Shall I leave it with the jacket?", "Да, вот она. Оставить её вместе с пиджаком?", "Here it is сопровождает передачу предмета, а shall I предлагает действие.", "end"),
          O("wrong", "I can buy a different jacket.", "Я могу купить другой пиджак.", "Сначала сотруднику нужно понять, есть ли родная пуговица.", "pause")] },
        end: { npc: "Yes, please leave them together. I can sew it back on before the next show.", ru: "Да, оставьте их вместе, пожалуйста. Я успею пришить пуговицу до следующего спектакля.", end: true },
        pause: { npc: "I'll make a note and ask our costume maker to check the jacket.", ru: "Сделаю пометку и попрошу костюмера осмотреть пиджак.", end: true }
      }
    },
    {
      id: "d-book-hold", topic: "problems", level: "B1", title: "Отменить одну из двух броней", partner: "Librarian", scenario: "s-book-hold",
      setting: "You have reserved two books with similar titles. Keep River Walks and cancel River Birds.", settingRu: "Вы забронировали две книги с похожими названиями. Оставьте River Walks и отмените River Birds.",
      start: "a",
      nodes: {
        a: { npc: "I can see two reservations. How can I help?", ru: "Вижу две брони. Чем помочь?", options: [
          O("best", "Could you cancel River Birds but keep River Walks?", "Отмените, пожалуйста, River Birds, а River Walks оставьте.", "Глаголы cancel и keep привязаны к своим названиям.", "b"),
          O("ok", "Could you cancel the river book?", "Отмените, пожалуйста, книгу про реку.", "Слово river есть в обоих названиях.", "clarify")] },
        clarify: { npc: "Is it the one about walks or the one about birds that you don't need?", ru: "Вам не нужна книга о прогулках или книга о птицах?", options: [
          O("best", "The one about birds, please.", "Та, которая о птицах.", "The one заменяет повтор слова book.", "b"),
          O("wrong", "Either one will do.", "Подойдёт любая.", "Вы рискуете отменить нужную книгу.", "pause")] },
        b: { npc: "So River Walks will stay on your account. Shall I email you when it arrives?", ru: "Итак, River Walks останется у вас в заявках. Написать вам, когда она поступит?", options: [
          O("best", "Yes, please. I'll collect it when I get your message.", "Да, пожалуйста. Заберу её, когда получу сообщение.", "В придаточном будущего времени после when употребляют get.", "end"),
          O("wrong", "No, go ahead and cancel that one too.", "Нет, отмените и её.", "Тогда вы потеряете бронь на нужную книгу.", "pause")] },
        end: { npc: "Done. We'll email you about River Walks.", ru: "Готово. Мы напишем вам насчёт River Walks.", end: true },
        pause: { npc: "Let's leave the reservations as they are until you're sure.", ru: "Оставим брони как есть, пока вы не определитесь.", end: true }
      }
    },
    {
      id: "d-dog-walk", topic: "plans", level: "B1", title: "Договориться о запасном ключе", partner: "Jo", scenario: "s-dog-walk",
      setting: "You are walking a neighbour's dog tomorrow. You can collect the key tonight but not before seven.", settingRu: "Завтра вы выгуливаете соседскую собаку. Вы можете взять ключ сегодня вечером после семи.",
      start: "a",
      nodes: {
        a: { npc: "Can you collect the spare key before work tomorrow?", ru: "Сможете забрать запасной ключ завтра до работы?", options: [
          O("best", "Tomorrow morning is difficult. Could I pick it up after seven tonight?", "Завтра утром не получится. Можно зайти сегодня после семи?", "Вы предлагаете другой промежуток времени и уточняете день.", "b"),
          O("ok", "I'll come later.", "Я зайду позже.", "Неясно, позже сегодня или завтра.", "clarify")] },
        clarify: { npc: "Do you mean later tonight or later tomorrow?", ru: "Вы имеете в виду сегодня или завтра попозже?", options: [
          O("best", "Tonight, any time after seven.", "Сегодня вечером, в любое время после семи.", "День и время устраняют двусмысленность.", "b"),
          O("wrong", "Tomorrow before work suits me.", "Завтра до работы мне подходит.", "Вы снова соглашаетесь на время, когда не можете прийти.", "pause")] },
        b: { npc: "Seven thirty is fine. The bell's broken; how will I know you're here?", ru: "Полвосьмого подходит. Звонок сломан. Как я узнаю, что вы пришли?", options: [
          O("best", "I'll text you when I'm outside.", "Я напишу, когда подойду к двери.", "When I'm outside указывает момент будущего сообщения.", "end"),
          O("wrong", "I'll ring the doorbell twice.", "Я дважды позвоню в дверь.", "Соседка предупредила, что звонок сломан.", "pause")] },
        end: { npc: "Perfect. I'll bring the key downstairs when I get your text.", ru: "Отлично. Вынесу ключ вниз, когда вы напишете.", end: true },
        pause: { npc: "Let's arrange another way to hand over the key.", ru: "Давайте по-другому договоримся о передаче ключа.", end: true }
      }
    },
    {
      id: "d-pottery-list", topic: "plans", level: "B1", title: "Выбрать занятие для новичка", partner: "Tutor", scenario: "s-pottery-list",
      setting: "You have never used a pottery wheel. You can attend either of the two evening classes.", settingRu: "Вы ни разу не работали за гончарным кругом. По времени вам подходят оба вечерних занятия.",
      start: "a",
      nodes: {
        a: { npc: "Our Wednesday group makes large vases. Thursday is for people just starting out.", ru: "По средам группа делает большие вазы. Четверг для тех, кто только начинает.", options: [
          O("best", "Thursday sounds better. I've never used a wheel before.", "Четверг мне подойдёт больше. Я ещё ни разу не работал за кругом.", "Present Perfect с never сообщает об отсутствии опыта к этому моменту.", "b"),
          O("awkward", "I can come in the evening.", "Я могу прийти вечером.", "Оба занятия проходят вечером. Преподавателю нужно знать ваш опыт.", "clarify")] },
        clarify: { npc: "Have you made anything on a wheel before?", ru: "Вы уже делали что-нибудь на круге?", options: [
          O("best", "No, this will be my first time.", "Нет, это будет мой первый раз.", "Так преподаватель поймёт, что вам нужна группа для новичков.", "b"),
          O("wrong", "Yes, I teach the Wednesday class.", "Да, я веду группу по средам.", "Это противоречит условию о вашем опыте.", "pause")] },
        b: { npc: "For Thursday, bring an old shirt. We provide the clay. Anything to check?", ru: "В четверг возьмите старую рубашку. Глину даём мы. Что-нибудь уточнить?", options: [
          O("best", "So I only need to bring an old shirt, right?", "Значит, мне нужно принести только старую рубашку, верно?", "Вы проверяете, правильно ли поняли список.", "end"),
          O("wrong", "So I'll buy the clay and leave the shirt at home.", "Тогда я куплю глину, а рубашку оставлю дома.", "Вы поменяли местами то, что дают в студии и что берут с собой.", "pause")] },
        end: { npc: "That's right. See you on Thursday.", ru: "Всё верно. До четверга.", end: true },
        pause: { npc: "I'll send you the class information before you book.", ru: "Я пришлю вам описание занятия до записи.", end: true }
      }
    },
    {
      id: "d-last-ferry", topic: "travel", level: "B1", title: "Попросить другой обратный рейс", partner: "Clerk", scenario: "s-last-ferry",
      setting: "You have seats at four. You want a later ferry only if there are seats for both of you.", settingRu: "У вас два места на четыре часа. Вы хотите пересесть на более поздний паром, только если места найдутся для вас обоих.",
      start: "a",
      nodes: {
        a: { npc: "A seat has come up on the later boat. Would you like to change?", ru: "На позднем пароме освободилось место. Хотите поменять бронь?", options: [
          O("best", "Are there two seats? We're travelling together.", "Есть два места? Мы едем вместе.", "Вы проверяете условие до изменения брони.", "b"),
          O("ok", "A later boat sounds nice.", "Более поздний паром звучит заманчиво.", "Один освободившийся билет может не подойти вашей паре.", "clarify")] },
        clarify: { npc: "Shall I move just one of the bookings?", ru: "Перенести только одну бронь?", options: [
          O("best", "Only if you can move both of us.", "Только если сможете перенести нас обоих.", "Only if выражает обязательное условие.", "b"),
          O("wrong", "Yes, split us up.", "Да, разделите нас.", "Вы хотели ехать вместе.", "pause")] },
        b: { npc: "I'm afraid there's only one seat left. What would you like to do?", ru: "Боюсь, осталось только одно место. Что делаем?", options: [
          O("best", "We'll keep our original seats, thanks.", "Тогда оставим наши прежние места, спасибо.", "Keep сохраняет действующую бронь без изменений.", "end"),
          O("wrong", "Cancel both tickets, please.", "Отмените оба билета, пожалуйста.", "Так вы потеряете и подтверждённые места на четыре.", "pause")] },
        end: { npc: "All right. You're both still on the four o'clock ferry.", ru: "Хорошо. Вы оба по-прежнему на пароме в четыре часа.", end: true },
        pause: { npc: "I'll leave the booking open while you check with your friend.", ru: "Я оставлю бронь открытой, пока вы советуетесь с другом.", end: true }
      }
    },

    /* ---------------- B2 ---------------- */
    {
      id: 'd-feedback', topic: 'work', level: 'B2', title: 'Обратная связь от руководителя', partner: 'Helen', scenario: 's-feedback',
      setting: 'Your manager Helen gives you feedback on a presentation you gave to a client.', settingRu: 'Руководитель Хелен даёт обратную связь по вашей презентации для клиента.',
      learn: ["I'd like to hear your thoughts.", 'That\'s a good point.', 'on the same page', 'follow up'],
      start: 'a',
      nodes: {
        a: { npc: 'Thanks for staying. I wanted to give you some feedback on yesterday\'s presentation.', ru: 'Спасибо, что задержались. Хотела дать обратную связь по вчерашней презентации.', options: [
          O('best', "Of course, I'd really appreciate that.", 'Конечно, буду очень признателен.', 'Открытость к критике — сильная позиция.', 'b'),
          O('ok', 'Okay, go ahead.', 'Хорошо, слушаю.', 'Нормально, чуть сухо.', 'b'),
          O('awkward', 'Was it bad?', 'Было плохо?', 'Слишком тревожно — дайте руководителю сказать.', 'b', 'Not at all — let me explain.', 'Вовсе нет — давайте объясню.')] },
        b: { npc: 'Overall, it went well. The client loved your examples. But the data section was a bit too long.', ru: 'В целом прошло хорошо. Клиенту понравились примеры. Но раздел с данными был затянут.', options: [
          O('best', "That's a fair point. I noticed people losing focus there. How would you shorten it?", 'Справедливо. Я заметил, что там теряли внимание. Как бы вы его сократили?', 'Отлично: признание + вопрос о решении.', 'c'),
          O('ok', 'Okay, I will make it shorter.', 'Хорошо, сделаю короче.', 'Нормально, но без интереса к деталям.', 'c'),
          O('awkward', 'But the data was very important!', 'Но данные были очень важны!', 'Оборонительная реакция. Сначала выслушайте, потом аргументируйте.', 'c', 'I agree it matters — it\'s about how we present it.', 'Согласна, это важно — вопрос в подаче.')] },
        c: { npc: 'Maybe keep only the three key charts and put the rest in an appendix.', ru: 'Может, оставить три ключевых графика, а остальное в приложение.', options: [
          O('best', "Good idea. That way people who want the details still have them.", 'Хорошая идея. Так детали останутся для тех, кому они нужны.', 'Отлично: показываете, что поняли логику.', 'd'),
          O('ok', 'Yes, okay.', 'Да, хорошо.', 'Понятно.', 'd'),
          O('awkward', 'Appendix is boring.', 'Приложение — это скучно.', 'Непрофессиональная реакция.', 'd')] },
        d: { npc: 'Exactly. Could you send me the revised version by Thursday?', ru: 'Именно. Пришлёте исправленную версию к четвергу?', options: [
          O('best', "Sure. I'll send it by Wednesday evening so you have time to review it.", 'Конечно. Пришлю в среду вечером, чтобы у вас было время посмотреть.', 'Отлично: берёте инициативу с запасом.', 'end'),
          O('ok', 'Yes, by Thursday.', 'Да, к четвергу.', 'Нормально.', 'end'),
          O('awkward', "I'll try, but I have a lot of work.", 'Постараюсь, но у меня много работы.', 'Звучит как оправдание заранее. Если сроки нереальны — обсудите конкретно.', 'end', "Let me know today if Thursday is a problem.", "Если не успеваешь к четвергу, скажи мне сегодня.")] },
        end: { npc: "Thanks. You did a great job overall. Keep it up!", ru: "Спасибо. В целом ты отлично справился. Продолжай в том же духе!", end: true }
      }
    },
    {
      id: 'd-landlord', topic: 'problems', level: 'B2', title: 'Сломанный бойлер', partner: 'Mr Grant', scenario: 's-landlord',
      setting: 'The boiler in your flat has broken down in winter. You call your landlord.', settingRu: 'Зимой в квартире сломался бойлер. Вы звоните арендодателю.',
      learn: ["There's a problem with", "won't turn on", "I'd appreciate it if", 'Is there any way'],
      start: 'a',
      nodes: {
        a: { npc: 'Hello, Grant speaking.', ru: 'Алло, Грант слушает.', options: [
          O('best', "Hello Mr Grant, it's Alex from flat 4. I'm afraid there's a problem with the boiler.", 'Здравствуйте, мистер Грант, это Алекс из 4-й квартиры. Боюсь, проблема с бойлером.', 'I\'m afraid… — вежливое введение плохой новости.', 'b'),
          O('ok', 'Hello, the boiler is broken.', 'Здравствуйте, бойлер сломан.', 'Понятно, но стоит представиться.', 'b'),
          O('wrong', 'Your boiler is rubbish again!', 'Ваш бойлер опять барахло!', 'Грубо — с арендодателем лучше сохранять хорошие отношения.', 'b', "There's no need for that tone.", 'Не нужно таким тоном.')] },
        b: { npc: 'Oh dear. What exactly is happening?', ru: 'Ох. Что именно происходит?', options: [
          O('best', "It won't turn on, and there's been no hot water or heating since last night.", 'Он не включается, и со вчерашнего вечера нет горячей воды и отопления.', 'Отлично: won\'t turn on + Present Perfect для длительности.', 'c'),
          O('ok', "It doesn't work.", 'Он не работает.', 'Слишком общо — дайте подробности.', 'c'),
          O('awkward', 'It is dead.', 'Он мёртв.', 'Разговорно и неточно. Опишите симптомы.', 'c')] },
        c: { npc: 'I see. I can ask a plumber to come on Monday.', ru: 'Понятно. Могу попросить сантехника прийти в понедельник.', options: [
          O('best', "I'd appreciate it if someone could come sooner — it's below zero outside and we have a baby.", 'Был бы признателен, если бы кто-то пришёл раньше — на улице минус, а у нас малыш.', 'Вежливая настойчивость + веская причина.', 'd'),
          O('ok', 'Monday is too late for us.', 'Понедельник для нас слишком поздно.', 'Понятно, но без объяснения причины.', 'd'),
          O('awkward', 'Okay, Monday.', 'Хорошо, понедельник.', 'Вы соглашаетесь провести выходные без отопления — стоит настоять вежливо.', 'd', "Actually, Monday is a long time to go without heating.", "Хотя до понедельника без отопления всё-таки долго.")] },
        d: { npc: "I don't want to leave you without heating. I'll call an emergency service today.", ru: "Не хочу оставлять вас без отопления. Сегодня вызову аварийную службу.", options: [
          O('best', 'Thank you, I really appreciate it. Could you let me know what time they\'ll come?', 'Спасибо, очень признателен. Сообщите, во сколько они придут?', 'Отлично: благодарность + практичный вопрос.', 'e'),
          O('ok', 'Thanks.', 'Спасибо.', 'Нормально, но стоит уточнить время.', 'e'),
          O('awkward', 'Finally.', 'Наконец-то.', 'Звучит неблагодарно — он пошёл вам навстречу.', 'e')] },
        e: { npc: 'Of course. And I\'ll bring you an electric heater in the meantime.', ru: 'Конечно. А пока привезу вам электрообогреватель.', options: [
          O('best', "That's very kind of you. Thanks for sorting this out so quickly.", 'Очень любезно. Спасибо, что так быстро всё решаете.', 'sort out — улаживать. Тёплое завершение.', 'end'),
          O('ok', 'Good, thank you.', 'Хорошо, спасибо.', 'Нормально.', 'end'),
          O('awkward', 'A heater is not enough.', 'Обогревателя недостаточно.', 'Он уже решает проблему — лишняя претензия портит отношения.', 'end')] },
        end: { npc: "No problem. I'll text you once I've spoken to them.", ru: 'Не за что. Напишу, как только поговорю с ними.', end: true }
      }
    },
    {
      id: 'd-networking', topic: 'greetings', level: 'B2', title: 'Нетворкинг на конференции', partner: 'Daniel',
      setting: 'During a coffee break at a marketing conference, a stranger starts a conversation.', settingRu: 'В кофе-брейк на маркетинговой конференции с вами заговаривает незнакомец.',
      learn: ["I don't think we've met.", 'What brings you here?', "Let's keep in touch.", 'It was nice talking to you.'],
      start: 'a',
      nodes: {
        a: { npc: "Hi, I don't think we've met. I'm Daniel, from BrightAds.", ru: 'Здравствуйте, кажется, мы не знакомы. Я Дэниел из BrightAds.', options: [
          O('best', 'Nice to meet you, Daniel. I\'m Kira — I work in digital marketing at a travel start-up.', 'Приятно познакомиться, Дэниел. Я Кира — занимаюсь цифровым маркетингом в тревел-стартапе.', 'Отлично: имя + краткая «визитка».', 'b'),
          O('ok', 'Hello, I am Kira.', 'Здравствуйте, я Кира.', 'Нормально, но добавьте, чем занимаетесь.', 'b'),
          O('awkward', 'I know. We have not met.', 'Знаю. Мы не встречались.', 'Звучит холодно — это же приглашение к знакомству.', 'b')] },
        b: { npc: 'Oh, interesting! What brings you to the conference?', ru: 'О, интересно! Что привело вас на конференцию?', options: [
          O('best', "Mainly the talk on AI in advertising. We're trying to figure out how to use it without losing the personal touch.", 'В основном доклад об ИИ в рекламе. Пытаемся понять, как его использовать, не теряя «человечности».', 'Отлично: конкретика даёт тему для разговора.', 'c'),
          O('ok', 'I want to learn new things.', 'Хочу узнать новое.', 'Слишком общо.', 'c'),
          O('awkward', 'My boss sent me.', 'Меня отправил начальник.', 'Честно, но звучит так, будто вам неинтересно.', 'c', 'Ha, fair enough!', 'Ха, понятно!')] },
        c: { npc: "I'm here for the session on AI in advertising. We've been trying it out for a few months.", ru: "Я пришёл на секцию об ИИ в рекламе. Мы уже несколько месяцев экспериментируем с ним.", options: [
          O('best', "Really? I'd love to hear how it's going. What's worked best so far?", 'Правда? Очень интересно, как успехи. Что пока работает лучше всего?', 'Открытый вопрос — лучший инструмент нетворкинга.', 'd'),
          O('ok', 'Is it good?', 'И как, хорошо?', 'Нормально, но закрытый вопрос сужает беседу.', 'd'),
          O('awkward', 'We are better at it, I think.', 'Думаю, у нас лучше получается.', 'Соревновательный тон отталкивает.', 'd')] },
        d: { npc: "Mostly personalising email subject lines. Open rates went up by about twenty percent. Anyway, I should find my next session.", ru: 'В основном персонализация тем писем. Открываемость выросла процентов на двадцать. Впрочем, мне пора на следующую секцию.', options: [
          O('best', "That's impressive. Let's keep in touch — could I add you on LinkedIn?", 'Впечатляет. Давайте поддерживать связь — могу добавить вас в LinkedIn?', 'Отлично: естественный переход к обмену контактами.', 'end', "Absolutely. Send me a request.", "Конечно. Пришлите мне приглашение."),
          O('ok', 'Okay, bye.', 'Хорошо, пока.', 'Упущенная возможность обменяться контактами.', 'end'),
          O('awkward', 'Can you send me all your data?', 'Можете прислать мне все ваши данные?', 'Слишком навязчиво для первого знакомства.', 'end', "Hmm, I'm afraid that's confidential.", 'Хм, боюсь, это конфиденциально.')] },
        end: { npc: "It was nice talking to you. Enjoy the rest of the conference!", ru: "Было приятно пообщаться. Хорошего продолжения конференции!", end: true }
      }
    },
    {
      id: 'd-apology', topic: 'reactions', level: 'B2', title: 'Извинение перед другом', partner: 'Nina',
      setting: 'You forgot your friend Nina\'s birthday party last weekend. You meet her in a café.', settingRu: 'Вы забыли про день рождения подруги Нины в прошлые выходные. Встречаетесь с ней в кафе.',
      learn: ["I didn't mean to", 'No harm done.', "I'm sorry to hear that.", 'I can imagine.'],
      start: 'a',
      nodes: {
        a: { npc: "Oh. Hi.", ru: 'А. Привет.', options: [
          O('best', "Nina, I owe you a huge apology. I completely forgot about your party, and I feel terrible.", 'Нина, я должен тебе огромное извинение. Я совсем забыл про твою вечеринку, мне ужасно стыдно.', 'Отлично: прямое извинение без оправданий.', 'b'),
          O('ok', 'Sorry about Saturday.', 'Извини за субботу.', 'Слишком коротко для такой ситуации.', 'b'),
          O('wrong', "Hi! Why are you so cold with me?", 'Привет! Почему ты такая холодная со мной?', 'Вы переводите вину на неё.', 'b', 'Seriously? You don\'t know?', 'Серьёзно? Ты не знаешь?')] },
        b: { npc: "I kept checking my phone all evening. I thought something had happened to you.", ru: 'Я весь вечер проверяла телефон. Думала, с тобой что-то случилось.', options: [
          O('best', "I can imagine how that felt. There's no excuse — I didn't mean to let you down.", 'Представляю, каково это было. Мне нет оправдания — я не хотел тебя подвести.', 'Признание её чувств — ключ к искреннему извинению.', 'c'),
          O('ok', "I didn't want this to happen.", 'Я не хотел, чтобы так вышло.', 'Нормально.', 'c'),
          O('awkward', 'I was very busy, you know.', 'Я был очень занят, знаешь ли.', 'Оправдание обесценивает извинение.', 'c', 'Busy? Everyone is busy.', 'Занят? Все заняты.')] },
        c: { npc: "Well… I appreciate you saying that.", ru: 'Ну… Спасибо, что говоришь это.', options: [
          O('best', "Can I make it up to you? Let me take you out for dinner this weekend — my treat.", 'Можно я заглажу вину? Приглашаю тебя на ужин в выходные — я угощаю.', 'make it up to someone — загладить вину.', 'd'),
          O('ok', 'So are we okay now?', 'Так мы помирились?', 'Слишком быстро — дайте ей время.', 'd', "Getting there. Let's have dinner this weekend and talk.", "Уже лучше. Давай поужинаем на выходных и поговорим."),
          O('awkward', 'Good, so let\'s forget about it.', 'Хорошо, значит, забудем.', 'Звучит так, будто вам неважны её чувства.', 'd', "I'd rather talk it through over dinner this weekend.", "Я бы лучше обсудила это за ужином на выходных.")] },
        d: { npc: "One condition, though. You're choosing a really good restaurant!", ru: "Только одно условие. Ты выбираешь по-настоящему хороший ресторан!", options: [
          O('best', "Deal! And I've set three reminders for your next birthday.", 'Договорились! И я поставил три напоминания на твой следующий день рождения.', 'Лёгкий юмор после серьёзного разговора снимает напряжение.', 'end'),
          O('ok', 'Of course.', 'Конечно.', 'Нормально.', 'end'),
          O('awkward', 'Expensive ones are not always good.', 'Дорогие не всегда хорошие.', 'Сейчас не время спорить о ресторанах.', 'end')] },
        end: { npc: 'Ha! Okay, no harm done. Now tell me what I missed at work.', ru: 'Ха! Ладно, ничего страшного. А теперь рассказывай, что я пропустила на работе.', end: true }
      }
    },
    {
      id: "d-repair-limit", topic: "problems", level: "B2", title: "Согласовать замену детали", partner: "Technician", scenario: "s-repair-limit",
      setting: "A cheaper part is available today. You prefer the original part, provided it arrives before Friday's concert.", settingRu: "Недорогая деталь есть сегодня. Вы предпочитаете оригинальную, если она придёт до пятничного концерта.",
      start: "a",
      nodes: {
        a: { npc: "Shall I fit the cheaper part today?", ru: "Установить более дешёвую деталь сегодня?", options: [
          O("best", "Before you do, could you check when the original would arrive?", "Сначала проверьте, пожалуйста, когда придёт оригинальная.", "Вы оставляете заказ открытым до уточнения срока.", "b"),
          O("ok", "I'd prefer the original.", "Я предпочёл бы оригинальную.", "Предпочтение понятно, но мастер ещё не знает про срок.", "clarify")] },
        clarify: { npc: "Are you happy to wait as long as it takes?", ru: "Вы готовы ждать сколько потребуется?", options: [
          O("best", "Only if it's here in time for Friday's concert.", "Только если она придёт к пятничному концерту.", "Only if ограничивает согласие конкретным сроком.", "b"),
          O("wrong", "Friday is when you can start looking for it.", "В пятницу можете начать её искать.", "Концерт состоится в пятницу. Начинать поиск в этот день поздно.", "pause")] },
        b: { npc: "The original won't be here until Monday. The other part is ready to fit.", ru: "Оригинальная придёт только в понедельник. Вторую можно установить сейчас.", options: [
          O("best", "In that case, go ahead with the cheaper one today.", "Тогда ставьте сегодня ту, что дешевле.", "In that case связывает решение с новой информацией о сроке.", "end"),
          O("wrong", "Great, I'll use the original at Friday's concert.", "Отлично, на пятничном концерте сыграю с оригинальной деталью.", "Названный срок доставки этого не позволяет.", "pause")] },
        end: { npc: "I'll fit it this afternoon and call when it's ready.", ru: "Поставлю её после обеда и позвоню, когда всё будет готово.", end: true },
        pause: { npc: "I'll wait for clear instructions before ordering anything.", ru: "Дождусь точных указаний, прежде чем что-либо заказывать.", end: true }
      }
    },
    {
      id: "d-rota-swap", topic: "work", level: "B2", title: "Зафиксировать частичную подмену", partner: "Mara", scenario: "s-rota-swap",
      setting: "You can cover the desk from noon to two, but the shift runs until four.", settingRu: "Вы можете подменить коллегу с двенадцати до двух, а смена длится до четырёх.",
      start: "a",
      nodes: {
        a: { npc: "Can I put you down for the afternoon desk shift?", ru: "Могу записать вас на дневную смену за стойкой?", options: [
          O("best", "I can cover noon to two. Someone else would need to take the last two hours.", "С двенадцати до двух я могу. На последние два часа нужен кто-то ещё.", "Вы точно определяете объём своего согласия.", "b"),
          O("ok", "I should be able to help in the afternoon.", "Думаю, днём я смогу помочь.", "Фраза допускает, что вы готовы остаться до конца.", "clarify")] },
        clarify: { npc: "Does that include closing the desk at four?", ru: "Это включает закрытие стойки в четыре?", options: [
          O("best", "No, I have to leave at two.", "Нет, в два мне нужно уйти.", "Явная граница помогает составить график.", "b"),
          O("wrong", "Of course, put me down until four.", "Конечно, запишите меня до четырёх.", "Вы обещаете время, которого у вас нет.", "pause")] },
        b: { npc: "Sam can start at two. How shall I enter that on the rota?", ru: "Сэм может начать в два. Как это записать в графике?", options: [
          O("best", "List me until two and Sam from two until four.", "Укажите меня до двух, а Сэма с двух до четырёх.", "У передачи смены есть точное время и оба ответственных.", "end"),
          O("wrong", "Just put both names against the whole shift.", "Просто запишите обоих на всю смену.", "По такой записи нельзя определить, кто отвечает за стойку после двух.", "pause")] },
        end: { npc: "Done. Each of you has a separate time slot.", ru: "Готово. У каждого теперь свой промежуток времени.", end: true },
        pause: { npc: "I'll hold off on changing the rota until the hours are clear.", ru: "Подожду с изменением графика, пока не прояснятся часы.", end: true }
      }
    },
    {
      id: "d-print-proof", topic: "work", level: "B2", title: "Согласовать тираж без лишних расходов", partner: "Cal", scenario: "s-print-proof",
      setting: "The poster layout is approved. Only the colour needs a check on paper before two hundred copies are printed.", settingRu: "Макет плаката согласован. Прежде чем печатать двести экземпляров, осталось проверить цвет на бумаге.",
      start: "a",
      nodes: {
        a: { npc: "Can I take your email as approval to print the full run?", ru: "Можно считать ваше письмо разрешением печатать весь тираж?", options: [
          O("best", "It covers the layout only. Could you print one colour proof first?", "Оно касается только макета. Сначала напечатайте, пожалуйста, один цветопробный экземпляр.", "Вы разграничиваете согласование макета и запуск тиража.", "b"),
          O("ok", "The layout looks good to me.", "На мой взгляд, макет хороший.", "Печатнику всё ещё неясно, можно ли запускать тираж.", "clarify")] },
        clarify: { npc: "So shall I start all two hundred?", ru: "Запускать все двести?", options: [
          O("best", "Please hold off until we've seen a colour proof.", "Подождите, пока мы не увидим цветопробу.", "Hold off until задаёт условие начала печати.", "b"),
          O("wrong", "Yes, we can check the colour on the last one.", "Да, проверим цвет на последнем экземпляре.", "Тогда цвет проверят только после расходов на весь тираж.", "pause")] },
        b: { npc: "The proof can be ready at noon. What counts as approval after that?", ru: "Пробный экземпляр будет готов к полудню. Что после этого считать согласованием?", options: [
          O("best", "Wait for my written approval before you print the rest.", "Дождитесь моего письменного согласования перед печатью остальных.", "Печатник получает однозначное условие запуска.", "end"),
          O("wrong", "If I don't reply, assume the colour is fine.", "Если я не отвечу, считайте, что с цветом всё в порядке.", "Молчание не подтверждает, что вы успели проверить образец.", "pause")] },
        end: { npc: "I'll print one copy and wait for your message.", ru: "Напечатаю один экземпляр и дождусь вашего сообщения.", end: true },
        pause: { npc: "Let's pause the job until we agree how to approve it.", ru: "Приостановим заказ, пока не договоримся, как его согласовывать.", end: true }
      }
    },
    {
      id: "d-quiet-hour", topic: "plans", level: "B2", title: "Отказать в постоянном переносе", partner: "Liz", scenario: "s-quiet-hour",
      setting: "You can move choir practice on one Thursday, but your members cannot change every week.", settingRu: "Хор может перенести одну четверговую репетицию, но постоянно менять время участники не могут.",
      start: "a",
      nodes: {
        a: { npc: "Could the choir start an hour later on Thursdays?", ru: "Хор мог бы начинать по четвергам на час позже?", options: [
          O("best", "We could manage it this Thursday. Is it just for the one session?", "В этот четверг мы могли бы. Речь только об одном занятии?", "Вы уточняете период, прежде чем что-либо обещать.", "b"),
          O("ok", "Thursday should be fine.", "Четверг должен подойти.", "Пока непонятно, согласились ли вы на один четверг или на каждый.", "clarify")] },
        clarify: { npc: "Can I tell my group this will be the regular arrangement?", ru: "Можно сказать группе, что теперь так будет всегда?", options: [
          O("best", "Please tell them it's a one-off for this week.", "Скажите, пожалуйста, что это разовое изменение на этой неделе.", "A one-off означает единичный случай.", "b"),
          O("wrong", "Yes, you can count on it every week.", "Да, можете рассчитывать на это каждую неделю.", "У участников хора нет такой возможности.", "pause")] },
        b: { npc: "All right, just this Thursday. What shall we put on next week's notice?", ru: "Хорошо, только в этот четверг. Что напишем в объявлении на следующую неделю?", options: [
          O("best", "Use our usual time again next week, please.", "На следующую неделю снова укажите обычное время.", "Вы уточняете, когда вернётся привычное расписание.", "end"),
          O("wrong", "Leave the later time there indefinitely.", "Оставьте позднее время на неопределённый срок.", "Так временное изменение превратится в постоянное.", "pause")] },
        end: { npc: "I'll put both dates and times on the notice.", ru: "Укажу обе даты и оба времени в объявлении.", end: true },
        pause: { npc: "I'll wait before posting any new times.", ru: "Пока воздержусь от объявления нового времени.", end: true }
      }
    },
    {
      id: "d-survey-window", topic: "opinions", level: "B2", title: "Предложить проверку до смены расписания", partner: "Vic", scenario: "s-survey-window", learn: ["Just to clarify"],
      setting: "You have evening survey results and a week before the pool timetable must be confirmed.", settingRu: "У вас есть результаты вечернего опроса и неделя до утверждения расписания бассейна.",
      start: "a",
      nodes: {
        a: { npc: "Almost everyone here wants a later start. Can we announce it?", ru: "Почти все здесь хотят открываться позже. Можно объявлять?", options: [
          O("best", "Could we ask the early swimmers before we announce a change?", "Может, до объявления спросим тех, кто плавает рано утром?", "Вы предлагаете способ проверить мнение пропущенной группы.", "b"),
          O("ok", "I'm not sure about those figures.", "Я сомневаюсь в этих цифрах.", "Сомнение выражено, но пока непонятно, что именно проверить.", "clarify")] },
        clarify: { npc: "Do you think someone added the numbers up wrong?", ru: "Вы думаете, кто-то неправильно сложил числа?", options: [
          O("best", "Just to clarify, the arithmetic may be fine. We haven't heard from the morning visitors.", "Уточню. Арифметика может быть верной. Мы не слышали мнения утренних посетителей.", "Вы точно называете причину сомнений.", "b"),
          O("wrong", "Yes, evening visitors cannot count.", "Да, вечерние посетители не умеют считать.", "Для такого вывода нет оснований. Дело в составе опрошенных.", "pause")] },
        b: { npc: "We have a week. What's a practical next step?", ru: "У нас неделя. Что можно сделать?", options: [
          O("best", "Use the same questions at opening time and compare the replies.", "Зададим те же вопросы при открытии и сравним ответы.", "Одинаковые вопросы помогут сравнить ответы двух групп.", "end"),
          O("wrong", "Ask the same evening group again tomorrow.", "Спросим ту же вечернюю группу ещё раз завтра.", "Повтор среди той же группы не даёт мнения утренних посетителей.", "pause")] },
        end: { npc: "I'll leave the forms at the front desk for the morning staff.", ru: "Я оставлю анкеты на стойке для утренней смены.", end: true },
        pause: { npc: "Let's keep the current hours while we decide how to ask everyone.", ru: "Сохраним нынешние часы, пока решаем, как узнать мнение всех групп.", end: true }
      }
    },

    /* ---------------- C1 ---------------- */
    {
      id: 'd-salary', topic: 'work', level: 'C1', title: 'Переговоры о зарплате', partner: 'HR Director', scenario: 's-negotiation',
      setting: 'You have received a job offer and are negotiating the salary with the HR director.', settingRu: 'Вы получили оффер и обсуждаете зарплату с HR-директором.',
      learn: ['I see your point, but', 'bring to the table', 'Having said that', "I'd have to disagree."],
      start: 'a',
      nodes: {
        a: { npc: 'We\'re delighted to offer you the position. The starting salary would be fifty-two thousand.', ru: 'Рады предложить вам должность. Стартовая зарплата — пятьдесят две тысячи.', options: [
          O('best', "Thank you, I'm genuinely excited about the role. Having said that, I was hoping for something closer to sixty, given my experience.", 'Спасибо, я искренне рад этой роли. Однако я рассчитывал на сумму ближе к шестидесяти с учётом моего опыта.', 'Отлично: благодарность + вежливая, аргументированная контрпозиция.', 'b'),
          O('ok', 'I would like more money.', 'Я бы хотел больше денег.', 'Прямолинейно и без аргументов — слабая позиция.', 'b'),
          O('wrong', "That's far too low. I won't accept it.", 'Это слишком мало. Я не соглашусь.', 'Ультиматум в начале переговоров сужает пространство для манёвра.', 'b', "I see. Well, I'm not sure how much flexibility there is.", 'Понятно. Не уверена, что есть пространство для манёвра.')] },
        b: { npc: "I understand. Our budget for this band is quite tight, though.", ru: 'Понимаю. Но бюджет для этой грейдовой вилки довольно ограничен.', options: [
          O('best', "I appreciate that. I'd point out that I'd be bringing direct experience with the exact platform you're migrating to, which should shorten the onboarding considerably.", 'Понимаю. Замечу, что у меня прямой опыт с платформой, на которую вы переходите, — это заметно сократит адаптацию.', 'Отлично: аргумент ценности, а не личных потребностей.', 'c'),
          O('ok', 'But I have a lot of experience.', 'Но у меня большой опыт.', 'Верно, но размыто. Покажите конкретную ценность.', 'c'),
          O('awkward', 'Another company offered me more.', 'Другая компания предложила больше.', 'Может сработать, но без деталей звучит как блеф.', 'c', "I see. Let me check what we can offer.", "Понимаю. Посмотрю, что мы можем предложить.")] },
        c: { npc: "I could go up to fifty-six, plus a review after six months.", ru: "Могу предложить пятьдесят шесть тысяч и пересмотр зарплаты через полгода.", options: [
          O('best', "That's a step in the right direction. Would it be possible to put the six-month review and its criteria in writing?", 'Это шаг в правильном направлении. Можно ли зафиксировать пересмотр через полгода и его критерии письменно?', 'Отлично: принимаете движение и закрепляете условия.', 'd'),
          O('ok', 'Okay, I accept fifty-six.', 'Хорошо, принимаю пятьдесят шесть.', 'Приемлемо, но стоит закрепить условия пересмотра.', 'd'),
          O('awkward', 'Only fifty-six? Come on.', 'Всего пятьдесят шесть? Да ладно.', 'Пренебрежение к уступке портит атмосферу.', 'd')] },
        d: { npc: "Fifty-six is our limit. I'll put the six-month review and the performance targets in the contract.", ru: "Пятьдесят шесть тысяч — наш предел. Включу в договор пересмотр через полгода и показатели, по которым оценим результаты.", options: [
          O('best', 'In that case, I\'m happy to accept. I look forward to getting started.', 'В таком случае я с радостью принимаю. С нетерпением жду начала работы.', 'Чёткое и позитивное завершение переговоров.', 'end'),
          O('ok', 'Good. Deal.', 'Хорошо. Договорились.', 'Нормально, но суховато.', 'end'),
          O('awkward', 'And can I also have more holidays?', 'А можно ещё отпуск побольше?', 'Новые требования после договорённости выглядят как неуважение к процессу.', 'end', "Let's keep to what we've agreed, shall we?", 'Давайте придерживаться достигнутого, хорошо?')] },
        end: { npc: 'Wonderful. Welcome aboard!', ru: 'Чудесно. Добро пожаловать в команду!', end: true }
      }
    },
    {
      id: 'd-team-conflict', topic: 'opinions', level: 'C1', title: 'Конфликт в команде', partner: 'Marcus',
      setting: 'As a team lead, you talk to Marcus, who has been openly criticising a colleague\'s work in meetings.', settingRu: 'Вы тимлид и говорите с Маркусом, который открыто критикует работу коллеги на встречах.',
      learn: ['I take your point', 'The way I see it', 'on the same page', "That's debatable."],
      start: 'a',
      nodes: {
        a: { npc: "You wanted to see me?", ru: 'Вы хотели меня видеть?', options: [
          O('best', "Yes, thanks for coming. I wanted to talk about how yesterday's meeting went — I'd like to hear your side first.", 'Да, спасибо, что пришёл. Хотел обсудить вчерашнюю встречу — сначала хочу выслушать тебя.', 'Отлично: начинаете с вопроса, а не с обвинения.', 'b'),
          O('ok', 'Yes. We need to talk about your behaviour.', 'Да. Нам нужно поговорить о твоём поведении.', 'Жёстко: собеседник сразу занимает оборону.', 'b'),
          O('wrong', 'You were totally out of line yesterday.', 'Ты вчера перешёл все границы.', 'Обвинение без разговора обостряет конфликт.', 'b', "Excuse me? I was just being honest.", 'Простите? Я просто был честен.')] },
        b: { npc: "Look, Priya's report had serious errors. Someone had to say it.", ru: 'Слушайте, в отчёте Прии были серьёзные ошибки. Кто-то должен был это сказать.', options: [
          O('best', "I take your point about the errors — they did need addressing. My concern is more about how and where it was raised.", 'Про ошибки я согласен — их нужно было обсудить. Меня больше беспокоит, как и где это было сказано.', 'Отлично: разделяете суть и форму.', 'c'),
          O('ok', 'Maybe, but you were rude.', 'Может быть, но ты был груб.', 'Честно, но формулировка вызывает спор.', 'c'),
          O('awkward', 'Her report was fine.', 'С её отчётом всё было в порядке.', 'Вы отрицаете реальные ошибки — теряете доверие.', 'c', 'With respect, it really wasn\'t.', 'При всём уважении, это не так.')] },
        c: { npc: "So what, I should just stay quiet when something's wrong?", ru: 'И что, мне молчать, когда что-то не так?', options: [
          O('best', "Not at all. The way I see it, feedback like that lands better one-to-one first. In front of the client, it undermined the whole team.", 'Вовсе нет. На мой взгляд, такая обратная связь лучше работает сначала один на один. При клиенте это подорвало доверие ко всей команде.', 'Объясняете последствия, а не морализируете.', 'd'),
          O('ok', 'No, but be nicer.', 'Нет, но будь помягче.', 'Слишком расплывчато.', 'd'),
          O('awkward', 'Yes, that would be better.', 'Да, так было бы лучше.', 'Вы призываете скрывать проблемы — это вредно.', 'd', 'That seems like a bad idea for quality.', 'Это плохо скажется на качестве.')] },
        d: { npc: "I do regret raising it in front of the client. I should talk to Priya privately.", ru: "Жалею, что поднял этот вопрос при клиенте. Надо поговорить с Прией наедине.", options: [
          O('best', "I appreciate you hearing me out. Would you be willing to go through the report with Priya this week?", 'Спасибо, что выслушал. Готов на этой неделе разобрать отчёт вместе с Прией?', 'Переход к конструктивному действию.', 'end'),
          O('ok', 'Good. Don\'t do it again.', 'Хорошо. Больше так не делай.', 'Решение принято, но тон командный.', 'end'),
          O('awkward', 'I knew you would agree eventually.', 'Я знал, что ты в итоге согласишься.', 'Самодовольство сводит на нет достигнутое.', 'end')] },
        end: { npc: "I'll talk to her this week and apologise for the way I raised it.", ru: "На этой неделе поговорю с ней и извинюсь за то, как я об этом сказал.", end: true }
      }
    },
    {
      id: 'd-qa', topic: 'work', level: 'C1', title: 'Вопросы после презентации', partner: 'Audience member',
      setting: 'You have just presented a new product strategy to senior management. Now it is Q&A time.', settingRu: 'Вы представили новую стратегию продукта руководству. Время вопросов.',
      learn: ["That's a good point.", 'Just to clarify', "I'll get back to you.", 'As far as I know'],
      start: 'a',
      nodes: {
        a: { npc: "Thanks. My concern is the timeline. Isn't launching in March rather ambitious?", ru: 'Спасибо. Меня беспокоят сроки. Запуск в марте — не слишком ли амбициозно?', options: [
          O('best', "That's a fair concern. It is ambitious, which is why we've built in a two-week buffer and a phased rollout.", 'Обоснованное опасение. Это амбициозно, поэтому мы заложили двухнедельный запас и поэтапный запуск.', 'Признали риск и показали, как им управляете.', 'b'),
          O('ok', 'No, it is realistic.', 'Нет, это реально.', 'Без аргументов звучит неубедительно.', 'b'),
          O('awkward', "Everything is ambitious if you think negatively.", 'Всё амбициозно, если мыслить негативно.', 'Звучит как упрёк спрашивающему.', 'b', "I'm simply asking about risk.", 'Я просто спрашиваю о рисках.')] },
        b: { npc: 'And what happens if the supplier delays the components?', ru: 'А если поставщик задержит комплектующие?', options: [
          O('best', "Good question. We've already identified a second supplier, although their unit cost is about eight percent higher.", 'Хороший вопрос. У нас уже есть второй поставщик, хотя его цена за единицу примерно на восемь процентов выше.', 'Честно называете и решение, и его цену.', 'c'),
          O('ok', 'We will find another supplier.', 'Найдём другого поставщика.', 'Слишком общо.', 'c'),
          O('awkward', "That won't happen.", 'Такого не случится.', 'Отрицание риска подрывает доверие.', 'c', "With respect, you can't guarantee that.", 'При всём уважении, вы не можете этого гарантировать.')] },
        c: { npc: 'Do you have figures on how that would affect the margin?', ru: 'Есть ли цифры, как это повлияет на маржу?', options: [
          O('best', "I don't have the exact figure to hand, and I'd rather not guess. I'll get back to you with it by the end of the day.", 'Точной цифры под рукой нет, и гадать не хочу. Пришлю её до конца дня.', 'Отлично: честно признаёте и берёте обязательство.', 'd'),
          O('ok', 'Maybe two or three percent.', 'Может, два-три процента.', 'Догадки на встрече с руководством рискованны.', 'd'),
          O('awkward', 'That is not my department.', 'Это не мой отдел.', 'Уход от ответственности на своей же презентации.', 'd')] },
        d: { npc: 'Fine. Overall, I think it\'s a strong proposal.', ru: 'Хорошо. В целом, думаю, предложение сильное.', options: [
          O('best', "Thank you — and thanks for the challenging questions. They'll help us stress-test the plan.", 'Спасибо — и спасибо за непростые вопросы. Они помогут проверить план на прочность.', 'Благодарность за критику — признак зрелости.', 'end'),
          O('ok', 'Thank you very much.', 'Большое спасибо.', 'Нормально.', 'end'),
          O('awkward', 'I know.', 'Я знаю.', 'Самоуверенно и невежливо.', 'end')] },
        end: { npc: "Thanks. I'll look out for the updated figures.", ru: "Спасибо. Буду ждать уточнённых цифр.", end: true }
      }
    },
    {
      id: 'd-decline', topic: 'plans', level: 'C1', title: 'Вежливый отказ', partner: 'Rachel', scenario: 's-decline-invite',
      setting: 'Rachel, a senior colleague, asks you to lead a volunteer project. You are already overloaded.', settingRu: 'Старшая коллега Рэйчел просит вас возглавить волонтёрский проект. Вы и так перегружены.',
      learn: ['I was wondering if', 'Having said that', 'take a rain check', "I'm swamped."],
      start: 'a',
      nodes: {
        a: { npc: "I was wondering if you'd be interested in leading our new mentoring programme. You'd be perfect for it.", ru: 'Хотела спросить, не возьмётесь ли вы руководить новой программой наставничества. Вы идеально подходите.', options: [
          O('best', "That's really kind of you to think of me, and it sounds like a great initiative.", 'Очень приятно, что вы подумали обо мне, и инициатива звучит отлично.', 'Начните с признательности — отказ воспримут мягче.', 'b'),
          O('ok', 'Thank you, but I have a lot of work.', 'Спасибо, но у меня много работы.', 'Слишком быстрый отказ.', 'b'),
          O('wrong', 'No, I really don\'t have time for that.', 'Нет, у меня точно нет на это времени.', 'Резко и может обидеть старшую коллегу.', 'b', 'Oh. Right. Sorry I asked.', 'А. Понятно. Извините, что спросила.')] },
        b: { npc: "Could you lead it if we adjusted the schedule?", ru: "Вы смогли бы возглавить программу, если бы мы изменили график?", options: [
          O('best', "Having said that, I'm fully committed to the Q3 launch until October, and I wouldn't be able to give the programme the attention it deserves.", 'Однако до октября я полностью занят запуском в третьем квартале и не смогу уделить программе должного внимания.', 'Отказ с конкретной причиной и заботой о качестве проекта.', 'c'),
          O('ok', "I'm swamped at the moment.", 'Сейчас я завален работой.', 'Понятно, но коротко — может показаться отговоркой.', 'c'),
          O('awkward', 'Maybe. I don\'t know. Perhaps.', 'Может. Не знаю. Возможно.', 'Неопределённость хуже вежливого «нет».', 'c', "I'll need a clear answer by Friday.", 'Мне нужен чёткий ответ к пятнице.')] },
        c: { npc: "I understand. That's a shame, though.", ru: 'Понимаю. Жаль, конечно.', options: [
          O('best', "Could I suggest Tom? He's been keen to take on more responsibility. And I'd be glad to run one session myself once the launch is over.", 'Могу предложить Тома? Он хотел больше ответственности. А после запуска я с радостью проведу одно занятие сам.', 'Альтернатива + частичное участие — отказ превращается в помощь.', 'end'),
          O('ok', 'Maybe next year.', 'Может, в следующем году.', 'Нормально, но без конкретики.', "later"),
          O('awkward', 'Yes, but it is not my problem.', 'Да, но это не моя проблема.', 'Грубо — отношения испорчены.', "declined")] },
        end: { npc: "That's a great idea — I'll talk to Tom. And I'll hold you to that session!", ru: 'Отличная идея — поговорю с Томом. И я запомню про занятие!', end: true },
        declined: { npc: "I'll ask someone else, then.", ru: "Тогда попрошу кого-нибудь другого.", end: true },
        later: { npc: "All right, I'll check with you again next year.", ru: "Хорошо, вернусь к этому вопросу в следующем году.", end: true }
      }
    },
    {
      id: "d-photo-credit", topic: "opinions", level: "C1", title: "Ответить семье предполагаемого автора", partner: "Relative", scenario: "s-photo-credit", learn: ["I take your point"],
      setting: "A donor's granddaughter asks the museum to name her grandmother as the photographer. The family owns the print but has no signed negative.", settingRu: "Внучка дарительницы просит музей назвать её бабушку фотографом. У семьи есть отпечаток, но нет подписанного негатива.",
      start: "a",
      nodes: {
        a: { npc: "Surely the fact that she kept it all those years ought to count for something?", ru: "Разве тот факт, что она столько лет его хранила, ничего не значит?", options: [
          O("best", "I take your point. It establishes a family connection. What points to her having taken it?", "Понимаю вашу мысль. Это подтверждает связь с вашей семьёй. Что указывает на то, что снимок сделала она?", "Вы признаёте ценность семейного свидетельства и уточняете, какое утверждение оно подтверждает.", "b"),
          O("awkward", "Family memories can be tricky.", "Семейная память бывает ненадёжной.", "Это звучит как недоверие к собеседнице и оставляет вопрос об авторстве без разбора.", "clarify")] },
        clarify: { npc: "Are you suggesting I've misremembered who owned the print?", ru: "Вы хотите сказать, что я неправильно помню, чей был отпечаток?", options: [
          O("best", "I accept that she owned it. I'm asking a separate question about who took it.", "Я принимаю, что он ей принадлежал. Уточняю другой вопрос — кто его снял.", "Вы отделяете владение отпечатком от авторства снимка.", "b"),
          O("wrong", "Yes. Ownership and authorship amount to the same thing.", "Да. Владение и авторство означают одно и то же.", "Получить отпечаток можно и от другого фотографа.", "pause")] },
        b: { npc: "I have a letter describing the day of the shoot. Would that help?", ru: "У меня есть письмо, где описан день съёмки. Оно пригодится?", options: [
          O("best", "Very much. With your permission, we'd compare its wording and date with the catalogue entry.", "Да. С вашего разрешения мы сопоставим его формулировки и дату с записью в каталоге.", "Вы предлагаете проверяемое действие, сохраняя вывод открытым.", "end"),
          O("wrong", "That settles it. We'll change the attribution before reading the letter.", "Вопрос решён. Изменим авторство ещё до того, как прочтём письмо.", "Само существование письма не устанавливает, что именно в нём подтверждено.", "pause")] },
        end: { npc: "I'll send you a scan with the envelope so you can see the date.", ru: "Пришлю скан с конвертом, чтобы вы могли посмотреть дату.", end: true },
        pause: { npc: "I'd rather wait until we can look at the documents together.", ru: "Я бы предпочла подождать, пока мы вместе не посмотрим документы.", end: true }
      }
    },
    {
      id: "d-panel-recusal", topic: "work", level: "C1", title: "Записать самоотвод в протоколе", partner: "Chair", scenario: "s-panel-recusal",
      setting: "You are taking minutes. A panellist left for one application and returned for the next.", settingRu: "Вы ведёте протокол. Одна участница вышла при рассмотрении одной заявки и вернулась к следующей.",
      start: "a",
      nodes: {
        a: { npc: "Could the record simply say that everyone present agreed?", ru: "Можно просто записать, что все присутствующие согласились?", options: [
          O("best", "It could, provided we identify who was present for that particular decision.", "Можно, если уточнить, кто присутствовал именно при этом решении.", "Provided вводит условие, от которого зависит точность формулировки.", "b"),
          O("awkward", "Unanimous sounds more decisive.", "Слово «единогласно» звучит убедительнее.", "Сила формулировки не устраняет вопрос о составе голосовавших.", "clarify")] },
        clarify: { npc: "Would a reader assume the absent member endorsed it too?", ru: "Может ли читатель решить, что отсутствовавшая участница тоже поддержала решение?", options: [
          O("best", "They might. Let's record the departure before the decision and the return afterwards.", "Вполне. Укажем перед решением, что она вышла, а после него — что вернулась.", "Хронология ясно показывает границы участия.", "b"),
          O("wrong", "We can list her as supporting the decision in spirit.", "Можно записать, что в душе она поддерживала решение.", "Это приписывает человеку позицию, которой он не выражал.", "pause")] },
        b: { npc: "Should we also explain why she left?", ru: "Стоит также объяснить, почему она вышла?", options: [
          O("best", "Record the declared connection and the action taken, using the wording she confirmed.", "Запишите заявленную связь и принятые меры в согласованной с ней формулировке.", "Так в протокол попадут проверенные факты.", "end"),
          O("wrong", "Speculate about which applicant she would have supported.", "Предположите, какого кандидата она бы поддержала.", "Предположение о несостоявшемся голосовании не должно подменять факт.", "pause")] },
        end: { npc: "I'll send her that sentence to check before we circulate the minutes.", ru: "До рассылки протокола я дам ей проверить эту фразу.", end: true },
        pause: { npc: "Let's check the attendance record before drafting that paragraph.", ru: "Проверим список присутствующих, прежде чем писать этот абзац.", end: true }
      }
    },
    {
      id: "d-missing-followup", topic: "work", level: "C1", title: "Ответить на требование убрать оговорку", partner: "Editor", scenario: "s-missing-followup",
      setting: "An editor wants a shorter headline. Only the graduates who returned the survey reported their outcomes.", settingRu: "Редактору нужен короткий заголовок. О своих результатах сообщили только выпускники, вернувшие анкеты.",
      start: "a",
      nodes: {
        a: { npc: "Can we drop “among respondents”? It's taking up half the headline.", ru: "Уберём «среди ответивших»? Это занимает половину заголовка.", options: [
          O("best", "We could use the count instead. “Thirty graduates report using the skills” fits on one line.", "Можно указать число. «Тридцать выпускников сообщили, что применяют навыки» помещается в строку.", "Количество позволяет сократить заголовок без переноса доли на всех выпускников.", "b"),
          O("awkward", "Readers probably know who we mean.", "Читатели, вероятно, и так поймут, кого мы имеем в виду.", "Доля без указания группы допускает неверное прочтение.", "clarify")] },
        clarify: { npc: "Would it matter if they took it to mean the entire class?", ru: "А если они решат, что речь обо всём выпуске, разве это существенно?", options: [
          O("best", "Yes. We have no outcomes for the people who didn't reply.", "Да. У нас нет данных о результатах тех, кто не ответил.", "Вы прямо объясняете, почему обобщение изменит смысл.", "b"),
          O("wrong", "No. A missing reply counts as a positive outcome.", "Нет. Отсутствие ответа считается положительным результатом.", "Из отсутствия ответа нельзя вывести результат участника.", "pause")] },
        b: { npc: "Where do we put the number who were invited?", ru: "Где указать, сколько человек пригласили?", options: [
          O("best", "In the first sentence, alongside the number who actually answered.", "В первом предложении, рядом с числом тех, кто действительно ответил.", "Два числа дают возможность оценить охват опроса.", "end"),
          O("wrong", "Leave it out so the success rate looks higher.", "Опустите его, чтобы показатель успеха выглядел выше.", "Так читателю будет труднее правильно понять долю ответивших.", "pause")] },
        end: { npc: "That keeps the headline short and the figures in view.", ru: "Так заголовок останется коротким, а числа будут на виду.", end: true },
        pause: { npc: "Let's hold the headline until we can agree on what it claims.", ru: "Отложим заголовок, пока не договоримся, что именно он утверждает.", end: true }
      }
    },
    {
      id: "d-verse-credit", topic: "work", level: "C1", title: "Согласовать подпись в аудиоверсии", partner: "Producer", scenario: "s-verse-credit",
      setting: "A producer wants to read a translated poem on air. The print version names the poet and translator beneath the title.", settingRu: "Продюсер хочет прочитать переводное стихотворение в эфире. В печати под заголовком указаны поэт и переводчица.",
      start: "a",
      nodes: {
        a: { npc: "The names are on our website. Could we go straight into the reading?", ru: "Имена есть на нашем сайте. Можно сразу перейти к чтению?", options: [
          O("best", "Listeners may never see that page. Could the introduction name both the poet and the translator?", "Слушатели могут не увидеть страницу. Можно во вступлении назвать и поэта, и переводчицу?", "Предложение учитывает, какие сведения получит именно слушатель.", "b"),
          O("awkward", "Perhaps the website is enough.", "Может быть, сайта достаточно.", "Так остаётся неясно, как слушатель узнает, чью версию он слышит.", "clarify")] },
        clarify: { npc: "Do you mean listeners can work it out from the voice?", ru: "Вы имеете в виду, что слушатели сами догадаются по голосу?", options: [
          O("best", "No. The reader's voice doesn't identify whose translation is being read.", "Нет. Голос чтеца не сообщает, чей перевод звучит.", "Вы различаете исполнителя и автора перевода.", "b"),
          O("wrong", "Yes. A reader is always the translator.", "Да. Чтец всегда сам переводчик.", "В этом нет необходимой связи.", "pause")] },
        b: { npc: "We have room for one short sentence. What wording would you use?", ru: "У нас есть время на одну короткую фразу. Как бы вы её сформулировали?", options: [
          O("best", "“A poem by Lian Wu, translated by Eva Moss” would cover both roles.", "«Стихотворение Лянь У в переводе Евы Мосс» отразит обе роли.", "By и translated by ясно распределяют авторство.", "end"),
          O("wrong", "“Thanks to everyone who helped” will do.", "Достаточно сказать «Спасибо всем, кто помог».", "Общая благодарность оставляет вклад обоих неназванным.", "pause")] },
        end: { npc: "I'll add that line to the presenter's script.", ru: "Добавлю эту фразу в текст ведущего.", end: true },
        pause: { npc: "Let's check the credit with the translator before the recording.", ru: "Уточним у переводчицы, как её представить, прежде чем записывать.", end: true }
      }
    },
    {
      id: "d-access-route", topic: "opinions", level: "C1", title: "Сформулировать проверяемое обещание", partner: "Manager", scenario: "s-access-route",
      setting: "A theatre wants to describe a route that was tried at a matinee. Staff have not yet tested it after dark.", settingRu: "Театр хочет описать маршрут, которым уже воспользовались на дневном спектакле. В темноте сотрудники его пока не проверяли.",
      start: "a",
      nodes: {
        a: { npc: "If it worked at two in the afternoon, why qualify the description at all?", ru: "Если всё получилось в два часа дня, зачем оговаривать условия?", options: [
          O("best", "The route is the same, but we haven't established whether the signs can be read after dark.", "Маршрут тот же, но мы не установили, видны ли указатели в темноте.", "Вы называете конкретное условие, которое могло измениться.", "b"),
          O("ok", "Night visits are a different matter.", "С вечерними посещениями всё иначе.", "Без уточнения это не объясняет, что именно остаётся проверить.", "clarify")] },
        clarify: { npc: "Are you saying the side entrance is closed in the evening?", ru: "Вы хотите сказать, что по вечерам боковой вход закрыт?", options: [
          O("best", "We don't know that. My concern is whether visitors can find it after dark.", "У нас нет таких сведений. Вопрос в том, смогут ли посетители найти его в темноте.", "Вы не выдаёте непроверенное препятствие за установленный факт.", "b"),
          O("wrong", "Yes, assume it's closed whenever the sun sets.", "Да, считайте, что он закрыт после захода солнца.", "Для утверждения о часах работы данных нет.", "pause")] },
        b: { npc: "What could we publish while the evening check is pending?", ru: "Что можно опубликовать, пока вечерняя проверка ещё впереди?", options: [
          O("best", "Describe the daytime route, date the account and give a contact for evening enquiries.", "Опишите дневной маршрут, поставьте дату и дайте контакт для вопросов о вечере.", "Читатель понимает границы проверки и знает, куда обратиться.", "end"),
          O("wrong", "Guarantee that all signs are equally visible at night.", "Гарантируйте, что ночью все указатели видны так же хорошо.", "Такое обещание требует проверки освещения на месте.", "pause")] },
        end: { npc: "I'll arrange the evening visit and publish the daytime details now.", ru: "Организую вечерний визит, а сведения о дневном маршруте опубликую сейчас.", end: true },
        pause: { npc: "Let's postpone the announcement until the wording has been checked.", ru: "Отложим объявление до проверки формулировки.", end: true }
      }
    }
  ];

  var scenarios = [
    /* ---------------- A1 ---------------- */
    {
      id: 's-bakery', topic: 'cafe', level: 'A1', title: 'Пекарня', partner: 'Baker',
      setting: 'You are in a bakery.', settingRu: 'Вы в пекарне.',
      closing: 'Thank you! Have a lovely day.', closingRu: 'Спасибо! Хорошего дня.',
      turns: [
        { npc: 'Hello! What can I get you?', npcRu: 'Здравствуйте! Что вам?', intent: 'Попросите два круассана.',
          accepted: [A('Can I get two croissants, please?', 98), A("I'll have two croissants, please.", 97), A('Two croissants, please.', 95), A("I'd like two croissants, please.", 90)],
          keywords: ['two|2', 'croissant'],
          distractors: [X('I want croissants.', 'task style', 'I want звучит требовательно, и нет количества.')],
          better: 'Can I get two croissants, please?', betterRu: 'Можно мне два круассана?',
          explain: 'Can I get… / I\'ll have… + количество + please.', learn: ['Can I get'] },
        { npc: 'Sure. Anything else?', npcRu: 'Конечно. Что-нибудь ещё?', intent: 'Спросите, сколько стоит шоколадный торт.',
          accepted: [A('How much is the chocolate cake?', 98), A('How much does the chocolate cake cost?', 94), A("What's the price of the chocolate cake?", 88)],
          keywords: ['how much|price|cost', 'cake'],
          distractors: [X('How much cost the cake?', 'grammar', 'Порядок слов: How much is… / How much does… cost?')],
          better: 'How much is the chocolate cake?', betterRu: 'Сколько стоит шоколадный торт?',
          explain: 'How much is…? — самый естественный вопрос о цене.', learn: ['How much is this?'] },
        { npc: "It's twelve pounds for the whole cake. Would you like one?", npcRu: "Целый торт стоит двенадцать фунтов. Возьмёте?", intent: 'Скажите, что это всё, и спасибо.',
          accepted: [A("That's it, thanks.", 98), A("That's all, thank you.", 96), A('No, that is all, thanks.', 94), A("Just the croissants, thanks.", 95)],
          keywords: ['that is it|that is all|just|nothing else'],
          distractors: [X('It is all of me.', 'task style', 'Так не говорят. That\'s it / That\'s all, thanks.')],
          better: "That's it, thanks.", betterRu: 'Это всё, спасибо.',
          explain: 'That\'s it / That\'s all — «это всё».', learn: ["That's it, thanks."] },
        { npc: "We also sell it by the slice for three pounds. Would you like to try some?", npcRu: "Ещё мы продаём его по три фунта за кусочек. Хотите попробовать?", intent: 'Скажите, что возьмёте два кусочка.',
          accepted: [A("I'll take two slices, please.", 97), A('Two slices, please.', 96), A('Yes, two slices, please.', 96)],
          keywords: ['two slices'],
          distractors: [X('Two pieces from cake.', 'grammar', 'Кусок торта — a slice: Two slices, please.')],
          better: "I'll take two slices, please.", betterRu: 'Возьму два кусочка, пожалуйста.',
          explain: 'a slice — кусок торта, хлеба, пиццы.' },
        { npc: 'Anything to drink?', npcRu: 'Что-нибудь попить?', intent: 'Попросите чай.',
          accepted: [A("I'll have a tea, please.", 97), A('A tea, please.', 96), A('Yes, a tea, please.', 96)],
          keywords: ['tea'],
          distractors: [X('Tea.', 'style', 'Одно слово звучит резко — добавьте please: A tea, please.')],
          better: "I'll have a tea, please.", betterRu: 'Мне чай, пожалуйста.',
          explain: 'В кафе говорят a tea / a coffee — «одну порцию».', learn: ["I'll have"] },
        { npc: "That's nine pounds fifty altogether. Cash or card?", npcRu: 'Всего девять пятьдесят. Наличные или карта?', intent: 'Скажите, что заплатите картой.',
          accepted: [A('Card, please.', 97), A('By card, please.', 93), A("I'll pay by card.", 92)],
          keywords: ['card'],
          distractors: [X('With card money.', 'grammar', 'Просто: Card, please.')],
          better: 'Card, please.', betterRu: 'Картой, пожалуйста.',
          explain: 'altogether — «всего, в сумме». На вопрос-выбор отвечают одним словом + please.', learn: ['Can I pay by card?'] }
      ]
    },
    {
      id: 's-directions', topic: 'city', level: 'A1', title: 'Как пройти', partner: 'Passer-by',
      setting: 'You are looking for the museum in a new city.', settingRu: 'Вы ищете музей в незнакомом городе.',
      closing: 'You\'re welcome. Enjoy the museum!', closingRu: 'Не за что. Приятного посещения!',
      turns: [
        { npc: 'Hi, can I help you?', npcRu: 'Здравствуйте, вам помочь?', intent: 'Спросите, как пройти к музею.',
          accepted: [A('Yes, please. How do I get to the museum?', 98), A('How do I get to the museum?', 96), A('Where is the museum, please?', 90), A('Could you tell me the way to the museum?', 95)],
          keywords: ['museum', 'how|where|way'],
          distractors: [X('Museum where?', 'grammar', 'Постройте полный вопрос: Where is the museum?')],
          better: 'Yes, please. How do I get to the museum?', betterRu: 'Да, пожалуйста. Как пройти к музею?',
          explain: 'How do I get to…? — стандартный вопрос о дороге.', learn: ['How do I get to'] },
        { npc: 'Go straight and turn right at the church.', npcRu: 'Идите прямо и у церкви поверните направо.', intent: 'Спросите, далеко ли это.',
          accepted: [A('Is it far from here?', 98), A('Is it far?', 96), A('How far is it?', 95), A('How long does it take to walk?', 90)],
          keywords: ['far|how long'],
          distractors: [],
          better: 'Is it far from here?', betterRu: 'Это далеко отсюда?',
          explain: 'Is it far (from here)? — обратный порядок слов в вопросе.', learn: ['Is it far from here?'] },
        { npc: "No, it's about five minutes on foot.", npcRu: 'Нет, минут пять пешком.', intent: 'Поблагодарите.',
          accepted: [A('Great, thank you so much!', 98), A('Thanks a lot!', 96), A('Thank you for your help!', 96), A('Thanks!', 92)],
          keywords: ['thank|thanks|cheers'],
          distractors: [],
          better: 'Great, thank you so much!', betterRu: 'Отлично, большое спасибо!',
          explain: 'Thank you so much / Thanks a lot — тёплая благодарность.' },
        { npc: 'No problem. Are you going there now?', npcRu: 'Не за что. Вы сейчас туда идёте?', intent: 'Скажите, что да, идёте прямо сейчас.',
          accepted: [A("Yes, I'm going there right now.", 96), A('Yes, I am going there now.', 96), A('Yes, right now.', 92)],
          keywords: ['yes'],
          distractors: [X('Yes, I go now there.', 'grammar', 'Порядок слов: I\'m going there now.')],
          better: "Yes, I'm going there right now.", betterRu: 'Да, прямо сейчас.',
          explain: 'О действии в ближайшие минуты — Present Continuous: I\'m going.' },
        { npc: "Then turn right into the little street by the church. Do you have a map?", npcRu: "Тогда сверните направо на узкую улицу у церкви. У вас есть карта?", intent: 'Скажите, что карта есть в телефоне.',
          accepted: [A('Yes, I have a map on my phone.', 97), A("Yes, I've got a map on my phone.", 96), A('Yes, on my phone.', 92)],
          keywords: ['phone'],
          distractors: [X('Yes, phone map is.', 'grammar', 'Правильно: I have a map on my phone.')],
          better: 'Yes, I have a map on my phone.', betterRu: 'Да, карта есть в телефоне.',
          explain: 'on my phone — «в телефоне» (предлог on, не in).' },
        { npc: "Great. The museum is next to a big park, you can't miss it.", npcRu: 'Отлично. Музей рядом с большим парком, точно не пропустите.', intent: 'Ещё раз поблагодарите и попрощайтесь.',
          accepted: [A('Thanks again. Have a nice day!', 97), A('Thank you again! Have a good day.', 96), A('Thanks a lot. Have a nice day!', 96)],
          keywords: ['day'],
          distractors: [X('Thanks. Bye bye.', 'task', 'Теплее: Thanks again. Have a nice day!')],
          better: 'Thanks again. Have a nice day!', betterRu: 'Ещё раз спасибо. Хорошего дня!',
          explain: 'You can\'t miss it — «не пропустите», частая фраза в объяснении дороги.', learn: ["You can't miss it."] }
      ]
    },

    /* ---------------- A2 ---------------- */
    {
      id: 's-cinema', topic: 'plans', level: 'A2', title: 'Приглашение в кино', partner: 'Chris',
      setting: 'Your friend Chris suggests going to the cinema.', settingRu: 'Друг Крис предлагает сходить в кино.',
      closing: 'Great, see you at eight!', closingRu: 'Отлично, увидимся в восемь!',
      turns: [
        { npc: 'Do you want to see a film on Saturday?', npcRu: 'Хочешь сходить на фильм в субботу?', intent: 'Согласитесь с радостью.',
          accepted: [A("I'd love to!", 98), A('Sure, sounds great!', 97), A("Yes, that sounds good!", 96), A("Yeah, I'm in!", 95), A('Yes, why not?', 88)],
          keywords: ['love to|sure|yes|yeah|sounds|in|why not|of course|great'],
          distractors: [X('Yes, I want.', 'grammar', 'Незаконченная фраза. I\'d love to! / Sure!')],
          better: "I'd love to!", betterRu: 'С удовольствием!',
          explain: 'I\'d love to! — тёплое согласие на приглашение.', learn: ["I'd love to!"] },
        { npc: 'Cool! What kind of films do you like?', npcRu: 'Круто! Какие фильмы ты любишь?', intent: 'Скажите, что любите комедии.',
          accepted: [A('I love comedies.', 98), A("I'm really into comedies.", 96), A('I like comedies most.', 90), A('Comedies, definitely!', 94)],
          keywords: ['comedy|comedies'],
          distractors: [X('I like comedy films very.', 'grammar', 'very нельзя в конце: I like comedies very much.')],
          better: "I'm really into comedies.", betterRu: 'Я очень люблю комедии.',
          explain: 'be into — «увлекаться, любить» (разговорное).' },
        { npc: 'There is a new comedy at the Odeon. Have you seen it?', npcRu: 'В «Одеоне» новая комедия. Ты её видел?', intent: 'Скажите, что нет, и что хотели бы посмотреть.',
          accepted: [A("No, I haven't. I'd like to see it.", 97), A("No, not yet — I'd like to see it.", 96), A("No, I haven't seen it yet. I want to see it.", 93)],
          keywords: ['no'],
          distractors: [X('No, I not see.', 'task grammar', 'Правильно: No, I haven\'t seen it.')],
          better: "No, I haven't. I'd like to see it.", betterRu: 'Нет, не видел. Хотел бы посмотреть.',
          explain: 'Короткий ответ на Have you…? — No, I haven\'t.' },
        { npc: 'Great. Should we book the tickets online?', npcRu: 'Отлично. Билеты возьмём онлайн?', intent: 'Согласитесь и попросите места подальше от экрана.',
          accepted: [A("Yes, let's book online — seats at the back, if possible.", 96), A("Yes, let's book online. I prefer seats at the back.", 95), A('Good idea. Can we get seats at the back?', 95)],
          keywords: ['back'],
          distractors: [X('Yes. Back places.', 'task grammar', 'Соберите фразу: Can we get seats at the back?')],
          better: "Yes, let's book online — seats at the back, if possible.", betterRu: 'Да, давай онлайн — и места сзади, если можно.',
          explain: 'at the back — сзади, at the front — спереди (о зале).' },
        { npc: 'Sure. Shall we get something to eat before?', npcRu: 'Хорошо. Перекусим перед сеансом?', intent: 'Согласитесь и предложите пиццу рядом с кино.',
          accepted: [A('Yes! How about pizza near the cinema?', 97), A('Sounds good — pizza near the cinema?', 96), A('Yes, we could have pizza near the cinema.', 94)],
          keywords: ['pizza'],
          distractors: [X('Yes. Pizza is good idea maybe.', 'task grammar', 'Живее: How about pizza near the cinema?')],
          better: 'Yes! How about pizza near the cinema?', betterRu: 'Да! Может, пиццу рядом с кино?',
          explain: 'How about…? — самый простой способ предложить идею.', learn: ['How about', 'Sounds good!'] },
        { npc: 'Perfect. What time works for you?', npcRu: 'Отлично. Во сколько тебе удобно?', intent: 'Предложите встретиться в восемь.',
          accepted: [A('How about eight?', 98), A('Eight works for me.', 97), A("Let's meet at eight.", 96), A('Is eight okay?', 94)],
          keywords: ['eight|8'],
          distractors: [X('In eight.', 'grammar', 'О времени — предлог at: at eight.')],
          better: 'How about eight?', betterRu: 'Как насчёт восьми?',
          explain: 'How about…? — предложение. At eight — «в восемь».', learn: ['How about', 'What time works for you?'] }
      ]
    },
    {
      id: 's-phone-doctor', topic: 'health', level: 'A2', title: 'Звонок в клинику', partner: 'Receptionist',
      setting: 'You call a clinic because you feel ill.', settingRu: 'Вы звоните в клинику, потому что плохо себя чувствуете.',
      closing: 'See you tomorrow. Get well soon!', closingRu: 'Ждём вас завтра. Выздоравливайте!',
      turns: [
        { npc: 'Hello, City Clinic. How can I help?', npcRu: 'Алло, Городская клиника. Чем помочь?', intent: 'Скажите, что хотите записаться на приём.',
          accepted: [A("Hello, I'd like to make an appointment, please.", 98), A('Hi, can I make an appointment?', 96), A("I'd like to book an appointment with a doctor.", 96)],
          keywords: ['appointment'],
          distractors: [X('I want doctor.', 'grammar', 'Неполно и резко. I\'d like to make an appointment.')],
          better: "Hello, I'd like to make an appointment, please.", betterRu: 'Здравствуйте, я бы хотел записаться на приём.',
          explain: 'make/book an appointment — записаться на приём.', learn: ["I'd like to make an appointment."] },
        { npc: "Sure. What's the problem?", npcRu: 'Конечно. Что вас беспокоит?', intent: 'Скажите, что болит голова и есть температура.',
          accepted: [A('I have a headache and a fever.', 98), A("I've got a headache and a temperature.", 97), A('My head hurts and I have a fever.', 95)],
          keywords: ['headache|head', 'fever|temperature'],
          distractors: [X('My head is ill.', 'task style', 'Так не говорят. I have a headache.')],
          better: "I've got a headache and a temperature.", betterRu: 'У меня болит голова и температура.',
          explain: 'have a headache / a fever (a temperature — брит.).', learn: ['I have a headache'] },
        { npc: 'How long have you had these symptoms?', npcRu: 'Как давно эти симптомы?', intent: 'Скажите, что два дня.',
          accepted: [A("I've had them for two days.", 97), A('About two days.', 95), A('For two days.', 95)],
          keywords: ['two days'],
          distractors: [X('From two days.', 'grammar', 'Правильно: for two days.')],
          better: "I've had them for two days.", betterRu: 'Уже два дня.',
          explain: 'О длительности — for: for two days, for a week.' },
        { npc: 'Have you taken anything for it?', npcRu: 'Вы что-нибудь принимали?', intent: 'Скажите, что только парацетамол.',
          accepted: [A("I've only taken paracetamol.", 96), A('Just paracetamol, nothing else.', 96), A('Only paracetamol.', 95)],
          keywords: ['paracetamol'],
          distractors: [X('Yes, tablets some.', 'task grammar', 'Назовите препарат: Only paracetamol.')],
          better: "I've only taken paracetamol.", betterRu: 'Только парацетамол.',
          explain: 'take medicine — принимать лекарство (не drink).', learn: ['How often should I take it?'] },
        { npc: 'Okay. Are you registered with us?', npcRu: 'Хорошо. Вы у нас зарегистрированы?', intent: 'Скажите, что да, и назовите фамилию.',
          accepted: [A('Yes, I am. The name is Ivanova.', 97), A('Yes, the name is Ivanova.', 96), A('Yes — under the name Ivanova.', 95)],
          keywords: ['ivanova'],
          distractors: [X('Yes, Ivanova my name is.', 'grammar', 'Порядок слов: The name is Ivanova.')],
          better: 'Yes, I am. The name is Ivanova.', betterRu: 'Да. Фамилия Иванова.',
          explain: 'The name is… / under the name… — так называют фамилию для записи.', learn: ['under the name'] },
        { npc: 'The doctor can see you tomorrow at nine.', npcRu: 'Врач примет вас завтра в девять.', intent: 'Согласитесь и поблагодарите.',
          accepted: [A('Nine is fine. Thank you!', 98), A('That works for me, thanks.', 97), A('Great, thank you very much.', 95), A('Perfect, thanks!', 95)],
          keywords: ['thank|thanks|fine|great|perfect|works'],
          distractors: [],
          better: 'Nine is fine. Thank you!', betterRu: 'Девять — подходит. Спасибо!',
          explain: 'That works for me — «мне подходит».' }
      ]
    },

    /* ---------------- B1 ---------------- */
    {
      id: 's-flatmate', topic: 'problems', level: 'B1', title: 'Сосед и музыка', partner: 'Leo',
      setting: 'Your flatmate Leo plays loud music late at night. You need to sleep.', settingRu: 'Сосед Лео поздно вечером громко включает музыку. Вам нужно выспаться.',
      closing: "Deal. I'll use headphones after eleven.", closingRu: "Договорились. После одиннадцати буду слушать в наушниках.",
      turns: [
        { npc: "Hey! Want to join me? I've got a great playlist.", npcRu: 'Привет! Присоединишься? У меня отличный плейлист.', intent: 'Вежливо откажитесь и скажите, что завтра рано вставать.',
          accepted: [A("Thanks, but I have to get up early tomorrow.", 98), A("Maybe another time — I've got an early start tomorrow.", 98), A("Sorry, I can't. I need to get up early tomorrow.", 96)],
          keywords: ['early'],
          distractors: [X('No. Your music is bad.', 'task style', 'Грубо — и не по делу.')],
          better: "Thanks, but I've got an early start tomorrow.", betterRu: 'Спасибо, но завтра рано вставать.',
          explain: 'an early start — «рано начинать день». Сначала поблагодарите за приглашение.', learn: ['Maybe another time.'] },
        { npc: 'Oh, okay. No problem.', npcRu: 'А, ладно. Без проблем.', intent: 'Попросите сделать музыку потише.',
          accepted: [A('Would you mind turning the music down a bit?', 98), A('Could you turn the music down, please?', 97), A('Could you keep the music down a little?', 96), A('Would it be possible to turn it down a bit?', 96)],
          keywords: ['down|quieter|lower|quiet'],
          distractors: [X('Stop the music!', 'task style', 'Приказ звучит агрессивно. Would you mind…?')],
          better: 'Would you mind turning the music down a bit?', betterRu: 'Не мог бы ты сделать музыку потише?',
          explain: 'turn down — убавить. Would you mind + -ing — очень вежливая просьба.', learn: ['Would it be possible to'] },
        { npc: 'Sure, sorry! Was it too loud?', npcRu: 'Конечно, извини! Было слишком громко?', intent: 'Скажите, что ничего страшного, просто стены тонкие.',
          accepted: [A("It's not a big deal, the walls are just really thin.", 98), A("No worries, it's just that the walls are thin.", 97), A("Don't worry about it — the walls are pretty thin.", 96)],
          keywords: ['wall'],
          distractors: [X('Yes, it was terrible.', 'task style', 'Сосед уже извинился — не стоит нагнетать.')],
          better: "It's not a big deal — the walls are just really thin.", betterRu: 'Ничего страшного — просто стены очень тонкие.',
          explain: 'Смягчите ситуацию: it\'s not a big deal / don\'t worry about it.', learn: ["It's not a big deal.", "Don't worry about it."] },
        { npc: "I see. You said you have an early start. Do you have to get up before seven?", npcRu: "Понимаю. Ты говорил, что завтра рано вставать. Раньше семи?", intent: 'Скажите, что встаёте в шесть.',
          accepted: [A('Yes, I have to get up at six.', 97), A('Yes, I get up at six.', 96), A('I need to get up at six.', 95)],
          keywords: ['six'],
          distractors: [X('Yes, six hours morning.', 'grammar', 'Правильно: I get up at six.')],
          better: 'Yes, I have to get up at six.', betterRu: 'Да, мне вставать в шесть.',
          explain: 'get up — вставать с постели; wake up — просыпаться.' },
        { npc: 'Ouch. Do you want me to turn it off completely?', npcRu: 'Ой. Совсем выключить?', intent: 'Скажите, что не нужно — достаточно потише.',
          accepted: [A('No need — just a bit quieter is fine.', 97), A('No, just turn it down a bit, please.', 96), A("That's not necessary, just a bit quieter.", 95)],
          keywords: ['quieter|down'],
          distractors: [X('Yes, off all music.', 'task grammar', 'Мягче: No need — just a bit quieter is fine.')],
          better: 'No need — just a bit quieter is fine.', betterRu: 'Не нужно — просто чуть потише.',
          explain: 'turn it down — сделать тише; turn it off — выключить.', learn: ['a bit'] },
        { npc: 'Deal. Sorry again — I did not realise.', npcRu: 'Договорились. Ещё раз извини — я не подумал.', intent: 'Скажите, что всё в порядке, и предложите договориться о тишине после одиннадцати.',
          accepted: [A("It's fine, really. Maybe we can agree on quiet time after eleven?", 96), A('No problem at all. Could we agree on quiet time after eleven?', 96), A("It's okay. Shall we agree on quiet time after eleven?", 95)],
          keywords: ['eleven'],
          distractors: [X('Ok. After eleven no music!', 'style', 'Мягче, как договорённость: Could we agree on quiet time after eleven?')],
          better: "It's fine, really. Maybe we can agree on quiet time after eleven?", betterRu: 'Да всё нормально. Может, договоримся о тишине после одиннадцати?',
          explain: 'agree on — договориться о чём-то. Предложение звучит мягче запрета.', learn: ["It's not a big deal."] }
      ]
    },
    {
      id: 's-gym', topic: 'health', level: 'B1', title: 'Запись в спортзал', partner: 'Receptionist',
      setting: 'You want to join a gym.', settingRu: 'Вы хотите записаться в спортзал.',
      closing: "Great, you're all set. Welcome!", closingRu: 'Отлично, всё оформлено. Добро пожаловать!',
      turns: [
        { npc: 'Hi! How can I help you?', npcRu: 'Здравствуйте! Чем могу помочь?', intent: 'Спросите о ценах на абонемент.',
          accepted: [A("Hi, I'm interested in joining. How much is a membership?", 98), A('How much does a monthly membership cost?', 97), A('Could you tell me about your membership prices?', 96)],
          keywords: ['membership|join|price|cost|how much'],
          distractors: [X('Price of gym?', 'style', 'Неполная фраза. How much is a membership?')],
          better: "Hi, I'm interested in joining. How much is a membership?", betterRu: 'Здравствуйте, хочу записаться. Сколько стоит абонемент?',
          explain: 'membership — абонемент, членство. be interested in joining — хочу присоединиться.' },
        { npc: "It's forty pounds a month, or three hundred for a year.", npcRu: 'Сорок фунтов в месяц или триста за год.', intent: 'Спросите, можно ли сначала попробовать бесплатное занятие.',
          accepted: [A('Is it possible to try a free session first?', 98), A('Can I have a free trial first?', 97), A('Do you offer a free trial?', 96)],
          keywords: ['free|trial|try'],
          distractors: [X('I want free.', 'grammar', 'Звучит странно. Do you offer a free trial?')],
          better: 'Do you offer a free trial?', betterRu: 'У вас есть бесплатное пробное занятие?',
          explain: 'a free trial — бесплатный пробный период.' },
        { npc: "Yes, your first visit is free. Would you like a tour first?", npcRu: "Да, первое посещение бесплатное. Хотите сначала посмотреть зал?", intent: 'Согласитесь и спросите, есть ли бассейн.',
          accepted: [A('Yes, please. Is there a pool?', 97), A('That would be great. Do you have a pool?', 96), A('Yes — and is there a pool?', 95)],
          keywords: ['pool'],
          distractors: [X('Yes. Swimming is?', 'grammar', 'Спросите: Is there a pool?')],
          better: 'Yes, please. Is there a pool?', betterRu: 'Да, пожалуйста. А бассейн есть?',
          explain: 'Is there…? — «есть ли…». Универсальный вопрос об удобствах.' },
        { npc: 'There is, and a sauna too. Do you prefer classes or the gym floor?', npcRu: 'Есть, и сауна тоже. Вам больше групповые занятия или тренажёры?', intent: 'Скажите, что предпочитаете занятия, особенно йогу.',
          accepted: [A('I prefer classes, yoga especially.', 97), A('I prefer classes — especially yoga.', 96), A('Classes, mainly yoga.', 95)],
          keywords: ['yoga'],
          distractors: [X('Classes. Yoga is my like.', 'grammar', 'Правильно: I prefer classes, especially yoga.')],
          better: 'I prefer classes, yoga especially.', betterRu: 'Предпочитаю занятия, особенно йогу.',
          explain: 'prefer — предпочитать. especially — особенно.' },
        { npc: 'We have yoga three times a week. Do you need a locker?', npcRu: 'Йога у нас три раза в неделю. Шкафчик нужен?', intent: 'Спросите, сколько стоит шкафчик.',
          accepted: [A('How much is a locker?', 97), A('How much does a locker cost?', 96), A('And how much is a locker per month?', 95)],
          keywords: ['locker'],
          distractors: [X('Locker money how?', 'grammar', 'Правильно: How much is a locker?')],
          better: 'How much is a locker?', betterRu: 'Сколько стоит шкафчик?',
          explain: 'a locker — шкафчик в раздевалке. How much is…? — о цене услуги.', learn: ['How much is this?'] },
        { npc: "A locker is included in the monthly fee. When would you like to come for your free visit?", npcRu: "Шкафчик входит в стоимость абонемента. Когда хотите прийти на бесплатное занятие?", intent: 'Скажите, что придёте завтра после работы.',
          accepted: [A("I'll come tomorrow after work.", 98), A('Tomorrow after work, if that works.', 96), A('How about tomorrow after work?', 96)],
          keywords: ['tomorrow', 'after work|evening'],
          distractors: [X('I come tomorrow after the work.', 'grammar', 'Будущее решение — I\'ll come; after work без артикля.')],
          better: "I'll come tomorrow after work.", betterRu: 'Приду завтра после работы.',
          explain: 'Решение в момент речи — will. after work — без артикля.' }
      ]
    },

    /* ---------------- B2 ---------------- */
    {
      id: 's-feedback', topic: 'work', level: 'B2', title: 'Разбор проекта', partner: 'Helen',
      setting: 'Your manager is giving you feedback on a report.', settingRu: 'Руководитель даёт вам обратную связь по отчёту.',
      closing: "Of course. I'll give you access today so we can review the figures on Thursday.", closingRu: "Конечно. Открою доступ сегодня, чтобы мы могли обсудить цифры в четверг.",
      turns: [
        { npc: 'The report is good overall, but the conclusions feel a bit rushed.', npcRu: 'Отчёт в целом хороший, но выводы кажутся поспешными.', intent: 'Согласитесь и спросите, что именно улучшить.',
          accepted: [A("That's a fair point. What would you like me to expand on?", 98), A('I agree. Which part should I develop further?', 96), A("You're right. Could you tell me what's missing?", 96)],
          keywords: ['fair|agree|right|point', 'what|which|how'],
          distractors: [X('No, the conclusions are fine.', 'task', 'Оборонительная реакция без аргументов.')],
          better: "That's a fair point. What would you like me to expand on?", betterRu: 'Справедливо. Что мне стоит раскрыть подробнее?',
          explain: 'Признайте замечание и уточните, чего ждут. expand on — раскрыть подробнее.', learn: ["That's a good point."] },
        { npc: 'Mainly the budget impact. The board will ask about it.', npcRu: 'В основном влияние на бюджет. Совет директоров об этом спросит.', intent: 'Скажите, что добавите анализ бюджета к пятнице.',
          accepted: [A("I'll add a budget analysis by Friday.", 98), A('I can include a section on the budget by Friday.', 97), A("I'll have the budget analysis ready by Friday.", 97)],
          keywords: ['budget', 'friday'],
          distractors: [X('I will try maybe to add it.', 'task style', 'Неуверенно. Дайте чёткое обязательство.')],
          better: "I'll have the budget analysis ready by Friday.", betterRu: 'Подготовлю анализ бюджета к пятнице.',
          explain: 'by Friday — «к пятнице». Чёткий срок показывает ответственность.' },
        { npc: 'How long will the budget section take you?', npcRu: 'Сколько времени займёт раздел про бюджет?', intent: 'Скажите, что примерно день работы.',
          accepted: [A('About a day of work.', 96), A("Roughly a day's work.", 95), A('I would say about a day.', 94)],
          keywords: ['day'],
          distractors: [X('Not long time.', 'task grammar', 'Дайте оценку: About a day of work.')],
          better: 'About a day of work.', betterRu: 'Примерно день работы.',
          explain: 'Оценка в днях звучит профессиональнее, чем «недолго».' },
        { npc: 'Good. Should we review it together before it goes to the board?', npcRu: 'Хорошо. Просмотрим вместе перед советом директоров?', intent: 'Согласитесь и предложите встретиться в четверг утром.',
          accepted: [A("Yes, let's do that. How about Thursday morning?", 97), A('Good idea — how about Thursday morning?', 96), A('Yes, please. Could we meet on Thursday morning?', 95)],
          keywords: ['thursday'],
          distractors: [X('Yes, sometime before.', 'task style', 'Назовите время: How about Thursday morning?')],
          better: "Yes, let's do that. How about Thursday morning?", betterRu: 'Да, давайте. Как насчёт четверга утром?',
          explain: 'Договорённость без конкретного времени обычно не случается.', learn: ['touch base'] },
        { npc: 'Thursday works. Anything else on your plate this week?', npcRu: 'Четверг подходит. Что ещё у вас на этой неделе?', intent: 'Скажите, что ещё аудит, но всё идёт по плану.',
          accepted: [A("Just the audit, but it's on track.", 96), A("Only the audit, and that's on track.", 96), A('The audit as well, but it is on track.', 95)],
          keywords: ['audit'],
          distractors: [X('Many things, very busy.', 'task style', 'Конкретнее: Just the audit, but it\'s on track.')],
          better: "Just the audit, but it's on track.", betterRu: 'Только аудит, но он идёт по плану.',
          explain: 'on your plate — «в работе, на тарелке». on track — идёт по плану.', learn: ['a tight schedule'] },
        { npc: 'Perfect. Anything you need from me?', npcRu: 'Отлично. Вам что-то от меня нужно?', intent: 'Попросите доступ к финансовым данным за прошлый год.',
          accepted: [A("Could I get access to last year's financial data?", 98), A("It would help to see last year's figures, if possible.", 96), A("Would you mind sharing last year's financial data?", 97)],
          keywords: ['last year', 'data|figures|numbers|financial'],
          distractors: [X('Give me the data.', 'task style', 'Повелительная форма звучит резко с руководителем.')],
          better: "Could I get access to last year's financial data?", betterRu: 'Можно получить доступ к финансовым данным за прошлый год?',
          explain: 'Could I get access to…? — вежливая рабочая просьба.' }
      ]
    },
    {
      id: 's-landlord', topic: 'problems', level: 'B2', title: 'Звонок арендодателю', partner: 'Mr Grant',
      setting: 'The heating in your flat is not working. You call your landlord.', settingRu: 'В квартире не работает отопление. Вы звоните арендодателю.',
      closing: "I'll text you the time. Sorry again.", closingRu: 'Напишу вам время. Ещё раз извините.',
      turns: [
        { npc: 'Hello, Grant speaking.', npcRu: 'Алло, Грант слушает.', intent: 'Представьтесь и скажите, что не работает отопление.',
          accepted: [A("Hi Mr Grant, it's Alex from flat 4. I'm afraid the heating isn't working.", 98), A("Hello, this is Alex from flat 4. The heating has stopped working.", 97), A("Hi, it's Alex. There's a problem with the heating.", 96)],
          keywords: ['heating|boiler|radiator', 'this is|it is|i am'],
          distractors: [X('Your heating is broken.', 'task style', 'Представьтесь сначала; «your heating» звучит как упрёк.')],
          better: "Hi Mr Grant, it's Alex from flat 4. I'm afraid the heating isn't working.", betterRu: 'Здравствуйте, мистер Грант, это Алекс из 4-й. Боюсь, не работает отопление.',
          explain: 'По телефону: it\'s / this is + имя. I\'m afraid… смягчает плохую новость.', learn: ["There's a problem with", 'Hi, this is'] },
        { npc: 'Oh no. I can send someone next week.', npcRu: 'Ох. Могу прислать кого-нибудь на следующей неделе.', intent: 'Вежливо попросите прислать мастера раньше, потому что очень холодно.',
          accepted: [A("I'd appreciate it if someone could come sooner — it's freezing in here.", 98), A("Is there any way someone could come sooner? It's really cold.", 98), A("Would it be possible to send someone earlier? It's freezing.", 97)],
          keywords: ['sooner|earlier|today|tomorrow|asap|as soon as', 'cold|freezing'],
          distractors: [X('Next week? Are you joking?', 'task style', 'Сарказм испортит разговор.')],
          better: "I'd appreciate it if someone could come sooner — it's freezing in here.", betterRu: 'Был бы признателен, если бы кто-то пришёл раньше — здесь ледяной холод.',
          explain: 'I\'d appreciate it if… / Is there any way… — вежливая настойчивость.', learn: ["I'd appreciate it if", 'Is there any way'] },
        { npc: 'How cold is it in the flat, roughly?', npcRu: 'Насколько в квартире холодно, примерно?', intent: 'Скажите, что около четырнадцати градусов.',
          accepted: [A("It's about fourteen degrees.", 97), A('Around fourteen degrees.', 96), A('Roughly fourteen degrees inside.', 95)],
          keywords: ['fourteen'],
          distractors: [X('Very cold, I do not know numbers.', 'task grammar', 'Цифра помогает: It\'s about fourteen degrees.')],
          better: "It's about fourteen degrees.", betterRu: 'Около четырнадцати градусов.',
          explain: 'Конкретная цифра делает жалобу весомее любых прилагательных.' },
        { npc: 'That is not acceptable, I agree. Have you tried the boiler switch?', npcRu: 'Согласен, так быть не должно. Вы пробовали выключатель котла?', intent: 'Скажите, что пробовали и ничего не изменилось.',
          accepted: [A('Yes, I tried it and nothing changed.', 97), A('Yes, I tried that — no change at all.', 96), A('I have, but nothing changed.', 95)],
          keywords: ['nothing changed|no change'],
          distractors: [X('Yes but same situation.', 'grammar', 'Точнее: I tried it and nothing changed.')],
          better: 'Yes, I tried it and nothing changed.', betterRu: 'Да, пробовал — ничего не изменилось.',
          explain: 'Показать, что вы уже проверили очевидное, — экономит всем время.' },
        { npc: 'Understood. Will you be home in the morning?', npcRu: 'Понял. Вы будете дома утром?', intent: 'Скажите, что будете дома до полудня.',
          accepted: [A("Yes, I'll be home until midday.", 97), A("I'll be at home until midday.", 96), A('Yes, until midday.', 94)],
          keywords: ['midday'],
          distractors: [X('Yes, morning I am.', 'task grammar', 'Точнее: I\'ll be home until midday.')],
          better: "Yes, I'll be home until midday.", betterRu: 'Да, буду дома до полудня.',
          explain: 'midday — полдень. О планах на завтра — will.' },
        { npc: "Good. I'll arrange for a plumber to come tomorrow morning.", npcRu: "Хорошо. Договорюсь, чтобы сантехник пришёл завтра утром.", intent: 'Поблагодарите и попросите сообщить точное время.',
          accepted: [A("Thank you, that's great. Could you let me know the exact time?", 98), A('Thanks so much. Can you tell me what time they will come?', 96), A("I really appreciate it. Please let me know the time.", 96)],
          keywords: ['thank|thanks|appreciate', 'time|when'],
          distractors: [X('Finally. What time?', 'task style', 'Звучит раздражённо — арендодатель пошёл навстречу.')],
          better: "Thank you, that's great. Could you let me know the exact time?", betterRu: 'Спасибо, отлично. Сообщите, пожалуйста, точное время.',
          explain: 'let me know — «сообщите мне».', learn: ['Let me know.'] }
      ]
    },

    /* ---------------- C1 ---------------- */
    {
      id: 's-negotiation', topic: 'work', level: 'C1', title: 'Обсуждение оффера', partner: 'HR Director',
      setting: 'You are negotiating a job offer.', settingRu: 'Вы обсуждаете условия предложения о работе.',
      closing: "Excellent. I'll send the updated contract today.", closingRu: 'Отлично. Сегодня пришлю обновлённый договор.',
      turns: [
        { npc: 'We can offer you fifty thousand a year.', npcRu: 'Мы можем предложить пятьдесят тысяч в год.', intent: 'Поблагодарите и вежливо скажите, что рассчитывали на пятьдесят пять с учётом опыта.',
          accepted: [A("Thank you. Given my experience, I was hoping for something closer to fifty-five.", 98), A("I appreciate the offer. I was expecting around fifty-five, considering my background.", 97), A("Thank you — though with my experience in mind, I was hoping for fifty-five.", 96)],
          keywords: ['thank|thanks|appreciate', 'fifty five|55|fifty-five', 'experience|background|skills'],
          distractors: [X('Fifty is too low for me.', 'task style', 'Прямолинейно и без аргументов.')],
          better: 'Thank you. Given my experience, I was hoping for something closer to fifty-five.', betterRu: 'Спасибо. С учётом моего опыта я рассчитывал на сумму ближе к пятидесяти пяти.',
          explain: 'I was hoping for… — мягкая форма запроса. Given… — «с учётом…».' },
        { npc: "That's above our range, I'm afraid.", npcRu: 'Боюсь, это выше нашей вилки.', intent: 'Предложите компромисс: пятьдесят две тысячи плюс пересмотр через полгода.',
          accepted: [A("Would you consider fifty-two, with a salary review after six months?", 98), A("Could we meet halfway — fifty-two and a review in six months?", 97), A("How about fifty-two plus a performance review after six months?", 96)],
          keywords: ['fifty two|52|fifty-two', 'six months|6 months|review'],
          distractors: [X('Then I leave.', 'task style', 'Ультиматум закрывает переговоры.')],
          better: 'Would you consider fifty-two, with a salary review after six months?', betterRu: 'Рассмотрите ли вы пятьдесят две с пересмотром через полгода?',
          explain: 'Would you consider…? / meet halfway — предложение компромисса.' },
        { npc: "We can offer fifty-two thousand with a review in six months. Could you start in two weeks?", npcRu: "Можем предложить пятьдесят две тысячи с пересмотром через полгода. Сможете начать через две недели?", intent: 'Скажите, что нужен месяц: надо отработать у текущего работодателя.',
          accepted: [A('I would need a month — I have to serve my notice period.', 97), A('I need a month: my notice period is four weeks.', 96), A('A month, I am afraid — I have to work my notice.', 95)],
          keywords: ['month'],
          distractors: [X('Two weeks is impossible for me.', 'task', 'Объясните причину: I have to serve my notice period.')],
          better: 'I would need a month — I have to serve my notice period.', betterRu: 'Мне нужен месяц — надо отработать положенный срок.',
          explain: 'a notice period — срок отработки после заявления об уходе.' },
        { npc: 'That works. And the remote days — we prefer three in the office.', npcRu: 'Хорошо. И про удалёнку — мы предпочитаем три дня в офисе.', intent: 'Предложите компромисс: три дня сейчас и пересмотр через полгода.',
          accepted: [A('I can do three days now, with a review after six months.', 97), A('Three days works for now — could we review it in six months?', 96), A('Let us say three days now and review in six months.', 94)],
          keywords: ['six months'],
          distractors: [X('I want two days only.', 'task style', 'Мягче и с условием: three days now, with a review in six months.')],
          better: 'I can do three days now, with a review after six months.', betterRu: 'Могу три дня сейчас, с пересмотром через полгода.',
          explain: 'with a review after… — условие пересмотра. Так уступка не становится окончательной.' },
        { npc: 'Reasonable. Is there anything else in the package we should discuss?', npcRu: 'Разумно. Есть ещё что-то в пакете, что стоит обсудить?', intent: 'Спросите про бюджет на обучение.',
          accepted: [A('Yes — is there a training budget?', 97), A('One thing: is there a budget for training?', 96), A('Could we talk about the training budget?', 95)],
          keywords: ['training'],
          distractors: [X('No, all is clear.', 'task', 'Уточните важное сейчас: is there a training budget?')],
          better: 'Yes — is there a training budget?', betterRu: 'Да — есть ли бюджет на обучение?',
          explain: 'Обсуждать условия целиком лучше до подписания, а не после.' },
        { npc: "Yes, we cover one course a year. Does the package work for you?", npcRu: "Да, оплачиваем один курс в год. Вас устраивают такие условия?", intent: 'Примите и выразите готовность начать работу.',
          accepted: [A("Wonderful. In that case, I'm happy to accept, and I'm looking forward to getting started.", 98), A("Great, then I accept. I'm really looking forward to joining the team.", 97), A("That sounds fair. I'm happy to accept.", 95)],
          keywords: ['accept|deal|agree|happy'],
          distractors: [X('Okay, but I also want more holidays.', 'task', 'Новые требования после соглашения — дурной тон.')],
          better: "Wonderful. In that case, I'm happy to accept.", betterRu: 'Чудесно. В таком случае я с радостью принимаю.',
          explain: 'In that case… — «в таком случае». Завершите позитивно.', learn: ['looking forward to'] }
      ]
    },
    {
      id: 's-diplomatic', topic: 'opinions', level: 'C1', title: 'Дипломатичное несогласие', partner: 'Rachel',
      setting: 'In a meeting, a senior colleague proposes cutting the training budget. You disagree.', settingRu: 'На совещании старшая коллега предлагает урезать бюджет на обучение. Вы не согласны.',
      closing: "Let's look at the numbers together, then.", closingRu: 'Тогда давайте вместе посмотрим на цифры.',
      turns: [
        { npc: 'I think we should cut the training budget by half this year.', npcRu: 'Думаю, в этом году нужно урезать бюджет на обучение вдвое.', intent: 'Признайте её довод, но выразите несогласие.',
          accepted: [A("I see your point, but I'm not sure that's the right place to cut.", 98), A("I take your point about costs, but I'd have to disagree on training.", 98), A("I understand the reasoning, but I have some reservations about that.", 96)],
          keywords: ['see your point|take your point|understand|appreciate', 'but|however|although'],
          distractors: [X('That is a stupid idea.', 'task style', 'Оскорбление недопустимо.'), X('No.', 'task style', 'Слишком резко без аргументов.')],
          better: "I see your point, but I'm not sure training is the right place to cut.", betterRu: 'Понимаю вашу мысль, но не уверен, что стоит экономить именно на обучении.',
          explain: 'Сначала признайте довод (I see your point), затем but + своя позиция.', learn: ['I see your point, but', "I'd have to disagree."] },
        { npc: "Why? It's the easiest cost to reduce.", npcRu: 'Почему? Это самая простая статья для сокращения.', intent: 'Объясните: без обучения вырастет текучесть кадров, а замена сотрудников дороже.',
          accepted: [A("The way I see it, cutting training would increase staff turnover, and replacing people costs far more.", 98), A("If we cut training, more people will leave, and hiring replacements is much more expensive.", 97), A("My concern is that turnover would rise, and recruiting new staff costs more than training.", 96)],
          keywords: ['leave|turnover|quit|staff', 'cost|expensive|more'],
          distractors: [X('Because training is nice.', 'task style', 'Нужен деловой аргумент, а не личное мнение.')],
          better: 'The way I see it, cutting training would increase turnover — and replacing people costs far more.', betterRu: 'На мой взгляд, сокращение обучения увеличит текучесть — а замена людей стоит гораздо дороже.',
          explain: 'The way I see it… — мягкое введение аргумента. Опирайтесь на последствия и цифры.', learn: ['The way I see it'] },
        { npc: 'And what would you cut instead?', npcRu: 'А что бы вы сократили взамен?', intent: 'Предложите сначала посмотреть на внешних подрядчиков.',
          accepted: [A("I'd start with the external contractors.", 97), A('I would look at external contractors first.', 96), A('External contractors would be my first place to look.', 94)],
          keywords: ['contractors'],
          distractors: [X('I do not know, something else.', 'task grammar', 'Возражая, предлагайте альтернативу: I\'d start with external contractors.')],
          better: "I'd start with the external contractors.", betterRu: 'Я бы начал с внешних подрядчиков.',
          explain: 'Критика без альтернативы на совещании не работает.' },
        { npc: 'That would slow delivery, though.', npcRu: 'Но это замедлит поставку.', intent: 'Признайте риск и предложите поэтапное сокращение.',
          accepted: [A('True — that is why I would phase it over two quarters.', 96), A('It would, so I would phase it over two quarters.', 96), A('Yes, which is why I would phase it over two quarters.', 95)],
          keywords: ['quarters'],
          distractors: [X('No, it will not slow anything.', 'task', 'Отрицание очевидного вредит. Признайте и смягчите: I\'d phase it over two quarters.')],
          better: 'True — that is why I would phase it over two quarters.', betterRu: 'Верно — поэтому я бы растянул это на два квартала.',
          explain: 'phase something over… — делать поэтапно. Признание риска усиливает позицию.', learn: ['Having said that'] },
        { npc: 'You have clearly thought about this. What do you need from me?', npcRu: 'Видно, что вы это продумали. Что нужно от меня?', intent: 'Попросите неделю и доступ к данным по текучести.',
          accepted: [A('A week and access to the retention data.', 96), A('Just a week and access to the retention figures.', 96), A('I would need a week and the retention data.', 95)],
          keywords: ['retention'],
          distractors: [X('Nothing, I do all myself.', 'task grammar', 'Просите ресурсы: a week and access to the retention data.')],
          better: 'A week and access to the retention data.', betterRu: 'Неделя и доступ к данным по текучести.',
          explain: 'Когда руководитель спрашивает «что нужно» — называйте конкретику, а не отказывайтесь.' },
        { npc: "You can have both. Do you already have any figures to support your proposal?", npcRu: "Договорились, у вас будет неделя и доступ к данным. Уже есть цифры в поддержку вашего предложения?", intent: 'Скажите, что подготовите данные к следующей встрече.',
          accepted: [A("Not to hand, but I'll put the figures together before our next meeting.", 98), A("I'll prepare the numbers for our next meeting.", 97), A("I can get back to you with the data before the next meeting.", 96)],
          keywords: ['figures|numbers|data', 'next meeting|next week|before'],
          distractors: [X('No, but I am sure.', 'task', 'Уверенность без данных не убеждает.')],
          better: "Not to hand, but I'll put the figures together before our next meeting.", betterRu: 'Не под рукой, но подготовлю цифры к следующей встрече.',
          explain: 'to hand — «под рукой». I\'ll get back to you — «вернусь с ответом».', learn: ["I'll get back to you."] }
      ]
    }
  ];

  dialogues.forEach(function (d) { D.dialogues.push(d); D.dialoguesById[d.id] = d; });
  scenarios.forEach(function (s) { D.scenarios.push(s); D.scenariosById[s.id] = s; });
})(window.EG = window.EG || {});
