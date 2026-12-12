// 校正用の Google フォームへのリンク「修正する」を、巻ページの各記事カードに付ける。
// build.py の PROOF_FORM_URL が空でないときだけ、生成時に github/proof.js へコピーされ、巻ページで
// window.PROOF_FORM_URL（フォームの事前入力 URL。ID・HEAD・TEXT の3つの値を含む）と一緒に読み込まれる。
// フォームは ../../司法省日誌データ作成/program/proof_form/create_form.gs で作る
(function () {
  var formUrl = window.PROOF_FORM_URL;
  if (!formUrl) return;

  // URL が長すぎると Google フォームが開けない（日本語は1字が9文字になる）。超えるときは本文を入れずに開き、
  // 本文はクリップボードにコピーして貼ってもらう
  var MAX_URL_LENGTH = 8000;

  function fill(url, key, value) {
    return url.replace(new RegExp('=' + key + '(?=&|$)'), '=' + encodeURIComponent(value));
  }

  // 要素の文字列。「新字体で表示」（jitai.js）で文字を置き換えていても、元の文字で取り出す
  function text(el) {
    return window.jitaiText ? window.jitaiText(el) : el.textContent;
  }

  // 表示中の本文を文字列にする。人事記事の表（.jinji）は1行1行、空でない列を全角スペースでつなぐ（build.py の p_text と同じ形）。
  // 正誤記事の訂正の後ろの訂正対象へのリンク（.seg-ref）は本文ではないので読まない。
  // 頭注（.headnotes）は本文の続きを切らないよう、本文の末尾に1つ1行で回す（build.py の article_text と同じ）
  function bodyText(body) {
    var out = '';
    var notes = [];
    body.childNodes.forEach(function (n) {
      if (n.nodeType === 1 && n.classList.contains('seg-ref')) return;
      if (n.nodeType === 1 && n.classList.contains('headnotes')) {
        n.querySelectorAll('.headnote').forEach(function (h) { notes.push(text(h)); });
        return;
      }
      if (n.nodeName === 'TABLE') {
        if (out && out.slice(-1) !== '\n') out += '\n';
        Array.prototype.forEach.call(n.rows, function (tr) {
          out += Array.prototype.map.call(tr.cells, function (td) { return text(td); })
            .filter(function (s) { return s; }).join('　') + '\n';
        });
      } else {
        out += text(n);
      }
    });
    out = out.replace(/\n+$/, '');
    return notes.length ? [out].concat(notes).join('\n') : out;
  }

  function openForm(card) {
    var head = text(card.querySelector('.item-body').previousElementSibling);
    var text = bodyText(card.querySelector('.item-body'));
    var url = fill(fill(formUrl, 'ID', card.id), 'HEAD', head);
    var full = fill(url, 'TEXT', text);
    if (full.length <= MAX_URL_LENGTH) {
      window.open(full, '_blank', 'noopener');
      return;
    }
    // コピーはクリックの直後でないと許されないので、フォームを開く前に始める
    var copied = navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject();
    window.open(fill(url, 'TEXT', ''), '_blank', 'noopener');
    copied.then(function () {
      alert('本文が長いため、フォームに入れられませんでした。\n本文をクリップボードにコピーしたので、「本文（修正後）」に貼り付けてから直してください。');
    }, function () {
      alert('本文が長いため、フォームに入れられませんでした。\nこの記事の本文をコピーして「本文（修正後）」に貼り付けてください。');
    });
  }

  document.querySelectorAll('#articles section[id]').forEach(function (card) {
    var bar = card.querySelector('.ml-auto');
    if (!bar || !card.querySelector('.item-body')) return;
    var a = document.createElement('a');
    a.href = '#';
    a.className = 'text-xs text-blue-600 hover:underline';
    a.textContent = '修正する';
    a.title = '校正用の Google フォームを開く';
    a.addEventListener('click', function (e) { e.preventDefault(); openForm(card); });
    bar.insertBefore(a, bar.firstChild);
  });
})();
