// Mola TV for LG (webOS), Samsung (Tizen) and browsers: state, player, remote, touch and pages.
(function () {
  'use strict';
  var VERSION = '0.13.9', $ = function (id) { return document.getElementById(id); };
  function keep(key, value) { try { if (value === undefined) return JSON.parse(localStorage.getItem('mola.' + key)); localStorage.setItem('mola.' + key, JSON.stringify(value)); } catch (e) { return null; } }
  var O = keep('options') || {}, TR = O.language ? O.language === 'tr' : /^tr/i.test(navigator.language || 'tr'), LOCALE = TR ? 'tr' : O.language ? 'en-GB' : [];
  var T = TR ? {
    presets: ['Spor', 'Haber', 'Film', 'Dizi', 'Çocuk', 'Belgesel', 'Müzik', 'Ulusal'], filein: 'Kategoriye koy', sort: 'Sırasını değiştir', up: 'Yukarı taşı', down: 'Aşağı taşı', unfiled: 'Kategorisiz', which: 'Hangi kategoriye?', newfolder: '+ Yeni kategori', foldername: 'Kategori adı', rename: 'Adını değiştir', removefolder: 'Kategoriyi sil', sure: 'Emin misin?', keepit: 'Vazgeç', nofolder: 'Bu kategori boş', nofolderhelp: 'Eklemek için kanalda OK tuşunu basılı tut.', hintmenu: '▲▼ Seç · OK Onayla · Geri: vazgeç', hintcarry: '▲▼ Yerini değiştir · OK Bırak', hinthold: ' · OK basılı: favori, kategori', all: 'Tüm kanallar', fav: 'Favoriler', recent: 'Son izlenenler', setname: 'Ayarlar', allhidden: 'Bütün kategoriler gizli', allhiddenhelp: 'Ayarlar bölümünden yeniden gösterebilirsin.', src: 'Kaynaklar', addsrc: 'Kaynak ekle', hint: '◀ Gruplar · OK Tam ekran', hintgroups: 'OK Aç · Geri: kanallar', loading: 'Yayın açılıyor…',
    failed: 'Bu kanal şu an açılmıyor', failedhelp: 'Yeniden denemek için OK, ya da başka bir kanal seç.', failedwhy: 'Yeniden denemek için OK, nedeni için ▶, ya da başka bir kanal seç.', failedtouch: 'Yeniden denemek için dokun.', failedweb: 'Yayın http ile geliyor, tarayıcı bunu bu sayfada açmaz. TV veya Android uygulamasında açılır.', homenote: 'Listeni telefondan gönder: aynı Wi-Fi\'da # adresini aç.', webnote: 'Tarayıcıda yalnızca https ile başlayan listeler ve yayınlar açılır. Diğerleri için uygulamayı indir.', sample: 'Örnek kanallarla dene', nofav: 'Henüz favorin yok', live: 'CANLI', paused: 'DURAKLATILDI', unmute: 'Sesi açmak için dokun',
    list: 'Kanallar', star: 'Favorilere ekle', unstar: 'Favorilerden çıkar', prev: 'Önceki kanal', pause: 'Duraklat', play: 'Devam et', next: 'Sonraki kanal', search: 'Kanal ara', back: 'Geri', sure: 'Emin misin?', del: 'Sil', refresh: 'Yenile', channels: 'kanal',
    link: 'Bağlantı', account: 'Hesap', file: 'Dosya', flink: 'M3U bağlantısı', fserver: 'Sunucu adresi', fuser: 'Kullanıcı adı', fpass: 'Şifre', ffile: 'M3U dosyası', fname: 'Kaynağın adı (isteğe bağlı)', add: 'Ekle', adding: 'Kanallar alınıyor…', ready: 'hazır', nonet: 'Liste alınamadı',
    discover: "Keşfet", watched: "İzlediklerim", mark_seen: "İzledim", undo_seen: "✓ İzledim", new_episodes: "Yeni bölüm geldi", discover_today: "Keşfet · Günün seçimi", discover_lucky: "Şansına izle", discover_best: "8 ve üzeri puan", discover_short: "90 dakikadan kısa", discover_week: "Son 7 gün", discover_unseen: "Henüz izlemediklerim", discover_laugh: "Gülmek istiyorum", discover_thrill: "Biraz heyecan", discover_relax: "Ailece izleyelim",
    livetv: 'Canlı TV', films: 'Filmler', latestTitles: 'Son eklenenler', allTitles: 'Tüm içerikler', filterTitles: 'Ad veya yıl ile filtrele', series: 'Diziler', film: 'film', serie: 'dizi', hintfilms: '◀ Filmler, diziler, gruplar · OK Tam ekran', findfilm: 'Film ya da dizi ara', goon: 'Devam et', mine: 'Listem', addmine: 'Listeme ekle', unmine: 'Listemden çıkar', every: 'Tümü', others: 'Diğer', minutes: 'dk', watch: 'Oynat', restart: 'Baştan başlat', season: 'sezon', episode: 'bölüm', s: 'S', b: 'B', nextep: 'Sonraki bölüm', sound: 'Ses', subs: 'Altyazı', off: 'kapalı',
    filmscoming: 'Filmler ve diziler alınıyor…', filmsfailed: 'Filmler ve diziler alınamadı. Kaynaklar bölümünden Yenile ile tekrar dene.', nofilms: 'Listelerinde film yok', noseries: 'Listelerinde dizi yok', nofound: 'Böyle bir film ya da dizi yok', epscoming: 'Bölümler alınıyor…', epsfailed: 'Bölümler alınamadı', noeps: 'Bölüm yok', filmloading: 'Film açılıyor…', filmfailed: 'Bu film açılmıyor', filmweb: 'Film http ile geliyor, tarayıcı bunu bu sayfada açmaz. TV veya Android uygulamasında açılır.', filmhelp: 'Dosya bulunamadı ya da bu cihaz biçimini desteklemiyor.',
    hello: ['İyi geceler', 'Günaydın', 'İyi günler', 'İyi akşamlar'],
    e: { address: 'Bu adres doğru görünmüyor.', unreachable: 'Bu adrese ulaşılamadı.', blocked: 'Adrese ulaşılamadı. Adres yanlış olabilir ya da sunucu tarayıcıdan açılmaya izin vermiyordur; TV uygulamasında yine de açılabilir.', mixed: 'Tarayıcı bu sayfadan http ile başlayan adresleri açmaz. https adresi dene ya da TV uygulamasını kullan.', refused: 'Sunucu izin vermedi.', missing: 'Bu adreste liste yok.', diverted: 'Bağlantı başka bir sayfaya yönlendirildi. İnternet sağlayıcın bu adresi engelliyor olabilir.', notalist: 'Bu bir kanal listesi değil.', empty: 'Listede kanal ya da film yok.', account: 'Kullanıcı adı ya da şifre kabul edilmedi.', large: 'Liste çok büyük.' },
  } : {
    presets: ['Sports', 'News', 'Movies', 'Series', 'Kids', 'Documentary', 'Music', 'National'], filein: 'Put in a category', sort: 'Change its place', up: 'Move up', down: 'Move down', unfiled: 'No category', which: 'Which category?', newfolder: '+ New category', foldername: 'Category name', rename: 'Rename', removefolder: 'Delete category', sure: 'Are you sure?', keepit: 'Keep it', nofolder: 'This category is empty', nofolderhelp: 'Hold OK on a channel to add it here.', hintmenu: '▲▼ Choose · OK Confirm · Back: cancel', hintcarry: '▲▼ Move · OK Drop', hinthold: ' · Hold OK: favourite, category', all: 'All channels', fav: 'Favourites', recent: 'Recent', setname: 'Settings', allhidden: 'All categories are hidden', allhiddenhelp: 'You can show them again in Settings.', src: 'Sources', addsrc: 'Add a source', hint: '◀ Groups · OK Full screen', hintgroups: 'OK Open · Back: channels', loading: 'Opening the channel…',
    failed: 'This channel does not open now', failedhelp: 'Press OK to try again, or choose another channel.', failedwhy: 'OK tries again, ▶ tells why, or choose another channel.', failedtouch: 'Tap to try again.', failedweb: 'This channel comes over http, which the browser does not open on this page. The TV and Android apps do.', homenote: 'Send your list from the phone: open # on the same Wi-Fi.', webnote: 'The browser only opens lists and channels that start with https. Get the app for the others.', sample: 'Try sample channels', nofav: 'No favourites yet', live: 'LIVE', paused: 'PAUSED', unmute: 'Tap for sound',
    list: 'Channels', star: 'Add to favourites', unstar: 'Remove from favourites', prev: 'Previous channel', pause: 'Pause', play: 'Resume', next: 'Next channel', search: 'Search channels', back: 'Back', sure: 'Are you sure?', del: 'Delete', refresh: 'Refresh', channels: 'channels',
    link: 'Link', account: 'Account', file: 'File', flink: 'M3U link', fserver: 'Server address', fuser: 'User name', fpass: 'Password', ffile: 'M3U file', fname: 'Name of the source (optional)', add: 'Add', adding: 'Getting the channels…', ready: 'ready', nonet: 'The list did not load',
    discover: "Discover", watched: "Watched", mark_seen: "Mark watched", undo_seen: "✓ Watched", new_episodes: "New episodes", discover_today: "Discover · Pick of the day", discover_lucky: "Surprise me", discover_best: "Rated 8+", discover_short: "Under 90 minutes", discover_week: "Last 7 days", discover_unseen: "Unwatched", discover_laugh: "Make me laugh", discover_thrill: "Thrills", discover_relax: "Family time",
    livetv: 'Live TV', films: 'Films', latestTitles: 'Recently added', allTitles: 'All titles', filterTitles: 'Filter by title or year', series: 'Series', film: 'films', serie: 'series', hintfilms: '◀ Films, series, groups · OK Full screen', findfilm: 'Search films and series', goon: 'Continue', mine: 'My list', addmine: 'Add to my list', unmine: 'Remove from my list', every: 'All', others: 'Other', minutes: 'min', watch: 'Play', restart: 'From the start', season: 'season', episode: 'episode', s: 'S', b: 'E', nextep: 'Next episode', sound: 'Sound', subs: 'Subtitles', off: 'off',
    filmscoming: 'Getting films and series…', filmsfailed: 'Films and series did not load. Try Refresh in Sources.', nofilms: 'Your lists have no films', noseries: 'Your lists have no series', nofound: 'No such film or series', epscoming: 'Getting the episodes…', epsfailed: 'The episodes did not load', noeps: 'No episodes', filmloading: 'Opening the film…', filmfailed: 'This film does not open', filmweb: 'This film comes over http, which the browser does not open on this page. The TV and Android apps do.', filmhelp: 'The file is missing, or this device does not know its format.',
    hello: ['Good night', 'Good morning', 'Good afternoon', 'Good evening'],
    e: { address: 'This address does not look right.', unreachable: 'This address cannot be reached.', blocked: 'The address cannot be reached. It may be wrong, or the server does not allow browsers; the TV app may still open it.', mixed: 'From this page the browser does not open addresses that start with http. Try an https address or use the TV app.', refused: 'The server refused.', missing: 'There is no list at this address.', diverted: 'The link was redirected to another page. Your internet provider may be blocking this address.', notalist: 'This is not a channel list.', empty: 'The list has no channels or films.', account: 'The user name or password was not accepted.', large: 'The list is too large.' },
  };
  document.documentElement.lang = TR ? 'tr' : 'en';

  var isTizen = !!window.tizen, isTv = isTizen || /Web0S|webOS|NetCast|SMART-TV|SmartTV|VIDAA|HbbTV/i.test(navigator.userAgent), touch = !isTv && 'ontouchstart' in window;
  var video = $('video'), body = document.body;
  if (isTv) body.className = 'tv';

  // ---- what is kept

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

  var sources = keep('sources') || [], recent = keep('recent') || [], loaded = {}, unlocked = false;
  var channels = [], list = [], groups = [], shelf = { kind: 'all' }, query = '', at = 0, shelfAt = 0, guide = {};
  var mode = 'hello', inShelves = false, playing = null, panel = false, panelUntil = 0, button = 4, ready = false;

  function keyOf(c) { return c.source + '|' + (c.stream || c.id || '') + '|' + c.name; }

  // ---- favorites: in the person's own order, and filed under their own categories

  var book = keep('book');
  if (!book) { var old = keep('favorites') || {}; book = { keys: Object.keys(old), folders: [], filed: {} }; }
  var menu = null, menuAt = 0, carried = '', okDown = 0, swallow = false;
  function isMine(k) { return book.keys.indexOf(k) >= 0; }
  function saveBook() { keep('book', book); }
  function toggleMine(k) {
    var i = book.keys.indexOf(k);
    if (i >= 0) { book.keys.splice(i, 1); delete book.filed[k]; } else book.keys.push(k);
    saveBook();
  }
  function fileIn(k, folder) {
    if (!isMine(k)) book.keys.push(k);
    if (folder) { if (book.folders.indexOf(folder) < 0) book.folders.push(folder); book.filed[k] = folder; } else delete book.filed[k];
    saveBook();
  }
  // One place up or down among what is shown
  function stepMine(k, d) {
    var j = -1;
    for (var i = 0; i < list.length; i++) if (keyOf(list[i]) === k) { j = i; break; }
    if (j < 0 || !list[j + d]) return false;
    var other = keyOf(list[j + d]);
    book.keys.splice(book.keys.indexOf(k), 1);
    book.keys.splice(book.keys.indexOf(other) + (d > 0 ? 1 : 0), 0, k);
    saveBook();
    return true;
  }
  // The list again after a change, staying on the channel or at least in its place
  function changed(k) {
    var was = at;
    chipMark = ''; shownRows = ''; filter(k);
    if (list.length && keyOf(list[at]) !== k) { at = Math.max(0, Math.min(list.length - 1, was)); show(); }
  }

  function openMenu(title, choices, first) { menu = { title: title, choices: choices }; menuAt = first || 0; gust = Math.max(gust, .4); shownRows = ''; if ($('rows')) $('rows').scrollTop = 0; show(); }
  function closeMenu() { menu = null; shownRows = ''; chipMark = ''; show(); }
  function runChoice(i) { var c = menu && menu.choices[i]; if (!c) return; menu = null; shownRows = ''; chipMark = ''; c.run(); show(); }
  function choice(label, run) { return { label: label, run: run }; }

  function channelMenu(c) {
    var k = keyOf(c), mine = isMine(k);
    var toggle = choice(mine ? T.unstar : T.star, function () { toggleMine(k); changed(k); });
    var file = choice(T.filein, function () { folderMenu(c); });
    if (!mine || (shelf.kind !== 'fav' && shelf.kind !== 'folder') || list.length < 2) return openMenu(c.name, [toggle, file]);
    // A finger cannot hold a channel and walk it through the list with arrows, so it gets the two directions
    var sorting = touch || tall ? [
      choice(T.up, function () { stepMine(k, -1); changed(k); channelMenu(c); }),
      choice(T.down, function () { stepMine(k, 1); changed(k); channelMenu(c); })
    ] : [choice(T.sort, function () { carried = k; })];
    openMenu(c.name, sorting.concat([file, toggle]));
  }

  function asked(before) {
    var name = (window.prompt(T.foldername, before || '') || '').trim().slice(0, 24);
    var same = book.folders.filter(function (f) { return f.toLocaleLowerCase() === name.toLocaleLowerCase() && f !== before; })[0];
    return same || name;
  }

  function folderMenu(c) {
    var k = keyOf(c), now = book.filed[k] || '', names = book.folders.slice();
    T.presets.forEach(function (p) { if (!names.some(function (n) { return n.toLocaleLowerCase() === p.toLocaleLowerCase(); })) names.push(p); });
    var choices = names.map(function (n) { return choice(n, function () { fileIn(k, n); changed(k); }); });
    if (now) choices.push(choice(T.unfiled, function () { fileIn(k, ''); changed(k); }));
    // Typing with a TV remote is tiresome, so there the ready names have to do
    if (!isTv) choices.push(choice(T.newfolder, function () { var n = asked(); if (n) { fileIn(k, n); changed(k); } }));
    openMenu(T.which, choices, Math.max(0, names.indexOf(now)));
  }

  function shelfMenu(name) {
    var i = book.folders.indexOf(name), choices = [];
    if (i < 0) return;
    function done() { saveBook(); chipMark = ''; shownRows = ''; filter(playing && keyOf(playing)); }
    function shift(d) { book.folders.splice(i, 1); book.folders.splice(i + d, 0, name); shelfAt += d; done(); }
    if (i > 0) choices.push(choice(T.up, function () { shift(-1); }));
    if (i < book.folders.length - 1) choices.push(choice(T.down, function () { shift(1); }));
    if (!isTv) choices.push(choice(T.rename, function () {
      var n = asked(name);
      if (!n || book.folders.indexOf(n) >= 0) return;
      book.folders[i] = n;
      for (var k in book.filed) if (book.filed[k] === name) book.filed[k] = n;
      if (shelf.kind === 'folder' && shelf.name === name) shelf = { kind: 'folder', name: n, title: '★ ' + n };
      done();
    }));
    choices.push(choice(T.removefolder, function () {
      openMenu(name, [choice(T.keepit, function () {}), choice(T.sure, function () {
        book.folders.splice(book.folders.indexOf(name), 1);
        for (var k in book.filed) if (book.filed[k] === name) delete book.filed[k];
        if (shelf.kind === 'folder' && shelf.name === name) shelf = { kind: 'fav' };
        done();
      })]);
    }));
    openMenu(name, choices);
  }

  // Long OK, the yellow key, a finger that stays, or the right mouse button
  function held() {
    if (health.isOpen() || menu || carried) return;
    if (inShelves) { var s = shelves()[shelfAt]; if (s && s.kind === 'folder') shelfMenu(s.name); }
    else if (list[at]) channelMenu(list[at]);
  }
  function holdable(box, found) {
    var timer = 0, startX = 0, startY = 0;
    box.addEventListener('touchstart', function (e) {
      var el = e.target, x = e.touches[0];
      swallow = false; startX = x.clientX; startY = x.clientY;
      function stop() { clearTimeout(timer); el.removeEventListener('touchmove', moved); el.removeEventListener('touchend', stop); el.removeEventListener('touchcancel', stop); }
      function moved(ev) { var t = ev.touches[0]; if (Math.abs(t.clientX - startX) > 12 || Math.abs(t.clientY - startY) > 12) stop(); }
      // On the element itself: a redrawn row no longer passes its events up
      el.addEventListener('touchmove', moved); el.addEventListener('touchend', stop); el.addEventListener('touchcancel', stop);
      clearTimeout(timer);
      timer = setTimeout(function () { stop(); if (found(el)) swallow = true; }, 600);
    });
    box.addEventListener('contextmenu', function (e) { e.preventDefault(); found(e.target); });
    // A TV remote that points like a mouse: the button is kept down
    box.addEventListener('mousedown', function (e) {
      if (!isTv || e.button) return;
      var el = e.target;
      function stop() { clearTimeout(timer); document.removeEventListener('mouseup', stop); }
      swallow = false; clearTimeout(timer); document.addEventListener('mouseup', stop);
      timer = setTimeout(function () { if (found(el)) swallow = true; }, 600);
    });
  }
  function holder(el, name) { while (el && el.classList && !el.classList.contains(name)) el = el.parentNode; return el && el.classList ? el : null; }

  function menuKey(k) {
    var d = k === 'up' || k === 'plus' ? -1 : k === 'down' || k === 'minus' ? 1 : 0;
    // The channel keys count upwards through channels, which is downwards on the screen
    if (k === 'plus' || k === 'minus') d = -d;
    if (carried) {
      if (d) { if (stepMine(carried, d)) changed(carried); }
      else if (k === 'ok' || k === 'back' || k === 'left' || k === 'right' || k === 'menu') { carried = ''; show(); }
      return;
    }
    if (d) { var n = Math.max(0, Math.min(menu.choices.length - 1, menuAt + d)); if (n !== menuAt) { menuAt = n; gust = Math.max(gust, .4); show(); } }
    else if (k === 'ok' || k === 'right') runChoice(menuAt);
    else if (k === 'back' || k === 'left' || k === 'menu') closeMenu();
  }

  var totals = Object.create(null);
  function collect() {
    totals = Object.create(null);
    var seen = {}, before = playing && keyOf(playing);
    channels = []; groups = []; cache = {};
    chosenSources().forEach(function (s) {
      ((loaded[s.id] || {}).channels || []).forEach(function (c) {
        if (blocked('l/', c.group)) return;
        c.source = s.id; channels.push(c); totals[c.group] = (totals[c.group] || 0) + 1;
        if (c.group && !seen[c.group]) { seen[c.group] = 1; groups.push(c.group); }
      });
    });
    if (O.sort) {
      var order = window.Intl && Intl.Collator ? new Intl.Collator(TR ? 'tr' : undefined, { numeric: true, sensitivity: 'base' }).compare : function (a, b) { return a < b ? -1 : a > b ? 1 : 0; }, way = O.sort === 'down' ? -1 : 1;
      channels.sort(function (a, b) { return way * order(a.name, b.name); });
    }
    channels.forEach(function (c, i) { c.number = i + 1; });
    if ((shelf.kind === 'group' && !seen[shelf.name]) || (shelf.kind === 'recent' && !recent.length) || (shelf.kind === 'folder' && book.folders.indexOf(shelf.name) < 0)) shelf = { kind: 'all' };
    filter(before || keep('last'));
  }
  function filter(key) {
    var words = query.trim().toLocaleLowerCase(), mine = {}, own = shelf.kind === 'fav' || shelf.kind === 'folder';
    book.keys.forEach(function (k, i) { mine[k] = i + 1; });
    list = channels.filter(function (c) {
      return (shelf.kind === 'all' || (own ? mine[keyOf(c)] && (shelf.kind === 'fav' || book.filed[keyOf(c)] === shelf.name) : shelf.kind === 'recent' ? recent.indexOf(keyOf(c)) >= 0 : c.group === shelf.name)) && (!words || c.name.toLocaleLowerCase().indexOf(words) >= 0);
    });
    if (own) list.sort(function (a, b) { return mine[keyOf(a)] - mine[keyOf(b)]; });
    if (shelf.kind === 'recent') list.sort(function (a, b) { return recent.indexOf(keyOf(a)) - recent.indexOf(keyOf(b)); });
    at = 0;
    for (var i = 0; i < list.length; i++) if (keyOf(list[i]) === key) { at = i; break; }
    show();
  }
  // What the settings leave out: other lists, hidden categories, and locked ones until the PIN is entered
  function chosenSources() { var one = sources.filter(function (s) { return s.id === O.shown; }); return one.length ? one : sources; }
  var adultCache = Object.create(null), adultCacheCount = 0;
  function adultGroup(group) {
    var key = '/' + (group || '');
    if (adultCache[key] !== undefined) return adultCache[key];
    if (adultCacheCount > 2048) { adultCache = Object.create(null); adultCacheCount = 0; }
    adultCacheCount++;
    var s = (group || '').toLowerCase().replace(/ı/g, 'i');
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    else s = s.replace(/[ş]/g, 's').replace(/[ü]/g, 'u').replace(/[ö]/g, 'o').replace(/[ç]/g, 'c').replace(/[ğ]/g, 'g');
    var age = s.replace(/[^a-z0-9+]+/g, ' ');
    if (/(^| )(18\+|\+18|18plus|18ustu|18yasa|18yas)( |$)/.test(age)) return adultCache[key] = true;
    return adultCache[key] = s.split(/[^a-z0-9]+/).some(function (w) {
      return /^(adult|adults|erotic|erotica|erotika|sex|seks|sexes|hentai|nsfw|yetiskin|adulto|adultos|adulte|adultes|erwachsene)$/.test(w) || /^(porn|erotik)/.test(w) || w === 'xxx';
    });
  }
  function isLocked(mark, group) { return !!O.pin && !unlocked && (!!(O.locked || {})[mark + (group || '')] || (!!O.lockAdult && adultGroup(group))); }
  function blocked(mark, group) { return !!(O.hidden || {})[mark + (group || '')] || (!!O.hideAdult && adultGroup(group)) || isLocked(mark, group); }
  function groupsOf(mark, withLocked) {
    var seen = {}, out = [], kind = mark.charAt(0);
    chosenSources().forEach(function (s) {
      var r = loaded[s.id] || {};
      (kind === 'l' ? r.channels : r.titles || []).forEach(function (c) {
        if (kind !== 'l' && c.k !== kind) return;
        var g = c.group || '';
        if (!withLocked && isLocked(mark, g)) return;
        if (!seen['/' + g]) { seen['/' + g] = { name: g, title: g || T.others, count: 0 }; out.push(seen['/' + g]); }
        seen['/' + g].count++;
      });
    });
    return out;
  }
  var cache = {}, news = {};
  function titles(k) {
    if (cache[k]) return cache[k];
    var out = cache[k] = [];
    chosenSources().forEach(function (s) { ((loaded[s.id] || {}).titles || []).forEach(function (t) { if (t.k === k && !blocked(k + '/', t.group)) { t.source = s.id; out.push(t); } }); });
    return out;
  }
  function hasFilms() { return chosenSources().some(function (s) { return news[s.id]; }) || titles('f').length > 0 || titles('s').length > 0; }
  function has() { return sources.some(function (s) { var r = loaded[s.id] || {}; return news[s.id] || (r.channels || []).length || (r.titles || []).length; }); }
  function shelves() { return [{ kind: 'all', title: T.all }, { kind: 'fav', title: T.fav }].concat(book.folders.map(function (n) { return { kind: 'folder', name: n, title: '★ ' + n }; }), recent.length ? [{ kind: 'recent', title: T.recent }] : [], hasFilms() ? [{ kind: 'film', title: T.films }, { kind: 'show', title: T.series }] : [], { kind: 'src', title: T.src }, { kind: 'set', title: settings.title }).concat(groups.map(function (g) { return { kind: 'group', name: g, title: g }; })); }
  function shelfTitle() { return shelf.kind === 'all' ? T.all : shelf.kind === 'fav' ? T.fav : shelf.kind === 'recent' ? T.recent : shelf.kind === 'folder' ? '★ ' + shelf.name : shelf.name; }

  function fetchGuide(id, url) {
    var wanted = {};
    channels.forEach(function (c) { if (c.source === id && c.id) wanted[c.id] = 1; });
    Lists.guide(url, wanted, function (g) { guide[id] = g; show(); }, (O.shift | 0) * 3600000);
  }
  function sampleGuide() {
    var g = Sample.guide(), by = (O.shift | 0) * 3600000;
    for (var k in g) g[k].forEach(function (p) { p.from += by; p.to += by; });
    return g;
  }
  function on(c, later) {
    var day = (guide[c.source] || {})[c.id] || [], now = Date.now();
    for (var i = 0; i < day.length; i++) if (day[i].from <= now && day[i].to > now) return day[i + (later || 0)] || null;
    return null;
  }

  function accountOf(s) { return s.kind === 'account' || /get\.php/i.test(s.url || ''); }

  function rememberAdded(items, previous) {
    var known = Object.create(null), now = Math.floor(Date.now() / 1000);
    (previous || []).forEach(function (item) { known[item.key] = item.added || 0; });
    (items || []).forEach(function (item) {
      if (item.added > 10000000000) item.added = Math.floor(item.added / 1000);
      if (!item.added && previous && previous.length) item.added = item.key in known ? known[item.key] : now;
    });
  }

  function take(s, r) {
    var before = loaded[s.id] || {};
    rememberAdded(r.titles, before.titles);
    loaded[s.id] = r; s.count = r.channels.length; s.updated = Date.now(); s.expires = r.expires || 0;
    keep('sources', sources);
    if (r.account && !r.titles) {
      // The films of an account come after its channels, and the old ones stay until then
      r.titles = before.titles; news[s.id] = 'loading';
      Lists.films(r.account).then(function (all) { if (loaded[s.id] !== r) return; rememberAdded(all, before.titles); r.titles = all; cache = {}; delete news[s.id]; count(s, r); store(s, r); showFilms(); }, function () { if (loaded[s.id] === r) { news[s.id] = 'failed'; showFilms(); } });
    } else delete news[s.id];
    count(s, r); store(s, r); collect(); fetchGuide(s.id, r.guide); showFilms();
  }
  function count(s, r) { s.films = s.shows = 0; (r.titles || []).forEach(function (t) { if (t.k === 'f') s.films++; else s.shows++; }); keep('sources', sources); }
  // Only what a list needs to come back at the next start
  function store(s, r) { stored('readwrite', function (o) { return o.put({ channels: r.channels, titles: r.titles, account: r.account, guide: r.guide }, s.id); }); }
  function showFilms() { cinema.refresh(); chipMark = ''; show(); if (mode === 'sources') have(); }

  // ---- the player

  var state = 'off', hasPicture = false, tries = 0, form = 0, watch = 0, mustTap = false, waited = 0;
  // The same channel in the other form: a set may play only one of them
  function other(url) {
    var bare = /^(https?:\/\/[^\/]+)\/([^\/]+\/[^\/]+\/\d+)$/.exec(url);
    return bare ? bare[1] + '/live/' + bare[2] + '.m3u8' : /\.m3u8$/.test(url) ? url.replace(/\.m3u8$/, '.ts') : /\.ts$/.test(url) ? url.replace(/\.ts$/, '.m3u8') : '';
  }
  // The form that the settings ask for; only addresses of accounts have more than one
  function shaped(url) {
    var bare = /^(https?:\/\/[^\/]+)\/([^\/]+\/[^\/]+\/\d+)$/.exec(url);
    if (!O.format) return url;
    return bare ? bare[1] + '/live/' + bare[2] + '.' + O.format : /\/live\/[^?]*\.(m3u8|ts)$/.test(url) ? url.replace(/\.(m3u8|ts)$/, '.' + O.format) : url;
  }
  function open() {
    clearTimeout(watch); hasPicture = false; state = 'loading'; waited = 0;
    var first = shaped(playing.url); video.src = form ? other(first) : first;
    video.loop = /\.mp4($|[?#])/i.test(playing.url);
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
    if (!form && other(shaped(playing.url)) && !hasPicture) { form = 1; return open(); }
    if (++tries <= 2) { watch = setTimeout(open, 1200 * tries); state = 'loading'; return show(); }
    state = 'failed'; hasPicture = false; panel = false; show();
  }
  video.addEventListener('playing', function () { if (mode === 'cinema') return; clearTimeout(watch); hasPicture = true; tries = 0; state = 'playing'; show(); });
  video.addEventListener('timeupdate', function () { if (mode !== 'cinema' && state === 'loading' && !video.paused && video.currentTime > 0) { clearTimeout(watch); hasPicture = true; state = 'playing'; show(); } });
  video.addEventListener('pause', show);
  video.addEventListener('waiting', function () { if (mode !== 'cinema' && state === 'playing') { health.stall(); state = 'loading'; waited = 0; clearTimeout(watch); watch = setTimeout(broken, 15000); } });
  video.addEventListener('error', function () { if (mode !== 'cinema' && playing && video.getAttribute('src')) broken(); });
  video.addEventListener('ended', function () { if (mode !== 'cinema') broken(); });
  // Subtitles that come with the picture: turned on by themselves if the settings say so, in the language of the app first
  var cueChosen = false;
  function autoCue() {
    var a = video.textTracks, best = -1;
    if (!O.cues || cueChosen || !a) return;
    for (var i = 0; i < a.length; i++) {
      if (a[i].kind !== 'subtitles' && a[i].kind !== 'captions') continue;
      if (best < 0 || (new RegExp(TR ? '^(tr|t[uü]rk)' : '^en', 'i').test(a[i].language || a[i].label) && !a[best].mine)) { best = i; a[i].mine = new RegExp(TR ? '^(tr|t[uü]rk)' : '^en', 'i').test(a[i].language || a[i].label); }
    }
    for (i = 0; best >= 0 && i < a.length; i++) if (a[i].kind === 'subtitles' || a[i].kind === 'captions') a[i].mode = i === best ? 'showing' : 'disabled';
  }
  video.addEventListener('loadstart', function () { cueChosen = false; });
  video.addEventListener('loadedmetadata', autoCue);
  if (video.textTracks && video.textTracks.addEventListener) video.textTracks.addEventListener('addtrack', autoCue);
  var CUE = { color: { yellow: '#ffe45c', green: '#8df0a4', blue: '#9fd0ff' }, back: { none: 'transparent', full: '#000' }, size: { small: 4, large: 7, huge: 9 } }, cueCss = document.createElement('style');
  document.head.appendChild(cueCss);
  function cueLook() { return { color: CUE.color[O.cueColor] || '#fff', back: CUE.back[O.cueBack] || 'rgba(0,0,0,.6)', size: CUE.size[O.cueSize] || 5.2, shadow: O.cueBack === 'none' ? '0 0 .2em #000,0 .06em .12em #000' : 'none' }; }
  function cueStyle() { var c = cueLook(); cueCss.textContent = 'video::cue{color:' + c.color + ';background:' + c.back + ';font-size:' + c.size + 'vh;text-shadow:' + c.shadow + '}'; }
  cueStyle();

  // The channel waits while films are on: many accounts allow only one stream
  function park() { clearTimeout(tuning); clearTimeout(watch); hasPicture = false; state = 'off'; cover = 1; reveal = 0; video.removeAttribute('src'); video.load(); }

  var tuning = 0;
  function tune(c, direction, soon) {
    if (!c) return;
    // The same channel again: whatever is about to open it must not be cancelled
    if (playing && keyOf(playing) === keyOf(c) && state !== 'failed') return show();
    clearTimeout(tuning);
    f.uSide = direction || 1; gust = 1; if (reveal > 0) { cover = 0; reveal = 0; }
    playing = c; tries = 0; form = 0; keep('last', keyOf(c)); health.reset();
    // Someone who runs through the channels should not open every one of them
    clearTimeout(watch); video.removeAttribute('src'); hasPicture = false; state = 'loading'; waited = 0;
    tuning = setTimeout(open, soon ? 0 : 320);
    show();
  }
  function halt() { clearTimeout(tuning); clearTimeout(watch); playing = null; state = 'off'; hasPicture = false; video.removeAttribute('src'); video.load(); }
  function pause() { if (video.paused) { start(); } else video.pause(); wake(); }
  function zap(d) { if (!list.length) return; at = (at + d + list.length) % list.length; tune(list[at], d); if (mode === 'full') wake(); }
  function star() { if (!playing) return; toggleMine(keyOf(playing)); show(); }
  function wake() { panel = true; panelUntil = Date.now() + 5500; show(); }
    document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      video.pause();
      if (unlocked) { unlocked = false; if (mode === 'cinema') { cinema.exit(); collect(); cinema.enter(); } else drop(); }
      if (mode === 'settings') go('list');
      return;
    }
    refreshDue(true);
    if (mode !== 'cinema' && playing && state !== 'failed' && state !== 'off') open();
  });
  // After a change of what may be seen: the channel in the picture stops if it is no longer among them
  function drop() { collect(); if (playing && channels.indexOf(playing) < 0) { var k = keyOf(playing); if (!channels.some(function (c) { return keyOf(c) === k; })) halt(); } }

  // ---- going from place to place

  var tall = false, small = false, idleAt = Date.now(), cameFrom = '', sourcesFrom = '';
  function go(next, what) {
    var from = mode;
    if (from === 'cinema' && next !== 'cinema') cinema.exit();
    if (next === 'settings' && from !== 'settings' && from !== 'sources') cameFrom = from;
    if (next === 'sources') sourcesFrom = from;
    if (from === 'settings' && next !== 'settings') settings.exit();
    if (next === 'list' && !channels.length && hasFilms()) next = 'cinema';
    mode = next; gust = 1; inShelves = false; panel = false; menu = null; carried = ''; health.close();
    if (next === 'cinema') { if (from !== 'cinema') park(); cinema.enter(what); } else if (next !== 'sources' && next !== 'settings' && ready && list.length && (!playing || state === 'off')) { if (playing) { tries = 0; form = 0; open(); } else tune(list[at], 1, true); }
    if (next === 'full') {
      // The preview may belong to another group while the viewer browses.
      if (wide() && playing && (!list[at] || keyOf(list[at]) !== keyOf(playing))) {
        shelf = { kind: 'all' }; filter(keyOf(playing)); alignShelf();
      }
      wake();
    }
    if (next === 'sources') openSources(); else $('sources').hidden = true;
    if (next === 'settings') settings.enter(what);
    if (next === 'list' && !(wide() && from === 'full')) return toShelves();
    if (next === 'list') alignShelf();
    show();
  }
  function choose(i) {
    if (swallow) { swallow = false; return; }
    if (menu) return runChoice(i);
    if (carried) { carried = ''; return show(); }
    if (inShelves) {
      shelfAt = i; var s = shelves()[i]; if (!s) return;
      if (s.kind === 'src') return go('sources');
      if (s.kind === 'set') return go('settings');
      if (s.kind === 'film' || s.kind === 'show') return go('cinema', s.kind === 'film' ? 'f' : 's');
      keepAll = s.kind === 'all'; shelf = s; inShelves = false; filter(playing && keyOf(playing));
      // The name beside the silk is always the channel in the picture
      if (list.length && !(playing && keyOf(playing) === keyOf(list[at]))) tune(list[at], 1, true);
      return;
    }
    if (i === at && playing && keyOf(playing) === keyOf(list[i])) { if (state === 'failed') { tries = 0; form = 0; open(); } else go('full'); return; }
    var d = i >= at ? 1 : -1; at = i; tune(list[i], d, true);
  }
  var keepAll = false;
  function wide() { return !tall && (isTv || !small); }
  function alignShelf() {
    shelfAt = 0;
    shelves().forEach(function (s, i) { if (shelf.kind === s.kind && shelf.name === s.name) shelfAt = i; });
  }
  function previewGroup() {
    var s = shelves()[shelfAt];
    if (wide() && s && /^(group|all|fav|recent|folder)$/.test(s.kind)) {
      shelf = s;
      return filter(playing && keyOf(playing));
    }
    show();
  }
  function toShelves() {
    if (wide() && mode === 'list' && (shelf.kind !== 'all' || keepAll)) {
      inShelves = true; alignShelf(); return show();
    }
    inShelves = true;
    var all = shelves(), group = playing && playing.group || '', match = -1, first = -1;
    all.forEach(function (s, i) {
      if (s.kind === 'group' && first < 0) first = i;
      if (s.kind === 'group' && s.name === group) match = i;
      if (shelf.kind !== 'all' && s.kind === shelf.kind && s.name === shelf.name) match = i;
    });
    shelfAt = match >= 0 ? match : first >= 0 ? first : 0;
    gust = .6; previewGroup();
  }
  function begin() { go(!has() ? 'sources' : O.starts && playing ? 'full' : 'list'); }
  function quit() { if (isTizen) try { tizen.application.getCurrentApplication().exit(); } catch (e) { /* stays */ } else if (isTv) window.close(); }

  function move(d) {
    if (inShelves) { var n = Math.max(0, Math.min(shelves().length - 1, shelfAt + d)); if (n !== shelfAt) { shelfAt = n; gust = Math.max(gust, .4); previewGroup(); } }
    else if (list.length) { var m = Math.max(0, Math.min(list.length - 1, at + d)); if (m !== at) { at = m; tune(list[m], d); } }
  }

  // ---- the remote and the keyboard

  var CODES = { 37: 'left', 38: 'up', 39: 'right', 40: 'down', 13: 'ok', 27: 'back', 8: 'back', 461: 'back', 10009: 'back', 405: 'menu', 32: 'pause', 415: 'play', 19: 'stop', 10252: 'pause', 413: 'stop', 33: 'plus', 34: 'minus', 427: 'plus', 428: 'minus' };
  if (isTizen) try { ['MediaPlay', 'MediaPause', 'MediaPlayPause', 'MediaStop', 'ChannelUp', 'ChannelDown', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach(function (k) { tizen.tvinputdevice.registerKey(k); }); } catch (e) { /* some models lack a few */ }
  var digits = '', digitsTimer = 0;
  document.addEventListener('keydown', function (e) {
    var k = CODES[e.keyCode], typing = e.target.tagName === 'INPUT';
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    heard(); idleAt = Date.now(); swallow = false;
    if (typing && !(k === 'up' || k === 'down' || k === 'ok' || e.keyCode === 27 || e.keyCode === 461 || e.keyCode === 10009)) return;
    if (mode === 'sources') { if (k) sourceKey(k, e, typing); return; }
    if (mode === 'cinema') return cinema.key(k, e, typing);
    if (mode === 'settings') return settings.key(k, e);
    if (typing) { if (k === 'back' || k === 'ok') e.target.blur(); return; }
    if (k === 'ok' && (okDown || ((menu || carried) && e.repeat))) { e.preventDefault(); return; }
    if (k && mode === 'list' && (menu || carried)) { e.preventDefault(); return menuKey(k); }
    if (!k && (menu || carried)) return;
    // Short or long is known only when OK is let go
    if (k === 'ok' && mode === 'list' && !health.isOpen()) { e.preventDefault(); okDown = setTimeout(function () { okDown = -1; held(); }, 600); return; }
    if (k === 'menu') { if (mode === 'list') held(); return; }
    if (!k && e.keyCode >= 48 && e.keyCode <= 57 && channels.length) {
      digits = (digits + (e.keyCode - 48)).slice(-5); $('number').textContent = digits; $('number').className = 'on'; clearTimeout(digitsTimer);
      digitsTimer = setTimeout(function () {
        var c = channels[parseInt(digits, 10) - 1]; digits = ''; $('number').className = '';
        if (!c) return;
        if (list.indexOf(c) < 0) { shelf = { kind: 'all' }; query = ''; filter(keyOf(c)); alignShelf(); }
        at = list.indexOf(c); tune(c, 1, true); if (mode === 'full') wake();
      }, 1300);
      return;
    }
    if (!k) return;
    e.preventDefault();
    if (mode === 'hello') { if (ready) begin(); return; }
    if (k === 'plus') return zap(1);
    if (k === 'minus') return zap(-1);
    if (k === 'play') { if (video.paused) start(); return wake(); }
    if (k === 'stop') { video.pause(); return wake(); }
    if (k === 'pause') return pause();
    if (health.isOpen()) {
      // Through the channels one may go on, to compare them
      if (k === 'back') health.close(); else if (k === 'ok') health.measure(); else if (k === 'up') zap(-1); else if (k === 'down') zap(1);
      return;
    }
    if (mode === 'list') {
      if (k === 'up') move(-1); else if (k === 'down') move(1);
      else if (k === 'left') { if (!inShelves) toShelves(); }
      else if (k === 'right') { if (inShelves) choose(shelfAt); }
      else if (k === 'ok') { if (inShelves) choose(shelfAt); else if (list.length) choose(at); }
      else if (inShelves) { if (playing) go('full'); else quit(); } else toShelves();
    } else if (mode === 'full') {
      if (k === 'up') zap(-1); else if (k === 'down') zap(1);
      else if (k === 'back') { if (panel && !video.paused) { panel = false; show(); } else go('list'); }
      else if (state === 'failed') { if (k === 'ok') { tries = 0; form = 0; open(); } else if (k === 'left' || k === 'right') { health.open(); words(); } }
      else if (!panel) wake();
      else if (k === 'left') { button = Math.max(0, button - 1); wake(); } else if (k === 'right') { button = Math.min(5, button + 1); wake(); }
      else act($('buttons').children[button].getAttribute('data-do'));
    }
  });
  document.addEventListener('keyup', function (e) {
    if (CODES[e.keyCode] !== 'ok' || !okDown) return;
    if (okDown !== -1) {
      clearTimeout(okDown);
      if (mode === 'list') { if (inShelves) choose(shelfAt); else if (list.length) choose(at); }
    }
    okDown = 0;
  });
  function act(what) {
    if (what === 'list') return go('list');
    if (what === 'health') { panel = false; health.open(); return show(); }
    if (what === 'star') star(); else if (what === 'pause') return pause(); else zap(what === 'next' ? 1 : -1);
    wake();
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-do]'), function (b, i) { b.addEventListener('click', function () { heard(); var w = b.getAttribute('data-do'); if (b.id) star(); else { button = i; act(w); } }); });

  // ---- pointer and touch

  $('shelf').addEventListener('click', function () { if (menu) return closeMenu(); if (carried) { carried = ''; return show(); } if (inShelves) { inShelves = false; show(); } else toShelves(); });
  holdable($('names'), function (el) {
    var row = holder(el, 'name');
    if (!row || mode !== 'list' || menu || carried) return false;
    if (inShelves) { var s = shelves()[row.i]; if (!s || s.kind !== 'folder') return false; shelfAt = row.i; shelfMenu(s.name); }
    else if (list[row.i]) channelMenu(list[row.i]); else return false;
    return true;
  });
  holdable($('rows'), function (el) {
    var row = holder(el, 'row');
    if (!row || menu || !list[row.i]) return false;
    channelMenu(list[row.i]);
    return true;
  });
  $('touch').addEventListener('click', function () {
    heard(); idleAt = Date.now();
    if (mode === 'hello') { if (ready) begin(); }
    else if (mode === 'cinema') cinema.tap();
    else if (state === 'failed') { tries = 0; form = 0; open(); }
    else if (mode === 'list' && !tall) go('full');
    else if (panel) { panel = false; show(); } else wake();
  });
  var wheelAt = 0;
  $('stage').addEventListener('wheel', function (e) { if (mode !== 'list' || tall || Date.now() - wheelAt < 70) return;
    if (wide() && !menu && !carried) {
      if ($('groupColumn').contains(e.target)) inShelves = true;
      if ($('channelColumn').contains(e.target)) { inShelves = false; alignShelf(); }
    }
    wheelAt = Date.now(); idleAt = wheelAt; if (menu || carried) menuKey(e.deltaY > 0 ? 'down' : 'up'); else move(e.deltaY > 0 ? 1 : -1); });
  // The names follow the finger; a press that hardly moves is a choice
  var drag = null, dragged = 0;
  $('names').addEventListener('touchstart', function (e) { drag = carried ? null : { y: e.touches[0].clientY, from: menu ? menuAt : inShelves ? shelfAt : at, to: null }; dragged = 0; });
  $('names').addEventListener('touchmove', function (e) {
    if (!drag) return; e.preventDefault(); idleAt = Date.now();
    dragged = e.touches[0].clientY - drag.y;
    var n = menu ? menu.choices.length : inShelves ? shelves().length : list.length;
    drag.to = Math.max(0, Math.min(n - 1, drag.from - Math.round(dragged / gap() * 1.4)));
    names(drag.to);
  }, { passive: false });
  $('names').addEventListener('touchend', function (e) {
    var d = drag; drag = null;
    if (!d || d.to === null || Math.abs(dragged) < 10) return;
    e.preventDefault();
    if (menu) { menuAt = d.to; show(); } else if (inShelves) { shelfAt = d.to; show(); } else if (d.to !== at) { var side = d.to > at ? 1 : -1; at = d.to; tune(list[at], side, true); }
  });
  $('touch').addEventListener('mousemove', function () { if (mode === 'cinema') cinema.wake(); });
  var swipe = null;
  $('touch').addEventListener('touchstart', function (e) { swipe = e.touches[0].clientY; });
  $('touch').addEventListener('touchend', function (e) { var d = swipe - e.changedTouches[0].clientY; if (mode !== 'hello' && mode !== 'cinema' && !tall && Math.abs(d) > innerHeight * .15) { e.preventDefault(); zap(d > 0 ? 1 : -1); } });

  // ---- the names beside the silk

  var pool = {};
  function look() { return O.look || (tall ? 'details' : 'names'); }
  function isDetailed() { return look() === 'details' && !inShelves; }
  function gap() { var g = innerHeight * (isDetailed() ? 112 : 84) / 1080; return touch ? Math.max(isDetailed() ? 56 : 44, g) : g; }
  // One line of the detailed list: number, name and what is on
  function line(el, c) {
    var p = on(c), now = p ? p.title : c.group, mark = c.number + '|' + c.name + '|' + now;
    if (el.mark === mark) return; el.mark = mark; el.innerHTML = '';
    var b = document.createElement('b'), s = document.createElement('span'), m = document.createElement('small');
    b.textContent = c.number; s.textContent = c.name; m.textContent = now; if (now) s.appendChild(m); el.appendChild(b); el.appendChild(s);
  }
  function names(middle) {
    var all = menu ? menu.choices.map(function (m) { return { title: m.label }; }) : inShelves ? shelves() : list, h = $('stage').clientHeight, u = h / 1080, detailed = !menu && isDetailed(), step = menu ? Math.max(touch ? 44 : 0, innerHeight * 84 / 1080) : gap(), used = {}, reach = Math.ceil(h / 2 / step) + 1, prefix = menu ? 'm' : inShelves ? 's' : detailed ? 'd' : 'c';
    for (var i = Math.max(0, middle - reach); i <= Math.min(all.length - 1, middle + reach); i++) {
      var id = prefix + i, el = pool[id], d = i - middle, text = all[i].title || all[i].name;
      used[id] = 1;
      if (!el) { el = pool[id] = document.createElement('div'); el.className = detailed ? 'name detail' : 'name'; el.setAttribute('role', 'option'); el.i = i; el.addEventListener('click', picked); $('names').appendChild(el); }
      if (detailed) line(el, all[i]); else if (el.textContent !== text) el.textContent = text;
      var chosen = d === 0, scale = chosen ? Math.max(.62, Math.min(1, 10.5 / text.length)) : touch ? Math.max(.51, 17 / (74 * rem / 10)) : .51;
      if (detailed) { scale = 1; el.classList[chosen ? 'add' : 'remove']('at'); } else el.style.width = (43 / scale) + 'rem';
      var place = 'translateY(' + Math.round(534 * u + d * step + (detailed ? 0 : d < 0 ? -28 : d > 0 ? 38 : 0) * u) + 'px) scale(' + scale + ')';
      el.style.webkitTransform = place; el.style.transform = place;
      el.style.opacity = chosen ? 1 : Math.max(.3, .8 - .09 * (Math.abs(d) - 1));
      el.setAttribute('aria-selected', chosen);
    }
    for (var k in pool) if (!used[k]) { $('names').removeChild(pool[k]); delete pool[k]; }
    $('mark').style.opacity = all.length && !detailed ? 1 : 0;
  }
  function picked() { heard(); idleAt = Date.now(); choose(this.i); }

  // ---- words

  var hours = function (t) { return new Date(t).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit', timeZone: O.zone || undefined }); };
  function hourNow() { return O.zone ? parseInt(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', hour12: false, timeZone: O.zone }), 10) % 24 : new Date().getHours(); }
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
    var box = $('rows');
    if (menu) {
      // The choices stand where the channels were, under a line that leads back
      var all = document.createDocumentFragment();
      [choice('‹  ' + menu.title, closeMenu)].concat(menu.choices).forEach(function (m, i) {
        var b = document.createElement('button'), s = document.createElement('span');
        b.className = 'row' + (i ? '' : ' chosen'); b.style.top = i * 52 + 'px'; b.style.height = '52px'; s.textContent = m.label; b.appendChild(s);
        b.addEventListener('click', function () { if (swallow) { swallow = false; return; } if (i) runChoice(i - 1); else closeMenu(); });
        all.appendChild(b);
      });
      shownRows = 'menu';
      $('space').innerHTML = ''; $('space').style.height = (menu.choices.length + 1) * 52 + 'px'; $('space').appendChild(all);
      return;
    }
    var detailed = look() === 'details', high = detailed ? 64 : 52, from = Math.max(0, Math.floor(box.scrollTop / high) - 6), to = Math.min(list.length, from + Math.ceil(box.clientHeight / high) + 12), mark = from + ':' + to;
    if (!force && mark === shownRows) return;
    shownRows = mark;
    var part = document.createDocumentFragment();
    for (var i = from; i < to; i++) {
      var c = list[i], b = document.createElement('button'), n = document.createElement('b'), s = document.createElement('span'), m = document.createElement('small'), p = on(c);
      b.className = 'row' + (playing && keyOf(playing) === keyOf(c) ? ' chosen' : ''); b.style.top = i * high + 'px'; b.style.height = high + 'px'; b.i = i;
      n.textContent = c.number; s.textContent = c.name; m.textContent = p ? p.title : c.group; if (detailed) s.appendChild(m); b.appendChild(n); b.appendChild(s);
      b.addEventListener('click', rowPicked); part.appendChild(b);
    }
    $('space').innerHTML = ''; $('space').style.height = list.length * high + 'px'; $('space').appendChild(part);
  }
  function rowPicked() { heard(); if (swallow) { swallow = false; return; } var d = this.i >= at ? 1 : -1; at = this.i; tune(list[at], d, true); }
  $('rows').addEventListener('scroll', function () { rows(); });
  $('search').addEventListener('input', function () { query = this.value; filter(playing && keyOf(playing)); $('rows').scrollTop = 0; });
  $('opensources').addEventListener('click', function () { go('sources'); });
  $('opensettings').addEventListener('click', function () { go('settings'); });
  function chips() {
    var box = $('chips'); box.innerHTML = '';
    shelves().forEach(function (s) {
      if (s.kind === 'src' || s.kind === 'set') return;
      var b = document.createElement('button'); b.className = 'pill' + (s.kind === shelf.kind && s.name === shelf.name ? ' chosen' : ''); b.textContent = s.title;
      if (s.kind === 'folder') holdable(b, function () { shelfMenu(s.name); return true; });
      b.addEventListener('click', function () { if (swallow) { swallow = false; return; } menu = null; if (s.kind === 'film' || s.kind === 'show') return go('cinema', s.kind === 'film' ? 'f' : 's'); shelf = s; filter(playing && keyOf(playing)); $('rows').scrollTop = 0; }); box.appendChild(b);
    });
  }

  function flag(id, yes) { var el = $(id); if (yes) el.classList.add('on'); else el.classList.remove('on'); }
  var chipMark = '';
  // Keep the focused category independent of the decoder. Only visible rows need DOM nodes.
  function liveRows(box, items, focus, categories) {
    var first = Math.max(0, Math.min(focus - 4, items.length - 9)), end = Math.min(items.length, first + 9);
    var active = categories === inShelves;
    for (var i = first; i < end; i++) {
      var item = items[i], el = box.children[i - first];
      if (!el) {
        el = document.createElement('button');
        el.innerHTML = '<b></b><span></span><small></small>';
        el.tabIndex = -1; el.setAttribute('role','option'); el.className = 'liveRow';
        el.onclick = livePick; box.appendChild(el);
      }
      el.i = i; el.categories = categories;
      var selected = i === focus, airing = !categories && playing && keyOf(playing) === keyOf(item);
      var count = item.kind === 'group' ? totals[item.name] : item.kind === 'all' ? channels.length : item.kind === 'fav' ? book.keys.length : item.kind === 'recent' ? recent.length : '';
      var title = categories ? item.title : item.name;
      var programme = !categories && look() === 'details' && on(item);
      el.className = 'liveRow' + (selected && active ? ' focused' : '') + (selected && categories ? ' marked' : '') + (airing ? ' airing' : '');
      el.setAttribute('aria-selected', selected && active);
      el.style.opacity = Math.max(.58, 1 - .075 * Math.max(0, Math.abs(i - focus) - 2));
      el.children[0].textContent = categories ? '' : item.number;
      el.children[1].textContent = title;
      if (programme && programme.title) {
        var sub = document.createElement('em'); sub.textContent = programme.title; el.children[1].appendChild(sub);
      }
      el.children[2].textContent = categories ? count : (isMine(keyOf(item)) ? '★ ' : '') + (airing ? '▸' : '');
    }
    while (box.children.length > end - first) box.removeChild(box.lastChild);
  }
  function livePick() {
    heard(); idleAt = Date.now();
    if (swallow) { swallow = false; return; }
    if (carried) { carried = ''; return show(); }
    inShelves = this.categories;
    if (!inShelves) alignShelf();
    choose(this.i);
  }
  holdable($('liveDesk'), function (el) {
    var row = holder(el, 'liveRow');
    if (!row || menu || carried) return false;
    if (row.categories) {
      var s = shelves()[row.i]; if (!s || s.kind !== 'folder') return false;
      inShelves = true; shelfAt = row.i; shelfMenu(s.name);
    } else {
      inShelves = false; alignShelf(); at = row.i; channelMenu(list[at]);
    }
    return true;
  });
  function liveDesk() {
    var all = shelves();
    shelfAt = Math.min(all.length - 1, shelfAt);
    $('liveHeading').textContent = TR ? 'Canlı TV' : 'Live TV';
    $('liveCount').textContent = channels.length + ' ' + T.channels;
    $('groupTitle').textContent = TR ? 'KATEGORİLER' : 'CATEGORIES';
    $('channelTitle').textContent = TR ? 'KANALLAR' : 'CHANNELS';
    $('livePosition').textContent = list.length ? (at + 1) + ' / ' + list.length : '';
    $('liveHelp').textContent = carried ? T.hintcarry : inShelves ? (TR ? '↑ ↓   Gezin       OK   Aç       →   Seç' : '↑ ↓   Browse       OK   Open       →   Select') : (TR ? '←   Kategoriler       OK   Tam ekran       OK basılı   Seçenekler' : '←   Categories       OK   Full screen       Hold OK   Options');
    liveRows($('liveGroups'), all, shelfAt, true);
    liveRows($('liveChannels'), list, at, false);
  }
  function show() {
    var isList = mode === 'list' && !tall, c = playing || list[at], now = new Date(), h = hourNow();
    body.classList[isList ? 'add' : 'remove']('list'); body.classList[tall ? 'add' : 'remove']('tall'); body.classList[small ? 'add' : 'remove']('small'); body.classList[touch ? 'add' : 'remove']('touch'); body.classList[mode === 'cinema' ? 'add' : 'remove']('cinema');
    flag('hello', mode === 'hello' && !tall); flag('browse', isList && (!wide() || menu)); flag('info', isList && !!c && (wide() || !inShelves) && !menu); body.classList[carried ? 'add' : 'remove']('carry'); flag('panel', panel && state !== 'failed' && !!playing && (mode === 'full' || (tall && mode !== 'cinema'))); flag('clock', isList || (mode === 'full' && panel));
    $('greeting').textContent = T.hello[h < 5 ? 0 : h < 12 ? 1 : h < 18 ? 2 : 3]; $('bigclock').textContent = $('clock').textContent = hours(now);
    $('date').textContent = now.toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', timeZone: O.zone || undefined });
  $('shelf').textContent = menu ? menu.title : inShelves ? (TR ? 'Kanal kategorileri' : 'Channel categories') : shelfTitle(); $('shelf').style.display = ''; if (inShelves && touch && !menu) $('shelf').textContent = T.back;
    $('hint').textContent = menu ? T.hintmenu : carried ? T.hintcarry : inShelves ? T.hintgroups : (hasFilms() ? T.hintfilms : T.hint) + T.hinthold;
    var split = isList && wide();
    body.classList[split ? 'add' : 'remove']('split');
    body.classList[split && !menu ? 'add' : 'remove']('liveDesk');
    if (split && !menu) liveDesk();
    else if (isList && !drag) names(menu ? menuAt : inShelves ? shelfAt : at);
    var line = 1;
    if (c) {
      if (isList) {
        fill($('info'), c);
        if (split && playing && state === 'playing') {
          var labelNode = $('info').querySelector('.label');
          labelNode.textContent = '●  ' + (video.paused ? T.paused : T.live) + '    ' + labelNode.textContent;
        }
      }
      if (tall) fill($('now'), c);
      var p = fill($('panel'), c); if (p) line = (Date.now() - p.from) / (p.to - p.from);
    }
    f.uLine = 112 + 1696 * Math.max(.01, Math.min(1, line));
    $('panel').querySelector('.live').textContent = video.paused && playing ? T.paused : T.live;
    var bs = $('buttons').children, starred = playing && isMine(keyOf(playing)), label = [health.name, T.list, starred ? T.unstar : T.star, T.prev, video.paused ? T.play : T.pause, T.next];
    for (var i = 0; i < bs.length; i++) { bs[i].classList[i === button && !touch ? 'add' : 'remove']('at'); bs[i].setAttribute('aria-label', label[i]); }
    bs[2].classList[starred ? 'add' : 'remove']('starred'); $('nowstar').classList[starred ? 'add' : 'remove']('starred'); $('nowstar').setAttribute('aria-label', label[2]);
    $('buttonname').textContent = touch ? '' : label[button];
    $('pausepath').setAttribute('d', video.paused ? 'M8.500 6v12l9.500-6z' : 'M9 6.500v11M15 6.500v11');
    if (tall) { var mark = shelfTitle() + groups.join('|').length + book.folders.join('|') + (recent.length > 0) + hasFilms(); if (mark !== chipMark) { chipMark = mark; chips(); } $('now').style.display = c ? '' : 'none'; rows(true); }
    words();
  }
  function words() {
    var s = $('status'), text = '', help = '';
    if (mode === 'sources' || mode === 'settings' || (mode === 'hello' && !tall)) text = '';
    else if (mode === 'cinema') { var w = cinema.status(); text = w === 'failed' ? T.filmfailed : w ? T.filmloading : mustTap && cinema.playing() ? T.unmute : ''; if (w === 'failed') help = location.protocol === 'https:' && /^http:/i.test(cinema.url()) ? T.filmweb : T.filmhelp; }
    else if (state === 'failed') { text = T.failed; help = location.protocol === 'https:' && playing && /^http:/i.test(playing.url) ? T.failedweb : touch ? T.failedtouch : mode === 'full' ? T.failedwhy : T.failedhelp; }
    else if (!list.length && ready && shelf.kind === 'fav') text = T.nofav;
    else if (!list.length && ready && shelf.kind === 'folder') { text = T.nofolder; help = T.nofolderhelp; }
    else if (!channels.length && ready && has()) { text = T.allhidden; help = T.allhiddenhelp; }
    else if (state === 'loading' && waited > 1.5) text = T.loading;
    else if (mustTap && hasPicture) text = T.unmute;
    var all = text + help; if (s.shown !== all) { s.shown = all; if (text) { s.textContent = text; if (help) { var m = document.createElement('small'); m.textContent = help; s.appendChild(m); } } }
    flag('status', !!text);
    $('why').hidden = !(state === 'failed' && (mode === 'list' || mode === 'full') && !health.isOpen());
  }

  // ---- sources

  var kind = 'link', busy = false;
  function openSources() {
    $('sources').hidden = false; $('srctitle').textContent = T.addsrc; $('add').textContent = T.add; $('leave').textContent = T.back; $('leave').hidden = !has(); message(location.protocol === 'https:' ? T.webnote : window.MolaHome && isTv ? T.homenote.replace('#', MolaHome.page) : ''); $('sample').textContent = T.sample; $('sample').hidden = !window.Sample || sources.length > 0;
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
    bring(s, file).catch(function () { /* said already */ });
  }
  function bring(s, file) {
    busy = true; message(T.adding);
    var text = file ? new Promise(function (done, fail) { var r = new FileReader(); r.onload = function () { s.text = r.result; done(); }; r.onerror = fail; r.readAsText(file); }) : new Promise(function (done) { done(); });
    return text.then(function () { return Lists.load(s); }).then(function (r) {
      busy = false; delete s.text; sources.push(s); take(s, r);
      message(s.name + ' ' + T.ready + ' · ' + summary(s)); fields(); have(); $('leave').hidden = false;
      if (!playing) tune(list[at], 1, true);
      setTimeout(function () { if (mode === 'sources') go('list'); }, 1400);
      return s.name + ' · ' + summary(s);
    }).catch(function (e) { busy = false; message(T.e[e.kind] || T.e.unreachable, true); throw e; });
  }
  // Sent from the phone by way of the computer at home
  function sent(s, tell) {
    var n = { id: 's' + Date.now(), kind: s.kind === 'account' ? 'account' : 'link', url: Lists.clean(s.url) };
    if (!n.url) return tell(T.e.address, true);
    if (busy) return tell(T.adding, true);
    if (n.kind === 'account') { n.user = String(s.user || ''); n.password = String(s.password || ''); }
    n.name = String(s.name || '').slice(0, 60) || n.url.replace(/^https?:\/\/(?:[^\/@]*@)?([^\/:?#]+).*$/i, '$1');
    if (mode !== 'sources') go('sources');
    bring(n).then(function (w) { tell(w); }, function (e) { tell(T.e[e.kind] || T.e.unreachable, true); });
  }
  // The site brings a few made-up channels along; the packages for televisions do not
  function sample() {
    var s = { id: 'ornek', kind: 'file', sample: 1, name: Sample.name };
    sources.push(s); take(s, Lists.parse(Sample.list().replace(/\.mp4\s*$/gm, '.mp4#canli'))); guide[s.id] = sampleGuide();
  }
  $('sample').addEventListener('click', function () { sample(); go('list'); tune(list[at], 1, true); });
  $('add').addEventListener('click', add);
  function leaveSources() { go(sourcesFrom === 'settings' ? 'settings' : 'list'); }
  $('leave').addEventListener('click', leaveSources);
  function summary(s) {
    var words = [(s.count || 0) + ' ' + T.channels];
    if (s.films) words.push(s.films + ' ' + T.film); if (s.shows) words.push(s.shows + ' ' + T.serie);
    if (news[s.id]) words.push(news[s.id] === 'loading' ? T.filmscoming : T.filmsfailed.split('.')[0]);
    return words.join(' · ');
  }
  function have() {
    var box = $('have'); box.innerHTML = '';
    sources.forEach(function (s) {
      var row = document.createElement('div'), b = document.createElement('b'), n = document.createElement('small'), del = document.createElement('button'), again = document.createElement('button');
      b.textContent = s.name; n.textContent = summary(s); b.appendChild(n); row.appendChild(b);
      again.className = del.className = 'pill'; again.textContent = T.refresh; del.textContent = T.del;
      if (s.kind !== 'file') row.appendChild(again);
      row.appendChild(del); box.appendChild(row);
      again.addEventListener('click', function () { message(T.adding); Lists.load(s).then(function (r) { take(s, r); message(s.name + ' ' + T.ready); have(); }).catch(function (e) { message(T.e[e.kind] || T.e.unreachable, true); }); });
      del.addEventListener('click', function () {
        if (del.textContent !== T.sure) { del.textContent = T.sure; del.className = 'pill alert'; return; }
        sources.splice(sources.indexOf(s), 1); delete loaded[s.id]; delete news[s.id]; keep('sources', sources); stored('readwrite', function (o) { return o.delete(s.id); });
        if (playing && playing.source === s.id) halt();
        collect(); have(); $('leave').hidden = !has(); if (!playing && list.length) tune(list[at], 1, true); if (!touch) focusables()[0].focus();
      });
    });
  }
  function focusables() { return Array.prototype.filter.call($('sources').querySelectorAll('button,' + (isTv ? '.field' : 'input')), function (e) { return !e.hidden && e.offsetParent !== null; }); }
  function sourceKey(k, e, typing) {
    var all = focusables(), here = typing && isTv ? e.target.parentNode : document.activeElement, i = all.indexOf(here);
    if (k === 'back') { e.preventDefault(); if (typing && isTv) return here.focus(); if (has() || sourcesFrom === 'settings') leaveSources(); else quit(); return; }
    if (k === 'ok') { if (typing) { e.preventDefault(); if (isTv) here.focus(); else (all[i + 1] || here).focus(); } else if (here && here.className === 'field') { e.preventDefault(); here.querySelector('input').focus(); } return; }
    if (typing && isTv && (k === 'left' || k === 'right')) return;
    var row = function (x) { return Math.round(x.getBoundingClientRect().top); }, n = i;
    if (k === 'left' || k === 'right') { n = i + (k === 'right' ? 1 : -1); if (!all[n] || i < 0 || row(all[n]) !== row(all[i])) return; }
    else { var s = k === 'down' ? 1 : -1; n = i + s; while (all[n] && i >= 0 && row(all[n]) === row(all[i])) n += s; }
    if (all[n]) { e.preventDefault(); all[n].focus(); if (all[n].scrollIntoView) all[n].scrollIntoView(false); }
  }

  // ---- the silk

  var f = { uWide: 0, uT: 0, uGust: 0, uShift: 1250, uFast: [1, 0, 0], uSlow: [1, 0, 0], uIntro: 0, uPanel: 0, uLine: 1808, uPlay: 0, uCover: 1, uReveal: 0, uSide: 1, uFoot: 0 };
  var gust = 0, cover = 1, reveal = 0, intro = 0, silk = null, last = 0, idle = false, slow = 0, frames = -30, rem = 10, seconds = 0;
  var smooth = function (v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, out = function (v) { v = 1 - Math.max(0, Math.min(1, v)); return 1 - v * v * v; };
  function step(now) {
    requestAnimationFrame(step);
    var took = now - last, dt = Math.min(.05, Math.max(0, took / 1000)); last = now;
    if (now - seconds > 1000) { seconds = now; tick(); }
    var shape = mode === 'hello' ? 0 : mode === 'sources' || mode === 'settings' ? 1 : mode === 'full' || tall ? (hasPicture || tall && state === 'failed' ? 2 : 0) : 1;
    if (tall && !hasPicture) shape = 0;
    var follow = function (v, to, k) { return to + (v - to) * Math.exp(-dt * k); };
    f.uT += dt; gust = follow(gust, 0, 2.2); f.uGust = gust; intro = Math.min(1, intro + dt / 2.2); f.uIntro = out(intro * 1.3); waited += dt;
    for (var i = 0; i < 3; i++) { f.uFast[i] = follow(f.uFast[i], i === shape ? 1 : 0, 5.2); f.uSlow[i] = follow(f.uSlow[i], i === shape ? 1 : 0, 2.9); }
    f.uWide = follow(f.uWide, mode === 'list' && wide() ? 1 : 0, 7);
    f.uShift = follow(f.uShift, [1250, -230, -1420][shape], 3.3);
    f.uPanel = follow(f.uPanel, shape === 2 && panel && !tall && f.uSlow[2] > .8 ? 1 : 0, 6);
    f.uFoot = Math.max(smooth(f.uFast[1]), f.uPanel); f.uPlay = smooth(f.uFast[2]);
    if (cover < 1) cover = Math.min(1, cover + dt / .4); else if (hasPicture) reveal = Math.min(1, reveal + dt / .65); else if (reveal > 0) { cover = 0; reveal = 0; }
    f.uCover = smooth(cover); f.uReveal = smooth(reveal);
    // Nothing to draw over a full picture: leave the processor to the video
    var still = shape === 2 && f.uPanel < .004 && f.uSlow[2] > .995 && reveal >= 1;
    if (still) { f.uFast = [0, 0, 1]; f.uSlow = [0, 0, 1]; f.uPanel = f.uFoot = 0; }
    if (silk && !(still && idle) && mode !== 'sources' && mode !== 'settings' && mode !== 'cinema') {
      silk.draw(f);
      // A TV that does not keep up gets fewer threads, for good
      if (took < 400 && ++frames > 0) { slow += took; if (frames === 60) { if (slow / 60 > 26 && silk.lower()) keep('level', silk.level()); frames = slow = 0; } }
    }
    idle = still;
  }
  function tick() {
    var now = Date.now();
    health.tick();
    if (panel && now > panelUntil && !video.paused) { panel = false; show(); }
    else if (mode === 'hello' && ready && f.uT > 2.6) begin();
    else if (new Date().getSeconds() === 0) show();
    if (mode === 'cinema') cinema.tick(); else if (state === 'playing' && playing && playing !== noted) { if (!noting || noting.c !== playing) noting = { c: playing, from: now }; else if (now - noting.from > 8000) note(playing); }
    words();
  }

  // Channels that were watched for a few seconds; the newest first
  var noted = null, noting = null;
  function note(c) { var k = keyOf(c), i = recent.indexOf(k); noted = c; if (!recent.length && mode === "list" && shelves()[shelfAt] && !/^(all|fav|folder)$/.test(shelves()[shelfAt].kind)) shelfAt++; if (i >= 0) recent.splice(i, 1); recent.unshift(k); recent = recent.slice(0, 30); keep('recent', recent); chipMark = ''; if (mode !== 'settings') show(); }

  function measure() {
    var w = innerWidth, h = innerHeight;
    if (document.activeElement && document.activeElement.tagName === 'INPUT' && touch && w === measure.w) return; // only the keyboard came up
    measure.w = w; tall = h > w; small = Math.min(w, h) < 600; rem = Math.min(w / 192, h / 108);
    document.documentElement.style.fontSize = rem + 'px'; cinema.resize(); show();
  }

  // ---- begin

  var health = window.makeHealth({ video: video, tr: TR, touch: touch, playing: function () { return mode !== 'cinema' && playing ? { state: state, url: playing.url } : null; } });
  $('why').addEventListener('click', function () { heard(); health.open(); words(); });

  var cinema = window.makeCinema({
    T: T, $: $, video: video, touch: touch, keep: keep, titles: titles, start: start, show: show,
    clock: function () { return hours(new Date()); },
    size: function () { return { rem: rem, small: small, tall: tall }; },
    account: function (id) { return (loaded[id] || {}).account; },
    news: function () { var all = sources.map(function (s) { return news[s.id]; }); return all.indexOf('loading') >= 0 ? 'loading' : all.indexOf('failed') >= 0 ? 'failed' : ''; },
    leave: function () { if (channels.length) go('list'); else if (isTv) quit(); else go('sources'); },
    settings: function () { go('settings'); }, next: function () { return O.next !== false; }, cueChosen: function () { cueChosen = true; },
  });

  // ---- keeping the lists fresh

  function isDue(s) {
    var days = O.refresh === undefined ? 1 : +O.refresh, r = loaded[s.id];
    if (s.kind === 'file') return false;
    if (!r || (r.account && !r.titles) || !r.titles) return true;
    return days >= 0 && Date.now() - (s.updated || 0) >= days * 86400000;
  }
  function refreshDue(isBack) {
    if (!ready) return;
    sources.forEach(function (s) {
      if (s.kind === 'file' || (isBack && (!isDue(s) || Date.now() - (s.updated || 0) < 1800000))) return;
      if (!isDue(s)) return fetchGuide(s.id, loaded[s.id].guide);
      Lists.load(s).then(function (r) { take(s, r); if (!playing && list.length && mode !== 'cinema') tune(list[at], 1, true); }).catch(function () { if (loaded[s.id]) fetchGuide(s.id, loaded[s.id].guide); });
    });
  }
  function updateAll(done) {
    var all = sources.filter(function (s) { return s.kind !== 'file'; }), failed = [];
    all.reduce(function (before, s) { return before.then(function () { return Lists.load(s).then(function (r) { take(s, r); }).catch(function () { failed.push(s.name); }); }); }, Promise.resolve()).then(function () { done(all.length, failed); });
  }

  var settings = window.makeSettings({
    $: $, T: T, options: O, keep: keep, turkish: TR, touch: touch, version: VERSION, groups: groupsOf, updateAll: updateAll, look: look,
    sources: function () { return sources; }, openSources: function () { go('sources'); },
    leave: function () { go(cameFrom === 'cinema' ? 'cinema' : has() ? 'list' : 'sources'); },
    isOpen: function () { return unlocked; }, setOpen: function (yes) { unlocked = yes; drop(); },
    recent: function () { return recent.length; }, seen: function (k) { return cinema.count(k); },
    clear: function (which) { if (which !== 'live') return cinema.clear(which); recent = []; noted = playing; keep('recent', recent); try { localStorage.removeItem('mola.last'); } catch (e) { /* nothing was kept */ } collect(); },
    changed: function (key) {
      chipMark = '';
      if (key === 'shown' || key === 'sort' || key === 'hidden' || key === 'locked' || key === 'hideAdult' || key === 'lockAdult') drop();
      else if (key === 'format') { if (playing && state !== 'off') { tries = 0; form = 0; open(); } }
      else if (key === 'shift') { guide = {}; sources.forEach(function (s) { if (s.sample && window.Sample) guide[s.id] = sampleGuide(); else if (loaded[s.id]) fetchGuide(s.id, loaded[s.id].guide); }); }
      else if (/^cue/.test(key)) { cueStyle(); if (key === 'cues') { cueChosen = false; autoCue(); } }
      show();
    },
    styleCue: function (el) { var c = cueLook(); el.style.color = c.color; el.style.background = c.back; el.style.fontSize = (small ? c.size * 3.6 : c.size * innerHeight / 100) + 'px'; el.style.textShadow = c.shadow; },
  });

  $('search').placeholder = T.search; $('search').setAttribute('aria-label', T.search); $('opensources').setAttribute('aria-label', T.src); $('opensettings').setAttribute('aria-label', T.setname);
  try { silk = window.makeSilk($('silk'), Math.max(keep('level') || 0, isTv || touch ? 1 : 0)); } catch (e) { if (window.console) console.error(e); }
  if (!silk) body.classList.add('noSilk');
  window.addEventListener('resize', measure); measure(); requestAnimationFrame(step);
  // The stored lists first, so that the picture is there at once; fresh ones follow
  Promise.all(sources.map(function (s) { return stored('readonly', function (o) { return o.get(s.id); }).then(function (r) { if (r) loaded[s.id] = r.titles || r.account || accountOf(s) ? r : Lists.again(r); }); })).then(function () {
    if (window.Sample && !sources.length && /[?&]ornek/.test(location.search)) sample();
    collect(); ready = true; if (tall && has()) go('list'); else if (tall) go('sources');
    if (list.length && mode !== 'cinema') tune(list[at], 1, true);
    sources.forEach(function (s) { if (s.sample && window.Sample) guide[s.id] = sampleGuide(); });
    // Back where the language was changed
    var goOn = keep('goon'); if (goOn) { keep('goon', ''); go('settings', goOn); }
    refreshDue(); show();
    if (window.MolaHome) MolaHome.start({ isTv: isTv, bring: sent });
  });
})();
