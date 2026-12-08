export type ProjectVisualKind = 'optics' | 'nlp' | 'agritech' | 'ml'

interface SchematicAsset {
  canvas: HTMLCanvasElement
  dataUrl: string
}

const WIDTH = 1280
const HEIGHT = 800
const schematicCache = new Map<ProjectVisualKind, SchematicAsset>()

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function drawBaseField(ctx: CanvasRenderingContext2D) {
  // Deep Emerald field
  ctx.fillStyle = '#022c22'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  // Center radial emerald & gold atmosphere
  const centerGlow = ctx.createRadialGradient(
    WIDTH * 0.5,
    HEIGHT * 0.48,
    24,
    WIDTH * 0.5,
    HEIGHT * 0.48,
    WIDTH * 0.48
  )
  centerGlow.addColorStop(0, 'rgba(16, 185, 129, 0.28)')
  centerGlow.addColorStop(0.55, 'rgba(200, 178, 115, 0.11)')
  centerGlow.addColorStop(1, 'rgba(2, 44, 34, 0)')
  ctx.fillStyle = centerGlow
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  // Secondary subtle corner warmth
  const cornerGlow = ctx.createRadialGradient(
    WIDTH * 0.82,
    HEIGHT * 0.18,
    0,
    WIDTH * 0.82,
    HEIGHT * 0.18,
    420
  )
  cornerGlow.addColorStop(0, 'rgba(200, 178, 115, 0.14)')
  cornerGlow.addColorStop(1, 'rgba(2, 44, 34, 0)')
  ctx.fillStyle = cornerGlow
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  // Fine technical blueprint grid
  ctx.save()
  ctx.strokeStyle = 'rgba(249, 247, 241, 0.055)'
  ctx.lineWidth = 1.5
  for (let x = 160; x < WIDTH; x += 160) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, HEIGHT)
    ctx.stroke()
  }
  for (let y = 160; y < HEIGHT; y += 160) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(WIDTH, y)
    ctx.stroke()
  }

  // Minor subdivision lines
  ctx.strokeStyle = 'rgba(249, 247, 241, 0.025)'
  ctx.lineWidth = 1
  for (let x = 80; x < WIDTH; x += 160) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, HEIGHT)
    ctx.stroke()
  }
  for (let y = 80; y < HEIGHT; y += 160) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(WIDTH, y)
    ctx.stroke()
  }

  // Crosshair ticks at major intersections
  ctx.strokeStyle = 'rgba(200, 178, 115, 0.25)'
  ctx.lineWidth = 1.5
  for (let x = 320; x < WIDTH; x += 320) {
    for (let y = 160; y < HEIGHT; y += 160) {
      ctx.beginPath()
      ctx.moveTo(x - 7, y)
      ctx.lineTo(x + 7, y)
      ctx.moveTo(x, y - 7)
      ctx.lineTo(x, y + 7)
      ctx.stroke()
    }
  }
  ctx.restore()
}

function drawNlpSchematic(ctx: CanvasRenderingContext2D) {
  const sx = WIDTH / 480
  const sy = HEIGHT / 300

  ctx.save()
  ctx.scale(sx, sy)

  // Ambient aura around sequence nodes
  const aura = ctx.createRadialGradient(240, 148, 16, 240, 148, 170)
  aura.addColorStop(0, 'rgba(200, 178, 115, 0.16)')
  aura.addColorStop(1, 'rgba(2, 44, 34, 0)')
  ctx.fillStyle = aura
  ctx.fillRect(0, 0, 480, 300)

  // Secondary emerald harmonic wave
  ctx.beginPath()
  ctx.moveTo(85, 145)
  ctx.bezierCurveTo(155, 195, 215, 88, 270, 165)
  ctx.bezierCurveTo(318, 228, 355, 152, 400, 185)
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.85)'
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.stroke()

  // Primary golden morphological spline
  ctx.beginPath()
  ctx.moveTo(85, 196)
  ctx.bezierCurveTo(150, 102, 215, 215, 270, 128)
  ctx.bezierCurveTo(315, 62, 355, 142, 400, 105)
  ctx.strokeStyle = '#c8b273'
  ctx.lineWidth = 2.6
  ctx.lineCap = 'round'
  ctx.stroke()

  // Subtle connecting baseline axis
  ctx.beginPath()
  ctx.setLineDash([4, 5])
  ctx.moveTo(100, 148)
  ctx.lineTo(385, 148)
  ctx.strokeStyle = 'rgba(249, 247, 241, 0.16)'
  ctx.lineWidth = 1.2
  ctx.stroke()
  ctx.setLineDash([])

  const nodes: [number, number][] = [
    [140, 152],
    [205, 148],
    [270, 148],
    [335, 142],
  ]

  nodes.forEach(([cx, cy], idx) => {
    ctx.beginPath()
    ctx.arc(cx, cy, 24, 0, Math.PI * 2)
    ctx.strokeStyle = idx % 2 === 0 ? 'rgba(200, 178, 115, 0.22)' : 'rgba(16, 185, 129, 0.24)'
    ctx.lineWidth = 1
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(cx, cy, 17, 0, Math.PI * 2)
    ctx.fillStyle = '#043d30'
    ctx.fill()
    ctx.strokeStyle = 'rgba(200, 178, 115, 0.78)'
    ctx.lineWidth = 1.6
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2)
    ctx.fillStyle = '#f9f7f1'
    ctx.fill()
  })

  ctx.restore()
}

