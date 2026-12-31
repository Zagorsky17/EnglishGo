/* chat.js — движок эмулятора мессенджера: эпизоды, ветвление, оценка ответа с учётом регистра собеседника */
(function (EG) {
  'use strict';

  // «жёсткий» чатовый сленг — неуместен с коллегами и формальными собеседниками
  var STRONG = ['u', 'ur', 'r', 'ya', 'lol', 'lmao', 'k', 'kk', 'omg', 'ngl', 'smh', 'bro', 'dude', 'wyd', '2day', '2nite', 'l8r', 'gr8', 'b4', 'cya', 'cu', 'gonna', 'wanna', 'gotta'];
  var REGISTER_NAME = { formal: 'формальной переписки', semi: 'рабочего чата' };

  function episodesFor(contactId) {
    return EG.data.episodes.filter(function (e) { return e.contactId === contactId; })
      .sort(function (a, b) { return a.order - b.order; });
  }

  function record(ep) {
    return EG.state.chats.get(ep.id) || null;
  }

  /** Текущий эпизод: первый незавершённый (следующие открываются по очереди). */
  function currentEpisode(contactId) {
    var eps = episodesFor(contactId);
    for (var i = 0; i < eps.length; i++) {
      var r = record(eps[i]);
      if (!r || !r.done) return eps[i];
    }
    return null;
  }

  function newRecord(ep) {
    return { id: ep.id, contactId: ep.contactId, nodeId: ep.start, phase: 'enter', messages: [], turns: 0, scoreSum: 0, done: false, score: 0, startedTs: Date.now(), lastTs: Date.now(), readTs: 0 };
  }

  /** Статус для списка чатов. */
  function status(contact) {
    var eps = episodesFor(contact.id);
    var cur = currentEpisode(contact.id);
    var last = null, lastTs = 0, unread = 0;
    eps.forEach(function (ep) {
      var r = record(ep);
      if (!r || !r.messages.length) return;
      var m = r.messages[r.messages.length - 1];
      if (r.lastTs >= lastTs) { last = m; lastTs = r.lastTs; }
    });
    if (cur) {
      var r = record(cur);
      if (!r) {
        // новый эпизод «пришёл» — показываем первые сообщения как непрочитанные
        var first = cur.nodes[cur.start].them;
        unread = first.length;
        last = { from: 'them', text: first[first.length - 1] };
        lastTs = Date.now();
      } else if (r.phase === 'reply' && r.readTs < r.lastTs) {
        unread = 1;
      }
    }
    var done = eps.filter(function (e) { var r = record(e); return r && r.done; }).length;
    return { last: last, lastTs: lastTs, unread: unread, done: done, total: eps.length, current: cur,
      waiting: cur && record(cur) && record(cur).phase === 'reply' };
  }

  function unreadTotal() {
    var n = 0;
    EG.data.contacts.forEach(function (c) { if (status(c).unread) n++; });
    return n;
  }

  function refusal(reply, text) {
    if (!reply || !reply.branches) return;
    var norm = EG.text.normalize(text);
    // Распознаём полный отказ. Фразы вроде «I'm busy now, but I can come» неоднозначны.
    if (!/^(?:sorry |thanks but |i am sorry )?(?:i |i am )?(?:can not(?: make it| come| go| join)?|busy|no|nope|nah|not coming|not going|not interested|not free|not available|not able|not really|another time|maybe next time|count me out|have to pass|will pass|will not make it|will not be able)(?: tonight| today| tomorrow)?(?: thanks| thank you| sorry| busy| i am busy| maybe next time)?$/.test(norm)) return;
    return reply.branches.find(function (b) { return b.keywords.every(function (g) { return EG.text.hasKeyword(norm, g, true); }); });
  }

  function evaluate(reply, text, contact) {
    var ev = EG.dialogue.evaluateTurn(reply, text);
    if (ev.verdict === 'empty' || ev.verdict === 'russian') return ev;
    if (refusal(reply, text)) {
      return EG.dialogue.assessment('task', 'Собеседник понял ваш отказ. В этом задании нужно было согласиться.');
    }
    if (ev.verdict === 'unverified' && reply.branches && reply.keywords.length === 1 &&
        EG.text.hasKeyword('yes', reply.keywords[0], true) &&
        /^(?:i )?can not wait$|^(?:no problem|of course|yes|sure|definitely|i am in|i am down|i am not busy i am in)$/.test(EG.text.normalize(text))) {
      ev = EG.dialogue.assessment('');
    }
    if (!ev.correct) return ev;
    var marks = EG.text.slangMarkers(text);
    var reg = contact.register;
    var bad = reg === 'formal' ? marks : reg === 'semi' ? marks.filter(function (m) { return STRONG.indexOf(m) >= 0; }) : [];
    if (bad.length) {
      ev.naturalness = false;
      ev.correct = false;
      ev.partial = true;
      ev.verdict = 'awkward';
      ev.note = 'Для ' + REGISTER_NAME[reg] + ' лучше раскрыть сокращения «' + bad.join('», «') + '».';
    } else if (reg === 'slang' && !marks.length && text.split(/\s+/).length > 7) {
      ev.note = ev.note || 'Другу в чате можно ответить короче.';
    }
    return ev;
  }

  function nextNode(node, text) {
    var branch = refusal(node.reply, text);
    return branch ? branch.next : node.next;
  }

  /** Расшифровка сокращений в сообщении: [{abbr, full, ru}] */
  function decodeMessage(text) {
    var out = [], seen = {};
    var byEn = {};
    EG.data.vocab.forEach(function (v) { if (v.topic === 'texting') byEn[v.en.toLowerCase()] = v; });
    String(text).toLowerCase().replace(/[a-z0-9\/']+/g, function (w) {
      var clean = w.replace(/'/g, '');
      var full = EG.text.TEXTING[clean] || (clean === 'w/' ? 'with' : null);
      var v = byEn[w] || byEn[clean];
      if ((full || v) && !seen[clean] && clean.length <= 5 && !/^(a|i|ok)$/.test(clean)) {
        seen[clean] = true;
        out.push({ abbr: w, full: full || '', ru: v ? v.ru : '' });
      }
      return w;
    });
    return out;
  }

  /**
   * Завершение эпизода (XP, статистика, выражения в повторение) — выполняется один раз,
   * сразу при переходе к последнему шагу, а не после анимации: уход с экрана не теряет награду.
   */
  function completeEpisode(ep, rec) {
    if (rec.completed) return Promise.resolve(rec.xp || 0);
    var ids = (ep.learn || []).map(EG.data.resolve).filter(Boolean);
    rec.completed = true; // защита от повторного начисления при двойном вызове
    return Promise.all([EG.progress.completeDialogue(ep.id, 'chat', rec.score), EG.srs.addItems(ids)]).then(function (r) {
      rec.xp = r[0] || 0;
      return EG.state.saveChat(Object.assign({}, rec)).then(function () { return rec.xp; });
    }, function (e) { rec.completed = false; throw e; });
  }

  /** Эпизоды, помеченные завершёнными, но без начисления (старые версии, закрытие вкладки). */
  function completePending() {
    EG.state.chats.forEach(function (rec) {
      var ep = EG.data.episodesById[rec.id];
      if (!ep || !rec.done || rec.completed) return;
      if (EG.state.dialogues.has(ep.id)) { // уже начислено старой версией
        rec.completed = true;
        EG.state.saveChat(Object.assign({}, rec)).catch(function () {});
      } else {
        completeEpisode(ep, rec).catch(function () {});
      }
    });
  }

  EG.chat = {
    completeEpisode: completeEpisode,
    completePending: completePending,
    episodesFor: episodesFor,
    currentEpisode: currentEpisode,
    record: record,
    newRecord: newRecord,
    status: status,
    unreadTotal: unreadTotal,
    evaluate: evaluate,
    nextNode: nextNode,
    decodeMessage: decodeMessage
  };
})(window.EG = window.EG || {});
