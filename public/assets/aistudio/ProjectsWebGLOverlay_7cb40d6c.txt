import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type MutableRefObject,
  type RefObject,
} from 'react';
import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Mesh,
  MeshBasicNodeMaterial,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
} from 'three/webgpu';
import {
  Fn,
  abs,
  clamp,
  exp,
  float,
  length,
  max,
  min,
  mix,
  positionLocal,
  select,
  sin,
  smoothstep,
  texture,
  time,
  uniform,
  uv,
  vec2,
  vec3,
} from 'three/tsl';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { createWebGPURenderer } from '../lib/createWebGPURenderer';
import { usePerformance } from '../context/PerformanceContext';

export interface ProjectWebGLMediaItem {
  id: string;
  src: string;
}

export interface ProjectTiltVector {
  nx: number;
  ny: number;
  active: number;
}

interface ProjectsWebGLOverlayProps {
  stageRef: RefObject<HTMLDivElement | null>;
  slotsRef: MutableRefObject<Map<string, HTMLElement>>;
  tiltVectorsRef?: MutableRefObject<Map<string, ProjectTiltVector>>;
  hiddenProjectId?: string | null;
  items: ProjectWebGLMediaItem[];
  isInView: boolean;
  onReady: () => void;
}

interface PlaneRuntime {
  mesh: Mesh | null;
  bundle: PlaneNodeBundle;
  texture: Texture | null;
  prevLeft: number | null;
  velocity: number;
  hover: number;
  hoverTarget: number;
  mouseX: number;
  mouseY: number;
  radius: number;
}

