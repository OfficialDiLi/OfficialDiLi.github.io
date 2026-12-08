'use client'

import { useEffect, useRef, type RefObject } from 'react'

interface HeroAsciiLightFieldProps {
  containerRef: RefObject<HTMLElement | null>
}

const RAMP = ' .:-=+*#%@'

const VERTEX_SHADER_SRC = `#version 300 es
void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  gl_Position = vec4(pos, 0.0, 1.0);
}
`

const FRAGMENT_SHADER_SRC = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform vec2 uResolution;
uniform vec2 uCellPx;
uniform vec2 uMousePx;
uniform float uMouseActive;
uniform float uTime;
uniform vec3 uColor;
uniform int uRampLen;

out vec4 outColor;

void main() {
  ivec2 cellSize = max(ivec2(uCellPx), ivec2(1));
  ivec2 fragInt = ivec2(floor(gl_FragCoord.x), floor(uResolution.y - gl_FragCoord.y));
  ivec2 cellId = fragInt / cellSize;
  ivec2 localPx = clamp(fragInt - cellId * cellSize, ivec2(0), cellSize - 1);

  // Single field evaluation at the center of this character cell
  vec2 cellCenter = (vec2(cellId) + 0.5) * vec2(cellSize);
  vec2 uv = cellCenter / max(uResolution, vec2(1.0));

  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Organic drifting plasma + caustic wave interference
  float t = uTime * 0.28;
  vec2 q = p * 2.55;

  float w1 = sin(q.x * 1.35 + t + cos(q.y * 1.15 - t * 0.72));
  float w2 = cos(q.y * 1.6 - t * 0.86 + sin((q.x + q.y) * 1.22 + t * 0.54));
  float w3 = sin(length(q - vec2(sin(t * 0.42) * 0.75, cos(t * 0.34) * 0.52)) * 3.15 - t * 1.08);
  float caustic = abs(sin((w1 + w2) * 1.32));

  float rawField = 0.46 + 0.27 * (w1 * 0.5 + w2 * 0.5) + 0.25 * w3 - 0.24 * caustic;
  float field = smoothstep(0.16, 0.86, rawField);

  // Empty the field cleanly behind the center of the hero box
  vec2 centerDelta = (uv - vec2(0.5, 0.49)) / vec2(0.32, 0.30);
  float centerMask = smoothstep(0.58, 1.32, length(centerDelta));
  field *= centerMask;

  // Brighten nearby characters smoothly around the pointer
  float minDim = max(min(uResolution.x, uResolution.y), 1.0);
  float ptrDist = length((cellCenter - uMousePx) / minDim);
  float ptrGlow = exp(-ptrDist * ptrDist * 26.0) * uMouseActive * 0.68;
  field = clamp(field + ptrGlow * mix(0.24, 1.0, centerMask), 0.0, 1.0);

  int idx = clamp(int(floor(field * float(uRampLen - 1) + 0.5)), 0, uRampLen - 1);
  if (idx == 0) {
    discard;
  }

  ivec2 texCoord = ivec2(idx * cellSize.x + localPx.x, localPx.y);
  float glyphAlpha = texelFetch(uAtlas, texCoord, 0).a;
  if (glyphAlpha <= 0.01) {
    discard;
  }

  float opacityScale = mix(0.18, 0.52, pow(field, 0.85));
  float finalAlpha = glyphAlpha * opacityScale;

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
    return [2 / 255, 44 / 255, 34 / 255]
  }
  return [
    Math.min(1, Math.max(0, Number(match[1]) / 255)),
    Math.min(1, Math.max(0, Number(match[2]) / 255)),
    Math.min(1, Math.max(0, Number(match[3]) / 255)),
  ]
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

  // Whole physical pixels at current DPR so glyphs stay razor sharp
  const cellPxW = Math.max(6, Math.round(cssCellW * dpr))
  const cellPxH = Math.max(10, Math.round(cssCellH * dpr))

  const atlas = document.createElement('canvas')
  atlas.width = cellPxW * RAMP.length
  atlas.height = cellPxH

  const ctx = atlas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, atlas.width, atlas.height)
    ctx.font = `600 ${Math.round(cssFontPx * dpr)}px "JetBrains Mono", ui-monospace, monospace`
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const centerY = Math.round(cellPxH * 0.52)
    for (let i = 0; i < RAMP.length; i++) {
      const ch = RAMP[i]
      if (ch === ' ') continue
      const centerX = Math.round((i + 0.5) * cellPxW)
      ctx.fillText(ch, centerX, centerY)
    }
  }

  return { canvas: atlas, cellPxW, cellPxH }
}

