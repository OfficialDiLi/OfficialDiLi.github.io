'use client'

import { useEffect, useRef } from 'react'

// All 94 printable ASCII characters (0x21 '!' through 0x7E '~')
const PRINTABLE_ASCII: string[] = Array.from({ length: 94 }, (_, i) =>
  String.fromCharCode(33 + i)
)
const RAMP_LEN = PRINTABLE_ASCII.length

const VERTEX_SHADER_SRC = `#version 300 es
void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  gl_Position = vec4(pos, 0.0, 1.0);
}
`

// Pass 1: Evaluate wave interference, scroll drift, & pointer glow ONCE per character cell into a tiny FBO
const FIELD_FRAG_SRC = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform vec2 uCellPx;
uniform ivec2 uGridSize;
uniform vec2 uMousePx;
uniform float uMouseActive;
uniform float uScrollNorm;
uniform float uTime;
uniform int uRampLen;

out vec4 outField;

void main() {
  ivec2 fboCoord = ivec2(floor(gl_FragCoord.xy));
  ivec2 cellId = ivec2(fboCoord.x, uGridSize.y - 1 - fboCoord.y);

  vec2 cellCenter = (vec2(cellId) + 0.5) * uCellPx;
  vec2 uv = cellCenter / max(uResolution, vec2(1.0));

  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  p.y += uScrollNorm * 0.65;

  float t = uTime * 0.28;
  vec2 q = p * 2.55;

  float w1 = sin(q.x * 1.35 + t + cos(q.y * 1.15 - t * 0.72));
  float w2 = cos(q.y * 1.6 - t * 0.86 + sin((q.x + q.y) * 1.22 + t * 0.54));
  float w3 = sin(length(q - vec2(sin(t * 0.42) * 0.75, cos(t * 0.34) * 0.52 + uScrollNorm * 0.45)) * 3.15 - t * 1.08);
  float caustic = abs(sin((w1 + w2) * 1.32));

  // Full-field evaluation across every character cell (no center cutout)
  float rawField = 0.48 + 0.27 * (w1 * 0.5 + w2 * 0.5) + 0.25 * w3 - 0.20 * caustic;
  float field = clamp(smoothstep(0.08, 0.90, rawField), 0.0, 1.0);

  // Brighten nearby characters smoothly around the pointer
  float minDim = max(min(uResolution.x, uResolution.y), 1.0);
  float ptrDist = length((cellCenter - uMousePx) / minDim);
  float ptrGlow = exp(-ptrDist * ptrDist * 22.0) * uMouseActive * 0.65;
  field = clamp(field + ptrGlow, 0.0, 1.0);

  int idx = clamp(int(floor(field * float(uRampLen - 1) + 0.5)), 0, uRampLen - 1);
  float opacityScale = mix(0.16, 0.46, pow(field, 0.85));

  outField = vec4(float(idx) / 255.0, opacityScale, 0.0, 1.0);
}
`

// Pass 2: Sample integer cell data + integer-pixel glyph atlas with zero per-pixel math
const COMPOSITE_FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform sampler2D uFieldTex;
uniform vec2 uResolution;
uniform vec2 uCellPx;
uniform ivec2 uGridSize;
uniform vec3 uColor;

out vec4 outColor;

void main() {
  ivec2 cellSize = max(ivec2(uCellPx), ivec2(1));
  ivec2 fragInt = ivec2(floor(gl_FragCoord.x), floor(uResolution.y - gl_FragCoord.y));
  ivec2 cellId = fragInt / cellSize;
  ivec2 localPx = clamp(fragInt - cellId * cellSize, ivec2(0), cellSize - 1);

  ivec2 fieldCoord = ivec2(
    clamp(cellId.x, 0, max(uGridSize.x - 1, 0)),
    clamp(uGridSize.y - 1 - cellId.y, 0, max(uGridSize.y - 1, 0))
  );
  vec4 cellData = texelFetch(uFieldTex, fieldCoord, 0);
  int idx = clamp(int(floor(cellData.r * 255.0 + 0.5)), 0, 93);

  ivec2 texCoord = ivec2(idx * cellSize.x + localPx.x, localPx.y);
  float glyphAlpha = texelFetch(uAtlas, texCoord, 0).a;
  if (glyphAlpha <= 0.01) {
    discard;
  }

  float finalAlpha = glyphAlpha * cellData.g;
  outColor = vec4(uColor * finalAlpha, finalAlpha);
}
`

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc)
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs)
    if (fs) gl.deleteShader(fs)
    return null
  }

  const program = gl.createProgram()
  if (!program) {
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    return null
  }

  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.deleteShader(vs)
  gl.deleteShader(fs)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  return program
}

