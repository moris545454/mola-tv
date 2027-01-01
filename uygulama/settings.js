// The settings: lists and categories, parental control, player, subtitles, history, look and updates.
window.makeSettings = function (app) {
  'use strict';
  var $ = app.$, O = app.options, keep = app.keep, TR = app.turkish;
  var T = TR ? {
    settings: 'Ayarlar', on: 'Açık', off: 'Kapalı', auto: 'Otomatik',
    sources: 'Yayın kaynakları', sourcesAbout: 'Liste ekle, yenile ya da sil.',
    lists: 'Listeler ve kategoriler', listsAbout: 'Hangi listenin ve hangi kategorilerin görüneceğini seç.',
    shown: 'Gösterilen liste', shownAbout: 'Birden çok listen varsa yalnızca birini gösterebilirsin.', allLists: 'Tüm listeler',
    sort: 'Kanal sıralaması', sortAbout: 'Kanal numaraları da bu sıraya göre verilir.', sorts: { '': 'Listedeki sıra', up: 'A\'dan Z\'ye', down: 'Z\'den A\'ya' },
    hidelive: 'Canlı kategorileri gizle', hidefilms: 'Film kategorilerini gizle', hideseries: 'Dizi kategorilerini gizle', hideAbout: 'Gizlenen kategoriler listelerde ve aramada görünmez.',
    hideAdult: 'Yetişkin kategorilerini otomatik gizle', lockAdult: 'Yetişkin kategorilerini otomatik kilitle', adultAbout: 'Adult, 18+, XXX, Erotik gibi adları canlı TV, film ve dizilerde eşleştirir.',
    noneHidden: 'Gizlenen yok', someHidden: ' gizli', hidden: 'Gizli', visible: 'Görünüyor', hideAll: 'Tümünü gizle', showAll: 'Tümünü göster', inside: ' yayın var', none: 'Kategori yok',
    refresh: 'Otomatik yenileme', refreshAbout: 'Listeler bu aralıkla kendiliğinden yeniden alınır.', days: { 0: 'Her açılışta', 1: 'Her gün', 3: '3 günde bir', 7: 'Haftada bir' },
    parents: 'Ebeveyn kontrolü', parentsAbout: 'Seçtiğin kategoriler PIN girilmeden görünmez.', pinChoose: 'PIN belirle', pinAbout: '4 haneli bir PIN seç. Unutursan uygulamanın verilerini silmen gerekir.',
    locklive: 'Kanal kategorilerini kilitle', lockfilms: 'Film kategorilerini kilitle', lockseries: 'Dizi kategorilerini kilitle', lockAbout: 'Kilitlenenler PIN girilene kadar hiçbir yerde görünmez.',
    noneLocked: 'Kilitli yok', someLocked: ' kilitli', locked: 'Kilitli', free: 'Açık', unlock: 'Kilitlileri şimdi göster', unlockAbout: 'Uygulamadan çıkınca yeniden kilitlenir.',
    pinChange: 'PIN\'i değiştir', pinOff: 'Ebeveyn kontrolünü kapat', pinOffAbout: 'PIN silinir, kilitlediklerin yeniden görünür.', pinEnter: 'PIN\'i gir', pinNew: 'Yeni PIN', pinAgain: 'PIN\'i bir kez daha gir', pinWrong: 'PIN doğru değil.', pinDiffers: 'İki PIN aynı değil. Yeniden dene.', erase: 'Sil', digits: ' hane girildi',
    player: 'Oynatıcı', playerAbout: 'Yayın biçimi, açılış ve sıradaki bölüm.', format: 'Canlı yayın biçimi', formatAbout: 'Kanallar donuyorsa diğer biçimi dene. Hesapla eklenen listelerde geçerlidir.', formats: { '': 'Otomatik', m3u8: 'HLS (m3u8)', ts: 'MPEG-TS (ts)' },
    starts: 'Açılışta son kanalı aç', startsAbout: 'Mola TV tam ekranda son izlediğin kanalla başlar.', next: 'Sıradaki bölümü oynat', nextAbout: 'Bir bölüm bitince sıradaki kendiliğinden başlar.',
    subs: 'Altyazı', subsAbout: 'Altyazının boyutu, rengi ve arka planı.', subsAuto: 'Altyazıyı kendiliğinden aç', subsAutoAbout: 'Yayında altyazı varsa açılır, varsa önce senin dilin seçilir.',
    size: 'Yazı boyutu', sizes: { small: 'Küçük', '': 'Normal', large: 'Büyük', huge: 'Çok büyük' }, color: 'Yazı rengi', colors: { '': 'Beyaz', yellow: 'Sarı', green: 'Yeşil', blue: 'Mavi' }, back: 'Arka plan', backs: { none: 'Yok', '': 'Yarı saydam', full: 'Siyah' }, sample: 'Altyazın böyle görünür',
    history: 'Geçmişi temizle', historyAbout: 'İzlediğin kanalları, filmleri ve dizileri unuttur.', clearlive: 'Kanal geçmişini temizle', clearliveAbout: 'Son izlenenler listesi boşalır.', clearfilms: 'Film geçmişini temizle', clearfilmsAbout: 'Filmlerde kaldığın yerler silinir.', clearseries: 'Dizi geçmişini temizle', clearseriesAbout: 'Dizilerde kaldığın bölümler silinir.', sure: 'Emin misin?', empty: 'Geçmiş boş.',
    look: 'Görünüm, dil ve saat', lookAbout: 'Dil, kanal düzeni ve saat dilimi.', language: 'Dil', asDevice: 'Cihazla aynı', layout: 'Kanal düzeni', layoutAbout: 'Kanal listesinin nasıl görüneceğini seç.', layouts: { names: 'Yalnızca isimler', details: 'Ayrıntılı liste' },
    zone: 'Saat dilimi', zoneAbout: 'Saat ve yayın akışı bu dilime göre gösterilir.', shift: 'Yayın akışını kaydır', shiftAbout: 'Programlar yanlış saatte görünüyorsa akışı ileri ya da geri al.', noShift: 'Kaydırma yok', hours: ' saat',
    update: 'Şimdi güncelle', updateAbout: 'Listelerini güncelle, yeni sürüm var mı bak.', updateLists: 'Listeleri güncelle', updateListsAbout: 'Kanallar, filmler, diziler ve yayın akışı yeniden alınır.', updating: 'Listeler alınıyor…', updated: 'Listeler güncellendi', updateFailed: 'Bazı listeler alınamadı: ', noLists: 'Güncellenecek liste yok',
    version: 'Yeni sürümü denetle', checking: 'Denetleniyor…', newest: 'En yeni sürümü kullanıyorsun.', found: ' sürümü çıktı. Mola TV sitesinden indirip kurabilirsin.', foundWeb: ' sürümü çıktı. Sayfayı yenileyince açılır.', checkFailed: 'Denetlenemedi. İnternet bağlantına bak.',
    zones: { 'Europe/Istanbul': 'İstanbul', 'Europe/London': 'Londra', 'Europe/Lisbon': 'Lizbon', 'Europe/Berlin': 'Berlin', 'Europe/Paris': 'Paris', 'Europe/Amsterdam': 'Amsterdam', 'Europe/Athens': 'Atina', 'Europe/Kiev': 'Kiev', 'Europe/Moscow': 'Moskova', 'Asia/Baku': 'Bakü', 'Asia/Dubai': 'Dubai', 'Asia/Riyadh': 'Riyad', 'Asia/Tashkent': 'Taşkent', 'Asia/Almaty': 'Almatı', 'America/New_York': 'New York', 'America/Chicago': 'Chicago', 'America/Los_Angeles': 'Los Angeles', 'Australia/Sydney': 'Sidney' },
  } : {
    settings: 'Settings', on: 'On', off: 'Off', auto: 'Automatic',
    sources: 'Sources', sourcesAbout: 'Add, refresh or delete lists.',
    lists: 'Lists and categories', listsAbout: 'Choose which list and which categories are shown.',
    shown: 'Shown list', shownAbout: 'With more than one list, you can show only one of them.', allLists: 'All lists',
    sort: 'Channel order', sortAbout: 'The channel numbers follow this order too.', sorts: { '': 'As in the list', up: 'A to Z', down: 'Z to A' },
    hidelive: 'Hide live categories', hidefilms: 'Hide film categories', hideseries: 'Hide series categories', hideAbout: 'Hidden categories do not show in lists or search.',
    hideAdult: 'Automatically hide adult categories', lockAdult: 'Automatically lock adult categories', adultAbout: 'Matches names such as Adult, 18+, XXX and Erotik across live TV, films and series.',
    noneHidden: 'None hidden', someHidden: ' hidden', hidden: 'Hidden', visible: 'Shown', hideAll: 'Hide all', showAll: 'Show all', inside: ' entries', none: 'No categories',
    refresh: 'Automatic refresh', refreshAbout: 'Lists are fetched again by themselves this often.', days: { 0: 'At every start', 1: 'Every day', 3: 'Every 3 days', 7: 'Every week' },
    parents: 'Parental control', parentsAbout: 'The categories you choose stay hidden without the PIN.', pinChoose: 'Set a PIN', pinAbout: 'Choose a PIN of 4 digits. If you forget it, you have to delete the data of the app.',
    locklive: 'Lock channel categories', lockfilms: 'Lock film categories', lockseries: 'Lock series categories', lockAbout: 'Locked ones show nowhere until the PIN is entered.',
    noneLocked: 'None locked', someLocked: ' locked', locked: 'Locked', free: 'Open', unlock: 'Show locked ones now', unlockAbout: 'They lock again when you leave the app.',
    pinChange: 'Change the PIN', pinOff: 'Turn parental control off', pinOffAbout: 'The PIN is deleted and what you locked shows again.', pinEnter: 'Enter the PIN', pinNew: 'New PIN', pinAgain: 'Enter the PIN once more', pinWrong: 'The PIN is not right.', pinDiffers: 'The two PINs differ. Try again.', erase: 'Delete', digits: ' digits entered',
    player: 'Player', playerAbout: 'Stream format, start and next episode.', format: 'Live stream format', formatAbout: 'If channels stop, try the other format. Works for lists added with an account.', formats: { '': 'Automatic', m3u8: 'HLS (m3u8)', ts: 'MPEG-TS (ts)' },
    starts: 'Start with the last channel', startsAbout: 'Mola TV starts full screen with the channel you watched last.', next: 'Play the next episode', nextAbout: 'When an episode ends, the next one starts by itself.',
    subs: 'Subtitles', subsAbout: 'Size, color and background of subtitles.', subsAuto: 'Turn subtitles on by themselves', subsAutoAbout: 'They show if the stream has any, in your language first.',
    size: 'Text size', sizes: { small: 'Small', '': 'Normal', large: 'Large', huge: 'Very large' }, color: 'Text color', colors: { '': 'White', yellow: 'Yellow', green: 'Green', blue: 'Blue' }, back: 'Background', backs: { none: 'None', '': 'Translucent', full: 'Black' }, sample: 'Your subtitles look like this',
    history: 'Clear history', historyAbout: 'Forget the channels, films and series you watched.', clearlive: 'Clear channel history', clearliveAbout: 'The list of recent channels is emptied.', clearfilms: 'Clear film history', clearfilmsAbout: 'Where you stopped in films is forgotten.', clearseries: 'Clear series history', clearseriesAbout: 'Where you stopped in series is forgotten.', sure: 'Are you sure?', empty: 'The history is empty.',
    look: 'Look, language and time', lookAbout: 'Language, channel layout and time zone.', language: 'Language', asDevice: 'Same as the device', layout: 'Channel layout', layoutAbout: 'Choose how the channel list looks.', layouts: { names: 'Names only', details: 'Detailed list' },
    zone: 'Time zone', zoneAbout: 'The clock and the guide follow this zone.', shift: 'Move the guide', shiftAbout: 'If programmes show at the wrong time, move the guide forward or back.', noShift: 'Not moved', hours: ' h',
    update: 'Update now', updateAbout: 'Update your lists and look for a new version.', updateLists: 'Update the lists', updateListsAbout: 'Channels, films, series and the guide are fetched again.', updating: 'Getting the lists…', updated: 'The lists are up to date', updateFailed: 'Some lists did not load: ', noLists: 'There is no list to update',
    version: 'Look for a new version', checking: 'Looking…', newest: 'You have the newest version.', found: ' is out. Download it from the Mola TV site and install it.', foundWeb: ' is out. Reload the page to open it.', checkFailed: 'Could not look. Check your internet connection.',
    zones: { 'Europe/Istanbul': 'Istanbul', 'Europe/London': 'London', 'Europe/Lisbon': 'Lisbon', 'Europe/Berlin': 'Berlin', 'Europe/Paris': 'Paris', 'Europe/Amsterdam': 'Amsterdam', 'Europe/Athens': 'Athens', 'Europe/Kiev': 'Kyiv', 'Europe/Moscow': 'Moscow', 'Asia/Baku': 'Baku', 'Asia/Dubai': 'Dubai', 'Asia/Riyadh': 'Riyadh', 'Asia/Tashkent': 'Tashkent', 'Asia/Almaty': 'Almaty', 'America/New_York': 'New York', 'America/Chicago': 'Chicago', 'America/Los_Angeles': 'Los Angeles', 'Australia/Sydney': 'Sydney' },
  };
  var PARENT = { lists: 'root', parents: 'root', player: 'root', subs: 'root', history: 'root', look: 'root', update: 'root', shown: 'lists', sort: 'lists', hidelive: 'lists', hidefilms: 'lists', hideseries: 'lists', refresh: 'lists', locklive: 'parents', lockfilms: 'parents', lockseries: 'parents', format: 'player', size: 'subs', color: 'subs', back: 'subs', language: 'look', layout: 'look', zone: 'look', shift: 'look' };
  var MARKS = { live: 'l/', films: 'f/', series: 's/' }, COLORS = { '': '#ffffff', yellow: '#ffe45c', green: '#8df0a4', blue: '#9fd0ff' };
  var page = 'root', places = {}, pad = null, trusted = false, sure = '', note = '', versionNote = '', items = [];

  function save() { keep('options', O); }
  function el(tag, name, text) { var e = document.createElement(tag); if (name) e.className = name; if (text !== undefined) e.textContent = text; return e; }

  // The PIN is kept as a number that does not show it. It keeps children out, not someone with tools
  function hash(pin, salt) { var h = 2166136261, s = salt + '/' + pin; for (var n = 0; n < 2000; n++) for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i) + n; h = Math.imul ? Math.imul(h, 16777619) : (h * 403 + ((h & 255) << 24)) | 0; } return salt + '/' + (h >>> 0); }
  function isPin(pin) { return !!O.pin && hash(pin, O.pin.split('/')[0]) === O.pin; }

  // ---- what stands on a page: { name, value, about, chosen, color, act }

  function door(to, value, about, act) { return { name: T[to], value: value || '', about: about || '', act: act || function () { go(to); } }; }
  function flip(key, name, about, normal) { var is = O[key] === undefined ? !!normal : O[key]; return { name: name, value: is ? T.on : T.off, about: about, act: function () { O[key] = !is; save(); app.changed(key); draw(); } }; }
  function pick(key, values, about, after) {
    return Object.keys(values).map(function (v) {
      return { name: values[v], about: about || '', chosen: String(O[key] === undefined ? '' : O[key]) === v, color: key === 'cueColor' ? COLORS[v] : '', act: function () {
        var was = O[key]; if (v) O[key] = v; else delete O[key]; save();
        go(PARENT[page]); if (was !== O[key]) { app.changed(key); if (after) after(); draw(); }
      } };
    });
  }
  function countOf(kind, table) { var n = 0; app.groups(MARKS[kind], true).forEach(function (g) { if ((table || {})[MARKS[kind] + g.name]) n++; }); return n; }
  function hiddenIn(kind) { var n = 0; app.groups(MARKS[kind], trusted).forEach(function (g) { if ((O.hidden || {})[MARKS[kind] + g.name]) n++; }); return n ? n + T.someHidden : T.noneHidden; }
  function lockedIn(kind) { var n = countOf(kind, O.locked); return n ? n + T.someLocked : T.noneLocked; }

  function hiding(kind) {
    var mark = MARKS[kind], all = app.groups(mark, trusted), table = O.hidden || (O.hidden = {}), some = all.some(function (g) { return table[mark + g.name]; });
    if (!all.length) return [{ name: T.none, about: '', act: function () {} }];
    return [{ name: some ? T.showAll : T.hideAll, about: T.hideAbout, act: function () { all.forEach(function (g) { if (some) delete table[mark + g.name]; else table[mark + g.name] = 1; }); save(); app.changed('hidden'); draw(); } }].concat(all.map(function (g) {
      var is = table[mark + g.name];
      return { name: g.title, value: is ? T.hidden : T.visible, about: g.count + T.inside, act: function () { if (is) delete table[mark + g.name]; else table[mark + g.name] = 1; save(); app.changed('hidden'); draw(); } };
    }));
  }
  function locking(kind) {
    var mark = MARKS[kind], table = O.locked || (O.locked = {}), all = app.groups(mark, true);
    if (!all.length) return [{ name: T.none, about: '', act: function () {} }];
    return all.map(function (g) {
      var is = table[mark + g.name];
      return { name: g.title, value: is ? T.locked : T.free, about: g.count + T.inside, act: function () { if (is) delete table[mark + g.name]; else table[mark + g.name] = 1; save(); app.changed('locked'); draw(); } };
    });
  }
  function forget(id, count, act) {
    return { name: sure === id ? T.sure : T[id], value: String(count), about: count ? T[id + 'About'] : T.empty, act: function () {
      if (!count) return; if (sure !== id) { sure = id; return draw(); }
      sure = ''; act(); draw();
    } };
  }
  function shiftName(h) { return h ? (h > 0 ? '+' : '−') + Math.abs(h) + T.hours : T.noShift; }
  function zoneName(z) {
    try { var s = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: z }); return T.zones[z] + ' (' + s + ')'; } catch (e) { return ''; }
  }

  function build() {
    var some = {};
    switch (page) {
      case 'root': return [
        { name: T.sources, value: String(app.sources().length), about: T.sourcesAbout, act: app.openSources },
        door('lists', '', T.listsAbout), door('parents', O.pin ? T.on : T.off, T.parentsAbout, function () { if (!O.pin || trusted) go('parents'); else ask(T.pinEnter, function (p) { if (!isPin(p)) return T.pinWrong; trusted = true; pad = null; go('parents'); }); }),
        door('player', '', T.playerAbout), door('subs', O.cues ? T.on : T.off, T.subsAbout), door('history', '', T.historyAbout), door('look', '', T.lookAbout), door('update', app.version, T.updateAbout),
      ];
      case 'lists':
        var one = app.sources().filter(function (s) { return s.id === O.shown; })[0];
        return [door('shown', one ? one.name : T.allLists, T.shownAbout), door('sort', T.sorts[O.sort || ''], T.sortAbout), door('hidelive', hiddenIn('live'), T.hideAbout), door('hidefilms', hiddenIn('films'), T.hideAbout), door('hideseries', hiddenIn('series'), T.hideAbout), flip('hideAdult', T.hideAdult, T.adultAbout), door('refresh', O.refresh === '-1' ? T.off : T.days[O.refresh || 1], T.refreshAbout)];
      case 'shown': some[''] = T.allLists; app.sources().forEach(function (s) { some[s.id] = s.name; }); return pick('shown', some, T.shownAbout);
      case 'sort': return pick('sort', T.sorts, T.sortAbout);
      case 'hidelive': return hiding('live');
      case 'hidefilms': return hiding('films');
      case 'hideseries': return hiding('series');
      case 'refresh': return [['0', T.days[0]], ['1', T.days[1]], ['3', T.days[3]], ['7', T.days[7]], ['-1', T.off]].map(function (d) { return { name: d[1], about: T.refreshAbout, chosen: (O.refresh || '1') === d[0], act: function () { O.refresh = d[0]; save(); go('lists'); } }; });
      case 'parents': return !O.pin ? [{ name: T.pinChoose, about: T.pinAbout, act: choosePin }] : [
        door('locklive', lockedIn('live'), T.lockAbout), door('lockfilms', lockedIn('films'), T.lockAbout), door('lockseries', lockedIn('series'), T.lockAbout), flip('lockAdult', T.lockAdult, T.adultAbout),
        { name: T.unlock, value: app.isOpen() ? T.on : T.off, about: T.unlockAbout, act: function () { app.setOpen(!app.isOpen()); draw(); } },
        { name: T.pinChange, about: T.pinAbout, act: choosePin }, { name: T.pinOff, about: T.pinOffAbout, act: function () { delete O.pin; save(); app.changed('locked'); places.parents = 0; draw(); } }];
      case 'locklive': return locking('live');
      case 'lockfilms': return locking('films');
      case 'lockseries': return locking('series');
      case 'player': return [door('format', T.formats[O.format || ''], T.formatAbout), flip('starts', T.starts, T.startsAbout), flip('next', T.next, T.nextAbout, true)];
      case 'format': return pick('format', T.formats, T.formatAbout);
      case 'subs': return [flip('cues', T.subsAuto, T.subsAutoAbout), door('size', T.sizes[O.cueSize || '']), door('color', T.colors[O.cueColor || '']), door('back', T.backs[O.cueBack || ''])];
      case 'size': return pick('cueSize', T.sizes);
      case 'color': return pick('cueColor', T.colors);
      case 'back': return pick('cueBack', T.backs);
      case 'history': return [forget('clearlive', app.recent(), function () { app.clear('live'); }), forget('clearfilms', app.seen('f'), function () { app.clear('f'); }), forget('clearseries', app.seen('s'), function () { app.clear('s'); })];
      case 'look': return [door('language', O.language === 'tr' ? 'Türkçe' : O.language === 'en' ? 'English' : T.asDevice), door('layout', T.layouts[app.look()], T.layoutAbout), door('zone', O.zone ? zoneName(O.zone) : T.asDevice, T.zoneAbout), door('shift', shiftName(O.shift | 0), T.shiftAbout)];
      // The words of every part are chosen when it starts, so it starts again
      case 'language': return pick('language', { '': T.asDevice, tr: 'Türkçe', en: 'English' }, '', function () { keep('goon', 'look'); location.reload(); });
      case 'layout': return pick('look', T.layouts, T.layoutAbout).map(function (i) { i.chosen = i.name === T.layouts[app.look()]; return i; });
      case 'zone': some[''] = T.asDevice; Object.keys(T.zones).forEach(function (z) { var n = zoneName(z); if (n) some[z] = n; }); return pick('zone', some, T.zoneAbout);
      case 'shift': return [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5, -6, -7, -8, -9, -10, -11, -12].reverse().map(function (h) { return { name: shiftName(h), about: T.shiftAbout, chosen: (O.shift | 0) === h, act: function () { O.shift = h; save(); go('look'); app.changed('shift'); } }; });
      case 'update': return [{ name: T.updateLists, about: note || T.updateListsAbout, act: updateLists }, { name: T.version, value: app.version, about: versionNote, act: check }];
    }
    return [];
  }

  // ---- updating

  function updateLists() {
    if (note === T.updating) return;
    note = T.updating; draw();
    app.updateAll(function (count, failed) { note = !count ? T.noLists : failed.length ? T.updateFailed + failed.join(', ') : T.updated; if (page === 'update') draw(); });
  }
  function newer(a, b) { a = a.split('.'); b = b.split('.'); for (var i = 0; i < 3; i++) { var d = (+a[i] || 0) - (+b[i] || 0); if (d) return d > 0; } return false; }
  function check() {
    versionNote = T.checking; draw();
    var x = new XMLHttpRequest(), done = function (text) { versionNote = text; if (page === 'update') draw(); };
    x.open('GET', 'https://api.github.com/repos/moris545454/mola-tv/releases/latest'); x.timeout = 15000;
    x.onerror = x.ontimeout = function () { done(T.checkFailed); };
    x.onload = function () { var tag = ''; try { tag = String(JSON.parse(x.responseText).tag_name || '').replace(/^v/, ''); } catch (e) { /* said below */ } done(!/^\d+(\.\d+)+$/.test(tag) ? T.checkFailed : newer(tag, app.version) ? tag + (/^https?:/.test(location.protocol) ? T.foundWeb : T.found) : T.newest); };
    x.send();
  }

  // ---- the PIN

  function ask(title, then) { pad = { title: title, typed: '', wrong: '', then: then }; draw(); }
  function choosePin() {
    ask(T.pinNew, function (first) {
      ask(T.pinAgain, function (second) {
        if (first !== second) { choosePin(); return T.pinDiffers; }
        O.pin = hash(first, Math.floor(Math.random() * 1e9).toString(36)); trusted = true; pad = null; save(); app.changed('locked'); places.parents = 0; go('parents');
      });
    });
  }
  function type(d) {
    if (!pad || pad.typed.length >= 4) return;
    pad.typed += d; pad.wrong = '';
    if (pad.typed.length < 4) return dots();
    var typed = pad.typed, wrong = pad.then(typed);
    if (pad && wrong) { pad.typed = ''; pad.wrong = wrong; dots(); }
  }
  function dots() {
    $('settitle').textContent = pad.title; $('padwrong').textContent = pad.wrong;
    Array.prototype.forEach.call($('dots').children, function (i, n) { i.className = n < pad.typed.length ? 'full' : ''; }); $('dots').setAttribute('aria-label', pad.typed.length + T.digits);
  }
  Array.prototype.forEach.call($('keys').children, function (b) {
    var k = b.getAttribute('data-key');
    b.addEventListener('click', function () { if (k === 'erase') { if (pad) { pad.typed = pad.typed.slice(0, -1); dots(); } } else if (k === 'back') back(); else type(k); });
  });

  // ---- drawing

  function draw() {
    var list = $('setlist'), isPad = !!pad, at = places[page] || 0;
    $('pad').hidden = !isPad; list.hidden = isPad; $('setabout').hidden = true;
    $('cuesample').hidden = isPad || !(page === 'subs' || PARENT[page] === 'subs');
    if (isPad) { dots(); if (!app.touch) $('keys').children[4].focus(); return; }
    items = build(); $('settitle').textContent = page === 'root' ? T.settings : T[page];
    list.innerHTML = '';
    var same = items.length > 1 && items.every(function (i) { return i.about === items[0].about; });
    list.className = same ? 'same' : ''; $('setabout').hidden = !same || !items[0].about;
    items.forEach(function (it, i) {
      var b = el('button', 'setrow' + (it.chosen ? ' chosen' : '')), n = el('b', '', it.name);
      if (it.about) n.appendChild(el('small', '', it.about));
      b.appendChild(n); if (it.value) b.appendChild(el('span', '', it.value));
      if (it.color) { var c = el('i'); c.style.background = it.color; b.appendChild(c); }
      if (it.chosen) b.setAttribute('aria-current', 'true');
      b.addEventListener('focus', function () { places[page] = i; about(); });
      b.addEventListener('click', function () { places[page] = i; it.act(); });
      list.appendChild(b);
    });
    about(); app.styleCue($('cuesample').firstChild); $('cuesample').firstChild.textContent = T.sample;
    if (!app.touch && list.children.length) { var e = list.children[Math.min(at, list.children.length - 1)]; e.focus(); center(e); }
  }
  function about() { var it = items[places[page] || 0]; $('setabout').textContent = it ? it.about : ''; }
  function center(e) { var box = $('setlist'); box.scrollTop = e.offsetTop - box.clientHeight / 2 + e.offsetHeight / 2; }
  function go(next) {
    sure = ''; if (next === 'update') note = versionNote = '';
    page = next; if (PARENT[next] !== 'root' && next !== 'root') places[next] = 0;
    build().some(function (i, n) { if (i.chosen) { places[page] = n; return true; } return false; });
    draw(); if (app.touch) $('settings').scrollTop = 0;
  }
  function back() {
    if (pad) { pad = null; return draw(); }
    if (sure) { sure = ''; return draw(); }
    if (PARENT[page]) return go(PARENT[page]);
    app.leave();
  }
  $('setback').addEventListener('click', back); $('setback').setAttribute('aria-label', app.T.back);
  $('keys').children[9].setAttribute('aria-label', T.erase); $('keys').children[11].setAttribute('aria-label', app.T.back);

  return {
    title: T.settings,
    enter: function (where) { page = 'root'; pad = null; sure = ''; $('settings').hidden = false; go(where || 'root'); },
    exit: function () { pad = null; trusted = false; $('settings').hidden = true; if (document.activeElement) document.activeElement.blur(); },
    key: function (k, e) {
      if (pad && e.keyCode >= 48 && e.keyCode <= 57) { e.preventDefault(); return type(String(e.keyCode - 48)); }
      if (pad && e.keyCode >= 96 && e.keyCode <= 105) { e.preventDefault(); return type(String(e.keyCode - 96)); }
      if (!k) return;
      e.preventDefault();
      if (k === 'back') return back();
      var here = document.activeElement, box = pad ? $('keys') : $('setlist'), all = Array.prototype.slice.call(box.children), i = all.indexOf(here), n;
      if (k === 'ok') { if (i >= 0) here.click(); else if (all[0]) all[0].focus(); return; }
      if (pad) n = k === 'left' ? (i % 3 ? i - 1 : i) : k === 'right' ? (i % 3 < 2 ? i + 1 : i) : k === 'up' ? i - 3 : k === 'down' ? i + 3 : i;
      else if (k === 'left') return back();
      else n = k === 'up' ? i - 1 : k === 'down' ? i + 1 : k === 'plus' ? Math.max(0, i - 7) : k === 'minus' ? Math.min(all.length - 1, i + 7) : i;
      if (i < 0) n = pad ? 4 : places[page] || 0;
      if (all[n]) { all[n].focus(); if (!pad) center(all[n]); }
    },
  };
};
