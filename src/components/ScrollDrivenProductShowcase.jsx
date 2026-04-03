import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { colors } from '../theme/colors.js'

const FRAME_COUNT = 192
const BG = colors.primaryBlack

const frameModules = import.meta.glob('../assets/3d image/ezgif-frame-*.jpg', {
  eager: true,
  import: 'default',
})

function sortedFrameUrls() {
  const entries = Object.entries(frameModules)
  entries.sort((a, b) => {
    const ma = a[0].match(/frame-(\d+)/)
    const mb = b[0].match(/frame-(\d+)/)
    return (ma ? parseInt(ma[1], 10) : 0) - (mb ? parseInt(mb[1], 10) : 0)
  })
  return entries.map(([, url]) => url)
}

const FRAME_URLS = sortedFrameUrls()

function clamp(n, a, b) {
  return Math.min(b, Math.max(a, n))
}

const HEADER_PAD = 'calc(clamp(54px, 11vh, 76px) + env(safe-area-inset-top, 0px))'

export default function ScrollDrivenProductShowcase({
  reducedMotion = false,
  reserveHeaderSpace = false,
  /** Short product name — uses body font, subtle */
  captionTitle,
  /** Optional second line (e.g. price) */
  captionMeta,
}) {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const wrapRef = useRef(null)
  const imagesRef = useRef([])
  const targetFrameRef = useRef(0)
  const lastDrawnFrameRef = useRef(-1)

  const [preloadPct, setPreloadPct] = useState(0)
  const [imagesReady, setImagesReady] = useState(false)

  const scrollVh = useMemo(() => Math.max(380, FRAME_COUNT * 2.2), [])

  useEffect(() => {
    if (FRAME_URLS.length !== FRAME_COUNT) {
      console.warn(
        `[ScrollDrivenProductShowcase] Expected ${FRAME_COUNT} frames, found ${FRAME_URLS.length}`,
      )
    }
  }, [])

  useEffect(() => {
    const resetId = requestAnimationFrame(() => {
      setImagesReady(false)
      setPreloadPct(0)
    })

    const urls = reducedMotion ? [FRAME_URLS[Math.floor(FRAME_COUNT / 2)]] : FRAME_URLS
    const images = new Array(urls.length)
    let loaded = 0
    const total = urls.length
    let lastReported = -1

    urls.forEach((src, i) => {
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => {
        loaded += 1
        const pct = Math.round((loaded / total) * 100)
        if (pct >= lastReported + 5 || loaded === total) {
          lastReported = pct
          setPreloadPct(pct)
        }
        if (loaded === total) setImagesReady(true)
      }
      img.onerror = () => {
        loaded += 1
        if (loaded === total) setImagesReady(true)
      }
      img.src = src
      images[i] = img
    })

    if (reducedMotion) {
      imagesRef.current = new Array(FRAME_COUNT)
      imagesRef.current[Math.floor(FRAME_COUNT / 2)] = images[0]
    } else {
      imagesRef.current = images
    }

    return () => {
      cancelAnimationFrame(resetId)
      imagesRef.current = []
    }
  }, [reducedMotion])

  const drawFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    const images = imagesRef.current
    const img = images[frameIndex]
    if (!img || !img.complete || img.naturalWidth === 0) return

    const isNarrow = wrap.clientWidth < 640
    const dpr = Math.min(window.devicePixelRatio || 1, isNarrow ? 1.5 : 2)

    const cssW = wrap.clientWidth
    const cssH = wrap.clientHeight
    const w = Math.floor(cssW * dpr)
    const h = Math.floor(cssH * dpr)

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      canvas.style.width = `${cssW}px`
      canvas.style.height = `${cssH}px`
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = BG
    ctx.fillRect(0, 0, w, h)

    const iw = img.naturalWidth
    const ih = img.naturalHeight
    const scale = Math.max(w / iw, h / ih)
    const dw = iw * scale
    const dh = ih * scale
    const dx = (w - dw) / 2
    const dy = (h - dh) / 2

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = isNarrow ? 'low' : 'high'
    ctx.drawImage(img, dx, dy, dw, dh)
  }, [])

  useEffect(() => {
    const mid = Math.floor(FRAME_COUNT / 2)

    if (reducedMotion) {
      targetFrameRef.current = mid
      return undefined
    }

    let scrollRaf = 0

    const paintIfNeeded = () => {
      const frame = targetFrameRef.current
      if (frame === lastDrawnFrameRef.current) return
      lastDrawnFrameRef.current = frame
      drawFrame(frame)
    }

    const readScroll = () => {
      scrollRaf = 0
      const el = sectionRef.current
      if (!el) return

      const rect = el.getBoundingClientRect()
      const elTop = rect.top + window.scrollY
      const scrollRange = Math.max(1, el.offsetHeight - window.innerHeight)
      const p = (window.scrollY - elTop) / scrollRange
      const clamped = clamp(p, 0, 1)

      const maxIdx = FRAME_COUNT - 1
      targetFrameRef.current = Math.round(clamped * maxIdx)
      paintIfNeeded()
    }

    const scheduleRead = () => {
      if (scrollRaf) return
      scrollRaf = requestAnimationFrame(readScroll)
    }

    const onResize = () => {
      lastDrawnFrameRef.current = -1
      scheduleRead()
    }

    scheduleRead()
    window.addEventListener('scroll', scheduleRead, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      window.removeEventListener('scroll', scheduleRead)
      window.removeEventListener('resize', onResize)
      if (scrollRaf) cancelAnimationFrame(scrollRaf)
    }
  }, [reducedMotion, drawFrame])

  useEffect(() => {
    if (!imagesReady) return
    const mid = Math.floor(FRAME_COUNT / 2)
    if (reducedMotion) {
      lastDrawnFrameRef.current = -1
      drawFrame(mid)
      return
    }
    const el = sectionRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const elTop = rect.top + window.scrollY
    const scrollRange = Math.max(1, el.offsetHeight - window.innerHeight)
    const clamped = clamp((window.scrollY - elTop) / scrollRange, 0, 1)
    const idx = Math.round(clamped * (FRAME_COUNT - 1))
    targetFrameRef.current = idx
    lastDrawnFrameRef.current = -1
    drawFrame(idx)
  }, [imagesReady, reducedMotion, drawFrame])

  return (
    <section
      ref={sectionRef}
      aria-label="Product 360 view — scroll to rotate"
      style={{
        position: 'relative',
        width: '100%',
        height: `${scrollVh}vh`,
        margin: 0,
        padding: 0,
        background: BG,
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          width: '100%',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          paddingTop: reserveHeaderSpace ? HEADER_PAD : undefined,
          paddingBottom: reserveHeaderSpace ? 'env(safe-area-inset-bottom, 0px)' : undefined,
          background: BG,
        }}
      >
        <div
          ref={wrapRef}
          style={{
            position: 'relative',
            zIndex: 1,
            flex: 1,
            width: '100%',
            minHeight: 0,
            margin: 0,
            paddingLeft: 'env(safe-area-inset-left, 0px)',
            paddingRight: 'env(safe-area-inset-right, 0px)',
            boxSizing: 'border-box',
          }}
        >
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="Product view controlled by page scroll"
            style={{
              display: 'block',
              width: '100%',
              height: '100%',
              margin: '0 auto',
            }}
          />

          {!imagesReady && !reducedMotion ? (
            <output
              aria-live="polite"
              style={{
                position: 'absolute',
                right: 14,
                bottom: 14,
                margin: 0,
                color: 'rgba(255,255,255,0.22)',
                fontSize: '0.65rem',
                fontWeight: 600,
                letterSpacing: '0.08em',
                pointerEvents: 'none',
              }}
            >
              {preloadPct}%
            </output>
          ) : null}

          {(captionTitle || captionMeta || (!reducedMotion && reserveHeaderSpace)) && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 2,
                pointerEvents: 'none',
                padding: '24px max(16px, env(safe-area-inset-left)) calc(24px + env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-right))',
                background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 45%, rgba(0,0,0,0.72) 100%)',
              }}
            >
              {captionTitle ? (
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    letterSpacing: '0.03em',
                    color: 'rgba(255,255,255,0.9)',
                  }}
                >
                  {captionTitle}
                </p>
              ) : null}
              {captionMeta ? (
                <p
                  style={{
                    margin: captionTitle ? '5px 0 0' : 0,
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    letterSpacing: '0.01em',
                    color: 'rgba(255,255,255,0.48)',
                  }}
                >
                  {captionMeta}
                </p>
              ) : null}
              {!reducedMotion && reserveHeaderSpace ? (
                <p
                  style={{
                    margin: captionTitle || captionMeta ? '10px 0 0' : 0,
                    fontSize: '0.625rem',
                    fontWeight: 500,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    color: 'rgba(255,255,255,0.35)',
                  }}
                >
                  Scroll to rotate
                </p>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