function parseCssColor(el: HTMLElement): [number, number, number] {
  const raw = window.getComputedStyle(el).color
  const match = raw.match(/rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)/i)
  if (!match) {
    return [16 / 255, 185 / 255, 129 / 255]
  }
  return [
    Math.min(1, Math.max(0, Number(match[1]) / 255)),
    Math.min(1, Math.max(0, Number(match[2]) / 255)),
    Math.min(1, Math.max(0, Number(match[3]) / 255)),
  ]
}

function isSoftwareRenderer(gl: WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    if (!ext) return false
    const str = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
    return /swiftshader|software|llvmpipe/i.test(str)
  } catch {
    return false
  }
}

function buildGlyphAtlas(dpr: number): {
  canvas: HTMLCanvasElement
  cellPxW: number
  cellPxH: number
} {
  const measureCanvas = document.createElement('canvas')
  const measureCtx = measureCanvas.getContext('2d')
  const cssFontPx = 13
  let cssCellW = 9
  const cssCellH = 16

  if (measureCtx) {
    measureCtx.font = `600 ${cssFontPx}px "JetBrains Mono", ui-monospace, monospace`
    const w = measureCtx.measureText('M').width || 8
    cssCellW = Math.max(8, Math.ceil(w * 1.12))
  }

  const cellPxW = Math.max(6, Math.round(cssCellW * dpr))
  const cellPxH = Math.max(10, Math.round(cssCellH * dpr))
  const fontStr = `600 ${Math.round(cssFontPx * dpr)}px "JetBrains Mono", ui-monospace, monospace`
  const centerY = Math.round(cellPxH * 0.52)

  // Measure actual pixel coverage of every printable ASCII character to sort light -> dense
  const scratch = document.createElement('canvas')
  scratch.width = cellPxW
  scratch.height = cellPxH
  const sCtx = scratch.getContext('2d', { willReadFrequently: true })

  const sortedChars = sCtx
    ? PRINTABLE_ASCII.map((ch) => {
        sCtx.clearRect(0, 0, cellPxW, cellPxH)
        sCtx.font = fontStr
        sCtx.fillStyle = '#ffffff'
        sCtx.textAlign = 'center'
        sCtx.textBaseline = 'middle'
        sCtx.fillText(ch, Math.round(cellPxW * 0.5), centerY)
        const data = sCtx.getImageData(0, 0, cellPxW, cellPxH).data
        let alphaSum = 0
        for (let p = 3; p < data.length; p += 4) {
          alphaSum += data[p]
        }
        return { ch, density: alphaSum }
      })
        .sort((a, b) => a.density - b.density)
        .map((entry) => entry.ch)
    : PRINTABLE_ASCII

  const atlas = document.createElement('canvas')
  atlas.width = cellPxW * sortedChars.length
  atlas.height = cellPxH

  const ctx = atlas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, atlas.width, atlas.height)
    ctx.font = fontStr
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    for (let i = 0; i < sortedChars.length; i++) {
      const centerX = Math.round((i + 0.5) * cellPxW)
      ctx.fillText(sortedChars[i], centerX, centerY)
    }
  }

  return { canvas: atlas, cellPxW, cellPxH }
}

