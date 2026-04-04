/**
 * Storefront splash — timing + rotating quips (Johnny Cupcakes–style personality).
 * Dispatches `br-splash-done` when removed.
 */
;(function () {
  var splash = document.getElementById('br-splash')
  if (!splash) return

  var start = Date.now()
  var done = false
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var quipEl = document.getElementById('br-splash-quip')
  var quips = [
    'Preparing your storefront…',
    'Syncing catalog and styles…',
    'Almost there…',
    'Premium mobile covers and cases…',
  ]
  var quipTimer = null

  if (reduce) splash.classList.add('br-splash--reduced')

  document.documentElement.classList.add('br-splash-active')

  if (quipEl && !reduce) {
    var i = 0
    quipTimer = setInterval(function () {
      if (done || !quipEl) return
      i = (i + 1) % quips.length
      quipEl.textContent = quips[i]
    }, 2100)
  } else if (quipEl && reduce) {
    quipEl.textContent = 'Loading BackRoar…'
  }

  function teardown() {
    document.documentElement.classList.remove('br-splash-active')
    if (quipTimer) clearInterval(quipTimer)
  }

  function finish() {
    if (done) return
    done = true
    if (quipTimer) clearInterval(quipTimer)
    splash.classList.add('br-splash--exiting')
    setTimeout(function () {
      splash.classList.add('br-splash--gone')
      splash.setAttribute('aria-hidden', 'true')
      splash.setAttribute('aria-busy', 'false')
      teardown()
      try {
        window.dispatchEvent(new CustomEvent('br-splash-done'))
      } catch (e) {}
    }, 580)
  }

  function schedule() {
    var MIN = reduce ? 900 : 2400
    var elapsed = Date.now() - start
    var wait = Math.max(0, MIN - elapsed)
    setTimeout(finish, wait)
  }

  if (document.readyState === 'complete') {
    schedule()
  } else {
    window.addEventListener('load', schedule)
  }

  setTimeout(finish, reduce ? 3500 : 9000)
})()
