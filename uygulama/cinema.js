// Films and series: the wall of posters, the page of one title, and playing it.
window.makeCinema = function (app) {
  'use strict';
  var T = app.T, $ = app.$, video = app.video, touch = app.touch;
  var kind = 'f', page = 'wall', rows = [], r = 0, cols = {}, onTabs = false, tab = 1, query = '', group = null, title = null, season = 0, wallAt = null, opened = 0;
  var seen = app.keep('seen') || {}, mine = app.keep('mine') || {};
  var watched = app.keep('watched') || {}, tracked = app.keep('tracked') || {};
  function rememberEpisodes(t) {
    if (!mine[id(t)] || !t.eps || !t.eps.length) return;
    tracked[id(t)] = t.eps.map(function (e) { return e.s + '/' + e.n; });
    app.keep('tracked', tracked);
  }
  function newEpisode(t) {
    var known = tracked[id(t)];
    if (!mine[id(t)] || !t.eps) return false;
    if (!known) { rememberEpisodes(t); return false; }
    return t.eps.some(function (e) { return known.indexOf(e.s + '/' + e.n) < 0; });
  }
  function checkSeries(t) {
    if (!mine[id(t)] || t.eps || t.checking || !t.id) return;
    var account = app.account(t.source);
    if (!account) return;
    t.checking = true;
    Lists.details(account, t).then(function (x) {
      t.eps = x.eps;
      t.checking = false;
      if (title === t || !tracked[id(t)]) rememberEpisodes(t);
      if (page === 'wall' && !group && !query && kind !== 'f' && !$('cinema').hidden) refresh(false);
    }, function () { t.checking = false; });
  }
  function selections(all) {
    var unplayed = all.filter(function (t) { return !watched[id(t)]; });
    var now = Math.floor(Date.now() / 1000), day = Math.floor(now / 86400);
    function shelf(name, items) { if (items.length) rows.push({ name: name, items: items }); }
    shelf(T.watched, all.filter(function (t) { return watched[id(t)]; }));
    if (!unplayed.length) return;
    shelf(T.discover_today, [unplayed[day % unplayed.length]]);
    var random = unplayed.slice();
    for (var i = 0; i < Math.min(12, random.length); i++) {
      var j = i + Math.floor(Math.random() * (random.length - i)), item = random[j];
      random[j] = random[i]; random[i] = item;
    }
    shelf(T.discover_lucky, random.slice(0, 12));
    shelf(T.discover_best, unplayed.filter(function (t) { return +t.rating >= 8; }));
    shelf(T.discover_short, unplayed.filter(function (t) { return t.k === 'f' && t.minutes > 0 && t.minutes < 90; }));
    shelf(T.discover_week, unplayed.filter(function (t) { return t.added >= now - 604800 && t.added <= now; }));
    shelf(T.discover_unseen, unplayed);
    function mood(tags) {
      return unplayed.filter(function (t) { return tags.test(Lists.fold(t.group + ' ' + (t.genre || ''))); });
    }
    shelf(T.discover_laugh, mood(/komedi|comedy/));
    shelf(T.discover_thrill, mood(/aksiyon|action|gerilim|thriller/));
    shelf(T.discover_relax, mood(/aile|family|animasyon|animation/));
  }
  var CONTINUE = 'c', MINE = 'm', SHOWN = 40;

  function el(tag, name, text) { var e = document.createElement(tag); if (name) e.className = name; if (text !== undefined) e.textContent = text; return e; }
  function id(t) { return t.source + '|' + t.key; }
  function time(s) { s = Math.max(0, Math.floor(s || 0)); var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }

  // ---- what is on the wall

  function build() {
    var all = kind === "d" ? app.titles("f").concat(app.titles("s")) : app.titles(kind), words = Lists.fold(query), groups = Object.create(null), order = [], later = [], own = [];
    if (words) {
      words = words.split(' ');
      all = (group ? group.items : app.titles('f').concat(app.titles('s'))).filter(function (t) { var n = t.plain || (t.plain = ' ' + Lists.fold(t.name + ' ' + (t.year || ''))); return words.every(function (w) { return n.indexOf(' ' + w) >= 0; }); });
      rows = slices(all.slice(0, 600)); return;
    }
    if (group) { rows = slices(group.items); return; }
    all.forEach(function (t) {
      var k = t.group || T.others, s = seen[id(t)];
      if (!groups[k]) { groups[k] = { name: k, items: [] }; order.push(groups[k]); }
      groups[k].items.push(t);
      if (s && !s.done) later.push(t);
      if (mine[id(t)]) own.push(t);
    });
    later.sort(function (a, b) { return seen[id(b)].t - seen[id(a)].t; });
    rows = [];
    if (kind !== 'f') {
      own.filter(function (t) { return t.k === 's'; }).forEach(checkSeries);
      var premieres = own.filter(newEpisode);
      if (premieres.length) rows.push({ name: T.new_episodes, items: premieres });
    }
    if (kind === 'd') { selections(all); return; }
    if (later.length) rows.push({ id: CONTINUE, name: T.goon, items: later });
    if (own.length) rows.push({ id: MINE, name: T.mine, items: own });
    if (all.length) {
      var latest = all.slice().sort(function (a, b) { return (b.added || 0) - (a.added || 0); });
      rows.push({ name: T.latestTitles, items: latest.slice(0, 50) });
      rows.push({ name: T.allTitles, items: all });
    }
    var completed = all.filter(function (t) { return watched[id(t)]; });
    if (completed.length) rows.push({ name: T.watched, items: completed });
    rows = rows.concat(order);
  }
  function slices(items) {
    var n = size().across, out = [];
    for (var i = 0; i < items.length; i += n) out.push({ items: items.slice(i, i + n), part: 1 });
    return out;
  }
  function size() {
    var z = app.size(), grid = !!(group || query.trim()), w = $('cinema').clientWidth || innerWidth, d;
    if (z.small) d = { w: 112, h: 168, gap: 12, head: 46, foot: 48, left: 20 };
    else d = { w: 19 * z.rem, h: 28.5 * z.rem, gap: 2.4 * z.rem, head: 6.4 * z.rem, foot: 7 * z.rem, left: 11.2 * z.rem };
    d.across = Math.max(3, Math.floor((w - 2 * d.left + d.gap) / (d.w + d.gap)));
    if (z.small && grid) { d.w = (w - 2 * d.left - (d.across - 1) * d.gap) / d.across; d.h = d.w * 1.5; }
    if (grid) d.head = z.small ? 4 : 1.2 * z.rem;
    d.pitch = d.head + d.h + d.foot; d.grid = grid;
    return d;
  }
  // How many posters a row has on the wall; the last one opens the rest
  function length(row) { return row.part ? row.items.length : Math.min(row.items.length, SHOWN + 1); }
  function isMore(row, i) { return !row.part && i === SHOWN && row.items.length > SHOWN; }

  // ---- drawing it. Only what can be seen exists

  var drawn = {}, wall = $('wall'), inner = $('wallin');
  function clear() { inner.innerHTML = ''; drawn = {}; }
  function move(e, x, y) { var p = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; e.style.webkitTransform = p; e.style.transform = p; }

  function draw() {
    if (page !== 'wall') return;
    var d = size(), top = touch ? wall.scrollTop : r * d.pitch, from = Math.max(0, Math.floor(top / d.pitch) - 1), to = Math.min(rows.length, Math.ceil((top + wall.clientHeight) / d.pitch) + 1), used = {};
    inner.style.height = rows.length * d.pitch + 40 + 'px';
    if (!touch) move(inner, 0, -top);
    for (var i = from; i < to; i++) { used[i] = 1; if (!drawn[i]) drawn[i] = line(i, d); strip(i, d); }
    for (var k in drawn) if (!used[k]) { inner.removeChild(drawn[k].box); delete drawn[k]; }
  }
  function line(i, d) {
    var row = rows[i], box = el('div', 'reelrow'), s = el('div', 'strip'), in2 = el('div'), o = { box: box, strip: s, inner: in2, cards: {} };
    box.style.top = i * d.pitch + 'px'; box.style.height = d.pitch + 'px';
    if (!row.part) {
      var h = el('h3', '', row.name); h.style.height = d.head + 'px'; h.style.left = h.style.right = d.left + 'px'; box.appendChild(h);
      if (row.items.length) { var b = el('button', 'all', T.every + ' (' + row.items.length + ')'); b.addEventListener('click', function () { whole(row); }); h.appendChild(b); }
    }
    s.style.top = d.head + 'px'; s.style.height = d.h + d.foot + 'px';
    in2.style.width = 2 * d.left + length(row) * (d.w + d.gap) + 'px';
    if (d.grid) s.style.overflow = 'hidden'; else s.addEventListener('scroll', function () { strip(i, size()); });
    s.appendChild(in2); box.appendChild(s); inner.appendChild(box);
    return o;
  }
  function strip(i, d) {
    var row = rows[i], o = drawn[i]; if (!o) return;
    var n = length(row), c = Math.min(cols[i] || 0, n - 1), step = d.w + d.gap, room = o.strip.clientWidth || innerWidth, left = touch ? o.strip.scrollLeft : d.grid ? 0 : Math.max(0, Math.min(c * step, n * step + 2 * d.left - room)), used = {};
    if (!touch) move(o.inner, -left, 0);
    for (var j = Math.max(0, Math.floor((left - d.left) / step) - 1); j < Math.min(n, Math.ceil((left + room) / step) + 1); j++) {
      used[j] = 1;
      if (!o.cards[j]) { o.cards[j] = card(row, j, i, d); o.inner.appendChild(o.cards[j]); }
      var at = !touch && !onTabs && i === r && j === c; if (o.cards[j].isAt !== at) { o.cards[j].isAt = at; o.cards[j].classList[at ? 'add' : 'remove']('at'); }
    }
    for (var k in o.cards) if (!used[k]) { o.inner.removeChild(o.cards[k]); delete o.cards[k]; }
  }
  function picture(box, t) {
    box.appendChild(el('b', 'letters', t.name));
    if (!t.poster) return;
    var i = new Image(); i.alt = ''; i.onload = function () { i.className = 'come'; }; i.onerror = function () { if (i.parentNode) i.parentNode.removeChild(i); };
    i.src = t.poster; box.appendChild(i);
  }
  function part(t) { var s = seen[id(t)]; return s && !s.done && s.of ? s.at / s.of : 0; }
  function card(row, j, i, d) {
    var more = isMore(row, j), t = row.items[j], b = el('button', 'card'), p = el('div', 'poster');
    b.style.left = d.left + j * (d.w + d.gap) + 'px'; b.style.width = d.w + 'px'; p.style.height = d.h + 'px'; b.tabIndex = -1;
    if (more) { p.appendChild(el('b', 'letters', T.every + ' (' + row.items.length + ')')); b.appendChild(p); }
    else {
      picture(p, t); b.setAttribute('aria-label', t.name);
      if (part(t)) { var l = el('i', 'part'), f = el('i'); f.style.width = part(t) * 100 + '%'; l.appendChild(f); p.appendChild(l); }
      b.appendChild(p); b.appendChild(el('span', '', t.name)); if (t.year) b.appendChild(el('small', '', t.year));
    }
    b.addEventListener('click', function () { r = i; cols[i] = j; onTabs = false; if (more) whole(row); else openTitle(t); });
    return b;
  }
  wall.addEventListener('scroll', function () { if (touch) draw(); else wall.scrollTop = 0; });
  var wheel = 0;
  wall.addEventListener('wheel', function (e) { if (touch || Date.now() - wheel < 110) return; wheel = Date.now(); step(e.deltaY > 0 ? 1 : -1); });

  function step(by) { var n = Math.max(0, Math.min(rows.length - 1, r + by)); if (n === r) return false; if (size().grid) cols[n] = cols[r] || 0; r = n; show(); return true; }
  function whole(row) { wallAt = { r: r, cols: cols, top: wall.scrollTop }; group = row; r = 0; cols = {}; refresh(true); }
  function backToWall() { clearTimeout(typing); group = null; query = ''; $('cinemafind').value = ''; var w = wallAt; wallAt = null; r = w ? w.r : 0; cols = w ? w.cols : {}; refresh(true); if (w && touch) { wall.scrollTop = w.top; draw(); } }

  // ---- the words around it

  function here() { var row = rows[r]; if (!row) return null; var c = Math.min(cols[r] || 0, length(row) - 1); return isMore(row, c) ? null : row.items[c]; }
  var heroOf = null;
  function show() {
    var isWall = page === 'wall', d = size(), t = isWall && !d.grid && !touch ? here() : null, names = [T.livetv, T.films, T.series, T.discover];
    $('cinema').className = (d.grid ? 'grid ' : '') + (page === 'title' ? 'one' : '') + (!touch ? ' remote' : '');
    Array.prototype.forEach.call($('cinematabs').querySelectorAll('button'), function (b, i) {
      b.textContent = names[i]; b.className = (i === (kind === 'f' ? 1 : kind === 's' ? 2 : 3) ? 'chosen' : '') + (onTabs && tab === i ? ' at' : '');
    });
    $('cinemafind').placeholder = group ? T.filterTitles : T.findfilm; $('cinemafind').className = onTabs && tab === 4 ? 'at' : ''; $('cinemaset').className = onTabs && tab === 5 ? 'at' : ''; $('cinemaset').setAttribute('aria-label', T.setname);
    $('cinemaclock').textContent = app.clock();
    $('griddle').textContent = group ? group.name + ' · ' + group.items.length : ''; $('griddle').hidden = !group || !isWall;
    $('hero').hidden = !t;
    if (t && heroOf !== t) {
      heroOf = t; $('heroname').textContent = t.name; $('herometa').textContent = meta(t);
      var back = $('heroback'); back.className = ''; back.style.backgroundImage = 'none';
      if (t.poster) { clearTimeout(show.later); show.later = setTimeout(function () { if (heroOf !== t) return; var i = new Image(); i.onload = function () { if (heroOf === t) { back.style.backgroundImage = 'url("' + t.poster.replace(/["\\]/g, encodeURIComponent) + '")'; back.className = 'come'; } }; i.src = t.poster; }, 260); }
    }
    var e = $('cinemaempty'); e.hidden = !isWall || rows.length > 0;
    if (!e.hidden) e.textContent = query.trim() ? T.nofound : reason();
    if (isWall) draw();
  }
  function reason() {
    var n = app.news();
    return n === 'loading' ? T.filmscoming : n === 'failed' ? T.filmsfailed : kind === 'f' ? T.nofilms : T.noseries;
  }
  function meta(t) { return [t.year, t.genre, t.minutes ? t.minutes + ' ' + T.minutes : '', t.rating ? '★ ' + t.rating : '', t.group].filter(Boolean).slice(0, 4).join('  ·  '); }
  function refresh(again) {
    build(); r = Math.max(0, Math.min(r, rows.length - 1)); clear(); if (again && touch) wall.scrollTop = 0; show();
  }

  Array.prototype.forEach.call($('cinematabs').querySelectorAll('button'), function (b, i) { b.addEventListener('click', function () { choose(i); }); });
  function choose(i) {
    if (i === 0) return app.leave();
    clearTimeout(typing);
    kind = i === 1 ? 'f' : i === 2 ? 's' : 'd'; tab = i; group = null; query = ''; $('cinemafind').value = ''; r = 0; cols = {}; wallAt = null; onTabs = false; page = 'wall'; refresh(true);
  }
  $('cinemaset').addEventListener('click', function () { app.settings(); });
  var typing = 0;
  $('cinemafind').addEventListener('input', function () { var v = this.value; clearTimeout(typing); typing = setTimeout(function () { query = v; r = 0; cols = {}; refresh(true); }, 250); });
  $('cinemafind').addEventListener('focus', function () { onTabs = true; tab = 4; show(); });

  // ---- one title

  function openTitle(t) {
    rememberEpisodes(t);
    title = t; page = 'title'; opened++; var mark = opened, s = seen[id(t)], a = app.account(t.source);
    if (t.k === 's') season = s && s.s || (t.eps && t.eps.length ? t.eps[0].s : 0);
    drawTitle(); show(); $('title').scrollTop = 0; focusFirst();
    if (a && t.id && t.plot === undefined) {
      Lists.details(a, t).then(function (x) {
        t.plot = x.plot; t.genre = x.genre; t.minutes = x.minutes; if (t.k === 's') t.eps = x.eps;
        if (mark !== opened || title !== t) return;
        rememberEpisodes(t);
        if (t.k === 's' && !season) season = x.eps.length ? x.eps[0].s : 0;
        drawTitle(); focusFirst();
      }, function () { t.failed = 1; if (mark === opened && title === t) drawTitle(); });
    }
  }
  function focusFirst() { if (!touch && page === 'title' && !film) $('titleplay').focus(); }
  function next(t) {
    var s = seen[id(t)], e = t.eps || [];
    if (s && !s.done) for (var i = 0; i < e.length; i++) if (e[i].s === s.s && e[i].n === s.n) return e[i];
    return e[0] || null;
  }
  function code(e) { return T.s + e.s + ' ' + T.b + e.n; }
  function drawTitle() {
    var t = title, s = seen[id(t)], started = s && !s.done && s.at > 0, e = t.k === 's' ? next(t) : null, play = $('titleplay');
    var p = $('titleposter'); p.innerHTML = ''; picture(p, t);
    $('titleback').style.backgroundImage = t.poster ? 'url("' + t.poster.replace(/["\\]/g, encodeURIComponent) + '")' : 'none';
    $('titlename').textContent = t.name; $('titlemeta').textContent = meta(t); $('titleplot').textContent = t.plot || '';
    play.textContent = (started ? T.play : T.watch) + (e ? '  ' + code(e) : started ? '  ' + time(s.at) : '');
    play.hidden = t.k === 's' && !e;
    $('titlewatched').textContent = watched[id(t)] ? T.undo_seen : T.mark_seen;
    $('titlemine').textContent = mine[id(t)] ? T.unmine : T.addmine; $('titlestart').textContent = T.restart; $('titlestart').hidden = !started || t.k === 's';
    var box = $('seasons'), list = $('episodes'), all = {}, order = [];
    box.innerHTML = ''; list.innerHTML = '';
    if (t.k !== 's') return;
    (t.eps || []).forEach(function (x) { if (!all[x.s]) { all[x.s] = 1; order.push(x.s); } });
    if (order.length > 1) order.forEach(function (n) { var b = el('button', 'pill' + (n === season ? ' chosen' : ''), n + '. ' + T.season); b.addEventListener('click', function () { season = n; drawTitle(); if (!touch) $('seasons').children[order.indexOf(n)].focus(); }); box.appendChild(b); });
    if (!order.length) list.appendChild(el('p', '', t.failed ? T.epsfailed : t.id && t.plot === undefined ? T.epscoming : T.noeps));
    (t.eps || []).forEach(function (x) {
      if (x.s !== season) return;
      var b = el('button', 'episode' + (film && film.ep === x ? ' chosen' : '')), n = el('b', '', x.n), w = el('span', '', x.name || x.n + '. ' + T.episode), q = s && s.e && s.e[x.s + '-' + x.n];
      if (q) { var l = el('i', 'part'), f = el('i'); f.style.width = Math.min(100, q * 100) + '%'; l.appendChild(f); w.appendChild(l); }
      b.appendChild(n); b.appendChild(w); b.addEventListener('click', function () { start(t, x, true); }); list.appendChild(b);
    });
  }
  $('titleplay').addEventListener('click', function () { start(title, title.k === 's' ? next(title) : null, true); });
  $('titlestart').addEventListener('click', function () { start(title, null, false); });
  $('titlewatched').addEventListener('click', function () {
    var key = id(title);
    if (watched[key]) delete watched[key];
    else { watched[key] = true; delete seen[key]; app.keep('seen', seen); }
    app.keep('watched', watched);
    drawTitle();
  });
  $('titlemine').addEventListener('click', function () { var k = id(title); if (mine[k]) delete mine[k]; else mine[k] = 1; app.keep('mine', mine); rememberEpisodes(title); drawTitle(); });
  $('titleback2').addEventListener('click', function () { back(); });

  // ---- playing it

  var film = null, ok = false, failed = false, open = false, openUntil = 0, target = -1, targetTimer = 0, resume = 0, saved = 0, reelAt = -1, watch = 0;
  function start(t, e, goOn) {
    var s = seen[id(t)], q = s && !s.done && (!e || (s.s === e.s && s.n === e.n)) ? s.at : 0;
    if (t.k === 's' && !e) return;
    film = { title: t, ep: e, url: e ? e.url : t.url }; ok = failed = false; target = -1; reelAt = -1; saved = 0;
    resume = goOn && q > 5 ? q : 0;
    if (document.activeElement) document.activeElement.blur();
    load(); wake(); if (app.size().tall) drawTitle();
  }
  function load() {
    failed = ok = false; clearTimeout(watch);
    video.loop = false; video.src = film.url; video.load(); app.start(); watch = setTimeout(broken, 30000); app.show(); reel();
  }
  function broken() { if (!film) return; clearTimeout(watch); failed = true; ok = false; open = true; app.show(); reel(); }
  function save() {
    if (!film || !ok || !(video.duration > 0) || !isFinite(video.duration)) return;
    var t = film.title, k = id(t), s = seen[k] || {}, at = video.currentTime, of = video.duration, e = film.ep;
    s.at = at; s.of = of; s.t = Date.now(); s.done = 0;
    if (e) { s.s = e.s; s.n = e.n; s.e = s.e || {}; s.e[e.s + '-' + e.n] = Math.round(at / of * 1000) / 1000; }
    if (at / of > .95) { var n = after(); if (n) { s.s = n.s; s.n = n.n; s.at = 0; s.of = of; } else s.done = 1; }
    if (s.done && t.k === 'f' && !watched[k]) { watched[k] = true; app.keep('watched', watched); }
    seen[k] = s; saved = Date.now();
    var keys = Object.keys(seen); if (keys.length > 300) { keys.sort(function (a, b) { return seen[a].t - seen[b].t; }); delete seen[keys[0]]; }
    app.keep('seen', seen);
  }
  function after() { var e = film && film.ep, all = film && film.title.eps || [], i = e ? all.indexOf(e) : -1; return i >= 0 ? all[i + 1] || null : null; }
  function stop() {
    if (!film) return;
    save(); clearTimeout(watch); clearTimeout(targetTimer); film = null; ok = failed = open = false; target = -1; video.removeAttribute('src'); video.load();
    build(); clear(); drawTitle(); app.show(); show(); reel(); focusFirst();
  }
  function goOn() { var n = after(); if (n) { season = n.s; start(film.title, n, false); } else stop(); }
  function seek(by) {
    if (!ok || !(video.duration > 0)) return;
    var from = target >= 0 ? target : video.currentTime; target = Math.max(0, Math.min(video.duration - 2, from + by));
    clearTimeout(targetTimer); targetTimer = setTimeout(land, 450); wake();
  }
  function land() { if (target >= 0 && film) { try { video.currentTime = target; } catch (e) { /* a stream without places */ } } target = -1; reel(); }
  function toggle() { if (failed) { resume = 0; load(); } else if (video.paused) app.start(); else video.pause(); wake(); }
  function wake() { open = true; openUntil = Date.now() + 4500; reel(); }

  // Sound and subtitles that come inside the film
  function sounds() { return video.audioTracks && video.audioTracks.length > 1 ? video.audioTracks : null; }
  function nextSound() { var a = sounds(), i = 0; for (var j = 0; j < a.length; j++) if (a[j].enabled) i = j; i = (i + 1) % a.length; for (j = 0; j < a.length; j++) a[j].enabled = j === i; wake(); }
  function soundName() { var a = sounds(); for (var j = 0; j < a.length; j++) if (a[j].enabled) return a[j].label || a[j].language || j + 1; return ''; }
  function subs() { return video.textTracks && video.textTracks.length ? video.textTracks : null; }
  function nextSubs() { var a = subs(), i = -1; for (var j = 0; j < a.length; j++) if (a[j].mode === 'showing') i = j; for (j = 0; j < a.length; j++) a[j].mode = j === i + 1 ? 'showing' : 'disabled'; app.cueChosen(); wake(); }
  function subsName() { var a = subs(); for (var j = 0; j < a.length; j++) if (a[j].mode === 'showing') return a[j].label || a[j].language || j + 1; return T.off; }

  function reel() {
    var on = !!film && (open || failed); $('reel').classList[on ? 'add' : 'remove']('on'); document.body.classList[film ? 'add' : 'remove']('film');
    if (!film) return;
    var of = isFinite(video.duration) ? video.duration || 0 : 0, at = target >= 0 ? target : resume && !ok ? resume : video.currentTime || 0, e = film.ep;
    $('reelbuttons').hidden = failed; $('reelname').textContent = film.title.name; $('reellabel').textContent = e ? code(e) + (e.name ? '  ' + e.name : '') : meta(film.title);
    $('reelfrom').textContent = time(at); $('reelto').textContent = of ? time(of) : ''; $('reelline').style.width = (of ? at / of * 100 : 0) + '%';
    $('reelpath').setAttribute('d', video.paused || failed ? 'M8.500 6v12l9.500-6z' : 'M9 6.500v11M15 6.500v11');
    $('reelpause').setAttribute('aria-label', video.paused ? T.play : T.pause);
    var more = [[sounds(), T.sound + ': ' + (sounds() ? soundName() : '')], [subs(), T.subs + ': ' + (subs() ? subsName() : '')], [after(), T.nextep]];
    var box = $('reelmore').children, n = -1;
    more.forEach(function (m, i) { box[i].hidden = !m[0]; box[i].textContent = m[1]; if (m[0]) n++; box[i].className = 'pill' + (m[0] && n === reelAt ? ' at' : ''); });
    if (reelAt > n) reelAt = n;
  }
  function moreShown() { return Array.prototype.filter.call($('reelmore').children, function (b) { return !b.hidden; }); }
  $('reelmore').children[0].addEventListener('click', nextSound); $('reelmore').children[1].addEventListener('click', nextSubs); $('reelmore').children[2].addEventListener('click', goOn);
  $('reelpause').addEventListener('click', toggle); $('reelless').addEventListener('click', function () { seek(-10); }); $('reelplus').addEventListener('click', function () { seek(10); });
  $('reelback').addEventListener('click', stop);
  $('reeltrack').addEventListener('click', function (e) { var b = this.getBoundingClientRect(); if (ok && video.duration > 0) { target = Math.max(0, Math.min(.995, (e.clientX - b.left) / b.width)) * video.duration; land(); wake(); } });

  video.addEventListener('loadedmetadata', function () { if (film && resume && resume < video.duration - 10) try { video.currentTime = resume; } catch (e) { /* begins at the start */ } });
  video.addEventListener('playing', function () { if (!film) return; clearTimeout(watch); ok = true; resume = 0; app.show(); reel(); });
  video.addEventListener('timeupdate', function () { if (!film) return; if (!ok && !video.paused && video.currentTime > 0) { clearTimeout(watch); ok = true; app.show(); } if (Date.now() - saved > 10000) save(); if (open) reel(); });
  video.addEventListener('pause', function () { if (film) { save(); reel(); } });
  video.addEventListener('error', function () { if (film && video.getAttribute('src')) broken(); });
  video.addEventListener('ended', function () { if (film) { save(); if (app.next()) goOn(); else stop(); } });

  // ---- the remote

  function back() {
    if (film) { if (open && ok && !video.paused && !app.size().tall && !touch) { open = false; return reel(); } return stop(); }
    if (page === 'title') { page = 'wall'; title = null; opened++; if (document.activeElement) document.activeElement.blur(); refresh(false); return; }
    if (group || query.trim()) return backToWall();
    app.leave();
  }
  function around(k) {
    var all = Array.prototype.filter.call($('title').querySelectorAll('button'), function (b) { return !b.hidden && b.offsetParent !== null && b.id !== 'titleback2'; }), i = all.indexOf(document.activeElement);
    if (i < 0) return all[0] && all[0].focus();
    var top = function (x) { return Math.round(x.getBoundingClientRect().top); }, n = i;
    if (k === 'left' || k === 'right') { n = i + (k === 'right' ? 1 : -1); if (!all[n] || top(all[n]) !== top(all[i])) return; }
    else { var s = k === 'down' ? 1 : -1; while (all[n] && top(all[n]) === top(all[i])) n += s; if (s < 0 && all[n]) { var y = top(all[n]); while (all[n - 1] && top(all[n - 1]) === y) n--; } }
    if (all[n]) { all[n].focus(); if (n < 2) $('title').scrollTop = 0; else { var b = all[n].getBoundingClientRect(); if (b.bottom > innerHeight * .92) $('title').scrollTop += b.bottom - innerHeight * .7; else if (b.top < innerHeight * .1) $('title').scrollTop -= innerHeight * .4 - b.top; } }
  }
  function key(k, e, isTyping) {
    if (isTyping) {
      if (k === 'ok' || k === 'down' || k === 'back') { e.preventDefault(); $('cinemafind').blur(); if (rows.length && k !== 'back') onTabs = false; show(); }
      return;
    }
    if (!k) return;
    e.preventDefault();
    if (film && !(app.size().tall && page === 'title' && k !== 'back' && k !== 'pause' && k !== 'play' && k !== 'stop')) {
      if (k === 'back') return back();
      if (k === 'stop') return stop();
      if (k === 'pause' || (k === 'play' && video.paused)) return toggle();
      if (k === 'play') return wake();
      if (k === 'down') { if (open && moreShown().length) reelAt = Math.max(0, reelAt); return wake(); }
      if (k === 'up') { reelAt = -1; return wake(); }
      if (reelAt >= 0 && open) { var all = moreShown(); if (k === 'ok') return all[reelAt] && all[reelAt].click(); reelAt = Math.max(0, Math.min(all.length - 1, reelAt + (k === 'right' ? 1 : -1))); return wake(); }
      return k === 'ok' ? toggle() : seek(k === 'right' ? 10 * faster() : -10 * faster());
    }
    if (k === 'back') return back();
    if (page === 'title') { if (k === 'ok') { if (document.activeElement && document.activeElement.click) document.activeElement.click(); } else around(k); return; }
    if (onTabs) {
      if (k === 'left' || k === 'right') tab = Math.max(0, Math.min(5, tab + (k === 'right' ? 1 : -1)));
      else if (k === 'down') { if (rows.length) onTabs = false; }
      else if (k === 'ok') { if (tab === 4) return $('cinemafind').focus(); if (tab === 5) return app.settings(); return choose(tab); }
      return show();
    }
    if (!rows.length || (k === 'up' && r === 0)) { onTabs = true; tab = kind === 'f' ? 1 : kind === 's' ? 2 : 3; return show(); }
    if (k === 'up' || k === 'down') return void step(k === 'down' ? 1 : -1);
    var n = length(rows[r]), c = Math.min(cols[r] || 0, n - 1);
    if (k === 'left' && c === 0 && !rows[r].part) {
      whole(rows[r]);
      return $('cinemafind').focus();
    }
    if (k === 'left' || k === 'right') { c += k === 'right' ? 1 : -1; if (c >= 0 && c < n) { cols[r] = c; show(); } return; }
    if (k === 'ok') { if (isMore(rows[r], c)) whole(rows[r]); else openTitle(rows[r].items[c]); }
  }
  // A held key goes further with every step
  var presses = 0, pressed = 0;
  function faster() { var now = Date.now(); presses = now - pressed < 600 ? presses + 1 : 0; pressed = now; return presses < 6 ? 1 : presses < 16 ? 3 : 9; }

  return {
    enter: function (k) { kind = k || kind; tab = kind === 'f' ? 1 : kind === 's' ? 2 : 3; page = 'wall'; group = null; query = ''; $('cinemafind').value = ''; r = 0; cols = {}; onTabs = false; heroOf = null; $('cinema').hidden = false; refresh(true); if (!rows.length) { onTabs = true; show(); } },
    exit: function () { if (film) stop(); $('cinema').hidden = true; page = 'wall'; title = null; clear(); if (document.activeElement) document.activeElement.blur(); },
    refresh: function () { if (!$('cinema').hidden && page === 'wall') { var had = rows.length; build(); r = Math.min(r, Math.max(0, rows.length - 1)); clear(); if (!had && rows.length) onTabs = false; show(); } },
    resize: function () { if (!$('cinema').hidden) { build(); r = Math.min(r, Math.max(0, rows.length - 1)); clear(); show(); reel(); } },
    key: key,
    tap: function () { if (!film) return; if (failed) return toggle(); if (open) { open = false; reel(); } else wake(); },
    wake: function () { if (film) wake(); },
    tick: function () { if (film && open && !failed && !video.paused && Date.now() > openUntil && !app.size().tall) { open = false; reelAt = -1; reel(); } else if (film && open && app.size().tall && !video.paused && Date.now() > openUntil) { open = false; reel(); } $('cinemaclock').textContent = app.clock(); },
    status: function () { return !film ? '' : failed ? 'failed' : ok ? '' : 'loading'; },
    playing: function () { return !!film; },
    url: function () { return film && film.url; },
    clear: function (which) { Object.keys(seen).forEach(function (k) { if (k.split('|')[1].charAt(0) === which) delete seen[k]; }); app.keep('seen', seen); },
    count: function (which) { return Object.keys(seen).filter(function (k) { return k.split('|')[1].charAt(0) === which; }).length; },
  };
};
