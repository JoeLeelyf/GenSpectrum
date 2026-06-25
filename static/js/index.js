// GenSpectrum project page — light enhancements (viewer lives in viewer.js).
(function () {
  // Smooth-scroll for in-page anchors is handled by CSS scroll-behavior;
  // this just guards against a missing hash target.
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var el = id && document.getElementById(id);
      if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });
})();
