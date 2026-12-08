'use client'

import {
  useEffect,
  useRef,
  type MutableRefObject,
  type RefObject,
} from 'react'
import {
  CanvasTexture,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from 'three'
import {
  getProjectSchematicCanvas,
  type ProjectVisualKind,
} from './projectSchematics'

export interface ProjectWebGLMediaItem {
  id: string
  visual: ProjectVisualKind
}

interface ProjectsWebGLOverlayProps {
  stageRef: RefObject<HTMLDivElement | null>
  slotsRef: MutableRefObject<Map<string, HTMLElement>>
  hiddenProjectId?: string | null
  items: ProjectWebGLMediaItem[]
  isInView: boolean
  onReady: () => void
}

interface PlaneUniforms {
  [uniform: string]: { value: unknown }
  uMap: { value: CanvasTexture | DataTexture }
  uTime: { value: number }
  uVelocity: { value: number }
  uHover: { value: number }
  uRadius: { value: number }
  uTextureReady: { value: number }
  uMouse: { value: Vector2 }
  uPlaneSize: { value: Vector2 }
  uTextureSize: { value: Vector2 }
}

interface PlaneRuntime {
  id: string
  mesh: Mesh
  material: ShaderMaterial
  uniforms: PlaneUniforms
  texture: CanvasTexture | null
  prevLeft: number | null
  velocity: number
  hover: number
  hoverTarget: number
  mouseX: number
  mouseY: number
  prevMouseX: number
  pointerVel: number
  radius: number
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uVelocity;
  uniform float uHover;
  uniform vec2 uMouse;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float vertDist = length(uv - uMouse);
    float bendX = sin(uv.y * 3.14159265) * uVelocity * 0.085;
    float rippleZ = sin(vertDist * 12.0 - uTime * 3.6)
      * exp(-vertDist * 3.8)
      * uHover
      * 18.0;

    pos.x += bendX;
    pos.z += rippleZ;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uVelocity;
  uniform float uHover;
  uniform float uRadius;
  uniform float uTextureReady;
  uniform vec2 uMouse;
  uniform vec2 uPlaneSize;
  uniform vec2 uTextureSize;

  float roundedBoxSdf(vec2 uvCoord, vec2 planeSize, float radius) {
    vec2 pixelPos = (uvCoord - 0.5) * planeSize;
    vec2 halfSize = max(planeSize * 0.5 - radius, vec2(0.0));
    vec2 dVec = abs(pixelPos) - halfSize;
    return length(max(dVec, vec2(0.0))) + min(max(dVec.x, dVec.y), 0.0) - radius;
  }

  void main() {
    if (uTextureReady < 0.5) {
      discard;
    }

    vec2 s = max(uPlaneSize, vec2(1.0));
    vec2 i = max(uTextureSize, vec2(1.0));
    float rs = s.x / s.y;
    float ri = i.x / i.y;

    vec2 newSize = rs < ri
      ? vec2(i.x * s.y / i.y, s.y)
      : vec2(s.x, i.y * s.x / i.x);
    vec2 offset = (rs < ri
      ? vec2((newSize.x - s.x) * 0.5, 0.0)
      : vec2(0.0, (newSize.y - s.y) * 0.5)) / newSize;

    vec2 centeredUv = vUv - 0.5;
    float hoverZoom = mix(1.0, 1.045, uHover);
    float fragDist = length(vUv - uMouse);
    float fragRipple = sin(fragDist * 14.0 - uTime * 4.0)
      * exp(-fragDist * 4.5)
      * uHover
      * 0.004;

    vec2 zoomUv = centeredUv / hoverZoom
      + 0.5
      - vec2(uVelocity * 0.022, 0.0)
      + (vUv - uMouse) * fragRipple;

    vec2 clampedZoomUv = clamp(zoomUv, vec2(0.0), vec2(1.0));
    vec2 baseUv = clampedZoomUv * s / newSize + offset;

    vec2 rgbShift = vec2(uVelocity * 0.012, 0.0);
    float r = texture2D(uMap, clamp(baseUv + rgbShift, vec2(0.0), vec2(1.0))).r;
    float g = texture2D(uMap, clamp(baseUv, vec2(0.0), vec2(1.0))).g;
    float b = texture2D(uMap, clamp(baseUv - rgbShift, vec2(0.0), vec2(1.0))).b;

    float bottomScrim = mix(0.28, 0.0, smoothstep(0.0, 0.5, vUv.y));
    vec2 glintUv = vec2(
      0.5 - (uMouse.x - 0.5) * 0.84,
      0.5 - (uMouse.y - 0.5) * 0.84
    );
    float specGleam = smoothstep(0.65, 0.0, length(vUv - glintUv)) * uHover * 0.1;
    vec3 litColor = vec3(r, g, b) * (1.0 - bottomScrim) + vec3(1.0, 0.96, 0.84) * specGleam;

    float sdf = roundedBoxSdf(vUv, uPlaneSize, uRadius);
    float innerRim = smoothstep(-2.4, -1.1, sdf) * (1.0 - smoothstep(-0.35, 0.5, sdf));
    float diagTopLeft = (1.0 - vUv.x + vUv.y) * 0.5;
    float diagBottomRight = 1.0 - diagTopLeft;
    float rimIntensity = (0.14 + diagTopLeft * diagTopLeft * 0.44 + diagBottomRight * diagBottomRight * 0.16)
      * mix(1.0, 1.45, uHover);

    vec3 finalRgb = litColor + vec3(0.92, 0.86, 0.68) * innerRim * rimIntensity;
    float cornerAlpha = 1.0 - smoothstep(-1.0, 1.0, sdf);

    gl_FragColor = vec4(finalRgb, cornerAlpha);
    #include <colorspace_fragment>
  }
`

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') return { supported: false, isSoftwareGl: false }
  try {
    const probe = document.createElement('canvas')
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probe.getContext('webgl') as WebGLRenderingContext | null)
    if (!gl) return { supported: false, isSoftwareGl: false }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
    const rendererStr = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
      : ''
    const isSoftwareGl = /swiftshader|software|llvmpipe/i.test(rendererStr)
    return { supported: true, isSoftwareGl }
  } catch {
    return { supported: false, isSoftwareGl: false }
  }
}

export default function ProjectsWebGLOverlay({
  stageRef,
  slotsRef,
  hiddenProjectId,
  items,
  isInView,
  onReady,
}: ProjectsWebGLOverlayProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const itemsRef = useRef(items)
  itemsRef.current = items
  const hiddenIdRef = useRef(hiddenProjectId)
  hiddenIdRef.current = hiddenProjectId
  const isInViewRef = useRef(isInView)
  isInViewRef.current = isInView
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady

  const syncOnceRef = useRef<(() => void) | null>(null)
  const loopControlRef = useRef<{ start: () => void; stop: () => void } | null>(null)

  useEffect(() => {
    const hostEl = hostRef.current
    const stageEl = stageRef.current
    if (!hostEl || !stageEl) return

    const { supported, isSoftwareGl } = detectSoftwareWebGL()
    if (!supported) return

    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.outputColorSpace = SRGBColorSpace
    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2))
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.pointerEvents = 'none'
    hostEl.appendChild(renderer.domElement)

    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 1000)
    camera.position.set(0, 0, 100)

    const sharedGeometry = new PlaneGeometry(1, 1, 32, 32)
    const placeholderTexture = new DataTexture(new Uint8Array([2, 44, 34, 0]), 1, 1, RGBAFormat)
    placeholderTexture.needsUpdate = true

    const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy?.() || 1)
    const runtimes = new Map<string, PlaneRuntime>()

    const stageSize = { width: 1, height: 1 }

    const updateCameraAndRendererSize = () => {
      const rect = stageEl.getBoundingClientRect()
      const w = Math.max(1, Math.round(rect.width))
      const h = Math.max(1, Math.round(rect.height))
      if (w === stageSize.width && h === stageSize.height) return
      stageSize.width = w
      stageSize.height = h

      renderer.setSize(w, h, false)
      camera.left = -w * 0.5
      camera.right = w * 0.5
      camera.top = h * 0.5
      camera.bottom = -h * 0.5
      camera.updateProjectionMatrix()

      runtimes.forEach((rt) => {
        const slotEl = slotsRef.current.get(rt.id)
        if (slotEl) {
          const radius = parseFloat(window.getComputedStyle(slotEl).borderTopLeftRadius) || 16
          rt.radius = radius
          rt.uniforms.uRadius.value = radius
          rt.prevLeft = null
        }
      })
    }

    // Build plane + crisp schematic CanvasTexture for every known item
    itemsRef.current.forEach((item) => {
      const slotEl = slotsRef.current.get(item.id)
      const initialRadius = slotEl
        ? parseFloat(window.getComputedStyle(slotEl).borderTopLeftRadius) || 16
        : 16

      const uniforms: PlaneUniforms = {
        uMap: { value: placeholderTexture },
        uTime: { value: 0 },
        uVelocity: { value: 0 },
        uHover: { value: 0 },
        uRadius: { value: initialRadius },
        uTextureReady: { value: 0 },
        uMouse: { value: new Vector2(0.5, 0.5) },
        uPlaneSize: { value: new Vector2(640, 400) },
        uTextureSize: { value: new Vector2(1280, 800) },
      }

      const material = new ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        depthWrite: false,
      })

      const mesh = new Mesh(sharedGeometry, material)
      mesh.frustumCulled = false
      scene.add(mesh)

      const schematicCanvas = getProjectSchematicCanvas(item.visual)
      let tex: CanvasTexture | null = null
      if (schematicCanvas) {
        tex = new CanvasTexture(schematicCanvas)
        tex.colorSpace = SRGBColorSpace
        tex.anisotropy = maxAnisotropy
        tex.generateMipmaps = true
        tex.minFilter = LinearMipmapLinearFilter
        tex.magFilter = LinearFilter
        tex.needsUpdate = true

        uniforms.uMap.value = tex
        uniforms.uTextureSize.value.set(schematicCanvas.width, schematicCanvas.height)
        uniforms.uTextureReady.value = 1
      }

      runtimes.set(item.id, {
        id: item.id,
        mesh,
        material,
        uniforms,
        texture: tex,
        prevLeft: null,
        velocity: 0,
        hover: 0,
        hoverTarget: 0,
        mouseX: 0.5,
        mouseY: 0.5,
        prevMouseX: 0.5,
        pointerVel: 0,
        radius: initialRadius,
      })
    })

    updateCameraAndRendererSize()

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const stepAndRender = (dt: number, elapsedSec: number) => {
      const rectStage = stageEl.getBoundingClientRect()
      const activeIds = new Set(itemsRef.current.map((item) => item.id))

      runtimes.forEach((rt) => {
        const slotEl = slotsRef.current.get(rt.id)
        const isVisibleItem = activeIds.has(rt.id) && Boolean(slotEl)
        const isHiddenForOverlay = rt.id === hiddenIdRef.current

        if (!isVisibleItem || !slotEl || isHiddenForOverlay) {
          rt.mesh.visible = false
          return
        }

        const rect = slotEl.getBoundingClientRect()
        if (rect.width <= 0 || rect.height <= 0) {
          rt.mesh.visible = false
          return
        }

        rt.mesh.visible = true
        const localCenterX = rect.left - rectStage.left + rect.width * 0.5
        const localCenterY = rect.top - rectStage.top + rect.height * 0.5
        const worldX = localCenterX - stageSize.width * 0.5
        const worldY = -(localCenterY - stageSize.height * 0.5)

        rt.mesh.position.set(worldX, worldY, 0)
        rt.mesh.scale.set(rect.width, rect.height, 1)

        let rawVelocity = 0
        if (rt.prevLeft !== null && dt > 0) {
          const pxPerSec = (rect.left - rt.prevLeft) / Math.max(dt, 0.008)
          rawVelocity += MathUtils.clamp(pxPerSec / 1800, -1, 1)
        }
        rt.prevLeft = rect.left

        if (!prefersReducedMotion && dt > 0 && rt.hoverTarget > 0.5) {
          const pointerDx = (rt.mouseX - rt.prevMouseX) / Math.max(dt, 0.016)
          rt.pointerVel = MathUtils.clamp(pointerDx * 0.035, -0.22, 0.22)
        } else {
          rt.pointerVel = 0
        }
        rt.prevMouseX = rt.mouseX
        rawVelocity = MathUtils.clamp(rawVelocity + rt.pointerVel, -1, 1)

        if (prefersReducedMotion) {
          rt.velocity = 0
          rt.hover = rt.hoverTarget
        } else {
          rt.velocity = MathUtils.damp(rt.velocity, rawVelocity, 9, dt)
          rt.hover = MathUtils.damp(rt.hover, rt.hoverTarget, 6, dt)
          rt.uniforms.uMouse.value.x = MathUtils.damp(rt.uniforms.uMouse.value.x, rt.mouseX, 8, dt)
          rt.uniforms.uMouse.value.y = MathUtils.damp(rt.uniforms.uMouse.value.y, rt.mouseY, 8, dt)
        }

        rt.uniforms.uTime.value = prefersReducedMotion ? 0 : elapsedSec
        rt.uniforms.uVelocity.value = Math.abs(rt.velocity) < 0.001 ? 0 : rt.velocity
        rt.uniforms.uHover.value = rt.hover
        rt.uniforms.uPlaneSize.value.set(rect.width, rect.height)
      })

      renderer.render(scene, camera)
    }

    syncOnceRef.current = () => {
      updateCameraAndRendererSize()
      stepAndRender(0.016, performance.now() * 0.001)
    }

    // Initial render + notify parent once drawn
    stepAndRender(0, 0)
    let readyCanceled = false
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!readyCanceled) {
          syncOnceRef.current?.()
          onReadyRef.current()
        }
      })
    })

    // Pointer tracking
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      runtimes.forEach((rt) => {
        const el = slotsRef.current.get(rt.id)
        if (!el || !itemsRef.current.some((item) => item.id === rt.id)) {
          rt.hoverTarget = 0
          return
        }
        const rect = el.getBoundingClientRect()
        const inside =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom

        if (inside && rect.width > 0 && rect.height > 0) {
          rt.hoverTarget = 1
          rt.mouseX = MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1)
          rt.mouseY = MathUtils.clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1)
        } else {
          rt.hoverTarget = 0
        }
      })
    }

    const handlePointerLeave = () => {
      runtimes.forEach((rt) => {
        rt.hoverTarget = 0
      })
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('mouseleave', handlePointerLeave, { passive: true })

    const resizeObserver = new ResizeObserver(() => {
      updateCameraAndRendererSize()
      stepAndRender(0.016, performance.now() * 0.001)
    })
    resizeObserver.observe(stageEl)

    // Animation loop gated by viewport visibility & overlay state
    let rafId: number | null = null
    let lastNow = performance.now()

    const tick = (now: number) => {
      if (!isInViewRef.current || Boolean(hiddenIdRef.current)) {
        rafId = null
        return
      }
      const dt = Math.min((now - lastNow) * 0.001, 0.05)
      lastNow = now
      stepAndRender(dt, now * 0.001)
      rafId = requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (rafId !== null) return
      if (!isInViewRef.current || Boolean(hiddenIdRef.current)) return
      lastNow = performance.now()
      rafId = requestAnimationFrame(tick)
    }

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    loopControlRef.current = { start: startLoop, stop: stopLoop }
    if (isInViewRef.current && !hiddenIdRef.current) {
      startLoop()
    }

    return () => {
      readyCanceled = true
      stopLoop()
      loopControlRef.current = null
      syncOnceRef.current = null
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('mouseleave', handlePointerLeave)

      runtimes.forEach((rt) => {
        scene.remove(rt.mesh)
        rt.material.dispose()
        rt.texture?.dispose()
      })
      runtimes.clear()
      sharedGeometry.dispose()
      placeholderTexture.dispose()
      renderer.dispose()
      if (renderer.domElement.parentElement === hostEl) {
        hostEl.removeChild(renderer.domElement)
      }
    }
  }, [stageRef, slotsRef])

  // Sync plane visibility, filter changes, and RAF pausing immediately
  useEffect(() => {
    syncOnceRef.current?.()
    if (isInView && !hiddenProjectId) {
      loopControlRef.current?.start()
    } else {
      loopControlRef.current?.stop()
    }
  }, [isInView, hiddenProjectId, items])

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[15]"
    />
  )
}
