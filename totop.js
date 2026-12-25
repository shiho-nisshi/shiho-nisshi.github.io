/*
 * 画面の下の、本文のカードのすぐ右に出す「↑ 先頭へ」ボタン（2026-12-25 ユーザー指示。人名アーカイブス・司法省日誌の全ページで使う）
 *
 * 1画面分より下へスクロールすると出て、押すとページの先頭へ戻る（URL の #… と履歴は変えない）。
 * カードの右に余白が無い幅では、本文の右端に収める。原本画像ビューア（viewer.js）を開いている間は、本文がビューアの幅だけ
 * 狭まるのに合わせて動く（狭い画面でビューアが下に出るときの 48vh と 1023px は viewer.js のパネルと同じ。変えるときは両方直す）。
 *
 * 正本は 近世近代人名アーカイブス/program/totop.js。
 * 各サイトの totop.js は build.py が生成時にコピーしたもの（直接編集しない）。
 */
(() => {
  const style = document.createElement('style');
  style.textContent = `
#to-top { position: fixed; bottom: 20px; z-index: 30; padding: 6px 14px; font: inherit; font-size: .8125rem; color: #4b5563;
  background: rgba(255, 255, 255, .92); border: 1px solid #d1d5db; border-radius: 9999px; box-shadow: 0 1px 3px rgba(0, 0, 0, .12);
  cursor: pointer; opacity: 0; visibility: hidden; transition: opacity .2s, visibility .2s, color .15s; }
#to-top.is-shown { opacity: 1; visibility: visible; }
#to-top:hover { color: #2563eb; border-color: #93c5fd; }
@media (max-width: 1023px) { body.viewer-open #to-top { bottom: calc(48vh + 12px); } }
@media print { #to-top { display: none; } }
`;
  document.head.append(style);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'to-top';
  btn.textContent = '↑ 先頭へ';
  document.body.append(btn);

  // 本文の列（中央の枠）。その内側の右端がカードの右端
  const column = document.querySelector('div.max-w-3xl, div.max-w-4xl');
  const innerRight = el => el.getBoundingClientRect().right - parseFloat(getComputedStyle(el).paddingRight);
  const update = () => {
    const limit = innerRight(document.body) - btn.offsetWidth - 12;
    btn.style.left = `${Math.min(innerRight(column) + 16, limit)}px`;
    btn.classList.toggle('is-shown', scrollY > innerHeight);
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  // ビューアの開閉などで本文の幅が変わったとき
  const observer = new ResizeObserver(update);
  observer.observe(document.body);
  observer.observe(column);
  update();

  btn.addEventListener('click', () => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  });
})();
