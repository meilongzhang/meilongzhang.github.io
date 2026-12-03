// A single rainbow point track that follows the cursor and quickly recedes,
// in the style of point-tracking visualizations.
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var LIFETIME = 180;          // ms a track point stays visible
  var MAX_WIDTH = 4;           // px width of the newest part of the track

  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  var points = [];             // {x, y, t}
  var running = false;

  // Hide the track while a mouse button is held (e.g. selecting text).
  var pressed = false;
  window.addEventListener('mousedown', function () { pressed = true; points = []; }, { passive: true });
  window.addEventListener('mouseup', function () { pressed = false; }, { passive: true });
  window.addEventListener('blur', function () { pressed = false; });

  window.addEventListener('mousemove', function (e) {
    if (pressed || e.buttons) return;
    points.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (!running) { running = true; requestAnimationFrame(draw); }
  }, { passive: true });

  function draw(now) {
    while (points.length && now - points[0].t > LIFETIME) points.shift();
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    if (points.length < 2) {
      running = false;
      return;
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (var i = 1; i < points.length; i++) {
      var a = points[i - 1], b = points[i];
      var age = (now - b.t) / LIFETIME;            // 0 = newest, 1 = oldest
      var hue = (1 - age) * 270;                   // red (old) -> violet (new), rainbow like track viz
      var fade = (1 - age) * (1 - age);            // quadratic falloff so the tail vanishes quickly
      ctx.strokeStyle = 'hsla(' + hue + ', 90%, 55%, ' + fade * 0.75 + ')';
      ctx.lineWidth = MAX_WIDTH * fade + 0.5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    requestAnimationFrame(draw);
  }
})();
