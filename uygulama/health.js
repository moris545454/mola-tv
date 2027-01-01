// "Why is it freezing?": one sentence over the broadcast, and the last minute of it as a silk thread. Plain ES5.
(function () {
  'use strict';
  var TEST = 'https://speed.cloudflare.com/__down?bytes=25000000';
  var TR = {
    name: 'Neden donuyor?', again: 'Yeniden ölç', close: 'Kapat', hint: 'OK Yeniden ölç · Geri Kapat',
    data: 'Ölçüm için Cloudflare\'den deneme verisi indirilir (en çok 25 MB).',
    internet: 'İnternet', stream: 'Yayın', ahead: 'Hazırda', stalls: '2 dakikada takılma', measuring: 'Ölçülüyor…', unmeasured: 'Ölçülemedi', seconds: ' sn', needed: 'gereken ', waiting: 'Son bir dakikada hazırda bekleyen saniye',
    smooth: ['Yayın akıcı', 'Şu an bir sorun görünmüyor.'],
    looking: ['Bakılıyor…', 'İnternet hızın ölçülüyor.'],
    opening: ['Yayın açılıyor…', 'Henüz görüntü gelmedi. İnternetin çalışıyor; uzun sürerse kanal ya da sunucusu kapalı olabilir.'],
    offline: ['İnternet bağlantısı yok', 'Wi-Fi\'ı veya kabloyu kontrol et.'],
    blocked: ['Tarayıcı bu yayını açmıyor', 'Yayın http ile geliyor, bu sayfa https. TV veya Android uygulamasında açılır.'],
    silent: ['Bu yayın açılmıyor', 'İnternetin çalışıyor. Kanal kapalı olabilir ya da bu cihaz yayının biçimini açamıyor; başka bir kanal dene.'],
    device: ['Cihaz görüntüyü yetiştiremiyor', 'Görüntü kareleri atlanıyor. Kanalın daha düşük kaliteli bir sürümünü dene.'],
    slow: ['İnternetin bu yayın için yavaş', 'Modeme yaklaş, kablo kullan ya da daha düşük kaliteli bir sürümü seç.'],
    source: ['Sorun büyük olasılıkla yayında', 'İnternetin hızlı, ama bu kanal yeterince hızlı gelmiyor.'],
    unclear: ['Takılıyor, sebebi belli değil', 'İnternet hızın ölçülemedi. Yeniden dene.'],
  };
  var EN = {
    name: 'Why is it freezing?', again: 'Measure again', close: 'Close', hint: 'OK Measure again · Back Close',
    data: 'Measuring downloads up to 25 MB of test data from Cloudflare.',
    internet: 'Internet', stream: 'Broadcast', ahead: 'Ready ahead', stalls: 'Stops in 2 min', measuring: 'Measuring…', unmeasured: 'Not measured', seconds: ' s', needed: 'needed ', waiting: 'Seconds ready ahead during the last minute',
    smooth: ['Playing smoothly', 'Nothing stands in the way right now.'],
    looking: ['Looking…', 'Your internet speed is being measured.'],
    opening: ['Opening the channel…', 'No picture yet. Your internet works; if this goes on, the channel or its server may be down.'],
    offline: ['No internet connection', 'Check the Wi-Fi or the cable.'],
    blocked: ['The browser will not open this', 'The broadcast comes over http and this page is https. The TV or Android app opens it.'],
    silent: ['This broadcast does not open', 'Your internet works. The channel may be down, or this device cannot play its format: try another one.'],
    device: ['This device cannot keep up', 'Pictures are being dropped. Try a lower quality version of the channel.'],
    slow: ['Your internet is too slow for this', 'Move closer to the modem, use a cable, or choose a lower quality version.'],
    source: ['Most likely the broadcast is the problem', 'Your internet is fast, but this channel does not arrive fast enough.'],
    unclear: ['It stands still, cause unclear', 'Your internet speed could not be measured. Try again.'],
  };

  // o: video, tr, touch, playing() -> { state, url } or null
  window.makeHealth = function (o) {
    var T = o.tr ? TR : EN, video = o.video, $ = function (id) { return document.getElementById(id); };
    var open = false, beats = [], stalls = [], drops = [], worked = false, counted = 0, droppedBefore = 0, beatAt = Date.now(), known = false, internet = null, test = null;

    function decoded() { return (video.webkitVideoDecodedByteCount || 0) + (video.webkitAudioDecodedByteCount || 0); }
    function dropped() { var q = video.getVideoPlaybackQuality ? video.getVideoPlaybackQuality() : null; return q ? q.droppedVideoFrames : video.webkitDroppedFrameCount || 0; }
    function ahead() {
      var b = video.buffered, t = video.currentTime;
      for (var i = 0; i < b.length; i++) if (b.start(i) <= t + .5 && b.end(i) > t) return b.end(i) - t;
      return 0;
    }

    // Another channel: nothing that was seen counts for it
    function reset() { beats = []; stalls = []; drops = []; worked = false; counted = decoded(); droppedBefore = dropped(); beatAt = Date.now(); if (open) draw(); }
    function stall() { if (worked) stalls.push(Date.now()); }

    // Once a second
    function tick() {
      var now = Date.now(), p = o.playing(), state = p ? p.state : 'off', took = Math.max(.5, (now - beatAt) / 1000), bytes = decoded(), lost = dropped();
      beatAt = now;
      if (bytes > 0) known = true;
      if (state === 'playing') worked = true;
      if (state !== 'off' && !(state === 'playing' && video.paused)) {
        beats.push({ mbps: Math.max(0, bytes - counted) * 8 / took / 1e6, buffer: ahead(), waiting: state !== 'playing' });
        while (beats.length > 60) beats.shift();
      }
      counted = bytes;
      if (lost > droppedBefore) drops.push({ at: now, n: lost - droppedBefore });
      droppedBefore = lost;
      while (stalls.length && now - stalls[0] > 120000) stalls.shift();
      while (drops.length && now - drops[0].at > 10000) drops.shift();
      if (open) draw();
    }

    function mean(list, key) { var sum = 0; for (var i = 0; i < list.length; i++) sum += list[i][key]; return list.length ? sum / list.length : 0; }

    function reading() {
      var p = o.playing() || { state: 'off', url: '' }, h = video.videoHeight || 0;
      var r = { online: navigator.onLine !== false, failed: p.state === 'failed', waiting: p.state === 'loading' && worked, opening: p.state === 'loading' && !worked, url: p.url, stalls: stalls.length, dropped: 0, buffer: ahead(), stream: known ? mean(beats.slice(-8), 'mbps') : null };
      drops.forEach(function (d) { r.dropped += d.n; });
      // While it runs well, what arrives is what it weighs; the first seconds say nothing about it
      var seen = beats.slice(6).filter(function (b) { return !b.waiting; });
      var weighs = known && seen.length >= 10 && !r.stalls ? mean(seen, 'mbps') : 0;
      r.needed = weighs > .3 ? weighs : h >= 2000 ? 16 : h >= 1000 ? 6 : h >= 700 ? 3.5 : 2;
      return r;
    }

    function cause(r) {
      if (!r.online) return 'offline';
      if (r.failed && location.protocol === 'https:' && /^http:/i.test(r.url)) return 'blocked';
      if (r.failed) return internet === null && test ? 'looking' : internet !== null && internet <= 0 ? 'unclear' : 'silent';
      if (r.dropped >= 40) return 'device';
      if (internet > 0 && internet < r.needed * 1.4) return 'slow';
      if (!(r.waiting || r.opening || r.stalls)) return 'smooth';
      if (test || internet === null) return 'looking';
      if (internet <= 0) return 'unclear';
      return r.opening ? 'opening' : 'source';
    }

    // A few seconds of test data, to see how fast the internet is
    function measure() {
      if (test) return;
      var x = test = new XMLHttpRequest(), from = 0, first = 0, loaded = 0, timer = 0;
      internet = null;
      function done() {
        if (test !== x) return;
        clearTimeout(timer); test = null;
        var took = (Date.now() - from) / 1000;
        internet = from && took > 0 && loaded - first > 10000 ? (loaded - first) * 8 / took / 1e6 : -1;
        // The broadcast ran over the same line meanwhile
        if (internet > 0 && known) internet += mean(beats.slice(-4), 'mbps');
        x.abort();
        if (open) draw();
      }
      x.open('GET', TEST); x.responseType = 'arraybuffer';
      x.onprogress = function (e) { loaded = e.loaded; if (!from) { from = Date.now(); first = e.loaded; clearTimeout(timer); timer = setTimeout(done, 4000); } };
      x.onload = x.onerror = done;
      timer = setTimeout(done, 7000);
      x.send();
      if (open) draw();
    }

    function speed(v) { var t = v < 10 ? v.toFixed(1) : Math.round(v).toString(); return (o.tr ? t.replace('.', ',') : t) + ' Mbit/s'; }

    // The last minute. Where nothing was left to show, the thread turns red.
    function thread(r) {
      var c = $('healththread'), w = c.width = c.clientWidth || 300, h = c.height = c.clientHeight || 100, g = c.getContext('2d');
      var key = known ? 'mbps' : 'buffer', flow = beats.map(function (b, i) { return mean(beats.slice(Math.max(0, i - 4), i + 5), key); });
      var top = Math.max.apply(null, flow.concat([known ? r.needed * 1.7 : 10])), room = h * .8, step = w / 59, thick = Math.max(1, h / 60);
      function x(i) { return w - thick * 2 - (beats.length - 1 - i) * step; }
      function y(i) { return h * .9 - flow[i] / top * room; }
      if (known) { g.fillStyle = 'rgba(247,245,250,.25)'; g.fillRect(0, h * .9 - r.needed / top * room, w, 1); }
      $('healthneed').textContent = known ? T.needed + speed(r.needed) : T.waiting;
      if (beats.length < 2) return;
      g.lineCap = 'round';
      for (var k = -2; k <= 2; k++) {
        g.lineWidth = k ? thick * .6 : thick * 1.6;
        g.globalAlpha = k ? .42 - .08 * Math.abs(k) : 1;
        for (var i = 1; i < beats.length; i++) {
          var sway = k * h * .04 * Math.sin(i * .33 + k * .8), before = k * h * .04 * Math.sin((i - 1) * .33 + k * .8);
          g.strokeStyle = beats[i].waiting ? '#ff6b5e' : k > 0 ? '#f7f5fa' : '#f3bda4';
          g.beginPath(); g.moveTo(x(i - 1), y(i - 1) + before); g.bezierCurveTo(x(i - 1) + step / 2, y(i - 1) + before, x(i) - step / 2, y(i) + sway, x(i), y(i) + sway); g.stroke();
        }
      }
      g.globalAlpha = 1; g.fillStyle = '#f7f5fa'; g.beginPath(); g.arc(x(beats.length - 1), y(beats.length - 1), thick * 2, 0, 7); g.fill();
    }

    function draw() {
      var r = reading(), why = cause(r), title = $('healthtitle');
      title.textContent = T[why][0]; $('healthabout').textContent = T[why][1];
      title.className = why === 'smooth' || why === 'looking' || why === 'opening' ? '' : 'bad';
      var values = [
        [T.internet, test ? T.measuring : internet > 0 ? speed(internet) : T.unmeasured],
        [T.stream, r.stream === null ? '–' : speed(r.stream)],
        [T.ahead, Math.floor(r.buffer) + T.seconds],
        [T.stalls, String(r.stalls)],
      ];
      Array.prototype.forEach.call($('healthfigures').children, function (box, i) { box.firstChild.textContent = values[i][0]; box.lastChild.textContent = values[i][1]; });
      thread(r);
    }

    function show() {
      if (open) return;
      open = true; $('health').hidden = false; document.body.classList.add('examining');
      $('healthname').textContent = T.name; $('healthagain').textContent = T.again; $('healthclose').setAttribute('aria-label', T.close);
      $('healthhint').textContent = o.touch ? '' : T.hint; $('healthdata').textContent = T.data;
      measure(); draw();
    }
    function hide() {
      if (!open) return;
      open = false; $('health').hidden = true; document.body.classList.remove('examining');
      // Nothing is downloaded while nobody looks
      if (test) { var x = test; test = null; x.abort(); internet = null; }
    }

    $('healthagain').addEventListener('click', measure);
    $('healthclose').addEventListener('click', hide);
    $('why').textContent = T.name;
    return { name: T.name, open: show, close: hide, isOpen: function () { return open; }, measure: measure, tick: tick, reset: reset, stall: stall };
  };
})();
