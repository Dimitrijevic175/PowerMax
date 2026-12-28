import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Mesh,
  type Object3D,
  PerspectiveCamera,
  Points,
  RepeatWrapping,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  NormalBlending,
} from 'three'

import { site } from '@/config/site'

import { chapters, type ChapterName } from './chapters'
import { type ChapterLayout, journeyProgress, measureChapters, textCover } from './layout'
import {
  earthFragment,
  glowFragment,
  planetFragment,
  planetVertex,
  ringFragment,
  starFragment,
  starVertex,
} from './shaders'

const RADIUS = 10
const GAP = 900
const FOV = 20
const TAN = Math.tan((FOV * Math.PI) / 360)
const STAR_DEPTH = 420
/** Strong enough for body text over the full Moon, weak enough to still see it. */
const SCRIM = 0.82
/**
 * Shortest time between two drawn frames. Displays run at up to 300 Hz; drawing that often
 * burns the GPU for nothing. Gives 60 fps at 60/120 Hz, 90 at 90 Hz, 72 at 144 Hz.
 */
const MIN_FRAME_MS = 9.5
const RAD = Math.PI / 180

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => t * t * (3 - 2 * t)
/** Quartic: slow enough at both ends to see one planet leave and the next one arrive. */
const easeInOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2)

interface Body {
  group: Object3D
  spin: Object3D
  speed: number
}

interface JourneyOptions {
  canvas: HTMLCanvasElement
  root: HTMLElement
  /** Strip under the navbar, tinted with the current sky so the menu stays readable. */
  veil: HTMLElement
  /** Sky-coloured sheet over the canvas; dims the planet while text is on top of it. */
  scrim: HTMLElement
  reducedMotion: boolean
  onReady: () => void
  /** The first planet could not be loaded, so there is nothing to show. */
  onFailed: () => void
}