export function HeroAsciiLightField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    })
    if (!gl) return

    const fieldProg = createProgram(gl, VERTEX_SHADER_SRC, FIELD_FRAG_SRC)
    const compositeProg = createProgram(gl, VERTEX_SHADER_SRC, COMPOSITE_FRAG_SRC)
    if (!fieldProg || !compositeProg) {
      if (fieldProg) gl.deleteProgram(fieldProg)
      if (compositeProg) gl.deleteProgram(compositeProg)
      return
    }

    const vao = gl.createVertexArray()
    const atlasTexture = gl.createTexture()
    const fieldTexture = gl.createTexture()
    const fieldFbo = gl.createFramebuffer()
    if (!vao || !atlasTexture || !fieldTexture || !fieldFbo) {
      if (vao) gl.deleteVertexArray(vao)
      if (atlasTexture) gl.deleteTexture(atlasTexture)
      if (fieldTexture) gl.deleteTexture(fieldTexture)
      if (fieldFbo) gl.deleteFramebuffer(fieldFbo)
      gl.deleteProgram(fieldProg)
      gl.deleteProgram(compositeProg)
      return
    }

    const fLoc = {
      uResolution: gl.getUniformLocation(fieldProg, 'uResolution'),
      uCellPx: gl.getUniformLocation(fieldProg, 'uCellPx'),
      uGridSize: gl.getUniformLocation(fieldProg, 'uGridSize'),
      uMousePx: gl.getUniformLocation(fieldProg, 'uMousePx'),
      uMouseActive: gl.getUniformLocation(fieldProg, 'uMouseActive'),
      uScrollNorm: gl.getUniformLocation(fieldProg, 'uScrollNorm'),
      uTime: gl.getUniformLocation(fieldProg, 'uTime'),
      uRampLen: gl.getUniformLocation(fieldProg, 'uRampLen'),
    }

    const cLoc = {
      uAtlas: gl.getUniformLocation(compositeProg, 'uAtlas'),
      uFieldTex: gl.getUniformLocation(compositeProg, 'uFieldTex'),
      uResolution: gl.getUniformLocation(compositeProg, 'uResolution'),
      uCellPx: gl.getUniformLocation(compositeProg, 'uCellPx'),
      uGridSize: gl.getUniformLocation(compositeProg, 'uGridSize'),
      uColor: gl.getUniformLocation(compositeProg, 'uColor'),
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const softwareGl = isSoftwareRenderer(gl)
    const maxDpr = softwareGl ? 1 : 2

    let dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
    let cellPxW = 10
    let cellPxH = 16
    let pixelW = 1
    let pixelH = 1
    let gridCols = 1
    let gridRows = 1
    let fgColor = parseCssColor(canvas)
    let isPageVisible = !document.hidden
    let contextLost = false
    let scrollNorm = window.scrollY / Math.max(window.innerHeight, 1)
    let lastPointerActivityAt = 0

    const mouse = {
      targetX: 0,
      targetY: 0,
      x: 0,
      y: 0,
      activeTarget: 0,
      active: 0,
    }

    const configureFieldFbo = (cols: number, rows: number) => {
      gl.bindTexture(gl.TEXTURE_2D, fieldTexture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)

      gl.bindFramebuffer(gl.FRAMEBUFFER, fieldFbo)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fieldTexture, 0)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    }

    const uploadAtlas = (force = false) => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, maxDpr)
      if (!force && Math.abs(nextDpr - dpr) < 0.01) return
      dpr = nextDpr

      const { canvas: atlasCanvas, cellPxW: cw, cellPxH: ch } = buildGlyphAtlas(dpr)
      cellPxW = cw
      cellPxH = ch

      gl.bindTexture(gl.TEXTURE_2D, atlasTexture)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas)
    }

    const syncSize = () => {
      const cssW = Math.max(1, window.innerWidth)
      const cssH = Math.max(1, window.innerHeight)
      uploadAtlas(false)

      pixelW = Math.max(1, Math.round(cssW * dpr))
      pixelH = Math.max(1, Math.round(cssH * dpr))

      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW
        canvas.height = pixelH
      }

      const nextCols = Math.max(1, Math.ceil(pixelW / Math.max(cellPxW, 1)))
      const nextRows = Math.max(1, Math.ceil(pixelH / Math.max(cellPxH, 1)))
      if (nextCols !== gridCols || nextRows !== gridRows) {
        gridCols = nextCols
        gridRows = nextRows
        configureFieldFbo(gridCols, gridRows)
      }

      fgColor = parseCssColor(canvas)
    }

    uploadAtlas(true)
    configureFieldFbo(gridCols, gridRows)
    syncSize()

    const renderFrame = (elapsedSec: number) => {
      if (contextLost) return

      gl.bindVertexArray(vao)

      // Pass 1: Compute field once per cell into tiny FBO
      gl.bindFramebuffer(gl.FRAMEBUFFER, fieldFbo)
      gl.viewport(0, 0, gridCols, gridRows)
      gl.disable(gl.BLEND)

      gl.useProgram(fieldProg)
      gl.uniform2f(fLoc.uResolution, pixelW, pixelH)
      gl.uniform2f(fLoc.uCellPx, cellPxW, cellPxH)
      gl.uniform2i(fLoc.uGridSize, gridCols, gridRows)
      gl.uniform2f(fLoc.uMousePx, mouse.x * dpr, mouse.y * dpr)
      gl.uniform1f(fLoc.uMouseActive, mouse.active)
      gl.uniform1f(fLoc.uScrollNorm, scrollNorm)
      gl.uniform1f(fLoc.uTime, elapsedSec)
      gl.uniform1i(fLoc.uRampLen, RAMP_LEN)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      // Pass 2: Fast integer-pixel composite to screen canvas
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, pixelW, pixelH)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)

      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

      gl.useProgram(compositeProg)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, atlasTexture)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, fieldTexture)

      gl.uniform1i(cLoc.uAtlas, 0)
      gl.uniform1i(cLoc.uFieldTex, 1)
      gl.uniform2f(cLoc.uResolution, pixelW, pixelH)
      gl.uniform2f(cLoc.uCellPx, cellPxW, cellPxH)
      gl.uniform2i(cLoc.uGridSize, gridCols, gridRows)
      gl.uniform3f(cLoc.uColor, fgColor[0], fgColor[1], fgColor[2])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    renderFrame(prefersReducedMotion ? 1.8 : 0)

    let disposed = false
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (disposed || contextLost) return
        uploadAtlas(true)
        syncSize()
        renderFrame(prefersReducedMotion ? 1.8 : performance.now() * 0.001)
      })
    }

    const handleResize = () => {
      syncSize()
      scrollNorm = window.scrollY / Math.max(window.innerHeight, 1)
      if (prefersReducedMotion) renderFrame(1.8)
    }

    const handleScroll = () => {
      scrollNorm = window.scrollY / Math.max(window.innerHeight, 1)
      if (prefersReducedMotion) renderFrame(1.8)
    }

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      mouse.targetX = e.clientX
      mouse.targetY = e.clientY
      if (mouse.active < 0.01) {
        mouse.x = mouse.targetX
        mouse.y = mouse.targetY
      }
      mouse.activeTarget = 1
      lastPointerActivityAt = performance.now()
      if (prefersReducedMotion) {
        mouse.x = mouse.targetX
        mouse.y = mouse.targetY
        mouse.active = 1
        renderFrame(1.8)
      }
    }

    const handlePointerLeave = () => {
      mouse.activeTarget = 0
      lastPointerActivityAt = performance.now()
      if (prefersReducedMotion) {
        mouse.active = 0
        renderFrame(1.8)
      }
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault()
      contextLost = true
    }

    const handleContextRestored = () => {
      contextLost = false
      uploadAtlas(true)
      configureFieldFbo(gridCols, gridRows)
      syncSize()
      renderFrame(prefersReducedMotion ? 1.8 : performance.now() * 0.001)
    }

    window.addEventListener('resize', handleResize, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('pointerleave', handlePointerLeave, { passive: true })
    canvas.addEventListener('webglcontextlost', handleContextLost)
    canvas.addEventListener('webglcontextrestored', handleContextRestored)

    let rafId: number | null = null
    let lastStepNow = performance.now()
    let lastDrawNow = 0
    const startNow = lastStepNow
    const AMBIENT_FRAME_MS = 1000 / 28
    const POINTER_BOOST_MS = 380

    if (!prefersReducedMotion) {
      const tick = (now: number) => {
        rafId = requestAnimationFrame(tick)
        if (!isPageVisible || contextLost) {
          lastStepNow = now
          return
        }

        const isPointerBurst =
          now - lastPointerActivityAt < POINTER_BOOST_MS || Math.abs(mouse.activeTarget - mouse.active) > 0.02
        if (!isPointerBurst && now - lastDrawNow < AMBIENT_FRAME_MS) {
          return
        }

        const dt = Math.min((now - lastStepNow) * 0.001, 0.06)
        lastStepNow = now
        lastDrawNow = now

        const dampFactor = 1 - Math.exp(-10 * dt)
        mouse.x += (mouse.targetX - mouse.x) * dampFactor
        mouse.y += (mouse.targetY - mouse.y) * dampFactor
        mouse.active += (mouse.activeTarget - mouse.active) * dampFactor

        renderFrame((now - startNow) * 0.001)
      }
      rafId = requestAnimationFrame(tick)
    }

    return () => {
      disposed = true
      if (rafId !== null) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerleave', handlePointerLeave)
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      canvas.removeEventListener('webglcontextrestored', handleContextRestored)
      gl.deleteTexture(atlasTexture)
      gl.deleteTexture(fieldTexture)
      gl.deleteFramebuffer(fieldFbo)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(fieldProg)
      gl.deleteProgram(compositeProg)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full text-[#10b981] print:hidden"
    />
  )
}
