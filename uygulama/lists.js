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
      try { x.open('GET', url); } catch (e) { return fail(problem('address')); }
      x.timeout = 45000;
      if (packed) x.responseType = 'arraybuffer';
      if (limit) x.onprogress = function (e) { if (e.loaded > limit) { tooLarge = true; x.abort(); } };
      x.onabort = function () { fail(problem(tooLarge ? 'large' : 'unreachable')); };
      x.ontimeout = function () { fail(problem('unreachable')); };
      // The browser does not tell a dead address from one that refuses web pages
      x.onerror = function () { fail(problem(/^https?:$/.test(location.protocol) && hostOf(url) !== location.hostname ? 'blocked' : 'unreachable')); };
      x.onload = function () {
        if (x.status === 401 || x.status === 403) return fail(problem('refused'));
        if (x.status === 404 || x.status === 410) return fail(problem('missing'));
        if (x.status && (x.status < 200 || x.status > 299)) return fail(problem('unreachable'));
        var type = x.getResponseHeader('Content-Type') || '';
        if (x.responseURL && hostOf(x.responseURL) !== hostOf(url) && /^text\/html/i.test(type)) return fail(problem('diverted'));
        done(packed ? x.response : x.responseText);
      };
      x.send();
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

  function isLive(url) { return /^https?:\/\//i.test(url) && url.indexOf('/movie/') < 0 && url.indexOf('/series/') < 0; }

  function parse(text) {
    var out = [], guide = '', name = '', group = '', id = '', isList = false, seen = 0, from = 0;
    while (from < text.length && out.length < MAX) {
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
      } else if (line.indexOf('#EXTGRP:') === 0) {
        if (!group) group = line.slice(8).trim();
      } else if (line.charAt(0) !== '#' && isList) {
        var url = line.split('|')[0];
        if (isLive(url)) out.push({ name: name || url.split('?')[0].replace(/\/+$/, '').split('/').pop(), group: group, url: url, id: id });
        name = group = id = '';
      }
    }
    if (!isList) throw problem('notalist');
    if (!out.length) throw problem('empty');
    return { channels: out, guide: guide };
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
      return json(api + '&action=get_live_categories');
    }).then(function (r) {
      (r || []).forEach(function (c) { groups[c.category_id] = String(c.category_name || ''); });
      return json(api + '&action=get_live_streams');
    }).then(function (r) {
      var ending = !formats.length || formats.indexOf('m3u8') >= 0 ? 'm3u8' : 'ts', out = [];
      (r || []).slice(0, MAX).forEach(function (s) {
        if (s.stream_id) out.push({
          name: String(s.name || '').trim(), group: groups[s.category_id] || '', id: String(s.epg_channel_id || ''), stream: String(s.stream_id),
          url: a.server + '/live/' + encodeURIComponent(a.user) + '/' + encodeURIComponent(a.password) + '/' + s.stream_id + '.' + ending,
        });
      });
      if (!out.length) throw problem('empty');
      return { channels: out, guide: a.server + '/xmltv.php?' + login(a), expires: expires };
    });
  }

  // A source is { kind: 'link' | 'account' | 'file', url, user, password, text }
  function load(s) {
    if (s.kind === 'file') return new Promise(function (done) { done(parse(s.text)); });
    if (s.kind === 'account') return account({ server: s.url, user: s.user, password: s.password });
    var inside = accountIn(s.url), plain = function () { return read(s.url).then(parse); };
    return inside ? account(inside).catch(function (e) { if (e.kind === 'account') throw e; return plain(); }) : plain();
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
  function guide(url, wanted, done) {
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
          if (to < now || from > now + 12 * 3600000) continue;
          (out[id] = out[id] || []).push({ from: from, to: to, title: plain((/<title[^>]*>([\s\S]*?)<\/title>/.exec(m[2]) || [])[1] || '') });
        }
        setTimeout(slice, 16);
      })();
    }).catch(function () { /* a list works without its guide */ });
  }

  window.Lists = { clean: clean, accountIn: accountIn, parse: parse, load: load, guide: guide, time: time };
})();
