/**
 * Splash logo — canvas spark / ember field (procedural animation, no video).
 * Stops when #br-splash is removed or prefers-reduced-motion.
 */
;(function () {
  var splash = document.getElementById('br-splash')
  var stage = document.getElementById('br-splash-sparks-stage')
  var canvas = document.getElementById('br-splash-sparks')
  if (!splash || !stage || !canvas) return

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.style.display = 'none'
    return
  }

  var ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) return

  var raf = 0
  var running = true
  var last = 0
  var particles = []
  var maxParticles = 165
  var spawnBudget = 0

  function rand(a, b) {
    return a + Math.random() * (b - a)
  }

  function resize() {
    var rect = stage.getBoundingClientRect()
    var w = Math.max(1, rect.width)
    var h = Math.max(1, rect.height)
    var dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  var ro = new ResizeObserver(resize)
  ro.observe(stage)

  function center() {
    return { cx: stage.clientWidth * 0.5, cy: stage.clientHeight * 0.5 }
  }

  /** Ring radius in CSS px — sparks emit from here */
  function emitRadius() {
    var m = Math.min(stage.clientWidth, stage.clientHeight) * 0.5
    return m * 0.42
  }

  function spawnSpark() {
    var c = center()
    var R = emitRadius()
    var ang = Math.random() * Math.PI * 2
    var jitter = rand(-0.35, 0.35)
    var x = c.cx + Math.cos(ang + jitter) * R * rand(0.92, 1.08)
    var y = c.cy + Math.sin(ang + jitter) * R * rand(0.92, 1.08)

    var spread = ang + rand(-0.4, 0.4) + (Math.random() < 0.5 ? -1 : 1) * rand(0.2, 0.9)
    var speed = rand(0.55, 2.2)
    var vx = Math.cos(spread) * speed + rand(-0.35, 0.35)
    var vy = Math.sin(spread) * speed + rand(-0.9, 0.15)

    particles.push({
      kind: 'spark',
      x: x,
      y: y,
      vx: vx,
      vy: vy,
      life: 0,
      maxLife: rand(180, 420),
      w: rand(0.6, 1.4),
      drag: rand(0.985, 0.995),
    })
  }

  function spawnEmber() {
    var c = center()
    var R = emitRadius()
    var ang = Math.random() * Math.PI * 2
    var x = c.cx + Math.cos(ang) * R * rand(0.88, 1.05)
    var y = c.cy + Math.sin(ang) * R * rand(0.88, 1.05)

    particles.push({
      kind: 'ember',
      x: x,
      y: y,
      vx: rand(-0.45, 0.45),
      vy: rand(-1.4, -0.2),
      life: 0,
      maxLife: rand(400, 1100),
      r: rand(1.2, 2.8),
      drag: rand(0.992, 0.998),
      heat: rand(0.6, 1),
    })
  }

  function spawnMicroFlash() {
    var c = center()
    var R = emitRadius() * rand(0.85, 1.12)
    var ang = Math.random() * Math.PI * 2
    particles.push({
      kind: 'flash',
      x: c.cx + Math.cos(ang) * R,
      y: c.cy + Math.sin(ang) * R,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: rand(40, 90),
      r: rand(2, 5),
    })
  }

  function drawSpark(p) {
    var t = p.life / p.maxLife
    var alpha = t < 0.08 ? t / 0.08 : t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1
    var spd = Math.hypot(p.vx, p.vy) || 0.01
    var len = Math.min(spd * 5.5, 14)
    var a = Math.atan2(p.vy, p.vx)
    var x1 = p.x
    var y1 = p.y
    var x0 = p.x - Math.cos(a) * len
    var y0 = p.y - Math.sin(a) * len

    var g = ctx.createLinearGradient(x0, y0, x1, y1)
    g.addColorStop(0, 'rgba(255,200,80,0)')
    g.addColorStop(0.35, 'rgba(255,150,40,' + (0.45 * alpha) + ')')
    g.addColorStop(0.65, 'rgba(255,240,200,' + (0.85 * alpha) + ')')
    g.addColorStop(1, 'rgba(255,255,255,' + (0.95 * alpha) + ')')

    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.strokeStyle = g
    ctx.lineWidth = p.w
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.lineTo(x1, y1)
    ctx.stroke()
    ctx.restore()
  }

  function drawEmber(p) {
    var t = p.life / p.maxLife
    var alpha = t < 0.12 ? t / 0.12 : t > 0.55 ? Math.max(0, 1 - (t - 0.55) / 0.45) : 1
    alpha *= p.heat

    var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3)
    g.addColorStop(0, 'rgba(255,255,245,' + (0.9 * alpha) + ')')
    g.addColorStop(0.25, 'rgba(255,210,90,' + (0.55 * alpha) + ')')
    g.addColorStop(0.55, 'rgba(255,90,20,' + (0.28 * alpha) + ')')
    g.addColorStop(1, 'rgba(180,30,0,0)')

    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  function drawFlash(p) {
    var t = p.life / p.maxLife
    var alpha = Math.sin(t * Math.PI)
    var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r)
    g.addColorStop(0, 'rgba(255,255,255,' + (0.85 * alpha) + ')')
    g.addColorStop(0.4, 'rgba(255,220,120,' + (0.4 * alpha) + ')')
    g.addColorStop(1, 'rgba(255,100,0,0)')

    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  function step(now) {
    if (!running) return
    if (!last) last = now
    var dt = Math.min(32, now - last)
    last = now

    var w = stage.clientWidth
    var h = stage.clientHeight
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    var dpr = Math.min(window.devicePixelRatio || 1, 2)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    spawnBudget += dt * 0.058
    while (spawnBudget >= 1 && particles.length < maxParticles) {
      spawnBudget -= 1
      var roll = Math.random()
      if (roll < 0.62) spawnSpark()
      else if (roll < 0.9) spawnEmber()
      else spawnMicroFlash()
    }

    if (Math.random() < 0.08) spawnMicroFlash()

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i]
      p.life += dt

      if (p.kind === 'spark') {
        p.vx *= p.drag
        p.vy *= p.drag
        p.vy += 0.00038 * dt
        p.x += p.vx * dt * 0.09
        p.y += p.vy * dt * 0.09
        drawSpark(p)
      } else if (p.kind === 'ember') {
        p.vx *= p.drag
        p.vy = p.vy * p.drag + 0.022 * dt
        p.x += p.vx * dt * 0.07
        p.y += p.vy * dt * 0.07
        p.r *= 0.9985
        drawEmber(p)
      } else {
        drawFlash(p)
      }

      if (p.life >= p.maxLife || p.x < -20 || p.y < -20 || p.x > w + 20 || p.y > h + 20) {
        particles.splice(i, 1)
      }
    }

    raf = requestAnimationFrame(step)
  }

  function stop() {
    running = false
    if (raf) cancelAnimationFrame(raf)
    ro.disconnect()
  }

  var mo = new MutationObserver(function () {
    if (splash.classList.contains('br-splash--gone')) stop()
  })
  mo.observe(splash, { attributes: true, attributeFilter: ['class'] })

  window.addEventListener('br-splash-done', stop, { once: true })

  resize()
  requestAnimationFrame(function (t) {
    last = t
    raf = requestAnimationFrame(step)
  })
})()
