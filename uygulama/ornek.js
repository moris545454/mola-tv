// Six made-up channels, so that visitors of the site can look around without a list of their own.
(function () {
  'use strict';
  var HERE = location.href.replace(/[?#].*$/, '').replace(/[^\/]*$/, '');
  var CHANNELS = [
    ['Mavi', 'deniz', 'Belgesel', ['Balıkçılar', 45, 'Derin Sular', 60, 'Kıyı Kasabaları', 45, 'Gece Dalışı', 60, 'Fenerler', 60]],
    ['Zirve', 'zirve', 'Belgesel', ['Hava Durumu', 30, 'Karlı Geçit', 90, 'Dağ Evi', 45, 'İlk Tırmanış', 75, 'Çığ', 60]],
    ['Gezgin', 'col', 'Yaşam', ['Pazar Yerleri', 60, 'Kum Yolu', 60, 'Eski Kervanlar', 60, 'Vaha', 45, 'Gece Treni', 60]],
    ['Uzay', 'uzak', 'Belgesel', ['Teleskop', 45, 'Halkalı Dünya', 75, 'Sessiz Yörünge', 60, 'Kara Delik', 60, 'İlk Işık', 60]],
    ['Gece', 'gece', 'Yaşam', ['Şehir Turu', 30, 'Yağmurda Caz', 90, 'Son Seans', 90, 'Gece Hattı', 60]],
    ['Kuzey', 'kuzey', 'Belgesel', ['Kızaklar', 60, 'Kutup Işıkları', 60, 'Buz Balığı', 45, 'Beyaz Gece', 75, 'Göç', 60]],
  ];
  window.Sample = {
    name: 'Örnek kanallar',
    list: function () {
      return '#EXTM3U\n' + CHANNELS.map(function (c) { return '#EXTINF:-1 tvg-id="' + c[1] + '" group-title="' + c[2] + '",' + c[0] + '\n' + HERE + c[1] + '.mp4'; }).join('\n');
    },
    // The second programme of each channel is on now
    guide: function () {
      var out = {}, start = Math.floor(Date.now() / 1800000) * 1800000;
      CHANNELS.forEach(function (c) {
        var day = c[3], t = start - day[1] * 60000, all = [];
        for (var turn = 0; turn < 4; turn++) for (var i = 0; i < day.length; i += 2) { all.push({ from: t, to: t + day[i + 1] * 60000, title: day[i] }); t += day[i + 1] * 60000; }
        out[c[1]] = all;
      });
      return out;
    },
  };
})();