export function createJourney({
  canvas,
  root,
  veil,
  scrim,
  reducedMotion,
  onReady,
  onFailed,
}: JourneyOptions) {
  const small = window.matchMedia('(max-width: 767px)').matches
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const pixelRatio = Math.min(window.devicePixelRatio, small ? 1.5 : 1.75)
  renderer.setPixelRatio(pixelRatio)

  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 1, GAP * 1.4)
  const loader = new TextureLoader()
  const textures: Texture[] = []
  const sphere = new SphereGeometry(RADIUS, 96, 64)
  let disposed = false

  const load = (name: string) =>
    loader.loadAsync(`/textures/${name}.webp`).then((texture) => {
      texture.colorSpace = SRGBColorSpace
      texture.anisotropy = Math.min(small ? 2 : 4, renderer.capabilities.getMaxAnisotropy())
      // The maps wrap around the globe; without this the drifting clouds smear at the date line.
      if (name !== 'saturn-ring') texture.wrapS = RepeatWrapping
      textures.push(texture)
      if (disposed) texture.dispose()
      else renderer.initTexture(texture)
      return texture
    })

  const positionOf = (index: number) => new Vector3(0, 0, -index * GAP)
  const bodies = new Map<ChapterName, Body>()

  const addBody = (name: ChapterName, spin: Object3D, speed: number) => {
    const group = new Group()
    group.position.copy(positionOf(chapters.indexOf(name)))
    group.add(spin)
    group.visible = false
    scene.add(group)
    bodies.set(name, { group, spin, speed })
    return group
  }

  const addGlow = (
    group: Object3D,
    sun: Vector3,
    color: string,
    scale: number,
    strength: number,
  ) => {
    const material = new ShaderMaterial({
      vertexShader: planetVertex,
      fragmentShader: glowFragment,
      uniforms: {
        uSun: { value: sun },
        uColor: { value: new Color(color) },
        uEdge: { value: Math.sqrt(1 - 1 / scale ** 2) },
        uStrength: { value: strength },
      },
      side: BackSide,
      transparent: true,
      depthWrite: false,
      blending: NormalBlending,
    })
    const glow = new Mesh(sphere, material)
    glow.scale.setScalar(scale)
    group.add(glow)
  }

  /* Earth, twice: by day at the start, by night over home at the end. */
  const { lat, lon } = site.location
  const marker = new Vector3(
    Math.cos(lat * RAD) * Math.cos(lon * RAD),
    Math.sin(lat * RAD),
    -Math.cos(lat * RAD) * Math.sin(lon * RAD),
  )
  const time = { value: 0 }

  const makeEarth = (
    name: 'earth' | 'home',
    maps: [Texture, Texture, Texture],
    sun: Vector3,
    grid: number,
    speed: number,
  ) => {
    const material = new ShaderMaterial({
      vertexShader: planetVertex,
      fragmentShader: earthFragment,
      uniforms: {
        uDay: { value: maps[0] },
        uNight: { value: maps[1] },
        uClouds: { value: maps[2] },
        uSun: { value: sun },
        uMarker: { value: marker },
        uMarkerColor: { value: new Color('#ffd166') },
        uMarkerOn: { value: name === 'home' ? 1 : 0 },
        uGrid: { value: grid },
        uTime: time,
      },
    })
    const mesh = new Mesh(sphere, material)
    const group = addBody(name, mesh, speed)
    // Longitude λ faces the camera at a Y rotation of -90° - λ.
    mesh.rotation.y = -Math.PI / 2 - lon * RAD
    group.rotation.x = name === 'home' ? lat * RAD : -0.42
    addGlow(group, sun, '#5fa0ff', 1.12, name === 'home' ? 0.75 : 0.95)
  }

  const makePlanet = (
    name: ChapterName,
    map: Texture,
    sun: Vector3,
    options: { gain?: number; tilt?: number; speed?: number; glow?: string } = {},
  ) => {
    const material = new ShaderMaterial({
      vertexShader: planetVertex,
      fragmentShader: planetFragment,
      uniforms: {
        uMap: { value: map },
        uSun: { value: sun },
        uShade: { value: new Color(0.035, 0.035, 0.045) },
        uGain: { value: options.gain ?? 1.3 },
      },
    })
    const mesh = new Mesh(sphere, material)
    const group = addBody(name, mesh, options.speed ?? 0.03)
    group.rotation.z = options.tilt ?? 0
    if (options.glow) addGlow(group, sun, options.glow, 1.08, 0.55)
    return group
  }

  /* Stars: a box of points that wraps around the camera as it travels. */
  const starCount = small ? 500 : 1100
  const starPositions = new Float32Array(starCount * 3)
  const starSizes = new Float32Array(starCount)
  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 320
    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 160
    starPositions[i * 3 + 2] = Math.random() * STAR_DEPTH
    starSizes[i] = 0.6 + Math.random() ** 3 * 1.6
  }
  const starGeometry = new BufferGeometry()
  starGeometry.setAttribute('position', new BufferAttribute(starPositions, 3))
  starGeometry.setAttribute('aSize', new BufferAttribute(starSizes, 1))
  const starMaterial = new ShaderMaterial({
    vertexShader: starVertex,
    fragmentShader: starFragment,
    uniforms: {
      uTravel: { value: 0 },
      uDepth: { value: STAR_DEPTH },
      uScale: { value: pixelRatio },
      uColor: { value: new Color('#ffffff') },
      uOpacity: { value: 0.9 },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  })
  const stars = new Points(starGeometry, starMaterial)
  stars.frustumCulled = false
  stars.renderOrder = -1
  scene.add(stars)

  /* Sky and star colours come from the CSS tokens. */
  const rootStyle = getComputedStyle(document.documentElement)
  const skies = chapters.map(
    (name) => new Color(rootStyle.getPropertyValue(`--chapter-${name}`).trim()),
  )
  const sky = new Color()
  starMaterial.uniforms.uColor.value.set(rootStyle.getPropertyValue('--star').trim())

  /* Layout */
  let layout: ChapterLayout[] = []
  let width = 1
  let height = 1
  const measure = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (w !== width || h !== height) {
      width = w
      height = h
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }
    layout = measureChapters(root, height)
  }

  /** Camera position that puts planet `i` exactly over its stage on the page. */
  const pose = (i: number, scroll: number, out: Vector3) => {
    const item = layout[i]
    const cy = item.pinned
      ? item.cy
      : item.cy - clamp(scroll, item.start, item.last ? scroll : item.end)
    const distance = RADIUS * Math.sqrt(1 + 1 / ((item.radius / (height / 2)) * TAN) ** 2)
    out.set(
      -((item.cx / width) * 2 - 1) * TAN * camera.aspect * distance,
      -(1 - (cy / height) * 2) * TAN * distance,
      -i * GAP + distance,
    )
  }

  const from = new Vector3()
  const to = new Vector3()
  let progress = -1

  const update = (delta: number, elapsed: number) => {
    if (layout.length !== chapters.length) return
    const scroll = window.scrollY
    const target = journeyProgress(layout, scroll)
    if (reducedMotion) progress = Math.round(target)
    else if (progress < 0) progress = target
    else progress += (target - progress) * (1 - Math.exp(-delta * 7))

    const index = Math.min(Math.floor(progress), chapters.length - 1)
    const next = Math.min(index + 1, chapters.length - 1)
    const t = easeInOut(progress - index)

    pose(index, scroll, from)
    pose(next, scroll, to)
    camera.position.lerpVectors(from, to, t)

    // Passing the planet we are leaving: fly over it, never through it.
    const dz = camera.position.z + index * GAP
    const near = t > 0 ? 1 - clamp((dz - RADIUS) / (from.z + index * GAP - RADIUS), 0, 1) : 0
    if (near > 0) {
      const shell = RADIUS * 1.4
      const x = camera.position.x
      const over = Math.sqrt(Math.max(shell ** 2 - x ** 2, 0))
      const lift = smooth(near)
      const settle = 1 - clamp((-dz - RADIUS * 3) / (GAP * 0.5), 0, 1)
      if (camera.position.y < over) camera.position.y = lerp(camera.position.y, over, lift * settle)
    }

    sky.lerpColors(skies[index], skies[next], t)
    renderer.setClearColor(sky)
    veil.style.backgroundColor = sky.getStyle()

    const cover = Math.max(
      textCover(layout[index], scroll, height),
      textCover(layout[next], scroll, height),
    )
    scrim.style.backgroundColor = sky.getStyle()
    scrim.style.opacity = String(smooth(cover) * SCRIM)

    chapters.forEach((name, i) => {
      const body = bodies.get(name)
      if (!body) return
      body.group.visible = i === index || (i === next && t > 0.002)
      // The next planet grows out of a distant point instead of popping in.
      body.group.scale.setScalar(i === index ? 1 : 0.001 + 0.999 * smooth(clamp(t / 0.06, 0, 1)))
      if (!reducedMotion) body.spin.rotation.y += body.speed * delta
    })

    if (!reducedMotion) time.value = elapsed
    starMaterial.uniforms.uTravel.value =
      (((camera.position.z - (reducedMotion ? 0 : elapsed * 0.6)) % STAR_DEPTH) + STAR_DEPTH) %
      STAR_DEPTH
    renderer.render(scene, camera)
  }

  /*
   * Adaptive sharpness: when the device can't keep up, draw fewer pixels. Text is not affected.
   * Going back up is limited, so quality never flips back and forth.
   */
  const minQuality = Math.min(1, 0.8 / pixelRatio)
  let quality = 1
  let raises = 2
  let samples: number[] = []
  const setQuality = (value: number) => {
    quality = clamp(value, minQuality, 1)
    renderer.setPixelRatio(pixelRatio * quality)
    starMaterial.uniforms.uScale.value = pixelRatio * quality
  }
  const adaptQuality = (interval: number) => {
    // A long gap is a hidden tab or a page load, not a slow GPU.
    if (interval > 400) {
      samples = []
      return
    }
    samples.push(interval)
    if (samples.length < 40) return
    const median = samples.sort((a, b) => a - b)[20]
    samples = []
    if (median > 21 && quality > minQuality) setQuality(quality * 0.8)
    else if (median < 17.5 && quality < 1 && raises > 0) {
      raises--
      setQuality(quality / 0.8)
    }
  }

  let frame = 0
  let last = 0
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop)
    if (now - last < MIN_FRAME_MS) return
    const delta = Math.min((now - last) / 1000, 0.1)
    adaptQuality(now - last)
    last = now
    update(delta, now / 1000)
  }

  measure()
  const resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(root)
  resizeObserver.observe(canvas)

  const size = small ? '2k' : '4k'
  let ready = false
  void Promise.all([load(`earth-day-${size}`), load(`earth-night-${size}`), load('earth-clouds')])
    .then(async (maps) => {
      if (disposed) return
      makeEarth('earth', maps, new Vector3(-0.8, 0.5, 0.22).normalize(), 0.2, 0.05)
      makeEarth('home', maps, new Vector3(0.75, 0.25, -0.75).normalize(), 0.07, 0)
      last = performance.now()
      frame = requestAnimationFrame(loop)
      ready = true
      onReady()

      /* Each planet on its own, so one failed download doesn't take the others with it. */
      const add = (name: ChapterName, build: (map: Texture) => void) =>
        load(name).then(
          (map) => {
            if (!disposed) build(map)
          },
          (error: unknown) => {
            if (disposed) return
            console.warn(`Planet texture failed to load: ${name}`, error)
            root
              .querySelector(`[data-chapter="${name}"] [data-stage]`)
              ?.setAttribute('data-missing', '')
          },
        )
      void add('moon', (map) => {
        makePlanet('moon', map, new Vector3(-0.75, 0.35, 0.55).normalize(), { gain: 1.7 })
      })
      void add('mars', (map) => {
        makePlanet('mars', map, new Vector3(0.75, 0.35, 0.55).normalize(), {
          gain: 1.7,
          tilt: 0.3,
          glow: '#ff9a6b',
        })
      })
      void add('jupiter', (map) => {
        makePlanet('jupiter', map, new Vector3(-0.7, 0.3, 0.65).normalize(), {
          gain: 1.3,
          tilt: 0.12,
          speed: 0.05,
        })
      })
      const ringTexture = load('saturn-ring').catch(() => null)
      void add('saturn', (map) => {
        const saturnSun = new Vector3(0.7, 0.4, 0.6).normalize()
        const group = makePlanet('saturn', map, saturnSun, { gain: 1.35, speed: 0.05 })
        group.rotation.set(0.36, 0, 0.36)
        void ringTexture.then((ringMap) => {
          if (disposed || !ringMap) return
          const inner = RADIUS * 1.24
          const outer = RADIUS * 2.2
          const ring = new Mesh(
            new RingGeometry(inner, outer, 160),
            new ShaderMaterial({
              vertexShader: planetVertex,
              fragmentShader: ringFragment,
              uniforms: {
                uMap: { value: ringMap },
                uSun: { value: saturnSun },
                uCenter: { value: group.position },
                uInner: { value: inner },
                uOuter: { value: outer },
                uRadius: { value: RADIUS },
              },
              side: DoubleSide,
              transparent: true,
              depthWrite: false,
            }),
          )
          ring.rotation.x = -Math.PI / 2
          group.add(ring)
        })
      })
    })
    .catch((error: unknown) => {
      if (disposed) return
      console.warn('Planet textures failed to load', error)
      if (!ready) onFailed()
    })

  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    scene.traverse((object) => {
      if (object instanceof Mesh || object instanceof Points) {
        object.geometry.dispose()
        ;(object.material as ShaderMaterial).dispose()
      }
    })
    textures.forEach((texture) => texture.dispose())
    renderer.dispose()
  }
}
