// Reads channel lists, accounts and programme guides. Plain ES5: televisions from 2016 run this as it is.
(function () {
  'use strict';
  var MAX = 30000;

  function problem(kind) { var e = new Error(kind); e.kind = kind; return e; }

  // ---- addresses

  // Adds what people leave out when they type an address, or returns '' if it cannot be one
  function clean(text) {
    var t = String(text || '').trim().replace(/\/+$/, '');
    if (!t || /\s/.test(t)) return '';
    if (t.indexOf('://') < 0) t = 'http://' + t;
    var m = /^(https?):\/\/(?:[^\/?#@]*@)?([^\/?#:]+)/i.exec(t);
    return m && (m[2].indexOf('.') > 0 || m[2] === 'localhost') ? t : '';
  }

  function hostOf(url) { var m = /^https?:\/\/(?:[^\/?#@]*@)?([^\/?#:]+)/i.exec(url || ''); return m ? m[1].toLowerCase() : ''; }

  // Many providers hand out their account as a list address; the account way also has a guide
  function accountIn(link) {
    var m = /^(https?:\/\/[^?#]*)\/get\.php\?(.*)$/i.exec(link.trim());
    if (!m) return null;
    var q = {};
    m[2].split('&').forEach(function (part) {
      var at = part.indexOf('=');
      if (at > 0) try { q[part.slice(0, at)] = decodeURIComponent(part.slice(at + 1).replace(/\+/g, ' ')); } catch (e) { /* not one of ours */ }
    });
    return q.username && q.password ? { server: m[1], user: q.username, password: q.password } : null;
  }

  // ---- reading over the network

  function read(url, limit, packed) {
    return new Promise(function (done, fail) {
      // A page that was itself loaded safely may not ask for unsafe addresses
      if (location.protocol === 'https:' && /^http:/i.test(url)) return fail(problem('mixed'));
      var x = new XMLHttpRequest(), tooLarge = false;
      // At home a computer fetches what a server does not hand to a browser. The address may hold a password, so it goes in the body.
      var home = !!window.MolaHome && hostOf(url) !== location.hostname;
      try { x.open(home ? 'POST' : 'GET', home ? '/al' : url); } catch (e) { return fail(problem('address')); }
      if (home) x.setRequestHeader('X-Mola', '1');
      x.timeout = 45000;
      if (packed) x.responseType = 'arraybuffer';
      if (limit) x.onprogress = function (e) { if (e.loaded > limit) { tooLarge = true; x.abort(); } };
      x.onabort = function () { fail(problem(tooLarge ? 'large' : 'unreachable')); };
      x.ontimeout = function () { fail(problem('unreachable')); };
      // The browser does not tell a dead address from one that refuses web pages
      x.onerror = function () { fail(problem(!home && /^https?:$/.test(location.protocol) && hostOf(url) !== location.hostname ? 'blocked' : 'unreachable')); };
      x.onload = function () {
        if (x.status === 401 || x.status === 403) return fail(problem('refused'));
        if (x.status === 404 || x.status === 410) return fail(problem('missing'));
        if (x.status && (x.status < 200 || x.status > 299)) return fail(problem('unreachable'));
        var type = x.getResponseHeader('Content-Type') || '';
        var came = home ? (x.getResponseHeader('X-Host') || '').toLowerCase() : hostOf(x.responseURL);
        if (came && came !== hostOf(url) && /^text\/html/i.test(type)) return fail(problem('diverted'));
        done(packed ? x.response : x.responseText);
      };
      x.send(home ? url : null);
    });
  }

  // ---- M3U

  function attribute(line, key) {
    var at = line.toLowerCase().indexOf(key + '="');
    if (at < 0) return '';
    var from = at + key.length + 2, to = line.indexOf('"', from);
    return to < 0 ? '' : line.slice(from, to);
  }

  // The name follows the first comma outside the quotes; it may contain commas itself
  function titleOf(line) {
    var quoted = false;
    for (var i = 0; i < line.length; i++) {
      var c = line.charAt(i);
      if (c === '"') quoted = !quoted; else if (c === ',' && !quoted) return line.slice(i + 1).trim();
    }
    return line.lastIndexOf(',') < 0 ? '' : line.slice(line.lastIndexOf(',') + 1).trim();
  }

  // ---- films and series

  var PLAIN = { 'ı': 'i', 'İ': 'i', 'I': 'i', 'î': 'i', 'ş': 's', 'Ş': 's', 'ç': 'c', 'Ç': 'c', 'ğ': 'g', 'Ğ': 'g', 'ö': 'o', 'Ö': 'o', 'ô': 'o', 'ü': 'u', 'Ü': 'u', 'û': 'u', 'â': 'a', 'Â': 'a', 'á': 'a', 'à': 'a', 'ä': 'a', 'é': 'e', 'è': 'e', 'ê': 'e', 'É': 'e' };
  // "İstanbul", "istanbul" and "ISTANBUL" are the same to someone who searches
  function fold(text) { return String(text).replace(/[^\x00-\x7f]|I/g, function (c) { return PLAIN[c] || c; }).toLowerCase().replace(/[\s!-\/:-@\[-`{-~]+/g, ' ').trim(); }

  function set(words) { var o = {}; words.split(' ').forEach(function (w) { o[w] = 1; }); return o; }
  var SERIES = set('dizi diziler dizileri series serie serien shows sezon sezonlar'), FILMS = set('film filmler filmleri films filme sinema cinema movie movies kino');
  var PLURAL = set('filmler filmleri diziler dizileri'), LIVE = set('canli live kanal kanallar kanallari channel channels ulusal radyo radio');
  var CHANNEL = set('canli live kanal kanallar kanallari channel channels ulusal radyo radio tv hd fhd uhd sd hevc sinema cinema movies filmbox');
  var TYPES = { movie: 'f', movies: 'f', film: 'f', vod: 'f', video: 'f', series: 's', serie: 's', tvshow: 's', tvshows: 's', episode: 's', dizi: 's', live: 'c', channel: 'c', tv: 'c' };
  var FILE = /\.(mkv|mp4|avi|mov|m4v|webm|wmv|mpg|mpeg|flv|divx)$/i, PART = 'b[öo]l[üu]m';
  var EPISODES = [/\bs(\d{1,2})[ ._-]*(?:ep?|b)[ .]*(\d{1,4})(?!\d)/i, /(?:^|[^\dx])(\d{1,2})x(\d{1,3})(?![\dx])/i, new RegExp('(\\d{1,2})\\.? *sezon[ ,._-]*(\\d{1,4})\\.? *' + PART, 'i'),
    new RegExp('sezon *(\\d{1,2})[ ,._-]*' + PART + ' *(\\d{1,4})', 'i'), /\b(?:season|staffel|saison|temporada) *(\d{1,2})[ ,._-]*(?:episode|folge|épisode|episodio|ep\.?) *(\d{1,4})/i];
  // Without a season; only where series are, for "2. Bölüm" may also be the second part of a film
  var LONE = [new RegExp('(\\d{1,4})\\.? *' + PART, 'i'), new RegExp('(?:' + PART + '|\\bepisode|\\bfolge|\\bep\\.?|\\be) *(\\d{1,4})(?!\\d)', 'i')];
  var MOST = 60000;

  function any(words, of) { return words.some(function (w) { return of[w] === 1; }); }
  function trim(t) { return t.replace(/^[\s\-._:,|–]+|[\s\-._:,|–]+$/g, ''); }

  function numbers(name, isSeries) {
    if (!/\d/.test(name)) return null;
    // Capitals of Turkish letters do not match by themselves
    var plain = name.replace(/Ö/g, 'ö').replace(/Ü/g, 'ü'), all = isSeries ? EPISODES.concat(LONE) : EPISODES;
    for (var i = 0; i < all.length; i++) {
      var m = all[i].exec(plain);
      if (m) return { show: trim(name.slice(0, m.index)), season: m[2] ? +m[1] : 1, number: +(m[2] || m[1]), rest: trim(name.slice(m.index + m[0].length)) };
    }
    return null;
  }

  // "Kum Yolu (2019)" is a name and a year
  function split(name) { var m = /^(.+?)[ ._-]*[(\[]((?:19|20)\d{2})[)\]] *$/.exec(name); return m ? [m[1], m[2]] : [name, '']; }

  // Collects the films and episodes of a list. Lists mark them in many ways, while channels for films must stay channels.
  function library() {
    var films = [], shows = {}, order = [], groups = {}, count = 0;
    return {
      take: function (name, group, url, poster, type) {
        var place = groups[group] || (groups[group] = fold(group).split(' ')), said = TYPES[String(type || '').toLowerCase()];
        var mark = url.indexOf('/series/') >= 0 ? 's' : url.indexOf('/movie/') >= 0 ? 'f' : url.indexOf('/live/') >= 0 ? 'c' : url.indexOf('/vod/') >= 0 || FILE.test(url.split('?')[0]) ? 'f' : '';
        var isSeries = mark === 's' || said === 's' || any(place, SERIES), found = numbers(name, isSeries), yes;
        if (mark === 'c' || (said === 'c' && !mark)) yes = false;
        else if (mark || said || place.indexOf('vod') >= 0) yes = true;
        else if (any(place, LIVE) || /(^|\D)(24 ?[x\/] ?7|7 ?[x\/] ?24)(?!\d)/i.test(name)) yes = false;
        else if (found) yes = true;
        else if (/[(\[](19|20)\d{2}[)\]]|. (19\d{2}|20[0-3]\d) *$/.test(name)) yes = isSeries || any(place, FILMS);
        else yes = any(place, PLURAL) && !any(fold(name).split(' '), CHANNEL);
        if (!yes) return false;
        if (count++ > 2 * MOST) return true;
        if (!found && (mark === 's' || said === 's')) found = { show: name, season: 1, number: 0, rest: '' };
        if (found) {
          var show = found.show || group || name, key = show.toLowerCase(), s = shows['s/' + key], part = split(show);
          if (!s) { s = shows['s/' + key] = { k: 's', key: 's/' + key, name: part[0], year: part[1], group: group, poster: poster, eps: [] }; order.push(s); }
          s.eps.push({ s: found.season, n: found.number || s.eps.length + 1, name: found.rest, url: url });
        } else if (films.length < MOST) { var f = split(name); films.push({ k: 'f', key: 'f/' + name, name: f[0], year: f[1], group: group, poster: poster, url: url }); }
        return true;
      },
      build: function () {
        order.forEach(function (s) { s.eps.sort(function (a, b) { return a.s - b.s || a.n - b.n; }); });
        return films.concat(order);
      },
    };
  }

  function picture(url) { return /^https?:\/\//i.test(url || '') ? url.trim() : ''; }

  function parse(text) {
    var out = [], guide = '', name = '', group = '', id = '', logo = '', type = '', isList = false, seen = 0, from = 0, films = library();
    while (from < text.length) {
      var end = text.indexOf('\n', from);
      if (end < 0) end = text.length;
      var line = text.slice(from, end).replace(/^[\s\uFEFF]+|\s+$/g, '');
      from = end + 1;
      if (!line) continue;
      if (!isList && ++seen > 200) break;
      if (line.indexOf('#EXTM3U') === 0) {
        isList = true;
        guide = (attribute(line, 'url-tvg') || attribute(line, 'x-tvg-url')).split(',')[0].trim();
      } else if (line.indexOf('#EXTINF') === 0) {
        isList = true;
        name = titleOf(line) || attribute(line, 'tvg-name');
        group = attribute(line, 'group-title').split(';')[0].trim();
        id = attribute(line, 'tvg-id').trim();
        logo = picture(attribute(line, 'tvg-logo')); type = attribute(line, 'tvg-type') || attribute(line, ' type');
      } else if (line.indexOf('#EXTGRP:') === 0) {
        if (!group) group = line.slice(8).trim();
      } else if (line.charAt(0) !== '#' && isList) {
        var url = line.split('|')[0];
        if (/^https?:\/\//i.test(url)) {
          name = name || url.split('?')[0].replace(/\/+$/, '').split('/').pop();
          if (!films.take(name, group, url, logo, type) && out.length < MAX) out.push({ name: name, group: group, url: url, id: id });
        }
        name = group = id = logo = type = '';
      }
    }
    if (!isList) throw problem('notalist');
    films = films.build();
    if (!out.length && !films.length) throw problem('empty');
    return { channels: out, titles: films, guide: guide };
  }

  // ---- accounts

  function json(url) {
    return read(url).then(function (t) { try { return JSON.parse(t); } catch (e) { throw problem('notalist'); } });
  }

  function login(a) { return 'username=' + encodeURIComponent(a.user) + '&password=' + encodeURIComponent(a.password); }

  function account(a) {
    var api = a.server + '/player_api.php?' + login(a), formats = [], expires = 0, groups = {};
    return json(api).then(function (r) {
      var info = r && r.user_info;
      if (!info || String(info.auth) !== '1') throw problem('account');
      expires = (parseInt(info.exp_date, 10) || 0) * 1000;
      formats = info.allowed_output_formats || [];
      return json(api + '&action=get_live_categories').then(items).catch(function () { return []; });
    }).then(function (r) {
      r.forEach(function (c) { groups[c.category_id] = String(c.category_name || ''); });
      return json(api + '&action=get_live_streams').then(items);
    }).then(function (r) {
      var ending = !formats.length || formats.indexOf('m3u8') >= 0 ? 'm3u8' : 'ts', out = [];
      r.slice(0, MAX).forEach(function (s) {
        if (s.stream_id) out.push({
          name: String(s.name || '').trim(), group: groups[s.category_id] || '', id: String(s.epg_channel_id || ''), stream: String(s.stream_id),
          url: a.server + '/live/' + encodeURIComponent(a.user) + '/' + encodeURIComponent(a.password) + '/' + s.stream_id + '.' + ending,
        });
      });
      return { channels: out, guide: a.server + '/xmltv.php?' + login(a), expires: expires, account: a };
    });
  }

  // Every object of a list. Some servers number the list instead; words, or the answer to the login, mean that they do not know what they were asked
  function items(r) {
    if (!r || r === true) return [];
    if (typeof r !== 'object' || r.user_info) throw problem('notalist');
    return (Array.isArray(r) ? r : Object.keys(r).map(function (k) { return r[k]; })).filter(function (x) { return x && typeof x === 'object'; });
  }

  // The films and series of an account. What fails for films does not cost the series, and what is too much at once is asked for in parts
  function films(a) {
    var api = a.server + '/player_api.php?' + login(a) + '&action=', way = encodeURIComponent(a.user) + '/' + encodeURIComponent(a.password) + '/', why = null;
    function some(film, groups, query) {
      return json(api + (film ? 'get_vod_streams' : 'get_series') + query).then(items).then(function (all) {
        return all.slice(0, MOST).map(function (v) {
          var id = v.stream_id || v.series_id, name = split(String(v.name || v.title || '').trim()), rating = parseFloat(v.rating);
          return !id ? null : {
            k: film ? 'f' : 's', key: (film ? 'f/' : 's/') + id, id: String(id), name: name[0], group: groups[v.category_id] || '', poster: picture(v.stream_icon || v.cover),
            year: /^\d{4}/.test(v.year || v.releaseDate || '') ? String(v.year || v.releaseDate).slice(0, 4) : name[1], genre: String(v.genre || ''), minutes: Math.floor((Number(v.duration_secs) || 0) / 60),
            added: Math.max(Number(v.added) || 0, Number(v.last_modified) || 0), rating: rating > 0 ? rating.toFixed(1) : '',
            url: film ? a.server + '/movie/' + way + id + '.' + (v.container_extension || 'mp4') : '',
          };
        }).filter(Boolean);
      });
    }
    function all(film) {
      var groups = {}, ids = [];
      return json(api + (film ? 'get_vod_categories' : 'get_series_categories')).then(items).catch(function () { return []; }).then(function (r) {
        r.forEach(function (c) { groups[c.category_id] = String(c.category_name || '').trim(); ids.push(c.category_id); });
        return some(film, groups, '');
      }).catch(function (e) {
        var out = [], failed = 0;
        why = ids.length ? null : e;
        return ids.reduce(function (before, id) {
          return before.then(function () {
            return failed === 3 ? null : some(film, groups, '&category_id=' + encodeURIComponent(id)).then(function (r) { failed = 0; out = out.concat(r); }, function (x) { failed++; why = x; });
          });
        }, Promise.resolve()).then(function () { return out; });
      });
    }
    return all(true).then(function (f) { return all(false).then(function (s) { return f.concat(s); }); }).then(function (found) {
      if (found.length) return found;
      // Some servers know nothing but the list
      return read(a.server + '/get.php?' + login(a) + '&type=m3u_plus&output=ts', 60e6).then(parse).then(function (r) { return r.titles; }, function () { if (why) throw why; return []; });
    });
  }

  // The story, and the episodes of a series, which only come when asked for
  function details(a, title) {
    var film = title.k === 'f', way = encodeURIComponent(a.user) + '/' + encodeURIComponent(a.password) + '/';
    return json(a.server + '/player_api.php?' + login(a) + '&action=' + (film ? 'get_vod_info&vod_id=' : 'get_series_info&series_id=') + encodeURIComponent(title.id)).then(function (r) {
      var info = r && r.info || {}, eps = [], seasons = r && r.episodes || {};
      Object.keys(seasons).forEach(function (s, i) {
        (Array.isArray(seasons[s]) ? seasons[s] : []).forEach(function (e) {
          var season = +e.season || (Array.isArray(seasons) ? i + 1 : +s || 1);
          if (e.id) eps.push({ s: season, n: +e.episode_num || 0, name: String(e.title || '').replace(/.*\bS\d{1,2} ?E\d{1,4}\b[ .:-]*/i, '').trim(), url: a.server + '/series/' + way + e.id + '.' + (e.container_extension || 'mp4') });
        });
      });
      eps.sort(function (x, y) { return x.s - y.s || x.n - y.n; });
      return { plot: String(info.plot || info.description || '').trim(), genre: String(info.genre || ''), minutes: Math.floor((+info.duration_secs || 0) / 60), eps: eps };
    });
  }

  // Lists that an older version stored still have their films among the channels
  function again(r) {
    var films = library();
    r.channels = r.channels.filter(function (c) { return !films.take(c.name, c.group, c.url, '', ''); });
    r.titles = films.build();
    return r;
  }

  // A source is { kind: 'link' | 'account' | 'file', url, user, password, text }
  function load(s) {
    if (s.kind === 'file') return new Promise(function (done) { done(parse(s.text)); });
    var a = s.kind === 'account' ? { server: s.url, user: s.user, password: s.password } : accountIn(s.url);
    var plain = function () { return read(s.kind === 'account' ? s.url + '/get.php?' + login(a) + '&type=m3u_plus&output=ts' : s.url).then(parse); };
    if (!a) return plain();
    return account(a).then(function (r) { if (!r.channels.length) throw problem('empty'); return r; }).catch(function (e) { if (e.kind === 'account') throw e; return plain().catch(function () { throw e; }); });
  }

  // ---- the guide

  // 20261231190000 +0300
  function time(t) {
    var m = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)?\s*([+-])?(\d\d)?(\d\d)?/.exec(t || '');
    if (!m) return 0;
    var shift = m[7] ? (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +(m[9] || 0)) * 60000 : 0;
    return Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) - shift;
  }

  function plain(t) {
    return t.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
      .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(+n); }).replace(/&amp;/g, '&').trim();
  }

  // Keeps what is on in the next hours, a slice at a time so that the picture never stops
  function guide(url, wanted, done, shift) {
    if (!url) return;
    var packed = /\.gz($|\?)/i.test(url);
    // Older sets cannot unpack; the list then goes without a guide
    if (packed && !window.DecompressionStream) return;
    read(url, packed ? 5e6 : 25e6, packed).then(function (r) {
      if (!packed) return r;
      var head = new Uint8Array(r, 0, 2);
      // Some servers name it .gz and send it unpacked
      return new Response(head[0] === 31 && head[1] === 139 ? new Response(r).body.pipeThrough(new DecompressionStream('gzip')) : r).text();
    }).then(function (text) {
      var out = {}, now = Date.now(), next = /<programme\b([^>]*)>([\s\S]*?)<\/programme>/g;
      (function slice() {
        for (var i = 0; i < 1500; i++) {
          var m = next.exec(text);
          if (!m) { for (var k in out) out[k].sort(function (a, b) { return a.from - b.from; }); return done(out); }
          var id = plain((/channel="([^"]*)"/.exec(m[1]) || [])[1] || '');
          if (!wanted[id]) continue;
          var from = time((/start="([^"]*)"/.exec(m[1]) || [])[1]), to = time((/stop="([^"]*)"/.exec(m[1]) || [])[1]);
          from += shift || 0; to += shift || 0; if (to < now || from > now + 12 * 3600000) continue;
          (out[id] = out[id] || []).push({ from: from, to: to, title: plain((/<title[^>]*>([\s\S]*?)<\/title>/.exec(m[2]) || [])[1] || '') });
        }
        setTimeout(slice, 16);
      })();
    }).catch(function () { /* a list works without its guide */ });
  }

  window.Lists = { clean: clean, accountIn: accountIn, parse: parse, load: load, guide: guide, time: time, films: films, details: details, again: again, fold: fold };
})();