export function HeroAsciiLightField({ containerRef }: HeroAsciiLightFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    })
    if (!gl) return

    const program = createProgram(gl, VERTEX_SHADER_SRC, FRAGMENT_SHADER_SRC)
    if (!program) return

    const vao = gl.createVertexArray()
    const atlasTexture = gl.createTexture()
    if (!vao || !atlasTexture) {
      if (vao) gl.deleteVertexArray(vao)
      if (atlasTexture) gl.deleteTexture(atlasTexture)
      gl.deleteProgram(program)
      return
    }

    const uAtlasLoc = gl.getUniformLocation(program, 'uAtlas')
    const uResolutionLoc = gl.getUniformLocation(program, 'uResolution')
    const uCellPxLoc = gl.getUniformLocation(program, 'uCellPx')
    const uMousePxLoc = gl.getUniformLocation(program, 'uMousePx')
    const uMouseActiveLoc = gl.getUniformLocation(program, 'uMouseActive')
    const uTimeLoc = gl.getUniformLocation(program, 'uTime')
    const uColorLoc = gl.getUniformLocation(program, 'uColor')
    const uRampLenLoc = gl.getUniformLocation(program, 'uRampLen')

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let dpr = Math.min(window.devicePixelRatio || 1, 3)
    let cellPxW = 10
    let cellPxH = 16
    let pixelW = 1
    let pixelH = 1
    let fgColor = parseCssColor(canvas)
    let isInView = true
    let isPageVisible = !document.hidden
    let contextLost = false

    const mouse = {
      targetX: 0,
      targetY: 0,
      x: 0,
      y: 0,
      activeTarget: 0,
      active: 0,
    }

    const uploadAtlas = (force = false) => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 3)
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
      const rect = container.getBoundingClientRect()
      const cssW = Math.max(1, rect.width)
      const cssH = Math.max(1, rect.height)
      uploadAtlas(false)

      pixelW = Math.max(1, Math.round(cssW * dpr))
      pixelH = Math.max(1, Math.round(cssH * dpr))

      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW
        canvas.height = pixelH
      }
      fgColor = parseCssColor(canvas)
    }

    uploadAtlas(true)
    syncSize()

    const renderFrame = (elapsedSec: number) => {
      if (contextLost) return

      gl.viewport(0, 0, pixelW, pixelH)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)

      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

      gl.useProgram(program)
      gl.bindVertexArray(vao)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, atlasTexture)

      gl.uniform1i(uAtlasLoc, 0)
      gl.uniform2f(uResolutionLoc, pixelW, pixelH)
      gl.uniform2f(uCellPxLoc, cellPxW, cellPxH)
      gl.uniform2f(uMousePxLoc, mouse.x * dpr, mouse.y * dpr)
      gl.uniform1f(uMouseActiveLoc, mouse.active)
      gl.uniform1f(uTimeLoc, elapsedSec)
      gl.uniform3f(uColorLoc, fgColor[0], fgColor[1], fgColor[2])
      gl.uniform1i(uRampLenLoc, RAMP.length)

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

    const resizeObserver = new ResizeObserver(() => {
      syncSize()
      if (prefersReducedMotion) {
        renderFrame(1.8)
      }
    })
    resizeObserver.observe(container)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) {
          isInView = entry.isIntersecting
        }
      },
      { rootMargin: '120px 0px' }
    )
    intersectionObserver.observe(container)

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const rect = container.getBoundingClientRect()
      mouse.targetX = e.clientX - rect.left
      mouse.targetY = e.clientY - rect.top
      if (mouse.active < 0.01) {
        mouse.x = mouse.targetX
        mouse.y = mouse.targetY
      }
      mouse.activeTarget = 1
      if (prefersReducedMotion) {
        mouse.x = mouse.targetX
        mouse.y = mouse.targetY
        mouse.active = 1
        renderFrame(1.8)
      }
    }

    const handlePointerLeave = () => {
      mouse.activeTarget = 0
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
      syncSize()
      renderFrame(prefersReducedMotion ? 1.8 : performance.now() * 0.001)
    }

    container.addEventListener('pointermove', handlePointerMove, { passive: true })
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true })
    canvas.addEventListener('webglcontextlost', handleContextLost)
    canvas.addEventListener('webglcontextrestored', handleContextRestored)

    let rafId: number | null = null
    let lastNow = performance.now()
    const startNow = lastNow

    if (!prefersReducedMotion) {
      const tick = (now: number) => {
        rafId = requestAnimationFrame(tick)
        if (!isInView || !isPageVisible || contextLost) {
          lastNow = now
          return
        }

        const dt = Math.min((now - lastNow) * 0.001, 0.05)
        lastNow = now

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
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerleave', handlePointerLeave)
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      canvas.removeEventListener('webglcontextrestored', handleContextRestored)
      gl.deleteTexture(atlasTexture)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(program)
    }
  }, [containerRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full text-current"
    />
  )
}
