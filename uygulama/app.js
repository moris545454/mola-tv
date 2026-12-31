// Mola TV for LG (webOS), Samsung (Tizen) and browsers: state, player, remote, touch and pages.
(function () {
  'use strict';
  var TR = !/^(?!tr)/i.test(navigator.language || 'tr'), $ = function (id) { return document.getElementById(id); };
  var T = TR ? {
    all: 'Tüm kanallar', fav: 'Favoriler', src: 'Kaynaklar', addsrc: 'Kaynak ekle', hint: '◀ Gruplar · OK Tam ekran', hintgroups: 'OK Aç · Geri: kanallar', loading: 'Yayın açılıyor…',
    failed: 'Bu kanal şu an açılmıyor', failedhelp: 'Yeniden denemek için OK, ya da başka bir kanal seç.', failedtouch: 'Yeniden denemek için dokun.', failedweb: 'Yayın http ile geliyor, tarayıcı bunu bu sayfada açmaz. TV veya Android uygulamasında açılır.', webnote: 'Tarayıcıda yalnızca https ile başlayan listeler ve yayınlar açılır. Diğerleri için uygulamayı indir.', sample: 'Örnek kanallarla dene', nofav: 'Henüz favorin yok', live: 'CANLI', paused: 'DURAKLATILDI', unmute: 'Sesi açmak için dokun',
    list: 'Kanallar', star: 'Favorilere ekle', unstar: 'Favorilerden çıkar', prev: 'Önceki kanal', pause: 'Duraklat', play: 'Devam et', next: 'Sonraki kanal', search: 'Kanal ara', back: 'Geri', sure: 'Emin misin?', del: 'Sil', refresh: 'Yenile', channels: 'kanal',
    link: 'Bağlantı', account: 'Hesap', file: 'Dosya', flink: 'M3U bağlantısı', fserver: 'Sunucu adresi', fuser: 'Kullanıcı adı', fpass: 'Şifre', ffile: 'M3U dosyası', fname: 'Kaynağın adı (isteğe bağlı)', add: 'Ekle', adding: 'Kanallar alınıyor…', ready: 'hazır', nonet: 'Liste alınamadı',
    hello: ['İyi geceler', 'Günaydın', 'İyi günler', 'İyi akşamlar'],
    e: { address: 'Bu adres doğru görünmüyor.', unreachable: 'Bu adrese ulaşılamadı.', blocked: 'Adrese ulaşılamadı. Adres yanlış olabilir ya da sunucu tarayıcıdan açılmaya izin vermiyordur; TV uygulamasında yine de açılabilir.', mixed: 'Tarayıcı bu sayfadan http ile başlayan adresleri açmaz. https adresi dene ya da TV uygulamasını kullan.', refused: 'Sunucu izin vermedi.', missing: 'Bu adreste liste yok.', diverted: 'Bağlantı başka bir sayfaya yönlendirildi. İnternet sağlayıcın bu adresi engelliyor olabilir.', notalist: 'Bu bir kanal listesi değil.', empty: 'Listede canlı kanal yok.', account: 'Kullanıcı adı ya da şifre kabul edilmedi.', large: 'Liste çok büyük.' },
  } : {
    all: 'All channels', fav: 'Favourites', src: 'Sources', addsrc: 'Add a source', hint: '◀ Groups · OK Full screen', hintgroups: 'OK Open · Back: channels', loading: 'Opening the channel…',
    failed: 'This channel does not open now', failedhelp: 'Press OK to try again, or choose another channel.', failedtouch: 'Tap to try again.', failedweb: 'This channel comes over http, which the browser does not open on this page. The TV and Android apps do.', webnote: 'The browser only opens lists and channels that start with https. Get the app for the others.', sample: 'Try sample channels', nofav: 'No favourites yet', live: 'LIVE', paused: 'PAUSED', unmute: 'Tap for sound',
    list: 'Channels', star: 'Add to favourites', unstar: 'Remove from favourites', prev: 'Previous channel', pause: 'Pause', play: 'Resume', next: 'Next channel', search: 'Search channels', back: 'Back', sure: 'Are you sure?', del: 'Delete', refresh: 'Refresh', channels: 'channels',
    link: 'Link', account: 'Account', file: 'File', flink: 'M3U link', fserver: 'Server address', fuser: 'User name', fpass: 'Password', ffile: 'M3U file', fname: 'Name of the source (optional)', add: 'Add', adding: 'Getting the channels…', ready: 'ready', nonet: 'The list did not load',
    hello: ['Good night', 'Good morning', 'Good afternoon', 'Good evening'],
    e: { address: 'This address does not look right.', unreachable: 'This address cannot be reached.', blocked: 'The address cannot be reached. It may be wrong, or the server does not allow browsers; the TV app may still open it.', mixed: 'From this page the browser does not open addresses that start with http. Try an https address or use the TV app.', refused: 'The server refused.', missing: 'There is no list at this address.', diverted: 'The link was redirected to another page. Your internet provider may be blocking this address.', notalist: 'This is not a channel list.', empty: 'The list has no live channels.', account: 'The user name or password was not accepted.', large: 'The list is too large.' },
  };
  document.documentElement.lang = TR ? 'tr' : 'en';

  var isTizen = !!window.tizen, isTv = isTizen || /Web0S|webOS|NetCast|SMART-TV|SmartTV|VIDAA|HbbTV/i.test(navigator.userAgent), touch = !isTv && 'ontouchstart' in window;
  var video = $('video'), body = document.body;
  if (isTv) body.className = 'tv';

  // ---- what is kept

  function keep(key, value) { try { if (value === undefined) return JSON.parse(localStorage.getItem('mola.' + key)); localStorage.setItem('mola.' + key, JSON.stringify(value)); } catch (e) { return null; } }
  // Lists can be larger than localStorage allows
  var base = new Promise(function (done) {
    try {
      var r = indexedDB.open('mola', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('lists'); };
      r.onsuccess = function () { done(r.result); };
      r.onerror = function () { done(null); };
    } catch (e) { done(null); }
  });
  function stored(mode, act) {
    return base.then(function (db) {
      return db && new Promise(function (done) {
        var r = act(db.transaction('lists', mode).objectStore('lists'));
        r.onsuccess = function () { done(r.result); };
        r.onerror = function () { done(null); };
      });
    });
  }

  var sources = keep('sources') || [], favorites = keep('favorites') || {}, loaded = {};
  var channels = [], list = [], groups = [], shelf = { kind: 'all' }, query = '', at = 0, shelfAt = 0, guide = {};
  var mode = 'hello', inShelves = false, playing = null, panel = false, panelUntil = 0, button = 3, ready = false;

  function keyOf(c) { return c.source + '|' + (c.stream || c.id || '') + '|' + c.name; }

  function collect() {
    var seen = {}, before = playing && keyOf(playing);
    channels = []; groups = [];
    sources.forEach(function (s) {
      ((loaded[s.id] || {}).channels || []).forEach(function (c) {
        c.source = s.id; c.number = channels.length + 1; channels.push(c);
        if (c.group && !seen[c.group]) { seen[c.group] = 1; groups.push(c.group); }
      });
    });
    if (shelf.kind === 'group' && !seen[shelf.name]) shelf = { kind: 'all' };
    filter(before || keep('last'));
  }
  function filter(key) {
    var words = query.trim().toLocaleLowerCase();
    list = channels.filter(function (c) {
      return (shelf.kind === 'all' || (shelf.kind === 'fav' ? favorites[keyOf(c)] : c.group === shelf.name)) && (!words || c.name.toLocaleLowerCase().indexOf(words) >= 0);
    });
    at = 0;
    for (var i = 0; i < list.length; i++) if (keyOf(list[i]) === key) { at = i; break; }
    show();
  }
  function shelves() { return [{ kind: 'all', title: T.all }, { kind: 'fav', title: T.fav }, { kind: 'src', title: T.src }].concat(groups.map(function (g) { return { kind: 'group', name: g, title: g }; })); }
  function shelfTitle() { return shelf.kind === 'all' ? T.all : shelf.kind === 'fav' ? T.fav : shelf.name; }

  function fetchGuide(id, url) {
    var wanted = {};
    channels.forEach(function (c) { if (c.source === id && c.id) wanted[c.id] = 1; });
    Lists.guide(url, wanted, function (g) { guide[id] = g; show(); });
  }
  function on(c, later) {
    var day = (guide[c.source] || {})[c.id] || [], now = Date.now();
    for (var i = 0; i < day.length; i++) if (day[i].from <= now && day[i].to > now) return day[i + (later || 0)] || null;
    return null;
  }

  function take(s, r) {
    loaded[s.id] = r; s.count = r.channels.length; s.updated = Date.now(); s.expires = r.expires || 0;
    keep('sources', sources);
    // Only what a list needs to come back at the next start
    stored('readwrite', function (o) { return o.put({ channels: r.channels, guide: r.guide }, s.id); });
    collect(); fetchGuide(s.id, r.guide);
  }

  // ---- the player

  var state = 'off', hasPicture = false, tries = 0, form = 0, watch = 0, mustTap = false, waited = 0;
  // The same channel in the other form: a set may play only one of them
  function other(url) {
    var bare = /^(https?:\/\/[^\/]+)\/([^\/]+\/[^\/]+\/\d+)$/.exec(url);
    return bare ? bare[1] + '/live/' + bare[2] + '.m3u8' : /\.m3u8$/.test(url) ? url.replace(/\.m3u8$/, '.ts') : /\.ts$/.test(url) ? url.replace(/\.ts$/, '.m3u8') : '';
  }
  function open() {
    clearTimeout(watch); hasPicture = false; state = 'loading'; waited = 0;
    video.src = form ? other(playing.url) : playing.url;
    video.loop = /\.mp4($|\?)/i.test(playing.url);
    video.load(); start();
    watch = setTimeout(broken, 20000);
    show();
  }
  function start() {
    var p = video.play();
    if (p && p.catch) p.catch(function (e) {
      // Browsers let sound begin only after a touch: start silent and ask for one
      if (e.name === 'NotAllowedError' && !video.muted) { video.muted = true; mustTap = true; start(); show(); }
    });
  }
  function heard() { if (mustTap) { mustTap = false; video.muted = false; show(); } }
  function broken() {
    if (!playing || state === 'failed') return;
    clearTimeout(watch);
    if (!form && other(playing.url) && !hasPicture) { form = 1; return open(); }
    if (++tries <= 2) { watch = setTimeout(open, 1200 * tries); state = 'loading'; return show(); }
    state = 'failed'; hasPicture = false; panel = false; show();
  }
  video.addEventListener('playing', function () { clearTimeout(watch); hasPicture = true; tries = 0; state = 'playing'; show(); });
  video.addEventListener('timeupdate', function () { if (state === 'loading' && !video.paused && video.currentTime > 0) { clearTimeout(watch); hasPicture = true; state = 'playing'; show(); } });
  video.addEventListener('pause', show);
  video.addEventListener('waiting', function () { if (state === 'playing') { state = 'loading'; waited = 0; clearTimeout(watch); watch = setTimeout(broken, 15000); } });
  video.addEventListener('error', function () { if (playing && video.getAttribute('src')) broken(); });
  video.addEventListener('ended', broken);

  var tuning = 0;
  function tune(c, direction, soon) {
    if (!c) return;
    clearTimeout(tuning);
    if (playing && keyOf(playing) === keyOf(c) && state !== 'failed') return show();
    f.uSide = direction || 1; gust = 1; if (reveal > 0) { cover = 0; reveal = 0; }
    playing = c; tries = 0; form = 0; keep('last', keyOf(c));
    // Someone who runs through the channels should not open every one of them
    clearTimeout(watch); video.removeAttribute('src'); hasPicture = false; state = 'loading'; waited = 0;
    tuning = setTimeout(open, soon ? 0 : 320);
    show();
  }
  function halt() { clearTimeout(tuning); clearTimeout(watch); playing = null; state = 'off'; hasPicture = false; video.removeAttribute('src'); video.load(); }
  function pause() { if (video.paused) { start(); } else video.pause(); wake(); }
  function zap(d) { if (!list.length) return; at = (at + d + list.length) % list.length; tune(list[at], d); if (mode === 'full') wake(); }
  function star() { if (!playing) return; var k = keyOf(playing); if (favorites[k]) delete favorites[k]; else favorites[k] = 1; keep('favorites', favorites); show(); }
  function wake() { panel = true; panelUntil = Date.now() + 5500; show(); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { video.pause(); } else if (playing && state !== 'failed') open(); });

  // ---- going from place to place

  var tall = false, small = false, idleAt = Date.now();
  function go(next) {
    mode = next; gust = 1; inShelves = false; panel = false;
    if (next === 'full') wake();
    if (next === 'sources') openSources(); else $('sources').hidden = true;
    show();
  }
  function choose(i) {
    if (inShelves) {
      shelfAt = i; var s = shelves()[i]; if (!s) return;
      if (s.kind === 'src') return go('sources');
      shelf = s; inShelves = false; filter(playing && keyOf(playing));
      // The name beside the silk is always the channel in the picture
      if (list.length && !(playing && keyOf(playing) === keyOf(list[at]))) tune(list[at], 1, true);
      return;
    }
    if (i === at && playing && keyOf(playing) === keyOf(list[i])) { if (state === 'failed') { tries = 0; form = 0; open(); } else go('full'); return; }
    var d = i >= at ? 1 : -1; at = i; tune(list[i], d, true);
  }
  function toShelves() { inShelves = true; var all = shelves(); shelfAt = 0; all.forEach(function (s, i) { if (s.kind === shelf.kind && s.name === shelf.name) shelfAt = i; }); gust = .6; show(); }
  function quit() { if (isTizen) try { tizen.application.getCurrentApplication().exit(); } catch (e) { /* stays */ } else if (isTv) window.close(); }

  function move(d) {
    if (inShelves) { var n = Math.max(0, Math.min(shelves().length - 1, shelfAt + d)); if (n !== shelfAt) { shelfAt = n; gust = Math.max(gust, .4); show(); } }
    else if (list.length) { var m = Math.max(0, Math.min(list.length - 1, at + d)); if (m !== at) { at = m; tune(list[m], d); } }
  }

  // ---- the remote and the keyboard

  var CODES = { 37: 'left', 38: 'up', 39: 'right', 40: 'down', 13: 'ok', 27: 'back', 8: 'back', 461: 'back', 10009: 'back', 32: 'pause', 415: 'play', 19: 'stop', 10252: 'pause', 413: 'stop', 33: 'plus', 34: 'minus', 427: 'plus', 428: 'minus' };
  if (isTizen) try { ['MediaPlay', 'MediaPause', 'MediaPlayPause', 'MediaStop', 'ChannelUp', 'ChannelDown', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach(function (k) { tizen.tvinputdevice.registerKey(k); }); } catch (e) { /* some models lack a few */ }
  var digits = '', digitsTimer = 0;
  document.addEventListener('keydown', function (e) {
    var k = CODES[e.keyCode], typing = e.target.tagName === 'INPUT';
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    heard(); idleAt = Date.now();
    if (typing && !(k === 'up' || k === 'down' || k === 'ok' || e.keyCode === 27 || e.keyCode === 461 || e.keyCode === 10009)) return;
    if (mode === 'sources') { if (k) sourceKey(k, e, typing); return; }
    if (typing) { if (k === 'back' || k === 'ok') e.target.blur(); return; }
    if (!k && e.keyCode >= 48 && e.keyCode <= 57 && channels.length) {
      digits = (digits + (e.keyCode - 48)).slice(-5); $('number').textContent = digits; $('number').className = 'on'; clearTimeout(digitsTimer);
      digitsTimer = setTimeout(function () {
        var c = channels[parseInt(digits, 10) - 1]; digits = ''; $('number').className = '';
        if (!c) return;
        if (list.indexOf(c) < 0) { shelf = { kind: 'all' }; query = ''; filter(keyOf(c)); }
        at = list.indexOf(c); tune(c, 1, true); if (mode === 'full') wake();
      }, 1300);
      return;
    }
    if (!k) return;
    e.preventDefault();
    if (mode === 'hello') { if (ready) go(channels.length ? 'list' : 'sources'); return; }
    if (k === 'plus') return zap(1);
    if (k === 'minus') return zap(-1);
    if (k === 'play') { if (video.paused) start(); return wake(); }
    if (k === 'stop') { video.pause(); return wake(); }
    if (k === 'pause') return pause();
    if (mode === 'list') {
      if (k === 'up') move(-1); else if (k === 'down') move(1);
      else if (k === 'left') { if (!inShelves) toShelves(); }
      else if (k === 'right') { if (inShelves) { inShelves = false; show(); } }
      else if (k === 'ok') { if (inShelves) choose(shelfAt); else if (list.length) choose(at); }
      else if (inShelves) { inShelves = false; show(); } else quit();
    } else if (mode === 'full') {
      if (k === 'up') zap(-1); else if (k === 'down') zap(1);
      else if (k === 'back') { if (panel && !video.paused) { panel = false; show(); } else go('list'); }
      else if (state === 'failed') { if (k === 'ok') { tries = 0; form = 0; open(); } }
      else if (!panel) wake();
      else if (k === 'left') { button = Math.max(0, button - 1); wake(); } else if (k === 'right') { button = Math.min(4, button + 1); wake(); }
      else act($('buttons').children[button].getAttribute('data-do'));
    }
  });
  function act(what) {
    if (what === 'list') return go('list');
    if (what === 'star') star(); else if (what === 'pause') return pause(); else zap(what === 'next' ? 1 : -1);
    wake();
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-do]'), function (b, i) { b.addEventListener('click', function () { heard(); var w = b.getAttribute('data-do'); if (b.id) star(); else { button = i; act(w); } }); });

  // ---- pointer and touch

  $('shelf').addEventListener('click', function () { if (inShelves) { inShelves = false; show(); } else toShelves(); });
  $('touch').addEventListener('click', function () {
    heard(); idleAt = Date.now();
    if (mode === 'hello') { if (ready) go(channels.length ? 'list' : 'sources'); }
    else if (state === 'failed') { tries = 0; form = 0; open(); }
    else if (mode === 'list' && !tall) go('full');
    else if (panel) { panel = false; show(); } else wake();
  });
  var wheelAt = 0;
  $('stage').addEventListener('wheel', function (e) { if (mode !== 'list' || tall || Date.now() - wheelAt < 70) return; wheelAt = Date.now(); idleAt = wheelAt; move(e.deltaY > 0 ? 1 : -1); });
  // The names follow the finger; a press that hardly moves is a choice
  var drag = null, dragged = 0;
  $('names').addEventListener('touchstart', function (e) { drag = { y: e.touches[0].clientY, from: inShelves ? shelfAt : at, to: null }; dragged = 0; });
  $('names').addEventListener('touchmove', function (e) {
    if (!drag) return; e.preventDefault(); idleAt = Date.now();
    dragged = e.touches[0].clientY - drag.y;
    var n = inShelves ? shelves().length : list.length;
    drag.to = Math.max(0, Math.min(n - 1, drag.from - Math.round(dragged / gap() * 1.4)));
    names(drag.to);
  }, { passive: false });
  $('names').addEventListener('touchend', function (e) {
    var d = drag; drag = null;
    if (!d || d.to === null || Math.abs(dragged) < 10) return;
    e.preventDefault();
    if (inShelves) { shelfAt = d.to; show(); } else if (d.to !== at) { var side = d.to > at ? 1 : -1; at = d.to; tune(list[at], side, true); }
  });
  var swipe = null;
  $('touch').addEventListener('touchstart', function (e) { swipe = e.touches[0].clientY; });
  $('touch').addEventListener('touchend', function (e) { var d = swipe - e.changedTouches[0].clientY; if (mode !== 'hello' && !tall && Math.abs(d) > innerHeight * .15) { e.preventDefault(); zap(d > 0 ? 1 : -1); } });

  // ---- the names beside the silk

  var pool = {};
  function gap() { var g = innerHeight * 84 / 1080; return touch ? Math.max(44, g) : g; }
  function names(middle) {
    var all = inShelves ? shelves() : list, h = $('stage').clientHeight, u = h / 1080, step = gap(), used = {}, reach = Math.ceil(h / 2 / step) + 1, prefix = inShelves ? 's' : 'c';
    for (var i = Math.max(0, middle - reach); i <= Math.min(all.length - 1, middle + reach); i++) {
      var id = prefix + i, el = pool[id], d = i - middle, text = all[i].title || all[i].name;
      used[id] = 1;
      if (!el) { el = pool[id] = document.createElement('div'); el.className = 'name'; el.setAttribute('role', 'option'); el.i = i; el.addEventListener('click', picked); $('names').appendChild(el); }
      if (el.textContent !== text) el.textContent = text;
      var chosen = d === 0, scale = chosen ? Math.max(.62, Math.min(1, 10.5 / text.length)) : touch ? Math.max(.51, 17 / (74 * rem / 10)) : .51;
      el.style.width = (43 / scale) + 'rem';
      var place = 'translateY(' + Math.round(534 * u + d * step + (d < 0 ? -28 : d > 0 ? 38 : 0) * u) + 'px) scale(' + scale + ')';
      el.style.webkitTransform = place; el.style.transform = place;
      el.style.opacity = chosen ? 1 : Math.max(.3, .8 - .09 * (Math.abs(d) - 1));
      el.setAttribute('aria-selected', chosen);
    }
    for (var k in pool) if (!used[k]) { $('names').removeChild(pool[k]); delete pool[k]; }
    $('mark').style.opacity = all.length ? 1 : 0;
  }
  function picked() { heard(); idleAt = Date.now(); choose(this.i); }

  // ---- words

  var hours = function (t) { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
  function fill(box, c) {
    var p = on(c), n = on(c, 1), q = function (s) { return box.querySelector(s); }, title = p ? p.title || c.name : c.name;
    q('.label').textContent = c.number + '  ' + (p ? c.name : c.group);
    q('.title').textContent = title;
    box.classList[p ? 'remove' : 'add']('notime');
    q('.from').textContent = p ? hours(p.from) : ''; q('.to').textContent = p ? hours(p.to) : '';
    q('.next').textContent = n ? hours(n.from) + '  ' + n.title : '';
    var i = q('.track i'); if (i) i.style.width = (p ? Math.max(1, Math.min(100, (Date.now() - p.from) / (p.to - p.from) * 100)) : 0) + '%';
    return p;
  }

  var shownRows = '';
  function rows(force) {
    if (!tall) return;
    var box = $('rows'), from = Math.max(0, Math.floor(box.scrollTop / 64) - 6), to = Math.min(list.length, from + Math.ceil(box.clientHeight / 64) + 12), mark = from + ':' + to;
    if (!force && mark === shownRows) return;
    shownRows = mark;
    var part = document.createDocumentFragment();
    for (var i = from; i < to; i++) {
      var c = list[i], b = document.createElement('button'), n = document.createElement('b'), s = document.createElement('span'), m = document.createElement('small'), p = on(c);
      b.className = 'row' + (playing && keyOf(playing) === keyOf(c) ? ' chosen' : ''); b.style.top = i * 64 + 'px'; b.i = i;
      n.textContent = c.number; s.textContent = c.name; m.textContent = p ? p.title : c.group; s.appendChild(m); b.appendChild(n); b.appendChild(s);
      b.addEventListener('click', rowPicked); part.appendChild(b);
    }
    $('space').innerHTML = ''; $('space').style.height = list.length * 64 + 'px'; $('space').appendChild(part);
  }
  function rowPicked() { heard(); var d = this.i >= at ? 1 : -1; at = this.i; tune(list[at], d, true); }
  $('rows').addEventListener('scroll', function () { rows(); });
  $('search').addEventListener('input', function () { query = this.value; filter(playing && keyOf(playing)); $('rows').scrollTop = 0; });
  $('opensources').addEventListener('click', function () { go('sources'); });
  function chips() {
    var box = $('chips'); box.innerHTML = '';
    shelves().forEach(function (s) {
      if (s.kind === 'src') return;
      var b = document.createElement('button'); b.className = 'pill' + (s.kind === shelf.kind && s.name === shelf.name ? ' chosen' : ''); b.textContent = s.title;
      b.addEventListener('click', function () { shelf = s; filter(playing && keyOf(playing)); $('rows').scrollTop = 0; }); box.appendChild(b);
    });
  }

  function flag(id, yes) { var el = $(id); if (yes) el.classList.add('on'); else el.classList.remove('on'); }
  var chipMark = '';
  function show() {
    var isList = mode === 'list' && !tall, c = playing || list[at], now = new Date(), h = now.getHours();
    body.classList[isList ? 'add' : 'remove']('list'); body.classList[tall ? 'add' : 'remove']('tall'); body.classList[small ? 'add' : 'remove']('small'); body.classList[touch ? 'add' : 'remove']('touch');
    flag('hello', mode === 'hello' && !tall); flag('browse', isList); flag('info', isList && !!c && !inShelves); flag('panel', panel && state !== 'failed' && !!playing && (mode === 'full' || tall)); flag('clock', isList || (mode === 'full' && panel));
    $('greeting').textContent = T.hello[h < 5 ? 0 : h < 12 ? 1 : h < 18 ? 2 : 3]; $('bigclock').textContent = $('clock').textContent = hours(now);
    $('date').textContent = now.toLocaleDateString(TR ? 'tr' : [], { weekday: 'long', day: 'numeric', month: 'long' });
    $('shelf').textContent = inShelves ? '' : shelfTitle(); $('shelf').style.display = inShelves && !touch ? 'none' : ''; if (inShelves && touch) $('shelf').textContent = T.back;
    $('hint').textContent = inShelves ? T.hintgroups : T.hint;
    if (isList && !drag) names(inShelves ? shelfAt : at);
    var line = 1;
    if (c) {
      if (isList) fill($('info'), c);
      if (tall) fill($('now'), c);
      var p = fill($('panel'), c); if (p) line = (Date.now() - p.from) / (p.to - p.from);
    }
    f.uLine = 112 + 1696 * Math.max(.01, Math.min(1, line));
    $('panel').querySelector('.live').textContent = video.paused && playing ? T.paused : T.live;
    var bs = $('buttons').children, starred = playing && favorites[keyOf(playing)], label = [T.list, starred ? T.unstar : T.star, T.prev, video.paused ? T.play : T.pause, T.next];
    for (var i = 0; i < bs.length; i++) { bs[i].classList[i === button && !touch ? 'add' : 'remove']('at'); bs[i].setAttribute('aria-label', label[i]); }
    bs[1].classList[starred ? 'add' : 'remove']('starred'); $('nowstar').classList[starred ? 'add' : 'remove']('starred'); $('nowstar').setAttribute('aria-label', label[1]);
    $('buttonname').textContent = touch ? '' : label[button];
    $('pausepath').setAttribute('d', video.paused ? 'M8.500 6v12l9.500-6z' : 'M9 6.500v11M15 6.500v11');
    if (tall) { var mark = shelfTitle() + groups.length; if (mark !== chipMark) { chipMark = mark; chips(); } $('now').style.display = c ? '' : 'none'; rows(true); }
    words();
  }
  function words() {
    var s = $('status'), text = '', help = '';
    if (mode === 'sources' || (mode === 'hello' && !tall)) text = '';
    else if (state === 'failed') { text = T.failed; help = location.protocol === 'https:' && playing && /^http:/i.test(playing.url) ? T.failedweb : touch ? T.failedtouch : T.failedhelp; }
    else if (!list.length && ready && shelf.kind === 'fav') text = T.nofav;
    else if (state === 'loading' && waited > 1.5) text = T.loading;
    else if (mustTap && hasPicture) text = T.unmute;
    var all = text + help; if (s.shown !== all) { s.shown = all; if (text) { s.textContent = text; if (help) { var m = document.createElement('small'); m.textContent = help; s.appendChild(m); } } }
    flag('status', !!text);
  }

  // ---- sources

  var kind = 'link', busy = false;
  function openSources() {
    $('sources').hidden = false; $('srctitle').textContent = T.addsrc; $('add').textContent = T.add; $('leave').textContent = T.back; $('leave').hidden = !channels.length; message(location.protocol === 'https:' ? T.webnote : ''); $('sample').textContent = T.sample; $('sample').hidden = !window.Sample || sources.length > 0;
    fields(); have(); if (!touch) focusables()[0].focus();
  }
  function message(text, bad) { $('message').textContent = text; $('message').className = bad ? 'bad' : ''; }
  function fields() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-kind]'), function (b) { var k = b.getAttribute('data-kind'); b.textContent = T[k]; b.className = 'pill' + (k === kind ? ' chosen' : ''); b.hidden = isTv && k === 'file'; });
    var want = kind === 'link' ? [['url', T.flink, 'url']] : kind === 'account' ? [['url', T.fserver, 'url'], ['user', T.fuser, 'text'], ['password', T.fpass, 'password']] : [['file', T.ffile, 'file']], box = $('fields');
    box.innerHTML = '';
    want.concat([['name', T.fname, 'text']]).forEach(function (w) {
      var l = document.createElement('label'), s = document.createElement('span'), i = document.createElement('input');
      l.className = 'field'; s.textContent = w[1]; i.id = 'f-' + w[0]; i.type = w[2]; i.autocomplete = 'off'; i.setAttribute('autocapitalize', 'off'); i.setAttribute('spellcheck', 'false');
      // On a TV the keyboard should open with OK, not whenever the field is passed
      if (isTv) { l.tabIndex = 0; i.tabIndex = -1; }
      l.appendChild(s); l.appendChild(i); box.appendChild(l);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-kind]'), function (b) { b.addEventListener('click', function () { kind = b.getAttribute('data-kind'); message(''); fields(); }); });
  function value(n) { var i = $('f-' + n); return i ? i.value.trim() : ''; }
  function add() {
    if (busy) return;
    var s = { id: 's' + Date.now(), kind: kind }, file = kind === 'file' && $('f-file').files[0];
    if (kind === 'file') { if (!file) return message(T.e.missing, true); }
    else { s.url = Lists.clean(value('url')); if (!s.url) return message(T.e.address, true); if (kind === 'account') { s.user = value('user'); s.password = $('f-password').value; if (!s.user || !s.password) return message(T.e.account, true); } }
    s.name = value('name') || (file ? file.name.replace(/\.[^.]*$/, '') : s.url.replace(/^https?:\/\/(?:[^\/@]*@)?([^\/:?#]+).*$/i, '$1'));
    busy = true; message(T.adding);
    var text = file ? new Promise(function (done, fail) { var r = new FileReader(); r.onload = function () { s.text = r.result; done(); }; r.onerror = fail; r.readAsText(file); }) : new Promise(function (done) { done(); });
    text.then(function () { return Lists.load(s); }).then(function (r) {
      busy = false; delete s.text; sources.push(s); take(s, r);
      message(s.name + ' ' + T.ready + ' · ' + r.channels.length + ' ' + T.channels); fields(); have(); $('leave').hidden = false;
      if (!playing) tune(list[at], 1, true);
      setTimeout(function () { if (mode === 'sources') go(tall ? 'list' : 'list'); }, 1400);
    }).catch(function (e) { busy = false; message(T.e[e.kind] || T.e.unreachable, true); });
  }
  // The site brings a few made-up channels along; the packages for televisions do not
  function sample() {
    var s = { id: 'ornek', kind: 'file', sample: 1, name: Sample.name };
    sources.push(s); take(s, Lists.parse(Sample.list())); guide[s.id] = Sample.guide();
  }
  $('sample').addEventListener('click', function () { sample(); go('list'); tune(list[at], 1, true); });
  $('add').addEventListener('click', add);
  $('leave').addEventListener('click', function () { go('list'); });
  function have() {
    var box = $('have'); box.innerHTML = '';
    sources.forEach(function (s) {
      var row = document.createElement('div'), b = document.createElement('b'), n = document.createElement('small'), del = document.createElement('button'), again = document.createElement('button');
      b.textContent = s.name; n.textContent = (s.count || 0) + ' ' + T.channels; b.appendChild(n); row.appendChild(b);
      again.className = del.className = 'pill'; again.textContent = T.refresh; del.textContent = T.del;
      if (s.kind !== 'file') row.appendChild(again);
      row.appendChild(del); box.appendChild(row);
      again.addEventListener('click', function () { message(T.adding); Lists.load(s).then(function (r) { take(s, r); message(s.name + ' ' + T.ready); have(); }).catch(function (e) { message(T.e[e.kind] || T.e.unreachable, true); }); });
      del.addEventListener('click', function () {
        if (del.textContent !== T.sure) { del.textContent = T.sure; del.className = 'pill alert'; return; }
        sources.splice(sources.indexOf(s), 1); delete loaded[s.id]; keep('sources', sources); stored('readwrite', function (o) { return o.delete(s.id); });
        if (playing && playing.source === s.id) halt();
        collect(); have(); $('leave').hidden = !channels.length; if (!playing && list.length) tune(list[at], 1, true); if (!touch) focusables()[0].focus();
      });
    });
  }
  function focusables() { return Array.prototype.filter.call($('sources').querySelectorAll('button,' + (isTv ? '.field' : 'input')), function (e) { return !e.hidden && e.offsetParent !== null; }); }
  function sourceKey(k, e, typing) {
    var all = focusables(), here = typing && isTv ? e.target.parentNode : document.activeElement, i = all.indexOf(here);
    if (k === 'back') { e.preventDefault(); if (typing && isTv) return here.focus(); if (channels.length) go('list'); else quit(); return; }
    if (k === 'ok') { if (typing) { e.preventDefault(); if (isTv) here.focus(); else (all[i + 1] || here).focus(); } else if (here && here.className === 'field') { e.preventDefault(); here.querySelector('input').focus(); } return; }
    if (typing && isTv && (k === 'left' || k === 'right')) return;
    var row = function (x) { return Math.round(x.getBoundingClientRect().top); }, n = i;
    if (k === 'left' || k === 'right') { n = i + (k === 'right' ? 1 : -1); if (!all[n] || i < 0 || row(all[n]) !== row(all[i])) return; }
    else { var s = k === 'down' ? 1 : -1; n = i + s; while (all[n] && i >= 0 && row(all[n]) === row(all[i])) n += s; }
    if (all[n]) { e.preventDefault(); all[n].focus(); if (all[n].scrollIntoView) all[n].scrollIntoView(false); }
  }

  // ---- the silk

  var f = { uT: 0, uGust: 0, uShift: 1250, uFast: [1, 0, 0], uSlow: [1, 0, 0], uIntro: 0, uPanel: 0, uLine: 1808, uPlay: 0, uCover: 1, uReveal: 0, uSide: 1, uFoot: 0 };
  var gust = 0, cover = 1, reveal = 0, intro = 0, silk = null, last = 0, idle = false, slow = 0, frames = -30, rem = 10, seconds = 0;
  var smooth = function (v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, out = function (v) { v = 1 - Math.max(0, Math.min(1, v)); return 1 - v * v * v; };
  function step(now) {
    requestAnimationFrame(step);
    var took = now - last, dt = Math.min(.05, Math.max(0, took / 1000)); last = now;
    if (now - seconds > 1000) { seconds = now; tick(); }
    var shape = mode === 'hello' ? 0 : mode === 'sources' ? 1 : mode === 'full' || tall ? (hasPicture || tall && state === 'failed' ? 2 : 0) : 1;
    if (tall && !hasPicture) shape = 0;
    var follow = function (v, to, k) { return to + (v - to) * Math.exp(-dt * k); };
    f.uT += dt; gust = follow(gust, 0, 2.2); f.uGust = gust; intro = Math.min(1, intro + dt / 2.2); f.uIntro = out(intro * 1.3); waited += dt;
    for (var i = 0; i < 3; i++) { f.uFast[i] = follow(f.uFast[i], i === shape ? 1 : 0, 5.2); f.uSlow[i] = follow(f.uSlow[i], i === shape ? 1 : 0, 2.9); }
    f.uShift = follow(f.uShift, [1250, -230, -1420][shape], 3.3);
    f.uPanel = follow(f.uPanel, shape === 2 && panel && !tall && f.uSlow[2] > .8 ? 1 : 0, 6);
    f.uFoot = Math.max(smooth(f.uFast[1]), f.uPanel); f.uPlay = smooth(f.uFast[2]);
    if (cover < 1) cover = Math.min(1, cover + dt / .4); else if (hasPicture) reveal = Math.min(1, reveal + dt / .65); else if (reveal > 0) { cover = 0; reveal = 0; }
    f.uCover = smooth(cover); f.uReveal = smooth(reveal);
    // Nothing to draw over a full picture: leave the processor to the video
    var still = shape === 2 && f.uPanel < .004 && f.uSlow[2] > .995 && reveal >= 1;
    if (still) { f.uFast = [0, 0, 1]; f.uSlow = [0, 0, 1]; f.uPanel = f.uFoot = 0; }
    if (silk && !(still && idle) && mode !== 'sources') {
      silk.draw(f);
      // A TV that does not keep up gets fewer threads, for good
      if (took < 400 && ++frames > 0) { slow += took; if (frames === 60) { if (slow / 60 > 26 && silk.lower()) keep('level', silk.level()); frames = slow = 0; } }
    }
    idle = still;
  }
  function tick() {
    var now = Date.now();
    if (panel && now > panelUntil && !video.paused) { panel = false; show(); }
    else if (mode === 'hello' && ready && f.uT > 2.6) go(channels.length ? 'list' : 'sources');
    else if (new Date().getSeconds() === 0) show();
    words();
  }

  function measure() {
    var w = innerWidth, h = innerHeight;
    if (document.activeElement && document.activeElement.tagName === 'INPUT' && touch && w === measure.w) return; // only the keyboard came up
    measure.w = w; tall = h > w; small = Math.min(w, h) < 600; rem = Math.min(w / 192, h / 108);
    document.documentElement.style.fontSize = rem + 'px'; show();
  }

  // ---- begin

  $('search').placeholder = T.search; $('search').setAttribute('aria-label', T.search); $('opensources').setAttribute('aria-label', T.src);
  try { silk = window.makeSilk($('silk'), Math.max(keep('level') || 0, isTv || touch ? 1 : 0)); } catch (e) { if (window.console) console.error(e); }
  if (!silk) $('silk').style.background = 'linear-gradient(90deg,#0a0b1e 34%,rgba(10,11,30,0) 48%)';
  window.addEventListener('resize', measure); measure(); requestAnimationFrame(step);
  // The stored lists first, so that the picture is there at once; fresh ones follow
  Promise.all(sources.map(function (s) { return stored('readonly', function (o) { return o.get(s.id); }).then(function (r) { if (r) loaded[s.id] = r; }); })).then(function () {
    if (window.Sample && !sources.length && /[?&]ornek/.test(location.search)) sample();
    collect(); ready = true; if (tall) mode = channels.length ? 'list' : mode; if (tall && !channels.length) go('sources');
    if (list.length) tune(list[at], 1, true);
    sources.forEach(function (s) {
      if (s.sample && window.Sample) guide[s.id] = Sample.guide();
      if (s.kind === 'file') return;
      if (loaded[s.id] && Date.now() - (s.updated || 0) < 6 * 3600000) return fetchGuide(s.id, loaded[s.id].guide);
      Lists.load(s).then(function (r) { take(s, r); if (!playing && list.length) tune(list[at], 1, true); }).catch(function () { if (loaded[s.id]) fetchGuide(s.id, loaded[s.id].guide); });
    });
    show();
  });
})();