function createPlaneBundle(placeholderTexture: Texture) {
  const mapNode = texture(placeholderTexture);
  const uVelocity = uniform(0);
  const uHover = uniform(0);
  const uTiltActive = uniform(0);
  const uRadius = uniform(20);
  const uTextureReady = uniform(0);
  const uMouse = uniform(new Vector2(0.5, 0.5));
  const uPlaneSize = uniform(new Vector2(640, 400));
  const uTextureSize = uniform(new Vector2(1600, 1000));

  const material = new MeshBasicNodeMaterial();
  material.transparent = true;
  material.toneMapped = false;
  material.depthWrite = false;

  const vertDist = length(uv().sub(uMouse));
  const bendX = sin(uv().y.mul(Math.PI)).mul(uVelocity).mul(0.085);
  const rippleZ = sin(vertDist.mul(12.0).sub(time.mul(3.6)))
    .mul(exp(vertDist.mul(-3.8)))
    .mul(uHover)
    .mul(18.0);
  material.positionNode = vec3(
    positionLocal.x.add(bendX),
    positionLocal.y,
    positionLocal.z.add(rippleZ),
  );

  const computeRoundedBoxSdf = () => {
    const pixelPos = uv().sub(0.5).mul(uPlaneSize);
    const halfSize = max(uPlaneSize.mul(0.5).sub(uRadius), vec2(0.0, 0.0));
    const dVec = abs(pixelPos).sub(halfSize);
    return length(max(dVec, vec2(0.0, 0.0)))
      .add(min(max(dVec.x, dVec.y), 0.0))
      .sub(uRadius);
  };

  material.colorNode = Fn(() => {
    const s = max(uPlaneSize, vec2(1.0, 1.0));
    const i = max(uTextureSize, vec2(1.0, 1.0));
    const rs = s.x.div(s.y);
    const ri = i.x.div(i.y);
    const cond = rs.lessThan(ri);

    const newSize = select(
      cond,
      vec2(i.x.mul(s.y).div(i.y), s.y),
      vec2(s.x, i.y.mul(s.x).div(i.x)),
    );
    const offset = select(
      cond,
      vec2(newSize.x.sub(s.x).mul(0.5), 0.0),
      vec2(0.0, newSize.y.sub(s.y).mul(0.5)),
    ).div(newSize);

    const centeredUv = uv().sub(0.5);
    const hoverZoom = mix(float(1.0), float(1.045), uHover);
    const fragDist = length(uv().sub(uMouse));
    const fragRipple = sin(fragDist.mul(14.0).sub(time.mul(4.0)))
      .mul(exp(fragDist.mul(-4.5)))
      .mul(uHover)
      .mul(0.004);

    const zoomUv = centeredUv
      .div(hoverZoom)
      .add(0.5)
      .sub(vec2(uVelocity.mul(0.022), 0.0))
      .add(uv().sub(uMouse).mul(fragRipple));

    const clampedZoomUv = clamp(zoomUv, vec2(0.0, 0.0), vec2(1.0, 1.0));
    const baseUv = clampedZoomUv.mul(s).div(newSize).add(offset);

    const rgbShift = vec2(uVelocity.mul(0.012), 0.0);
    const r = texture(mapNode, clamp(baseUv.add(rgbShift), vec2(0.0, 0.0), vec2(1.0, 1.0))).r;
    const g = texture(mapNode, clamp(baseUv, vec2(0.0, 0.0), vec2(1.0, 1.0))).g;
    const b = texture(mapNode, clamp(baseUv.sub(rgbShift), vec2(0.0, 0.0), vec2(1.0, 1.0))).b;

    const bottomScrim = mix(float(0.32), float(0.0), smoothstep(0.0, 0.5, uv().y));
    const glintUv = vec2(
      float(0.5).sub(uMouse.x.sub(0.5).mul(0.84)),
      float(0.5).sub(uMouse.y.sub(0.5).mul(0.84)),
    );
    const specGleam = smoothstep(0.65, 0.0, length(uv().sub(glintUv))).mul(uTiltActive).mul(0.085);
    const litColor = vec3(r, g, b)
      .mul(float(1.0).sub(bottomScrim))
      .add(vec3(specGleam, specGleam, specGleam));

    const sdf = computeRoundedBoxSdf();
    const innerRim = smoothstep(-2.4, -1.1, sdf).mul(
      float(1.0).sub(smoothstep(-0.35, 0.5, sdf)),
    );
    const diagTopLeft = float(1.0).sub(uv().x).add(uv().y).mul(0.5);
    const diagBottomRight = float(1.0).sub(diagTopLeft);
    const rimIntensity = float(0.14)
      .add(diagTopLeft.mul(diagTopLeft).mul(0.46))
      .add(diagBottomRight.mul(diagBottomRight).mul(0.18))
      .mul(mix(float(1.0), float(1.45), uHover));

    return litColor.add(vec3(0.92, 0.96, 1.0).mul(innerRim).mul(rimIntensity));
  })();

  material.opacityNode = Fn(() => {
    const sdf = computeRoundedBoxSdf();
    const cornerAlpha = float(1.0).sub(smoothstep(-1.0, 1.0, sdf));
    return select(uTextureReady.greaterThan(0.5), cornerAlpha, float(0.0));
  })();

  return {
    material,
    mapNode,
    uVelocity,
    uHover,
    uTiltActive,
    uRadius,
    uTextureReady,
    uMouse,
    uPlaneSize,
    uTextureSize,
  };
}

type PlaneNodeBundle = ReturnType<typeof createPlaneBundle>;

