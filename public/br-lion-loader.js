/**
 * BackRoar splash: cinematic lion run (spritesheet) or logo fallback.
 * Drop public/lion-run/spritesheet.png (3×4 grid, 12 frames) for full animation.
 */
;(function () {
  var splash = document.getElementById('br-splash')
  var root = document.getElementById('root')
  if (!splash || !root) return

  document.body.style.overflow = 'hidden'

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    splash.classList.add('br-splash--done')
    splash.setAttribute('aria-busy', 'false')
    document.body.style.overflow = ''
    return
  }

  var SPRITE = '/lion-run/spritesheet.png'
  var FALLBACK_IMG = '/lion-run/fallback-logo.jpeg'

  var CONFIG = {
    cols: 3,
    rows: 4,
    totalFrames: 12,
    runDuration: 2.8,
    transitionPoint: 0.5,
    bounceAmplitude: 14,
    bounceFrequency: 6.0,
    scalePulse: 0.15,
    targetFPS: 60,
  }

  var canvas = document.getElementById('br-lion-canvas')
  var ctx = canvas ? canvas.getContext('2d') : null
  var textLayer = document.getElementById('br-splash-text')
  var fallbackEl = document.getElementById('br-splash-fallback')
  var splashFinished = false

  function finishSplash() {
    if (splashFinished) return
    splashFinished = true
    splash.classList.add('br-splash--exiting')
    setTimeout(function () {
      splash.classList.add('br-splash--done')
      splash.setAttribute('aria-hidden', 'true')
      splash.setAttribute('aria-busy', 'false')
      document.body.style.overflow = ''
      window.dispatchEvent(new CustomEvent('br-splash-done'))
    }, 480)
  }

  function runFallback() {
    if (splashFinished || splash.classList.contains('br-splash--exiting')) return
    if (canvas) canvas.style.display = 'none'
    if (fallbackEl) {
      fallbackEl.hidden = false
      fallbackEl.classList.add('br-splash-fallback--active')
    }
    if (textLayer) textLayer.classList.add('visible')
    splash.classList.add('br-splash--light')
    setTimeout(finishSplash, 1600)
  }

  if (!ctx) {
    runFallback()
    return
  }

  var spritesheet = new Image()
  var cachedFrames = { white: [], black: [] }
  var progress = -0.15
  var lastTime = 0
  var isTransitioned = false
  var particles = []
  var isFinished = false
  var doneScheduled = false

  function flashScreen() {
    var flash = document.createElement('div')
    flash.style.cssText =
      'position:fixed;inset:0;background:#fff;opacity:0.25;z-index:5;pointer-events:none;transition:opacity 0.4s ease-out'
    splash.appendChild(flash)
    requestAnimationFrame(function () {
      flash.style.opacity = '0'
    })
    setTimeout(function () {
      flash.remove()
    }, 450)
  }

  function Particle(x, y) {
    this.x = x
    this.y = y
    this.size = Math.random() * 4 + 2
    this.alpha = 0.7
    this.vx = -Math.random() * 6 - 3
    this.vy = -Math.random() * 3 - 1
    this.life = 1.0
  }
  Particle.prototype.update = function () {
    this.x += this.vx
    this.y += this.vy
    this.life -= 0.04
    this.alpha = this.life
  }
  Particle.prototype.draw = function (c, color) {
    c.fillStyle = 'rgba(' + color + ',' + this.alpha + ')'
    c.beginPath()
    c.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    c.fill()
  }

  function resize() {
    var dpr = window.devicePixelRatio || 1
    canvas.width = window.innerWidth * dpr
    canvas.height = window.innerHeight * dpr
    canvas.style.width = window.innerWidth + 'px'
    canvas.style.height = window.innerHeight + 'px'
  }

  window.addEventListener('resize', resize)
  resize()

  function removeWhiteBackground(img, frameX, frameY, w, h) {
    var temp = document.createElement('canvas')
    temp.width = w
    temp.height = h
    var tCtx = temp.getContext('2d')
    tCtx.drawImage(img, frameX, frameY, w, h, 0, 0, w, h)
    var imageData = tCtx.getImageData(0, 0, w, h)
    var data = imageData.data
    for (var i = 0; i < data.length; i += 4) {
      var r = data[i],
        g = data[i + 1],
        b = data[i + 2]
      if (r > 200 && g > 200 && b > 200) data[i + 3] = 0
    }
    tCtx.putImageData(imageData, 0, 0)
    return temp
  }

  function createSilhouette(c, color) {
    var sil = document.createElement('canvas')
    sil.width = c.width
    sil.height = c.height
    var sCtx = sil.getContext('2d')
    sCtx.drawImage(c, 0, 0)
    sCtx.globalCompositeOperation = 'source-in'
    sCtx.fillStyle = color
    sCtx.fillRect(0, 0, sil.width, sil.height)
    return sil
  }

  var safetyTimer = setTimeout(function () {
    if (cachedFrames.white.length === 0) runFallback()
  }, 8000)

  function preCacheAndStart() {
    clearTimeout(safetyTimer)
    var fWidth = spritesheet.width / CONFIG.cols
    var fHeight = spritesheet.height / CONFIG.rows
    if (!fWidth || !fHeight) {
      runFallback()
      return
    }
    for (var i = 0; i < CONFIG.totalFrames; i++) {
      var col = i % CONFIG.cols
      var row = Math.floor(i / CONFIG.cols)
      var clean = removeWhiteBackground(
        spritesheet,
        col * fWidth,
        row * fHeight,
        fWidth,
        fHeight,
      )
      cachedFrames.white.push(createSilhouette(clean, '#ffffff'))
      cachedFrames.black.push(createSilhouette(clean, '#000000'))
    }
    requestAnimationFrame(animate)
  }

  function animate(time) {
    if (!lastTime) lastTime = time
    var dt = (time - lastTime) / 1000
    lastTime = time

    progress += dt / CONFIG.runDuration

    if (progress >= CONFIG.transitionPoint && !isTransitioned) {
      splash.classList.add('br-splash--light')
      flashScreen()
      isTransitioned = true
    }

    render()

    if (progress < 1.1) {
      requestAnimationFrame(animate)
    } else if (!isFinished) {
      if (textLayer) textLayer.classList.add('visible')
      isFinished = true
      if (!doneScheduled) {
        doneScheduled = true
        setTimeout(finishSplash, 1000)
      }
    }
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    var frameIndex = Math.floor(progress * 60) % CONFIG.totalFrames
    var mode = progress >= CONFIG.transitionPoint ? 'black' : 'white'
    var frame = cachedFrames[mode][frameIndex]
    if (!frame) return

    var lionX = progress * canvas.width * 1.6 - canvas.width * 0.3
    var centerY = canvas.height * 0.5
    var scale = 1 + Math.sin(progress * Math.PI) * CONFIG.scalePulse
    var bounce =
      Math.sin(progress * Math.PI * 2 * CONFIG.runDuration * CONFIG.bounceFrequency) *
      CONFIG.bounceAmplitude *
      (canvas.height / 150)
    var drawHeight = canvas.height * 0.35 * scale
    var drawWidth = drawHeight * (frame.width / frame.height)
    var drawX = lionX - drawWidth / 2
    var drawY = centerY - drawHeight / 2 + bounce

    if (progress > -0.05 && progress < 1.05 && Math.random() > 0.4) {
      particles.push(new Particle(drawX + drawWidth * 0.3, drawY + drawHeight * 0.85))
    }

    for (var pi = particles.length - 1; pi >= 0; pi--) {
      var p = particles[pi]
      p.update()
      if (p.life <= 0) particles.splice(pi, 1)
      else p.draw(ctx, mode === 'white' ? '255,255,255' : '100,100,100')
    }

    ctx.save()
    ctx.globalAlpha = 0.15
    ctx.drawImage(frame, drawX - 40, drawY, drawWidth, drawHeight)
    ctx.globalAlpha = 0.08
    ctx.drawImage(frame, drawX - 80, drawY, drawWidth, drawHeight)
    ctx.restore()
    ctx.drawImage(frame, drawX, drawY, drawWidth, drawHeight)
  }

  spritesheet.onerror = function () {
    runFallback()
  }

  spritesheet.onload = preCacheAndStart
  spritesheet.src = SPRITE
})()
