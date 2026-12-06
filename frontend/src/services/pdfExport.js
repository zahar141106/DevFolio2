import html2canvas from 'html2canvas-pro'
import { jsPDF } from 'jspdf'

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

const withTimeout = (promise, timeoutMs) => Promise.race([
  promise,
  new Promise(resolve => setTimeout(resolve, timeoutMs))
])

const waitForFonts = async () => {
  if (!document.fonts?.ready) return
  await withTimeout(document.fonts.ready, 5000)
}

const waitForImages = async (element) => {
  const images = Array.from(element.querySelectorAll('img'))

  await Promise.all(images.map(async (img) => {
    if (img.complete) {
      try {
        await withTimeout(img.decode?.() || Promise.resolve(), 3000)
      } catch {
        // html2canvas отрисует изображение либо пропустит его, если источник недоступен.
      }
      return
    }

    await withTimeout(new Promise((resolve) => {
      img.addEventListener('load', resolve, { once: true })
      img.addEventListener('error', resolve, { once: true })
    }), 5000)
  }))
}

const sanitizeFilename = (filename) => {
  const safeName = String(filename || 'portfolio.pdf')
    .replace(/[\\/:*?"<>|]+/g, '_')
    .trim()

  if (!safeName) return 'portfolio.pdf'
  return safeName.toLowerCase().endsWith('.pdf') ? safeName : `${safeName}.pdf`
}

const getRenderScale = (width, height) => {
  // Консервативные ограничения, чтобы длинные портфолио не создавали
  // пустой canvas на Chrome/Safari и не исчерпывали память браузера.
  const maxSide = 16384
  const maxArea = 64_000_000
  const preferred = Math.min(2, Math.max(1.35, window.devicePixelRatio || 1))
  const bySide = Math.min(maxSide / width, maxSide / height)
  const byArea = Math.sqrt(maxArea / (width * height))

  return Math.max(1, Math.min(preferred, bySide, byArea))
}

const createPageImage = (sourceCanvas, startY, sliceHeight) => {
  const pageCanvas = document.createElement('canvas')
  pageCanvas.width = sourceCanvas.width
  pageCanvas.height = sliceHeight

  const context = pageCanvas.getContext('2d', { alpha: false })
  if (!context) throw new Error('Не удалось создать canvas для страницы PDF')

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, pageCanvas.width, pageCanvas.height)
  context.drawImage(
    sourceCanvas,
    0,
    startY,
    sourceCanvas.width,
    sliceHeight,
    0,
    0,
    sourceCanvas.width,
    sliceHeight
  )

  return pageCanvas.toDataURL('image/jpeg', 0.94)
}

export const exportToPDF = async (element, filename = 'portfolio.pdf') => {
  if (!(element instanceof HTMLElement)) {
    throw new Error('Область портфолио для экспорта не найдена')
  }

  const originalScroll = { x: window.scrollX, y: window.scrollY }
  const exportClass = 'pdf-export-mode'

  try {
    document.body.classList.add(exportClass)
    element.setAttribute('data-pdf-export-root', 'true')

    await Promise.all([waitForFonts(), waitForImages(element)])
    await sleep(80)

    const rect = element.getBoundingClientRect()
    const width = Math.ceil(Math.max(element.scrollWidth, element.offsetWidth, rect.width))
    const height = Math.ceil(Math.max(element.scrollHeight, element.offsetHeight, rect.height))

    if (!width || !height) {
      throw new Error('Область портфолио имеет нулевой размер')
    }

    const scale = getRenderScale(width, height)
    const canvas = await html2canvas(element, {
      scale,
      logging: false,
      useCORS: true,
      allowTaint: false,
      imageTimeout: 12000,
      backgroundColor: '#ffffff',
      width,
      height,
      windowWidth: Math.max(document.documentElement.clientWidth, width),
      windowHeight: Math.max(document.documentElement.clientHeight, height),
      scrollX: 0,
      scrollY: 0,
      removeContainer: true,
      onclone: (clonedDocument) => {
        clonedDocument.body.classList.add(exportClass)

        const clonedElement = clonedDocument.querySelector('[data-pdf-export-root="true"]')
        if (!clonedElement) return

        Object.assign(clonedElement.style, {
          width: `${width}px`,
          maxWidth: 'none',
          minHeight: `${height}px`,
          height: 'auto',
          margin: '0',
          overflow: 'visible',
          border: '0',
          borderRadius: '0',
          boxShadow: 'none',
          transform: 'none'
        })

        clonedElement.querySelectorAll('img').forEach((img) => {
          img.setAttribute('crossorigin', 'anonymous')
          img.style.animation = 'none'
          img.style.transition = 'none'
        })
      }
    })

    if (!canvas.width || !canvas.height) {
      throw new Error('Браузер создал пустое изображение портфолио')
    }

    const pdf = new jsPDF({
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait',
      compress: true,
      putOnlyUsedFonts: true
    })

    const pageWidthMm = pdf.internal.pageSize.getWidth()
    const pageHeightMm = pdf.internal.pageSize.getHeight()
    const pageHeightPx = Math.max(1, Math.floor(canvas.width * pageHeightMm / pageWidthMm))

    let pageIndex = 0
    for (let startY = 0; startY < canvas.height; startY += pageHeightPx) {
      const sliceHeight = Math.min(pageHeightPx, canvas.height - startY)
      const imageData = createPageImage(canvas, startY, sliceHeight)
      const renderedHeightMm = sliceHeight * pageWidthMm / canvas.width

      if (pageIndex > 0) pdf.addPage('a4', 'portrait')
      pdf.addImage(imageData, 'JPEG', 0, 0, pageWidthMm, renderedHeightMm, undefined, 'FAST')
      pageIndex += 1
    }

    pdf.save(sanitizeFilename(filename))
    return { success: true, pages: pageIndex }
  } catch (error) {
    console.error('PDF export failed:', error)

    const message = error?.name === 'SecurityError'
      ? 'Не удалось загрузить одно из внешних изображений. Загрузите картинку в проект или используйте источник с CORS-доступом.'
      : 'Не удалось создать PDF. Обновите страницу и попробуйте ещё раз.'

    window.alert(message)
    throw error
  } finally {
    document.body.classList.remove(exportClass)
    element.removeAttribute('data-pdf-export-root')
    window.scrollTo(originalScroll.x, originalScroll.y)
  }
}
