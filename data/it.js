/* Лексика из рабочих ситуаций. У слов IT отдельный пул и те же интервалы повторения. */
(function (D) {
  'use strict';
  D.itWords = [];
  D.wordPos.it = 'IT';
  D.topics.it = { title: 'Английский для IT', emoji: '💻' };

  function scene(id, level, title, partner, setting, settingRu, terms, lines, closing, closingRu) {
    const words = terms.split('|').map(pair => {
      const [en, ru] = pair.split('=');
      const word = { id: 'it-' + en.toLowerCase().replace(/[^a-z0-9]+/g, '-'), en, ru, senses: [ru], level, pos: 'it' };
      D.wordsById[word.id] = word;
      D.itWords.push(word);
      return word;
    });
    D.addScenario({ id: 's-it-' + id, level, title, topic: 'it', partner, setting, settingRu, words, closing, closingRu }, lines);
  }

  scene('setup', 'A2', 'Первый день в команде', 'Mentor',
    'Set up the project on your laptop.', 'Получите доступ к проекту и запустите его на ноутбуке.',
    'repository=репозиторий|access=доступ|invite=приглашение|clone=скопировать репозиторий|setup guide=инструкция по настройке|dependency=зависимость|install=установить|run locally=запускать локально|sample=образец|configuration file=файл настроек', [
    "Can you open the repository?|У вас открывается репозиторий?|Попросите доступ к репозиторию.|Could you give me access to the repository?|Дайте мне, пожалуйста, доступ к репозиторию.|Can I get access to the repo?|Yes, I have access.|Попросите то, чего вам не хватает. В сочетании access to после to укажите ресурс.",
    "Sure. I just sent an invite. Can you see it?|Конечно. Я только что отправил приглашение. Видите его?|Подтвердите получение и спросите, где инструкция по настройке.|Yes, thanks. Where can I find the setup guide?|Да, спасибо. Где найти инструкцию по настройке?|Got it. Where is the setup guide?|Could you send the invite again?|Got it подтверждает получение. Вопрос Where can I find… помогает найти нужный документ.",
    "It's in the README. Clone the repo and install the dependencies. What's missing?|Она в README. Скопируйте репозиторий и установите зависимости. Чего не хватает?|Скажите, что не находите файл настроек.|I can't find the configuration file.|Я не могу найти файл настроек.|The config file is missing.|I can't find the README.|Уточните, какого именно файла нет. Config file — короткая форма configuration file.",
    "Use the sample file. Does the app run locally now?|Возьмите файл с примером. Теперь приложение запускается локально?|Подтвердите, что приложение запустилось.|Yes, it's running now. Thanks!|Да, сейчас работает. Спасибо!|It works now, thank you.|It still won't start.|It's running now описывает результат, который вы видите прямо сейчас."
  ], "Great. You're ready for your first task.", 'Отлично. Можно брать первую задачу.');

  scene('daily', 'A2', 'Короткая планёрка', 'Team lead',
    'Give a short update about the login page.', 'Расскажите о работе над страницей входа и попросите помощи.',
    'daily stand-up=ежедневная планёрка|update=краткий отчёт|login page=страница входа|layout=расположение элементов|fix=исправить|sign in=войти в систему|blocker=препятствие в работе|test account=тестовая учётная запись|pair up=поработать в паре|after the call=после звонка', [
    "Let's start our daily stand-up. What did you finish yesterday?|Начнём планёрку. Что вы закончили вчера?|Скажите, что вчера поправили расположение элементов на странице входа.|I fixed the layout on the login page yesterday.|Вчера я поправил расположение элементов на странице входа.|I fixed the login page layout.|I'll fix the layout tomorrow.|Завершённое действие за вчера передаёт Past Simple. Укажите результат глаголом fixed.",
    "What are you working on today?|Над чем работаете сегодня?|Сегодня вы проверяете вход на телефоне.|I'm testing sign-in on mobile today.|Сегодня я проверяю вход на телефоне.|I'm checking if users can sign in on a phone.|I tested it yesterday.|I'm testing показывает текущую работу. On mobile уточняет, где вы проверяете вход.",
    "Any blockers?|Что-нибудь мешает работе?|Вам нужна тестовая учётная запись.|I need a test account.|Мне нужна тестовая учётная запись.|I'm waiting for a test account.|No blockers so far.|Назовите ресурс после I need. No blockers означало бы, что препятствий нет.",
    "Sam can help. When can you pair up?|Сэм поможет. Когда сможете поработать вместе?|Предложите поработать сразу после звонка.|Can we pair up right after the call?|Давайте поработаем вместе сразу после звонка?|Right after this call works for me.|I'm busy all day.|Right after значит «сразу после». Так коллега поймёт, когда подключиться."
  ], "Perfect. Sam will stay on the call with you.", 'Хорошо. Сэм останется с вами на линии.');

  scene('scope', 'B1', 'Уточнение требований', 'Product manager',
    'Agree on the first version of data export.', 'Согласуйте формат, права доступа и критерий готовности экспорта.',
    'requirement=требование|export=выгрузка данных|file format=формат файла|support=поддерживать|permission=право доступа|admin=администратор|scope=объём работ|filter=фильтр|acceptance criteria=критерии приёмки|include=включать в состав', [
    "Customers want to export orders. Any questions about the requirements?|Клиенты хотят выгружать заказы. Есть вопросы по требованиям?|Уточните, какой формат файла нужен.|Which file format should we support?|Какой формат файла мы должны поддерживать?|What format do they need?|When is the deadline?|Which file format сужает вопрос до формата выгрузки.",
    "CSV is enough for now. What else do you need to know?|Пока достаточно CSV. Что ещё нужно уточнить?|Спросите, кто сможет выгружать заказы.|Who should be able to export orders?|Кто сможет выгружать заказы?|Who needs permission to export orders?|Should we support PDF too?|Вопрос к подлежащему начинается с Who. В ответе вы ожидаете роль пользователя.",
    "Only admins. Let's keep the scope small.|Только администраторы. Ограничим объём работ.|Уточните, нужно ли учитывать текущие фильтры.|Should the export use the current filters?|Выгрузка должна учитывать текущие фильтры?|Should we export only filtered orders?|Can anyone export orders?|Should задаёт вопрос о требовании. Current filters — фильтры, которые уже выбраны.",
    "Yes. Can you sum up the acceptance criteria?|Да. Можете подытожить критерии приёмки?|Подтвердите три условия. Только администраторы, отфильтрованные заказы и CSV.|Only admins can export filtered orders as CSV.|Только администраторы могут выгрузить отфильтрованные заказы в CSV.|Only admins can export the filtered orders to a CSV file.|All users can export every order as CSV.|Only admins ограничивает доступ, filtered orders определяет набор данных, as CSV указывает формат."
  ], "Exactly. I'll add those details to the ticket.", 'Верно. Добавлю эти условия в задачу.');

  scene('bug', 'B1', 'Как воспроизвести ошибку', 'QA engineer',
    'Help a tester reproduce a crash.', 'Объясните, как вызвать сбой при загрузке фотографии.',
    'reproduce=воспроизвести ошибку|crash=аварийное завершение|upload=загрузить на сервер|device=устройство|steps=последовательность действий|tap=нажать на экране|preview=предпросмотр|expected result=ожидаемый результат|actual result=фактический результат|every time=каждый раз', [
    "I'm trying to reproduce the crash. Which device did you use?|Пытаюсь воспроизвести сбой. Какое устройство вы использовали?|Вы проверяли на телефоне с Android.|I used an Android phone.|Я использовал телефон с Android.|I tested it on Android.|It was an iPhone.|I tested it on… позволяет назвать платформу, на которой вы заметили сбой.",
    "What are the steps?|Какие действия нужно выполнить?|Попросите выбрать фото и нажать Upload.|Select a photo and tap Upload.|Выберите фото и нажмите Upload.|Choose a picture, then tap Upload.|Tap Cancel and close the app.|Начните каждый шаг с глагола. Then подчёркивает порядок действий.",
    "What's the expected result?|Какой результат ожидается?|Должен появиться предпросмотр.|A preview should appear.|Должен появиться предпросмотр.|You should see a preview.|The app crashes.|Should описывает ожидаемое поведение. Сбой относится к фактическому результату.",
    "I see the app close instead. Does it happen every time?|А у меня приложение закрывается. Это происходит каждый раз?|Подтвердите, что сбой повторяется при каждой попытке.|Yes, it crashes every time.|Да, приложение каждый раз аварийно закрывается.|Yes, I can reproduce it every time.|It only happened once.|Every time показывает, что сбой воспроизводится стабильно."
  ], "I can reproduce it too. I'll attach the steps to the bug report.", 'У меня тоже повторяется. Приложу шаги к отчёту об ошибке.');

  scene('review', 'B1', 'Обсуждение кода', 'Reviewer',
    'Respond to feedback on your pull request.', 'Обсудите изменения в коде и договоритесь о повторной проверке.',
    'pull request=запрос на внесение изменений|code review=проверка кода|function=функция|rename=переименовать|variable=переменная|return value=возвращаемое значение|empty list=пустой список|unit test=модульный тест|push changes=отправить изменения в репозиторий|approve=одобрить', [
    "I have a question about your pull request. What does this function return?|У меня вопрос по вашим изменениям. Что возвращает эта функция?|Объясните, что функция возвращает список активных пользователей.|It returns a list of active users.|Она возвращает список активных пользователей.|It returns all active users.|It deletes inactive users.|Returns описывает результат работы функции. Deletes означало бы удаление данных.",
    "Could you rename the variable data to make that clear?|Можете переименовать переменную data, чтобы это было понятно?|Предложите имя activeUsers.|How about activeUsers?|Как насчёт activeUsers?|I'll rename it to activeUsers.|Let's keep the old name.|How about… предлагает вариант для обсуждения. После rename it to укажите новое имя.",
    "Good name. What if no users are active?|Хорошее имя. А если активных пользователей нет?|Скажите, что функция возвращает пустой список.|It returns an empty list.|Она возвращает пустой список.|The result is an empty list.|It returns an error.|An empty list — корректный результат без элементов. An error означало бы ошибку.",
    "Could you add a unit test for that case?|Добавите модульный тест на этот случай?|Согласитесь и попросите ещё раз проверить код после отправки изменений.|Sure. Could you review it again after I push the changes?|Конечно. Проверите ещё раз, когда я отправлю изменения?|Yes, I'll add the test. Can you take another look after I push?|No, let's skip the test.|Take another look — вежливая просьба о повторной проверке. После after для будущего действия используйте I push."
  ], "Of course. I'll approve it once the test passes.", 'Конечно. Одобрю изменения, когда тест пройдёт.');

  scene('api', 'B1', 'Подключение к API', 'Backend developer',
    'Find out how to load a list of products.', 'Уточните, как получить список товаров через API и показать следующую страницу.',
    'endpoint=адрес метода API|request=запрос|response=ответ сервера|field=поле данных|product ID=идентификатор товара|page size=размер страницы|by default=по умолчанию|parameter=параметр|next page=следующая страница|sample response=пример ответа сервера', [
    "We're ready to connect the product list. What do you need?|Можно подключать список товаров. Что вам нужно?|Уточните, какой адрес API использовать.|Which endpoint should I use for the product list?|Какой адрес API использовать для списка товаров?|What's the endpoint for products?|Who designed the page?|Which endpoint запрашивает адрес конкретного метода API.",
    "Send a GET request to /products. The response includes a list of items.|Отправьте GET-запрос на /products. В ответе будет список товаров.|Спросите, какое поле содержит идентификатор товара.|Which field contains the product ID?|В каком поле находится идентификатор товара?|Which field holds the product ID?|Can I change the product name?|В вопросе Which field contains… подлежащее — field. Вспомогательный does здесь не нужен.",
    "It's the id field. We also limit the page size.|Это поле id. Мы также ограничиваем размер страницы.|Спросите, сколько товаров приходит по умолчанию.|How many items do we get by default?|Сколько товаров мы получаем по умолчанию?|What's the default page size?|How much does one product cost?|How many запрашивает количество элементов, by default — значение без дополнительных настроек.",
    "Twenty. Is there anything else?|Двадцать. Что-то ещё?|Спросите, как загрузить следующую страницу.|How do I load the next page?|Как загрузить следующую страницу?|Which parameter do I use for the next page?|Can I delete the first page?|How do I… подходит, когда вам нужен способ выполнить действие."
  ], "Set the page parameter to 2. I'll send you a sample response.", 'Укажите 2 в параметре page. Я пришлю пример ответа.');

  scene('release', 'B2', 'Подготовка релиза', 'Release manager',
    'Decide whether the build is ready to ship.', 'Обсудите результаты проверок, время выпуска и план отката.',
    'build=сборка|release=выпуск версии|staging=тестовая среда перед выпуском|production=рабочая среда|pass=пройти проверку|fail=завершиться с ошибкой|automated test=автоматический тест|deploy=развернуть версию|roll back=откатить изменения|previous version=предыдущая версия', [
    "Is the new build on staging yet?|Новая сборка уже в тестовой среде?|Подтвердите, что уже развернули сборку там.|Yes, I've deployed it to staging.|Да, я развернул её в тестовой среде.|Yes, it's on staging now.|I've deployed it to production.|Укажите staging. Production означает, что версия уже доступна реальным пользователям.",
    "How did the automated tests go?|Как прошли автоматические тесты?|Все тесты прошли успешно.|All the tests passed.|Все тесты прошли.|They all passed.|Two tests failed.|Passed означает успешное прохождение. Для неудачного теста используют failed.",
    "When should we release it to production?|Когда выпустим её в рабочую среду?|Предложите утро понедельника.|Let's deploy it on Monday morning.|Давайте развернём её утром в понедельник.|How about Monday morning?|Let's do it on Friday night.|Используйте on с днём недели, даже если уточняете часть дня.",
    "Monday works. What if the new version breaks checkout?|Понедельник подходит. Что если перестанет работать оформление заказа?|Предложите вернуться на предыдущую версию.|We'll roll back to the previous version.|Мы откатимся на предыдущую версию.|We can go back to the previous version.|We'll wait until next week.|Roll back to указывает, к какой версии вы вернётесь при сбое."
  ], "Agreed. I'll add the rollback plan to the release notes.", 'Договорились. Добавлю план отката в описание релиза.');

  scene('incident', 'B2', 'Сбой в рабочей среде', 'On-call engineer',
    'Report an outage and arrange the next update.', 'Сообщите о сбое, его последствиях и времени следующего отчёта.',
    'outage=перебой в работе|on call=на дежурстве|alert=оповещение о проблеме|affected users=затронутые пользователи|timeout=превышение времени ожидания|error rate=доля ошибок|logs=журналы событий|investigate=выяснять причину|recover=восстановить работу|status page=страница состояния сервиса', [
    "I'm on call. I just got an alert. What's the impact?|Я на дежурстве. Только что пришло оповещение. Кого затронул сбой?|Клиенты не могут оформить заказ.|Customers can't complete their orders.|Клиенты не могут завершить оформление заказа.|Users can't check out.|All orders are going through.|Can't complete передаёт последствие сбоя для клиента. Going through означало бы, что заказы проходят.",
    "When did the error rate start to rise?|Когда начала расти доля ошибок?|Примерно десять минут назад.|It started about ten minutes ago.|Это началось около десяти минут назад.|About ten minutes ago.|It happens every ten minutes.|Ago отсчитывает время назад от текущего момента. Every задаёт частоту.",
    "I'm checking the database. What do the logs show?|Я проверяю базу данных. Что в журналах событий?|Видны тайм-ауты платежей. Причина пока неизвестна.|I see payment timeouts. We don't know the cause yet.|Вижу тайм-ауты платежей. Причина пока неизвестна.|Payments are timing out. We're still investigating.|The database is definitely down.|Назовите наблюдаемый симптом. We're still investigating показывает, что причину ещё выясняют.",
    "I'll check the payment service. When can you update the status page?|Проверю платёжный сервис. Когда обновите страницу состояния?|Пообещайте обновить информацию через 15 минут.|I'll update the status page in fifteen minutes.|Через пятнадцать минут я обновлю страницу состояния.|I'll post an update in fifteen minutes.|I updated it fifteen minutes ago.|In fifteen minutes указывает срок следующего сообщения. Не обещайте за это время устранить сбой."
  ], "Thanks. I'll tell you as soon as the service recovers.", 'Спасибо. Сообщу, как только сервис восстановится.');
})(window.EG.data);
