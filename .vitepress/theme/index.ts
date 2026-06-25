import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import './custom.css'

/**
 * 客户端增强：为每个已渲染的 Mermaid 流程图包裹一个可滚动视口和工具条，
 * 提供「放大 / 缩小 / 复位 / 全屏」按钮。由于 vitepress-plugin-mermaid 是
 * 异步渲染 SVG 的，这里用 MutationObserver + 初次扫描来捕获所有图。
 */
function enhanceMermaid(mermaidEl: HTMLElement) {
  if (mermaidEl.dataset.zoomEnhanced) return
  const svg = mermaidEl.querySelector('svg')
  if (!svg) return // SVG 尚未渲染完成，下次再处理
  mermaidEl.dataset.zoomEnhanced = '1'

  const parent = mermaidEl.parentElement
  if (!parent) return

  const wrapper = document.createElement('div')
  wrapper.className = 'mermaid-wrapper'

  const scroll = document.createElement('div')
  scroll.className = 'mermaid-scroll'

  // 把 .mermaid 移入 scroll，再整体放进 wrapper
  parent.insertBefore(wrapper, mermaidEl)
  scroll.appendChild(mermaidEl)
  wrapper.appendChild(scroll)

  let scale = 1
  const MIN = 0.4
  const MAX = 4
  const STEP = 0.2

  const apply = () => {
    mermaidEl.style.transform = `scale(${scale})`
    level.textContent = `${Math.round(scale * 100)}%`
  }

  const mkBtn = (label: string, title: string, onClick: () => void) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = label
    b.title = title
    b.setAttribute('aria-label', title)
    b.addEventListener('click', (e) => {
      e.preventDefault()
      e.stopPropagation()
      onClick()
    })
    return b
  }

  const toolbar = document.createElement('div')
  toolbar.className = 'mermaid-toolbar'

  const level = document.createElement('span')
  level.className = 'mermaid-zoom-level'
  level.textContent = '100%'

  const zoomOut = mkBtn('\u2212', '缩小', () => {
    scale = Math.max(MIN, Math.round((scale - STEP) * 100) / 100)
    apply()
  })
  const zoomIn = mkBtn('\uFF0B', '放大', () => {
    scale = Math.min(MAX, Math.round((scale + STEP) * 100) / 100)
    apply()
  })
  const reset = mkBtn('\u21BA', '复位', () => {
    scale = 1
    apply()
    scroll.scrollTo({ left: 0, top: 0 })
  })
  const expand = mkBtn('\u26F6', '居中查看大图', () => {
    openLightbox(svg, mermaidEl)
  })

  toolbar.append(zoomOut, level, zoomIn, reset, expand)
  wrapper.appendChild(toolbar)

  // Ctrl + 滚轮缩放
  scroll.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      scale = Math.min(MAX, Math.max(MIN, Math.round((scale - Math.sign(e.deltaY) * STEP) * 100) / 100))
      apply()
    },
    { passive: false }
  )
}

/** 读取 SVG 自然尺寸（优先 viewBox，其次属性 / 渲染尺寸，并抵消内联缩放） */
function getSvgNaturalSize(svg: SVGElement, mermaidEl?: HTMLElement | null) {
  const vb = svg.viewBox?.baseVal
  if (vb && vb.width > 0 && vb.height > 0) {
    return { w: vb.width, h: vb.height }
  }

  const rawW = svg.getAttribute('width')
  const rawH = svg.getAttribute('height')
  if (rawW && rawH && !rawW.includes('%') && !rawH.includes('%')) {
    const w = parseFloat(rawW)
    const h = parseFloat(rawH)
    if (w > 0 && h > 0) return { w, h }
  }

  let scale = 1
  if (mermaidEl?.style.transform) {
    const m = mermaidEl.style.transform.match(/scale\(([\d.]+)\)/)
    if (m) scale = parseFloat(m[1]) || 1
  }
  const rect = svg.getBoundingClientRect()
  if (rect.width > 0 && rect.height > 0) {
    return { w: rect.width / scale, h: rect.height / scale }
  }

  try {
    const box = svg.getBBox()
    if (box.width > 0 && box.height > 0) return { w: box.width, h: box.height }
  } catch {
    /* getBBox 在个别状态下可能失败 */
  }

  return { w: 800, h: 600 }
}

