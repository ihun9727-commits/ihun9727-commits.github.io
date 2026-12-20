(function () {
  // '/' 키로 검색창으로 이동
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) {
      var inp = document.querySelector('.wsearch input');
      if (inp) { e.preventDefault(); inp.focus(); }
    }
  });

  var res = document.getElementById('sres');
  if (!res) return;

  var q = (new URLSearchParams(location.search).get('q') || '').trim();
  var sq = document.getElementById('sq');
  if (sq) sq.value = q;

  function esc(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  if (!q) {
    res.innerHTML = '<p class="n">찾을 낱말을 입력해 주세요. 예: 편전, 활터, 각궁</p>';
    return;
  }

  fetch('search-index.json').then(function (r) { return r.json(); }).then(function (idx) {
    var ql = q.toLowerCase();
    var hits = [];
    idx.forEach(function (d) {
      var t = (d.t + ' ' + (d.h || '')).toLowerCase();
      var c = (d.c || '').toLowerCase();
      var inTitle = t.indexOf(ql) !== -1;
      var pos = c.indexOf(ql);
      if (inTitle || pos !== -1) {
        hits.push({ d: d, inTitle: inTitle, pos: pos });
      }
    });
    hits.sort(function (a, b) { return (b.inTitle ? 1 : 0) - (a.inTitle ? 1 : 0); });

    if (!hits.length) {
      res.innerHTML = '<p class="n">‘' + esc(q) + '’에 맞는 문서를 찾지 못했어요.</p>';
      return;
    }
    var html = '<p class="n">‘' + esc(q) + '’ 검색 결과 ' + hits.length + '건</p>';
    hits.forEach(function (h) {
      var d = h.d;
      var snip = '';
      if (h.pos !== -1) {
        var a = Math.max(0, h.pos - 40), b = Math.min(d.c.length, h.pos + 70);
        snip = (a > 0 ? '… ' : '') + esc(d.c.slice(a, b)) + (b < d.c.length ? ' …' : '');
      } else {
        snip = esc(d.s);
      }
      html += '<div class="r"><a href="' + d.u + '">' + esc(d.t) +
        (d.h ? ' <span class="hj" style="font-size:.6em;letter-spacing:.15em">' + esc(d.h) + '</span>' : '') +
        '</a><p>' + snip + '</p></div>';
    });
    res.innerHTML = html;
  }).catch(function () {
    res.innerHTML = '<p class="n">검색 색인을 불러오지 못했어요. 잠시 뒤에 다시 시도해 주세요.</p>';
  });
})();