function drawAgritechSchematic(ctx: CanvasRenderingContext2D) {
  const sx = WIDTH / 480
  const sy = HEIGHT / 300

  ctx.save()
  ctx.scale(sx, sy)

  // Framed telemetry plot
  drawRoundedRect(ctx, 134, 78, 212, 144, 18)
  ctx.fillStyle = 'rgba(4, 61, 48, 0.35)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(249, 247, 241, 0.24)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // Moisture gradient band
  ctx.beginPath()
  ctx.moveTo(86, 214)
  ctx.bezierCurveTo(142, 160, 190, 176, 240, 135)
  ctx.bezierCurveTo(292, 94, 344, 112, 396, 74)
  ctx.strokeStyle = '#10b981'
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  ctx.stroke()

  // Dashed gold canopy index line
  ctx.beginPath()
  ctx.setLineDash([6, 6])
  ctx.moveTo(86, 238)
  ctx.bezierCurveTo(152, 196, 200, 206, 250, 170)
  ctx.bezierCurveTo(302, 134, 348, 145, 396, 118)
  ctx.strokeStyle = 'rgba(200, 178, 115, 0.85)'
  ctx.lineWidth = 1.8
  ctx.stroke()
  ctx.setLineDash([])

  // Target focal sensor rings
  ctx.beginPath()
  ctx.arc(240, 135, 34, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(240, 135, 22, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(16, 185, 129, 0.22)'
  ctx.fill()
  ctx.strokeStyle = '#c8b273'
  ctx.lineWidth = 1.75
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(240, 135, 5.5, 0, Math.PI * 2)
  ctx.fillStyle = '#c8b273'
  ctx.fill()

  ctx.restore()
}

function drawOpticsSchematic(ctx: CanvasRenderingContext2D) {
  const sx = WIDTH / 480
  const sy = HEIGHT / 300

  ctx.save()
  ctx.scale(sx, sy)

  // Concentric refractive lens rings
  ctx.beginPath()
  ctx.arc(240, 150, 96, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(200, 178, 115, 0.58)'
  ctx.lineWidth = 1.6
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(240, 150, 62, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.78)'
  ctx.lineWidth = 1.6
  ctx.stroke()

  // Glass viewport plate
  drawRoundedRect(ctx, 122, 88, 236, 124, 24)
  ctx.fillStyle = 'rgba(249, 247, 241, 0.065)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(249, 247, 241, 0.34)'
  ctx.lineWidth = 1.6
  ctx.stroke()

  // Optical horizon & focal axis
  ctx.beginPath()
  ctx.moveTo(156, 150)
  ctx.lineTo(324, 150)
  ctx.strokeStyle = '#c8b273'
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(240, 150, 19, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(249, 247, 241, 0.35)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(240, 150, 10, 0, Math.PI * 2)
  ctx.fillStyle = '#c8b273'
  ctx.fill()

  ctx.restore()
}

function drawMlSchematic(ctx: CanvasRenderingContext2D) {
  const sx = WIDTH / 480
  const sy = HEIGHT / 300

  ctx.save()
  ctx.scale(sx, sy)

  // Loss landscape contours
  ctx.beginPath()
  ctx.ellipse(240, 150, 144, 80, 0, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(249, 247, 241, 0.2)'
  ctx.lineWidth = 1.3
  ctx.stroke()

  ctx.beginPath()
  ctx.ellipse(240, 150, 100, 55, 0, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.65)'
  ctx.lineWidth = 1.6
  ctx.stroke()

  ctx.beginPath()
  ctx.ellipse(240, 150, 56, 30, 0, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(200, 178, 115, 0.08)'
  ctx.fill()
  ctx.strokeStyle = '#c8b273'
  ctx.lineWidth = 1.85
  ctx.stroke()

  // Gradient descent trajectory
  ctx.beginPath()
  ctx.moveTo(138, 86)
  ctx.lineTo(194, 122)
  ctx.lineTo(240, 150)
  ctx.strokeStyle = '#c8b273'
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()

  const steps: [number, number, number, string][] = [
    [138, 86, 5.5, '#f9f7f1'],
    [194, 122, 5.5, '#10b981'],
    [240, 150, 7, '#c8b273'],
  ]
  steps.forEach(([x, y, r, color]) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  })

  ctx.restore()
}

function buildSchematicAsset(visual: ProjectVisualKind): SchematicAsset {
  const existing = schematicCache.get(visual)
  if (existing) return existing

  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')

  if (ctx) {
    drawBaseField(ctx)
    switch (visual) {
      case 'nlp':
        drawNlpSchematic(ctx)
        break
      case 'agritech':
        drawAgritechSchematic(ctx)
        break
      case 'optics':
        drawOpticsSchematic(ctx)
        break
      case 'ml':
        drawMlSchematic(ctx)
        break
    }
  }

  const asset: SchematicAsset = {
    canvas,
    dataUrl: canvas.toDataURL('image/png'),
  }
  schematicCache.set(visual, asset)
  return asset
}

export function getProjectSchematicCanvas(visual: ProjectVisualKind): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  return buildSchematicAsset(visual).canvas
}

export function getProjectSchematicDataUrl(visual: ProjectVisualKind): string {
  if (typeof document === 'undefined') return ''
  return buildSchematicAsset(visual).dataUrl
}
