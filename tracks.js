// Rainbow point tracks that follow the cursor and quickly recede,
// in the style of point-tracking visualizations.
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var LIFETIME = 180;          // ms a track point stays visible
  // Tracked points placed along the outline of a standard arrow cursor
  // (tip at the hotspot), so the cluster moves like the cursor itself.
  var OFFSETS = [
    [0, 0], [0, 6], [0, 12], [0, 17],   // left edge
    [4, 13], [7, 19], [9, 18],          // tail
    [6, 12], [12, 12],                  // right notch
    [6, 6]                              // diagonal edge
  ];

  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var dpr = 1;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  var points = [];             // {x, y, t}
  var running = false;

  window.addEventListener('mousemove', function (e) {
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
    for (var k = 0; k < OFFSETS.length; k++) {
      var ox = OFFSETS[k][0], oy = OFFSETS[k][1];
      for (var i = 1; i < points.length; i++) {
        var a = points[i - 1], b = points[i];
        var age = (now - b.t) / LIFETIME;            // 0 = newest, 1 = oldest
        var hue = (1 - age) * 270;                   // red (old) -> violet (new), rainbow like track viz
        var fade = (1 - age) * (1 - age);             // quadratic falloff so tails vanish quickly
        ctx.strokeStyle = 'hsla(' + hue + ', 90%, 55%, ' + fade * 0.7 + ')';
        ctx.lineWidth = 1.6 * fade + 0.3;
        ctx.beginPath();
        ctx.moveTo(a.x + ox, a.y + oy);
        ctx.lineTo(b.x + ox, b.y + oy);
        ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }
})();
