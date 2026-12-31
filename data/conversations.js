/* Самостоятельные разговоры и второй проход по ситуациям из диалогов. */
(function (D) {
  'use strict';
  D.topics.conversation = { title: 'Разговор', emoji: '💡' };

  D.addScenario = function (scene, lines) {
    scene.turns = lines.map(line => {
      const [npc, npcRu, intent, model, betterRu, alt, wrong, explain] = line.split('|');
      const better = model.replace('~', '');
      const starter = model.includes('~') ? model.split('~')[0] : '';
      return { npc, npcRu, intent, better, betterRu, starter, explain,
        accepted: [{ t: better }, { t: alt }], distractors: [{ t: wrong, issues: 'task', note: explain }] };
    });
    D.scenarios.push(scene);
    D.scenariosById[scene.id] = scene;
  };

  function scene(id, level, title, partner, setting, settingRu, lines, closing, closingRu, followup) {
    D.addScenario({ id: 's-' + id, level, title, partner, setting, settingRu, topic: 'conversation', closing, closingRu, followup }, lines);
  }

  scene('pet-riddle', 'A1', 'Угадайте питомца', 'Mia', 'Give Mia three clues about a rabbit.', 'Загадайте кролика. Дайте Мии три подсказки.', [
    "Is your pet big or small?|Твой питомец большой или маленький?|Скажите, что он маленький.|It's~ small.|Он маленький.|My pet is small.|It's big.|В ответе о животном можно заменить my pet на it.",
    "Small like a mouse? What colour is it?|Маленький, как мышка? Какого он цвета?|Он белый.|It's~ white.|Он белый.|My pet is white.|It's grey.|После is сразу назовите цвет.",
    "A white mouse? What about its ears?|Белая мышь? А какие у него уши?|Скажите, что у него длинные уши.|It has~ long ears.|У него длинные уши.|Its ears are long.|It has short ears.|Has связывает животное с его особенностью. Long ставится перед ears."
  ], "Long ears! It's a rabbit!", 'Длинные уши! Это кролик!', 'Загадайте другое животное. Опишите размер, цвет и одну особенность.');

  scene('kite', 'A1', 'Рисунок по описанию', 'Leo', 'Help Leo draw a kite in the sky.', 'Объясните Лео, где и как нарисовать воздушного змея.', [
    "What can I draw next to the sun?|Что мне нарисовать рядом с солнцем?|Предложите нарисовать воздушного змея.|Draw~ a kite.|Нарисуй воздушного змея.|You can draw a kite.|Draw a plane.|Для короткой инструкции начните с глагола draw.",
    "A kite! What colour should it be?|Воздушного змея! Какого цвета?|Предложите красный цвет.|Make it~ red.|Сделай его красным.|Red, please.|Make it blue.|В конструкции make it + цвет вы просите изменить цвет предмета.",
    "Red looks good. Where does the tail go?|Красный подходит. А где хвост?|Скажите, что хвост под змеем.|It's~ under the kite.|Он под змеем.|Under the kite.|It's above the kite.|Under означает «под». Above указывало бы на место выше змея."
  ], 'There! A red kite with a long tail.', 'Вот! Красный змей с длинным хвостом.', 'Переместите змея на другую сторону солнца. Опишите новый рисунок.');

  scene('robot', 'A1', 'Что умеет робот', 'Sam', 'Show Sam your little robot.', 'Покажите Сэму, что умеет робот.', [
    "What's your robot called?|Как зовут твоего робота?|Назовите робота Максом.|Its name is~ Max.|Его зовут Макс.|It's called Max.|His name is Tom.|Its name означает «его имя». В its нет апострофа.",
    "Hi, Max! Can it walk?|Привет, Макс! Он умеет ходить?|Он умеет ходить.|Yes,~ it can.|Да, умеет.|Yes, it can walk.|No, it can't.|В коротком ответе достаточно повторить can.",
    "Can Max dance too?|Макс ещё и танцует?|Танцевать он не умеет, но умеет петь.|It can't~ dance, but it can sing.|Он не умеет танцевать, зато поёт.|No, but it can sing.|It can dance, but it can't sing.|Поставьте can't перед действием, которое робот не умеет выполнять."
  ], 'Great! Max can sing and I can dance.', 'Отлично! Макс может петь, а я танцевать.', 'Скажите, что вы умеете делать, а чему хотите научиться.');

  scene('morning-sounds', 'A1', 'Звуки за окном', 'Jo', 'Listen at the window with Jo.', 'Помогите Джо понять, что происходит за окном.', [
    "What can you hear?|Что ты слышишь?|Вы слышите птиц.|I can~ hear birds.|Я слышу птиц.|I hear birds.|I hear cars.|Hear значит «слышать». После can глагол не меняется.",
    "Birds? Where are they?|Птицы? Где они?|Они на дереве.|They're~ in the tree.|Они на дереве.|In the tree.|They're on the roof.|Если птицы сидят среди ветвей, говорят in the tree.",
    "I see them! How many are there?|Вижу! Сколько их?|Вы насчитали трёх.|There are~ three.|Их три.|I can see three.|There are two.|There are подходит, когда предметов несколько."
  ], 'Look, all three are singing!', 'Посмотри, все три поют!', 'Назовите три звука, которые слышите сейчас, и скажите, откуда они доносятся.');

  scene('seeds', 'A2', 'Сад на подоконнике', 'Ava', 'Help Ava grow mint indoors.', 'Вместе с Авой решите, как вырастить мяту дома.', [
    "What shall we grow in this pot?|Что посадим в этот горшок?|Предложите мяту.|Let's~ grow mint.|Давай вырастим мяту.|How about mint?|Let's grow onions.|После let's нужен глагол без to.",
    "Mint sounds good. Where should we put the pot?|Мята подходит. Куда поставить горшок?|Предложите место у окна.|Put it~ by the window.|Поставь его у окна.|Let's put it near the window.|Put it in the cupboard.|By the window указывает на место рядом с окном.",
    "It's by the window now. Can you water it while I'm away?|Теперь он у окна. Польёшь, пока меня нет?|Пообещайте проверять землю каждое утро.|I'll~ check the soil every morning.|Я буду проверять землю каждое утро.|I'll check it every morning.|I checked it yesterday.|I'll передаёт обещание. Every morning показывает, как часто вы будете это делать."
  ], 'Thanks! Just water it if the soil feels dry.', 'Спасибо! Полей, если земля окажется сухой.', 'Попросите друга поливать ваше растение, пока вы в поездке. Уточните, как часто.');

  scene('pancakes', 'A2', 'Блины без сюрпризов', 'Ben', 'Guide Ben through your pancake recipe.', 'Дайте Бену короткие инструкции для вашего рецепта блинов.', [
    "I've got the bowl. What goes in first?|Миска готова. Что положить первым?|Начните с двух яиц.|First,~ add two eggs.|Сначала добавь два яйца.|Put two eggs in first.|Start with three eggs.|First задаёт начало инструкции. После two используйте множественное число eggs.",
    "Two eggs. How much milk do I need?|Два яйца. Сколько нужно молока?|Нужна одна чашка.|You need~ one cup of milk.|Нужна одна чашка молока.|One cup.|You need two cups.|Для жидкости нужна мера объёма. One cup of milk означает одну чашку молока.",
    "One cup. Do I add all the flour at once?|Одна чашка. Всыпать всю муку сразу?|Попросите добавлять её понемногу.|No, add it~ a little at a time.|Нет, добавляй понемногу.|Add it slowly, please.|Yes, all at once.|A little at a time делит действие на небольшие порции."
  ], "That helped. The mix is smooth now.", 'Помогло. Теперь тесто без комочков.', 'Объясните в трёх шагах, как приготовить ваш любимый завтрак.');

  scene('time-capsule', 'A2', 'Капсула времени', 'Ali', 'Choose something to keep for ten years.', 'Положите в коробку что-то, что напомнит о сегодняшнем дне.', [
    "What shall we put in the box?|Что положим в коробку?|Предложите фотографию класса.|Let's put in~ a class photo.|Давай положим фотографию класса.|How about a photo of our class?|Let's put in a map.|A class photo показывает весь класс. A photo of our class выражает ту же мысль.",
    "I like the photo. What should we write on the back?|Мне нравится фото. Что написать сзади?|Предложите подписать имена всех ребят.|Let's write~ everyone's names.|Давай напишем все имена.|We can write all our names.|Let's just write the date.|Everyone's здесь указывает, чьи имена нужно записать.",
    "All the names fit! When do we open it?|Все имена поместились! Когда откроем?|Через десять лет.|We'll open it~ in ten years.|Мы откроем её через десять лет.|In ten years.|We opened it ten years ago.|In ten years отсчитывает срок вперёд. Ago отсылает в прошлое."
  ], "I'll set a reminder for ten years from today.", 'Поставлю напоминание на этот день через десять лет.', 'Выберите другой предмет. Объясните, почему хотите сохранить его.');

  scene('treasure', 'A2', 'Где спрятан клад', 'Kim', 'Help Kim follow three clues on a treasure hunt.', 'Прочитайте подсказки и проведите Ким к кладу.', [
    "The first clue says it has pages. A box or a book?|Первая подсказка говорит, что там есть страницы. Коробка или книга?|Предложите открыть книгу.|Open~ the book.|Открой книгу.|Let's open the book.|Open the box.|Pages значит «страницы». В просьбе открыть конкретную книгу нужен the.",
    "There's a number in the book. It's twelve plus two. Which page?|В книге число. Двенадцать плюс два. Какая страница?|Скажите номер страницы словами.|Page~ fourteen.|Страница четырнадцать.|Turn to page fourteen.|Page forty.|Fourteen оканчивается на -teen. Forty означает сорок.",
    "Page fourteen says, 'Look under your feet.' I'm on a rug. Where should I look?|На странице написано «Посмотри под ноги». Я стою на ковре. Где искать?|Предложите заглянуть под ковёр.|Look~ under the rug.|Загляни под ковёр.|Try under the carpet.|Look behind the door.|Under указывает на предмет сверху. Behind означало бы «за»."
  ], 'There it is! A little bag of coins!', 'Вот он! Маленький мешочек с монетами!', 'Спрячьте мысленно предмет и дайте две подсказки на английском.');

  scene('sound-studio', 'B1', 'Гроза в студии', 'Producer', 'Create the sound of a storm for a podcast.', 'Придумайте, как записать звуки грозы в студии.', [
    "We need rain, but the sky is clear. Any ideas?|Нужен звук дождя, но небо ясное. Есть идеи?|Предложите насыпать рис на бумагу.|We could~ pour rice onto paper.|Мы могли бы сыпать рис на бумагу.|Let's pour some rice onto paper.|Let's wait for real rain.|We could вводит возможное решение. Onto показывает движение на поверхность.",
    "That sounds like rain. How can we make it heavier?|Похоже на дождь. Как его усилить?|Предложите сыпать рис быстрее.|Try~ pouring it faster.|Попробуй сыпать быстрее.|We could pour it faster.|Pour it more slowly.|Try с формой на -ing предлагает проверить способ на практике.",
    "Great. When should the thunder come in?|Отлично. Когда добавить гром?|Сразу после первой вспышки.|Right after~ the first flash.|Сразу после первой вспышки.|Just after the first flash.|Before the first flash.|Right after подчёркивает минимальную задержку после события."
  ], "I'll line up the thunder with the end of that flash.", 'Добавлю гром в конце вспышки.', 'Придумайте способ изобразить шаги по снегу. Объясните его звукорежиссёру.');

  scene('story-twist', 'B1', 'Неожиданная развязка', 'Co-writer', 'Finish a mystery about a locked house.', 'Вместе с соавтором придумайте развязку истории о запертом доме.', [
    "The door was locked. How did Nina get inside?|Дверь была заперта. Как Нина попала внутрь?|Она влезла через открытое окно.|She climbed~ through an open window.|Она влезла через открытое окно.|She got in through an open window.|She unlocked the door.|Through передаёт движение сквозь проём.",
    "She hears a piano inside. Who's playing?|Внутри слышно пианино. Кто играет?|Никто. Это запись.|Nobody.~ It's a recording.|Никто. Это запись.|No one's playing. It's a recording.|Her brother is playing.|Nobody отрицает участие человека. Следующая фраза объясняет источник звука.",
    "Why did someone leave it playing?|Зачем кто-то оставил запись включённой?|Чтобы люди думали, что дома кто-то есть.|To make~ people think someone was home.|Чтобы люди думали, что кто-то дома.|So people would think someone was home.|To show the house was empty.|To + глагол объясняет цель. После make people глагол think идёт без to."
  ], "So someone wanted the house to sound occupied. That's our twist!", 'Кто-то хотел создать впечатление, что в доме есть люди. Вот и поворот!', 'Измените источник звука и придумайте другой финал в двух предложениях.');

  scene('habit', 'B1', 'Семь дней без будильника', 'Host', 'Tell a radio host about a sleep experiment.', 'Расскажите ведущему, что изменилось за неделю без будильника.', [
    "What did you change last week?|Что вы изменили на прошлой неделе?|Перестали пользоваться будильником.|I stopped~ using my alarm.|Я перестал пользоваться будильником.|I stopped setting an alarm.|I bought a new alarm.|Stop doing означает прекратить действие. Stop to do означает остановиться ради другого дела.",
    "Did you ever wake up late?|Вы хоть раз проспали?|Только в первый день.|Only~ on the first day.|Только в первый день.|Just the first day.|Every single day.|Only ограничивает ответ одним случаем.",
    "What helped after that?|Что помогло после этого?|Вы начали ложиться раньше.|I started~ going to bed earlier.|Я начал ложиться раньше.|I began to go to bed earlier.|I stayed up later.|Go to bed относится ко времени отхода ко сну. Earlier сравнивает его с прежним временем."
  ], "So an earlier bedtime made the difference.", 'Значит, помогло то, что вы стали раньше ложиться.', 'Расскажите о своей привычке. Что вы изменили и какой результат заметили?');

  scene('magic', 'B1', 'Секрет фокуса', 'Pat', 'Teach Pat a trick with a coin.', 'Объясните Пэт, как отвлечь внимание зрителей во время фокуса.', [
    "Where should I hide the coin?|Куда спрятать монету?|В левую руку.|Hide it~ in your left hand.|Спрячь её в левой руке.|Keep it in your left hand.|Put it in your right hand.|В инструкции собеседнику используйте your перед частью тела.",
    "What do I do with my right hand?|А что делать правой рукой?|Сделать вид, что держите монету в правой руке.|Pretend~ you're holding the coin in it.|Сделай вид, что держишь в ней монету.|Act as if the coin is in your right hand.|Move the coin into your right hand.|Pretend вводит действие, которое зрители должны принять за настоящее.",
    "When do I open my right hand?|Когда раскрыть правую руку?|После того как зрители сосчитают до трёх.|After~ they count to three.|Когда они сосчитают до трёх.|Once they've counted to three.|Before they start counting.|После after для будущего действия достаточно настоящего времени."
  ], "They'll be staring at an empty hand!", 'Они будут смотреть на пустую ладонь!', 'Объясните фокус с самого начала. Поменяйте руки местами.');

  scene('roof', 'B2', 'Сад над городом', 'Architect', 'Make a shared rooftop useful without disturbing residents.', 'Предложите, как использовать крышу дома и сохранить тишину.', [
    "What would you do with the empty roof?|Как бы вы использовали пустующую крышу?|Предложите общий сад.|I'd turn it~ into a shared garden.|Я бы превратил её в общий сад.|We could create a community garden.|I'd leave the roof empty.|Turn something into показывает, как изменится назначение места.",
    "People upstairs are worried about noise.|Жильцы наверху беспокоятся о шуме.|Предложите закрывать сад после восьми вечера.|We could~ close it at eight in the evening.|Мы могли бы закрывать его в восемь вечера.|Let's close the garden at eight every evening.|We should keep it open all night.|At eight задаёт точную границу. Every evening подчёркивает регулярность правила.",
    "Who would look after the plants?|Кто будет ухаживать за растениями?|Предложите жильцам делать это по очереди.|Residents could~ take turns watering them.|Жильцы могли бы по очереди поливать растения.|We could share the watering on a rota.|We'd hire a full-time gardener.|После take turns действие часто выражается формой на -ing."
  ], "I'll add the closing time and a watering rota to the plan.", 'Добавлю часы работы и график полива в план.', 'Представьте возражение жильца против сада и предложите компромисс.');

  scene('offline-evening', 'B2', 'Вечер без уведомлений', 'Robin', 'Agree on a screen-free evening with one exception.', 'Договоритесь провести вечер без экранов, оставив способ срочной связи.', [
    "How about switching off our phones for a whole week?|Может, выключим телефоны на целую неделю?|Предложите для начала один вечер.|Why don't we~ start with one evening?|Почему бы не начать с одного вечера?|Let's try one evening first.|Let's make it two weeks.|Start with ограничивает первый шаг и оставляет возможность продолжить.",
    "One evening works. What if my family needs me?|Один вечер подходит. А если я понадоблюсь семье?|Предложите разрешить только звонки семьи.|You could~ allow calls from family only.|Можно оставить только звонки семьи.|Just let calls from your family through.|Block all incoming calls.|Only ограничивает круг тех, кто может дозвониться.",
    "Fair enough. How will we know if it helped?|Хорошо. Как поймём, помогло ли это?|Предложите сравнить, как вы спали.|Let's compare~ how well we slept.|Давай сравним качество сна.|We could compare our sleep quality.|Let's count our messages.|В косвенном вопросе how well we slept сохраняется прямой порядок слов."
  ], "Deal. Let's compare notes over breakfast.", 'Идёт. Сравним впечатления за завтраком.', 'Придумайте своё исключение из правила и объясните его необходимость.');

  scene('sound-map', 'B2', 'Звуковая карта города', 'Curator', 'Design a walk that people can follow by ear.', 'Придумайте прогулку по городу с ориентирами по звуку.', [
    "How would people find the first stop without a map?|Как найти первую точку без карты?|Предложите идти на звук фонтана.|They could~ follow the sound of the fountain.|Они могли бы идти на звук фонтана.|I'd tell them to listen for the fountain.|They could read the street signs.|Listen for означает пытаться уловить определённый звук.",
    "And if the fountain is switched off?|А если фонтан выключен?|Используйте колокол башни как запасной ориентир.|We could use~ the tower bell as a backup.|Мы могли бы использовать колокол башни как запасной ориентир.|The tower bell could be our backup.|We'd cancel the walk.|As a backup показывает, что у предложения есть условие применения.",
    "The bell only rings on the hour.|Колокол звонит только в начале каждого часа.|Предложите начинать за пять минут до часа.|Let's start~ five minutes before the hour.|Давайте начинать за пять минут до начала часа.|How about starting five minutes before the hour?|Let's start five minutes past the hour.|Before the hour указывает на время до начала часа. Five past означает пять минут после."
  ], "That gives everyone five minutes to get ready for the bell.", 'У всех будет пять минут, чтобы приготовиться к звону.', 'Замените один ориентир запахом или цветом. Объясните маршрут заново.');

  scene('reuse', 'B2', 'Кружки на фестивале', 'Organiser', 'Cut waste at a festival without slowing down the queues.', 'Помогите сократить количество мусора на фестивале.', [
    "We threw away thousands of cups last year. Any alternatives?|В прошлом году мы выбросили тысячи стаканов. Есть замена?|Предложите многоразовые кружки под залог.|How about~ reusable cups with a deposit?|Как насчёт многоразовых кружек под залог?|We could charge a deposit on reusable cups.|Let's buy cheaper disposable cups.|A deposit возвращают при сдаче кружки. A fee обычно остаётся у организатора.",
    "Won't returns slow down the drinks queue?|Возврат не замедлит очередь за напитками?|Предложите отдельный пункт возврата.|We could set up~ a separate return point.|Можно организовать отдельный пункт возврата.|Let's have a separate queue for returns.|Everyone can use the same queue.|Set up описывает организацию новой службы или пункта.",
    "How do we know whether the scheme works?|Как узнать, работает ли схема?|Сравните объём мусора на одного гостя с прошлым годом.|Let's compare~ waste per visitor with last year's figure.|Сравним количество мусора на гостя с прошлогодним показателем.|We could compare waste per person with last year.|Let's just count visitors.|Per visitor позволяет сравнить мероприятия с разным числом гостей."
  ], "Good. We recorded both attendance and waste last year.", 'Хорошо. В прошлом году мы записали и посещаемость, и объём мусора.', 'Предложите другой способ сократить мусор и объясните, как измерить его эффект.');

  scene('pen-name', 'C1', 'Автор под псевдонимом', 'Editor', 'Protect a writer while giving readers a reason to trust the story.', 'Обсудите, как сохранить анонимность автора и доверие читателей.', [
    "Why should we let the writer use a pen name?|Почему нам стоит разрешить псевдоним?|Объясните, что раскрытие имени поставит работу автора под угрозу.|Naming the writer~ could put their job at risk.|Публикация имени может поставить работу автора под угрозу.|Revealing their identity could cost them their job.|The writer wants more publicity.|Could выражает возможное последствие. Their позволяет не уточнять пол автора.",
    "How can readers trust an anonymous account?|Как читателям доверять анонимному рассказу?|Предложите независимую проверку фактов.|We could~ have the facts independently verified.|Мы могли бы организовать независимую проверку фактов.|Let's get an independent fact-checker to verify the account.|Let's publish it without checking.|Have something done показывает, что проверку проведёт третья сторона.",
    "Should we explain the decision in print?|Объяснить наше решение в публикации?|Согласитесь при условии, что детали не выдадут автора.|Yes, provided~ we leave out identifying details.|Да, при условии, что мы исключим узнаваемые детали.|Yes, as long as we protect their identity.|Yes, let's include their full name.|Provided вводит обязательное условие согласия."
  ], "I'll draft a note on our checks without naming the writer.", 'Я напишу о проверке, сохранив имя в тайне.', 'Сформулируйте для читателей примечание об анонимности в двух предложениях.');

  scene('future-self', 'C1', 'Письмо себе в будущее', 'Essay tutor', 'Revise a letter to your future self.', 'Преобразуйте категоричный совет в осмысленное письмо себе.', [
    "You wrote, 'Never change course.' Would you stand by that?|Вы написали «Никогда не меняй курс». Вы по-прежнему так считаете?|Признайте, что совет слишком категоричен.|On reflection,~ that's too absolute.|Поразмыслив, я считаю это слишком категоричным.|In hindsight, that's too rigid.|I stand by every word.|On reflection вводит пересмотр позиции после размышления.",
    "When would a change of course be justified?|Когда смена курса была бы оправданна?|Если исходные предположения окажутся ошибочными.|If my original assumptions~ proved wrong.|Если исходные предположения окажутся ошибочными.|If the assumptions I started with turned out to be false.|Whenever I got bored.|Proved wrong описывает вывод, к которому привели новые сведения.",
    "How would you keep the idea of persistence?|Как сохранить идею настойчивости?|Предложите сохранять цель, но менять способ.|Stick to~ the goal, but adapt the approach.|Придерживайся цели, но меняй подход.|Keep the goal in mind and be flexible about the means.|Abandon the goal altogether.|The means здесь означает способы достижения цели."
  ], "That leaves room for both commitment and judgement.", 'Так остаётся место и для решимости, и для здравого смысла.', 'Дайте себе совет с одним исключением и поясните, когда оно сработает.');

  scene('night-sky', 'C1', 'Тёмное небо над парком', 'Astronomer', 'Balance stargazing with access to a park after dark.', 'Согласуйте условия наблюдения за звёздами с потребностями посетителей.', [
    "Should we switch off every light in the park?|Стоит ли выключить все фонари в парке?|Возразите, что полная темнота отпугнёт часть посетителей.|Complete darkness~ might put some visitors off.|Полная темнота может отпугнуть часть посетителей.|A total blackout could deter some visitors.|Everyone would prefer complete darkness.|Put someone off передаёт потерю желания участвовать. Might смягчает прогноз.",
    "Can we limit glare without leaving the paths dark?|Как уменьшить слепящий свет и сохранить освещение дорожек?|Предложите направить свет вниз.|We could~ angle the lights downwards.|Можно направить фонари вниз.|Let's direct the light towards the ground.|Let's point the lights at the sky.|Angle здесь глагол. Следующее слово указывает направление наклона.",
    "And if the sky is still too bright?|А если небо всё ещё слишком светлое?|Предложите приглушать свет только во время наблюдений.|We could dim~ the lights only during observing sessions.|Можно приглушать свет только на время наблюдений.|Let's restrict dimming to stargazing sessions.|Let's remove the lights permanently.|Restrict something to ограничивает предложение определённым периодом."
  ], "I'll propose downward-facing lights with a dimmer for our sessions.", 'Предложу светильники с направленным вниз светом и регулятором яркости.', 'Защитите тот же план с позиции человека, который гуляет в парке вечером.');

  scene('prize', 'C1', 'Приз за любопытство', 'Jury chair', 'Design an award that encourages original questions.', 'Придумайте критерии награды за исследовательское любопытство.', [
    "Why not reward whoever asks the most questions?|Почему бы не наградить того, кто задаст больше всего вопросов?|Предупредите, что это поощрит количество в ущерб качеству.|That might~ reward quantity at the expense of quality.|Это может поощрить количество в ущерб качеству.|We'd risk valuing quantity over quality.|More questions always mean better ones.|At the expense of называет то, чем приходится жертвовать.",
    "What would count as an outstanding question, then?|Какой вопрос вы бы тогда назвали выдающимся?|Тот, который ставит под сомнение распространённое допущение.|One that~ challenges a widely held assumption.|Тот, что ставит под сомнение распространённое допущение.|A question that calls a common assumption into question.|One that repeats what we already know.|One заменяет question. That вводит отличительный признак.",
    "How do we keep confident speakers from dominating?|Как избежать преимущества уверенных ораторов?|Предложите анонимную подачу вопросов в письменном виде.|I'd suggest~ anonymous written submissions.|Я бы предложил анонимную письменную подачу.|Let's have everyone submit questions anonymously in writing.|Let's hold a public speaking contest.|После suggest можно назвать решение существительным или предложить действие с формой на -ing."
  ], "I'll ask the jury to read unsigned questions before the event.", 'Попрошу жюри прочитать вопросы без подписей до мероприятия.', 'Представьте возражение против анонимной подачи. Ответьте, признав один недостаток своего решения.');

  const independent = {
    supermarket: 'Назовите два других продукта и спросите, где они лежат.',
    taxi: 'Попросите водителя заехать за другом и уточните, как изменится цена.',
    passport: 'Измените цель и срок поездки. Ответьте на оба вопроса одной фразой.',
    'game-swap': '', catchup: 'Расскажите о двух переменах в вашей жизни и задайте встречный вопрос.',
    delivery: 'Теперь заказ пришёл, но не полностью. Назовите недостающий товар и предложите решение.',
    'call-cut-out': '', 'bank-fee': 'Представьте, что комиссию уже вернули. Уточните, как избежать нового списания.',
    'flat-viewing': 'Назовите один плюс квартиры и условие, при котором вы согласились бы её снять.',
    insurance: 'Объясните знакомому, на каком основании вы оспариваете отказ и что будете делать дальше.',
    'voice-archive': '', partnership: 'Сформулируйте два условия, при которых вы готовы пересмотреть договор.'
  };
  D.conversations = D.scenarios.filter(s => s.topic === 'conversation');
  for (const [id, followup] of Object.entries(independent)) {
    const sc = D.scenariosById['s-' + id];
    if (followup) sc.followup = followup;
    D.conversations.push(sc);
  }
  D.dialoguePractice = D.scenarios.filter(sc => !D.conversations.includes(sc));
})(window.EG.data);