function ProjectPlanesScene({
  stageRef,
  slotsRef,
  tiltVectorsRef,
  hiddenProjectId,
  items,
  onReady,
}: Omit<ProjectsWebGLOverlayProps, 'isInView'>) {
  const { camera, size, gl } = useThree();
  const sharedGeometry = useMemo(() => new PlaneGeometry(1, 1, 32, 32), []);
  const meshesRef = useRef<Map<string, Mesh | null>>(new Map());
  const runtimesRef = useRef<Map<string, PlaneRuntime>>(new Map());
  const readyCountRef = useRef(0);
  const readyNotifiedRef = useRef(false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const placeholderTexture = useMemo(() => {
    const tex = new DataTexture(new Uint8Array([5, 5, 7, 0]), 1, 1, RGBAFormat);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const bundlesById = useMemo(() => {
    const map = new Map<string, PlaneNodeBundle>();
    items.forEach((item) => {
      map.set(item.id, createPlaneBundle(placeholderTexture));
    });
    return map;
  }, [items, placeholderTexture]);

  useLayoutEffect(() => {
    if (camera instanceof OrthographicCamera) {
      camera.left = -size.width / 2;
      camera.right = size.width / 2;
      camera.top = size.height / 2;
      camera.bottom = -size.height / 2;
      camera.zoom = 1;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  useEffect(() => {
    let cancelled = false;
    const loader = new TextureLoader();
    const rendererWithAniso = gl as unknown as {
      capabilities?: { getMaxAnisotropy?: () => number };
    };
    const maxAnisotropy = Math.min(
      4,
      rendererWithAniso.capabilities?.getMaxAnisotropy?.() ?? 4,
    );
    const loadedTextures: Texture[] = [];

    readyCountRef.current = 0;
    readyNotifiedRef.current = false;

    items.forEach((item) => {
      const bundle = bundlesById.get(item.id);
      if (!bundle) return;

      const slotEl = slotsRef.current.get(item.id);
      const computedRadius = slotEl
        ? parseFloat(window.getComputedStyle(slotEl).borderTopLeftRadius) || 20
        : 20;

      const existing = runtimesRef.current.get(item.id);
      runtimesRef.current.set(item.id, {
        mesh: existing?.mesh ?? meshesRef.current.get(item.id) ?? null,
        bundle,
        texture: null,
        prevLeft: null,
        velocity: 0,
        hover: 0,
        hoverTarget: 0,
        mouseX: 0.5,
        mouseY: 0.5,
        radius: computedRadius,
      });
      bundle.uRadius.value = computedRadius;

      loader.load(item.src, (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = SRGBColorSpace;
        tex.anisotropy = maxAnisotropy;
        tex.generateMipmaps = true;
        tex.minFilter = LinearMipmapLinearFilter;
        tex.magFilter = LinearFilter;
        tex.needsUpdate = true;

        loadedTextures.push(tex);
        const rt = runtimesRef.current.get(item.id);
        if (rt) {
          rt.texture = tex;
        }
        bundle.mapNode.value = tex;
        const imgWidth = (tex.image as HTMLImageElement | undefined)?.width || 1600;
        const imgHeight = (tex.image as HTMLImageElement | undefined)?.height || 1000;
        bundle.uTextureSize.value.set(imgWidth, imgHeight);
        bundle.uTextureReady.value = 1;

        readyCountRef.current += 1;
        if (readyCountRef.current >= items.length && !readyNotifiedRef.current) {
          readyNotifiedRef.current = true;
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              if (!cancelled) onReadyRef.current();
            });
          });
        }
      });
    });

    const handleResize = () => {
      items.forEach((item) => {
        const slotEl = slotsRef.current.get(item.id);
        const rt = runtimesRef.current.get(item.id);
        if (slotEl && rt) {
          const radius = parseFloat(window.getComputedStyle(slotEl).borderTopLeftRadius) || 20;
          rt.radius = radius;
          rt.bundle.uRadius.value = radius;
          rt.prevLeft = null;
        }
      });
    };

    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      loadedTextures.forEach((tex) => tex.dispose());
      bundlesById.forEach((bundle) => bundle.material.dispose());
      runtimesRef.current.clear();
    };
  }, [items, bundlesById, gl, slotsRef]);

  useEffect(() => {
    return () => {
      sharedGeometry.dispose();
      placeholderTexture.dispose();
    };
  }, [sharedGeometry, placeholderTexture]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      items.forEach((item) => {
        const el = slotsRef.current.get(item.id);
        const rt = runtimesRef.current.get(item.id);
        if (!el || !rt) return;

        const rect = el.getBoundingClientRect();
        const inside =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;

        if (inside && rect.width > 0 && rect.height > 0) {
          rt.hoverTarget = 1;
          rt.mouseX = MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1);
          rt.mouseY = MathUtils.clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1);
        } else {
          rt.hoverTarget = 0;
        }
      });
    };

    const handlePointerLeave = () => {
      runtimesRef.current.forEach((rt) => {
        rt.hoverTarget = 0;
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [items, slotsRef]);

  useFrame((_, delta) => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const dt = Math.min(delta, 0.05);
    const stageRect = stageEl.getBoundingClientRect();

    items.forEach((item) => {
      const slotEl = slotsRef.current.get(item.id);
      const rt = runtimesRef.current.get(item.id);
      const mesh = rt?.mesh ?? meshesRef.current.get(item.id);
      if (!slotEl || !rt || !mesh) return;

      mesh.visible = item.id !== hiddenProjectId;

      const rect = slotEl.getBoundingClientRect();
      const localCenterX = rect.left - stageRect.left + rect.width * 0.5;
      const localCenterY = rect.top - stageRect.top + rect.height * 0.5;
      const worldX = localCenterX - size.width * 0.5;
      const worldY = -(localCenterY - size.height * 0.5);

      mesh.position.set(worldX, worldY, 0);
      mesh.scale.set(rect.width, rect.height, 1);

      let rawVelocity = 0;
      if (rt.prevLeft !== null && dt > 0) {
        const pxPerSec = (rect.left - rt.prevLeft) / Math.max(dt, 0.008);
        rawVelocity = MathUtils.clamp(pxPerSec / 1800, -1.0, 1.0);
      }
      rt.prevLeft = rect.left;

      rt.velocity = MathUtils.damp(rt.velocity, rawVelocity, 9, dt);
      const { bundle } = rt;
      const coupledTilt = tiltVectorsRef?.current.get(item.id);
      if (coupledTilt && coupledTilt.active > 0.001) {
        rt.hover = MathUtils.damp(rt.hover, 1, 6, dt);
        bundle.uMouse.value.x = 0.5 + coupledTilt.nx * 0.5;
        bundle.uMouse.value.y = 0.5 - coupledTilt.ny * 0.5;
        bundle.uTiltActive.value = coupledTilt.active;
      } else {
        rt.hover = MathUtils.damp(rt.hover, rt.hoverTarget, 6, dt);
        bundle.uMouse.value.x = MathUtils.damp(bundle.uMouse.value.x, rt.mouseX, 8, dt);
        bundle.uMouse.value.y = MathUtils.damp(bundle.uMouse.value.y, rt.mouseY, 8, dt);
        bundle.uTiltActive.value = MathUtils.damp(bundle.uTiltActive.value, 0, 6, dt);
      }

      bundle.uVelocity.value = Math.abs(rt.velocity) < 0.001 ? 0 : rt.velocity;
      bundle.uHover.value = rt.hover;
      bundle.uPlaneSize.value.set(rect.width, rect.height);
    });
  });

  return (
    <>
      {items.map((item) => {
        const bundle = bundlesById.get(item.id);
        if (!bundle) return null;
        return (
          <mesh
            key={item.id}
            geometry={sharedGeometry}
            material={bundle.material}
            frustumCulled={false}
            ref={(meshNode) => {
              const casted = meshNode as unknown as Mesh | null;
              meshesRef.current.set(item.id, casted);
              const rt = runtimesRef.current.get(item.id);
              if (rt) rt.mesh = casted;
            }}
          />
        );
      })}
    </>
  );
}

export default function ProjectsWebGLOverlay({
  stageRef,
  slotsRef,
  tiltVectorsRef,
  hiddenProjectId,
  items,
  isInView,
  onReady,
}: ProjectsWebGLOverlayProps) {
  const { tier } = usePerformance();

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[15]">
      <Canvas
        orthographic
        frameloop={isInView ? 'always' : 'never'}
        dpr={tier === 'medium' ? 1 : [1, 1.5]}
        gl={createWebGPURenderer}
        camera={{ position: [0, 0, 100], near: 0.1, far: 1000, zoom: 1 }}
        style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <ProjectPlanesScene
          stageRef={stageRef}
          slotsRef={slotsRef}
          tiltVectorsRef={tiltVectorsRef}
          hiddenProjectId={hiddenProjectId}
          items={items}
          onReady={onReady}
        />
      </Canvas>
    </div>
  );
}
