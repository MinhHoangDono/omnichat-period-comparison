/* LC Slide — scale-to-fit
   Giữ slide ở khung thiết kế cố định 1280×720 (16:9) rồi thu nhỏ TOÀN BỘ
   (chữ + ảnh + spacing đồng nhất) cho vừa bề rộng màn hình.
   Không reflow — slide trên mobile = bản 16:9 thu nhỏ.

   Dùng: <script src="lc-deck-fit.js" defer></script>  (sửa path cho đúng)
   Cần lc-design-system.css (định nghĩa .slide cố định + .slide-fit + --slide-scale). */
(function () {
  var DESIGN_W = 1280;   // khớp --slide-w trong CSS
  var DESIGN_H = 720;    // khớp chiều cao slide 720px trong CSS
  var GUTTER = 32;       // chừa lề 2 bên

  function wrap() {
    var slides = document.querySelectorAll('.deck > .slide');
    for (var i = 0; i < slides.length; i++) {
      var s = slides[i];
      // tự đánh số trang theo vị trí (chèn/xoá slide không lệch)
      var num = s.querySelector('.meta .num');
      if (num) num.textContent = ('0' + (i + 1)).slice(-2);
      var fit = document.createElement('div');
      fit.className = 'slide-fit';
      s.parentNode.insertBefore(fit, s);
      fit.appendChild(s);
    }
  }

  function setScale() {
    var presenting = document.body.classList.contains('present');
    var w = document.documentElement.clientWidth;
    var scale = presenting
      ? Math.min(w * 0.96 / DESIGN_W, window.innerHeight * 0.96 / DESIGN_H)
      : Math.min(1, (w - GUTTER) / DESIGN_W);
    if (!(scale > 0)) return;          // not laid out yet: keep the previous scale
    if (scale < 0.1) scale = 0.1;      // floor so slides never vanish on tiny screens
    document.documentElement.style.setProperty('--slide-scale', scale);
  }

  function init() {
    wrap();
    setScale();
    warnOverflow();
    // presenter mode (body.present) changes the fit target: re-fit when the class toggles
    new MutationObserver(setScale).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  // .slide clips overflow silently (overflow:hidden keeps the frame from spilling onto neighbouring slides),
  // so report content that leaves the 1280x720 frame instead of letting it disappear unnoticed.
  function warnOverflow() {
    var slides = document.querySelectorAll('.slide');
    for (var i = 0; i < slides.length; i++) {
      var s = slides[i], r = s.getBoundingClientRect(), els = s.querySelectorAll('*');
      for (var j = 0; j < els.length; j++) {
        var b = els[j].getBoundingClientRect();
        if (b.width && (b.bottom > r.bottom + 1 || b.right > r.right + 1)) {
          console.warn('[lc-deck-fit] slide ' + (s.id || i + 1) + ': <' + els[j].tagName.toLowerCase() + '> extends past the frame and is clipped');
          break;
        }
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  window.addEventListener('resize', setScale);
  window.addEventListener('orientationchange', setScale);
})();