/** 按视口等比缩放，尽量大且完整显示 */
function fitSvgToViewport(naturalW: number, naturalH: number) {
  const pad = 48
  const maxW = window.innerWidth * 0.96 - pad
  const maxH = window.innerHeight * 0.92 - pad
  const s = Math.min(maxW / naturalW, maxH / naturalH)
  return {
    w: Math.max(1, Math.round(naturalW * s)),
    h: Math.max(1, Math.round(naturalH * s))
  }
}

/**
 * 居中灯箱：把流程图 SVG 克隆一份，按原比例居中显示在屏幕中央，
 * 覆盖层背景透明。支持点击空白 / Esc / 关闭按钮关闭。
 */
function openLightbox(sourceSvg: SVGElement, mermaidEl?: HTMLElement | null) {
  document.querySelector('.mermaid-lightbox')?.remove()

  const { w: naturalW, h: naturalH } = getSvgNaturalSize(sourceSvg, mermaidEl)
  const { w: displayW, h: displayH } = fitSvgToViewport(naturalW, naturalH)

  const overlay = document.createElement('div')
  overlay.className = 'mermaid-lightbox'

  const stage = document.createElement('div')
  stage.className = 'mermaid-lightbox-stage'

  const clone = sourceSvg.cloneNode(true) as SVGElement
  clone.removeAttribute('style')
  if (!clone.getAttribute('viewBox')) {
    clone.setAttribute('viewBox', `0 0 ${naturalW} ${naturalH}`)
  }
  clone.setAttribute('width', String(displayW))
  clone.setAttribute('height', String(displayH))
  clone.style.display = 'block'
  clone.style.maxWidth = 'none'
  clone.style.maxHeight = 'none'

  stage.appendChild(clone)

  const closeBtn = document.createElement('button')
  closeBtn.type = 'button'
  closeBtn.className = 'mermaid-lightbox-close'
  closeBtn.textContent = '\u2715'
  closeBtn.title = '关闭'
  closeBtn.setAttribute('aria-label', '关闭')

  overlay.append(stage, closeBtn)
  document.body.appendChild(overlay)
  document.body.classList.add('mermaid-lightbox-open')

  const close = () => {
    overlay.remove()
    document.body.classList.remove('mermaid-lightbox-open')
    document.removeEventListener('keydown', onKey)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close()
  }

  stage.addEventListener('click', (e) => e.stopPropagation())
  overlay.addEventListener('click', close)
  closeBtn.addEventListener('click', (e) => {
    e.preventDefault()
    e.stopPropagation()
    close()
  })
  document.addEventListener('keydown', onKey)
}

function scanAndEnhance() {
  document.querySelectorAll<HTMLElement>('.mermaid').forEach((el) => {
    try {
      enhanceMermaid(el)
    } catch {
      /* 忽略单个图的增强失败，避免影响整页 */
    }
  })
}

export default {
  extends: DefaultTheme,
  enhanceApp() {
    if (typeof window === 'undefined') return

    let scheduled = false
    const schedule = () => {
      if (scheduled) return
      scheduled = true
      window.requestAnimationFrame(() => {
        scheduled = false
        scanAndEnhance()
      })
    }

    const start = () => {
      scanAndEnhance()
      // mermaid 异步渲染 + 路由切换都会改动 DOM，用观察者持续兜底
      const observer = new MutationObserver(() => schedule())
      observer.observe(document.body, { childList: true, subtree: true })
    }

    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      setTimeout(start, 0)
    } else {
      window.addEventListener('DOMContentLoaded', start)
    }
  }
} satisfies Theme
