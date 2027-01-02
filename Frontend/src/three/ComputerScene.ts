import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { ComputerModel, type KeyAction } from './ComputerModel'
import { ScreenCanvas } from './ScreenCanvas'

export interface ComputerSceneCallbacks {
  onKeyTrigger: (action: KeyAction) => void
  onSlideChanged?: (index: number) => void
}

/**
 * Studio Three.js scene for the Procedural Retro Computer
 * Includes 3-point soft lighting, contact shadow, GTAO ambient occlusion,
 * pointer lean, raycasted key clicks, and scroll-driven 4-stage camera dive choreography.
 */
export class ComputerScene {
  private container: HTMLElement
  private renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private composer: EffectComposer | null = null
  private useComposer = true

  public readonly screenCanvas: ScreenCanvas
  public readonly model: ComputerModel

  private raycaster = new THREE.Raycaster()
  private pointerNdc = new THREE.Vector2(0, 0)
  private targetLeanX = 0
  private targetLeanY = 0
  private currentLeanX = 0
  private currentLeanY = 0

  private scrollProgress = 0
  private smoothScroll = 0
  private reducedMotion = false
  private forceSquare = false
  private demoSpinTimer = -1
  private demoSpinDuration = 2.4
  private isVisible = true
  private clock = new THREE.Clock()
  private rafId = 0
  private callbacks: ComputerSceneCallbacks
  private cleanupFns: Array<() => void> = []

  constructor(
    container: HTMLElement,
    callbacks: ComputerSceneCallbacks,
    reducedMotion: boolean,
  ) {
    this.container = container
    this.callbacks = callbacks
    this.reducedMotion = reducedMotion

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color('#F0EFEE')

    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight
    const stage = this.getResponsiveStage(width, height)

    this.camera = new THREE.PerspectiveCamera(
      stage.fov,
      width / height,
      0.08,
      60,
    )
    this.camera.position.set(0, 0.16, stage.baseZ)

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    })
    // Cap pixel ratio to 1.5 for locked 60fps post-processing on high-DPI Retina displays
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    this.renderer.setSize(width, height)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.04
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(this.renderer.domElement)

    // 1. Live CRT Screen Canvas + Procedural Computer Model
    this.screenCanvas = new ScreenCanvas()
    this.model = new ComputerModel(this.screenCanvas.texture)
    this.model.group.position.set(0, stage.baseModelY, 0)
    this.scene.add(this.model.group)

    // 2. Soft 3-Point Studio Lighting + Ground Contact Shadow + Brand Studio Backdrop Wall
    this.setupLighting()
    this.setupContactShadow()
    this.setupBrandWallBackdrop()

    // 3. Ambient Occlusion Post-Processing (GTAOPass) for tactile depth in bezel, keys & louvers
    this.setupPostProcessing(width, height)

    // 4. Interaction & Resize Handlers
    this.bindEvents()
    this.animate()
  }

  private getResponsiveStage(width: number, height: number): {
    fov: number
    baseZ: number
    baseModelY: number
  } {
    const aspect = width / Math.max(1, height)
    if (width < 640) {
      // Narrow portrait phones: raise monitor into upper-middle stage above mobile HUD
      const baseZ = aspect < 0.48 ? 10.2 : aspect < 0.56 ? 9.5 : 8.9
      const baseModelY = height < 700 ? 0.92 : 0.84
      return { fov: 45, baseZ, baseModelY }
    }
    if (width < 768) {
      return { fov: 42, baseZ: 8.6, baseModelY: 0.52 }
    }
    return { fov: 34, baseZ: 7.15, baseModelY: 0.22 }
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight('#FFFFFF', '#DDD9D0', 1.18)
    this.scene.add(hemi)

    // Warm studio key light (front-left-top)
    const keyLight = new THREE.DirectionalLight('#FFF6EA', 1.55)
    keyLight.position.set(4.5, 6.2, 5.8)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 20
    keyLight.shadow.camera.left = -4
    keyLight.shadow.camera.right = 4
    keyLight.shadow.camera.top = 4
    keyLight.shadow.camera.bottom = -4
    keyLight.shadow.bias = -0.0005
    this.scene.add(keyLight)

    // Cool soft studio fill light (right)
    const fillLight = new THREE.DirectionalLight('#DCE6FF', 0.72)
    fillLight.position.set(-5.2, 2.8, 3.6)
    this.scene.add(fillLight)

    // Crisp rim light (back-top) to separate matte chassis from warm-grey backdrop
    const rimLight = new THREE.DirectionalLight('#F4EEFF', 0.65)
    rimLight.position.set(0.5, 4.4, -5.6)
    this.scene.add(rimLight)
  }

  private setupContactShadow(): void {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 512
    const ctx = c.getContext('2d')!
    const grad = ctx.createRadialGradient(256, 256, 36, 256, 256, 240)
    grad.addColorStop(0, 'rgba(20, 18, 16, 0.34)')
    grad.addColorStop(0.55, 'rgba(20, 18, 16, 0.14)')
    grad.addColorStop(1, 'rgba(20, 18, 16, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 512, 512)

    const shadowTex = new THREE.CanvasTexture(c)
    const planeGeo = new THREE.PlaneGeometry(4.2, 3.2)
    const planeMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    })
    const shadowMesh = new THREE.Mesh(planeGeo, planeMat)
    shadowMesh.rotation.x = -Math.PI / 2
    shadowMesh.position.set(0, -1.36, 0.14)
    this.model.group.add(shadowMesh)

    this.cleanupFns.push(() => {
      shadowTex.dispose()
      planeGeo.dispose()
      planeMat.dispose()
    })
  }

  private setupBrandWallBackdrop(): void {
    const c = document.createElement('canvas')
    c.width = 2048
    c.height = 1024
    const ctx = c.getContext('2d')!

    ctx.fillStyle = '#F0EFEE'
    ctx.fillRect(0, 0, c.width, c.height)

    // Subtle studio architectural grid lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.032)'
    ctx.lineWidth = 2
    for (let x = 0; x < c.width; x += 128) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, c.height)
      ctx.stroke()
    }
    for (let y = 0; y < c.height; y += 128) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(c.width, y)
      ctx.stroke()
    }

    // Monumental crisp NUTZYCRAFT studio wall typography behind the 3D computer
    ctx.fillStyle = 'rgba(9, 9, 11, 0.068)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '700 285px "Geist", sans-serif'
    ctx.fillText('NUTZYCRAFT', c.width / 2, c.height * 0.44)

    ctx.fillStyle = 'rgba(90, 47, 196, 0.14)'
    ctx.font = '600 44px "Geist Mono", monospace'
    ctx.fillText('INDIA BRANCH  ·  CREATIVE IT & AI STUDIO', c.width / 2, c.height * 0.65)

    const wallTex = new THREE.CanvasTexture(c)
    wallTex.colorSpace = THREE.SRGBColorSpace
    wallTex.anisotropy = 4

    const wallGeo = new THREE.PlaneGeometry(15.5, 7.8)
    const wallMat = new THREE.MeshBasicMaterial({
      map: wallTex,
      depthWrite: false,
    })
    const wallMesh = new THREE.Mesh(wallGeo, wallMat)
    wallMesh.position.set(0, 0.3, -4.4)
    this.scene.add(wallMesh)

    this.cleanupFns.push(() => {
      wallTex.dispose()
      wallGeo.dispose()
      wallMat.dispose()
    })
  }

  private setupPostProcessing(width: number, height: number): void {
    try {
      const composer = new EffectComposer(this.renderer)
      const renderPass = new RenderPass(this.scene, this.camera)
      composer.addPass(renderPass)

      const gtaoPass = new GTAOPass(this.scene, this.camera, width, height)
      gtaoPass.output = GTAOPass.OUTPUT.Default
      gtaoPass.updateGtaoMaterial({
        radius: 0.28,
        distanceExponent: 1.5,
        thickness: 0.6,
        scale: 1.0,
        samples: width < 768 ? 4 : 6,
      })
      gtaoPass.blendIntensity = 0.42
      composer.addPass(gtaoPass)

      const outputPass = new OutputPass()
      composer.addPass(outputPass)

      this.composer = composer
      this.useComposer = true
    } catch {
      this.useComposer = false
    }
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const rect = dom.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1
      this.pointerNdc.set(nx, ny)

      // Smooth pointer lean (±0.14 rad max)
      this.targetLeanY = Math.max(-0.14, Math.min(0.14, nx * 0.14))
      this.targetLeanX = Math.max(-0.11, Math.min(0.11, -ny * 0.11))

      // Hover cursor detection on 3D keys
      this.raycaster.setFromCamera(this.pointerNdc, this.camera)
      const hits = this.raycaster.intersectObjects(this.model.clickableMeshes)
      dom.style.cursor = hits.length > 0 ? 'pointer' : 'default'
    }

    const onPointerLeave = () => {
      this.targetLeanX = 0
      this.targetLeanY = 0
      dom.style.cursor = 'default'
    }

    const onClick = (e: MouseEvent) => {
      const rect = dom.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1
      this.pointerNdc.set(nx, ny)
      this.raycaster.setFromCamera(this.pointerNdc, this.camera)
      const hits = this.raycaster.intersectObjects(this.model.clickableMeshes)
      if (hits.length > 0) {
        const action = hits[0].object.userData?.keyAction as KeyAction | undefined
        if (action) {
          this.triggerKeyAction(action)
        }
      }
    }

    const onResize = () => {
      const w = this.container.clientWidth || window.innerWidth
      const h = this.container.clientHeight || window.innerHeight
      const stage = this.getResponsiveStage(w, h)
      this.camera.fov = stage.fov
      this.camera.aspect = w / h
      this.camera.updateProjectionMatrix()
      this.renderer.setSize(w, h)
      this.composer?.setSize(w, h)
      this.model.group.position.y = stage.baseModelY
    }

    // Pause WebGL rendering automatically whenever Hero scrolls out of view!
    const io = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting)
        this.isVisible = visible
        if (visible) {
          this.clock.getDelta()
        }
      },
      { rootMargin: '120px' },
    )
    io.observe(this.container)

    dom.addEventListener('pointermove', onPointerMove)
    dom.addEventListener('pointerleave', onPointerLeave)
    dom.addEventListener('click', onClick)
    window.addEventListener('resize', onResize)

    this.cleanupFns.push(() => {
      io.disconnect()
      dom.removeEventListener('pointermove', onPointerMove)
      dom.removeEventListener('pointerleave', onPointerLeave)
      dom.removeEventListener('click', onClick)
      window.removeEventListener('resize', onResize)
    })
  }

  public triggerKeyAction(action: KeyAction): void {
    this.model.pressKey(action)
    if (action === 'prev') {
      const next = this.screenCanvas.getCurrentIndex() - 1
      this.screenCanvas.setSlide(next, true)
      this.callbacks.onSlideChanged?.(this.screenCanvas.getCurrentIndex())
    } else if (action === 'next') {
      const next = this.screenCanvas.getCurrentIndex() + 1
      this.screenCanvas.setSlide(next, true)
      this.callbacks.onSlideChanged?.(this.screenCanvas.getCurrentIndex())
    } else if (action === 'enter') {
      this.forceSquare = true
      window.setTimeout(() => {
        this.forceSquare = false
      }, 650)
    }
    this.callbacks.onKeyTrigger(action)
  }

  public triggerShowcaseSpin(): void {
    this.demoSpinTimer = 0
  }

  public jumpToSlide(index: number): void {
    const prev = this.screenCanvas.getCurrentIndex()
    if (prev === index) return
    this.model.pressKey(index > prev ? 'next' : 'prev')
    this.screenCanvas.setSlide(index, true)
    this.callbacks.onSlideChanged?.(this.screenCanvas.getCurrentIndex())
  }

  public setScrollProgress(p: number): void {
    this.scrollProgress = Math.max(0, Math.min(1, p))
  }

  private smoothstep(edge0: number, edge1: number, x: number): number {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
    return t * t * (3 - 2 * t)
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate)
    if (!this.isVisible) return
    const dt = Math.min(this.clock.getDelta(), 0.05)
    const elapsed = this.clock.getElapsedTime()

    // Update live CRT feed & scrolling LED ticker & keycap springs
    this.screenCanvas.render(elapsed, dt)
    this.model.update(dt)

    const w = this.container.clientWidth || window.innerWidth
    const h = this.container.clientHeight || window.innerHeight
    const { baseZ, baseModelY } = this.getResponsiveStage(w, h)

    // Silky frame-rate-independent scroll damping for liquid 60/120fps choreography
    this.smoothScroll +=
      (this.scrollProgress - this.smoothScroll) * Math.min(1, dt * 9.5)
    const p = this.reducedMotion ? 0 : this.smoothScroll

    // Spring-damped pointer lean
    const leanDamping = this.forceSquare || p > 0.42 ? 0 : 1
    this.currentLeanX += (this.targetLeanX * leanDamping - this.currentLeanX) * Math.min(1, dt * 8)
    this.currentLeanY += (this.targetLeanY * leanDamping - this.currentLeanY) * Math.min(1, dt * 8)

    if (this.forceSquare) {
      // Silky camera square + forward dive toward glowing CRT glass on ENTER
      const crtWorldY = this.model.group.position.y + this.model.screenCenterLocal.y
      this.model.group.rotation.y += (0 - this.model.group.rotation.y) * Math.min(1, dt * 12)
      this.model.group.rotation.x += (0 - this.model.group.rotation.x) * Math.min(1, dt * 12)
      this.camera.position.z += (2.55 - this.camera.position.z) * Math.min(1, dt * 7.5)
      this.camera.position.y += (crtWorldY - this.camera.position.y) * Math.min(1, dt * 8)
      this.camera.lookAt(0, crtWorldY, 0)
    } else {
      // Silky 4-Stage Scroll Choreography:
      // 0.00 - 0.48: Smooth 360° showcase spin revealing side & back stickers
      const spinT = this.smoothstep(0.0, 0.48, p)
      // 0.48 - 0.66: Lock dead center squarely facing the viewport
      const squareFade = 1 - this.smoothstep(0.42, 0.60, p)
      // 0.64 - 0.90: Graceful controlled dolly into the CRT screen (stops crisp, never hyper-blurry!)
      const diveT = this.smoothstep(0.64, 0.90, p)

      const idleFloat = this.reducedMotion ? 0 : Math.sin(elapsed * 1.45) * 0.032 * squareFade
      const liftDuringSpin = Math.sin(spinT * Math.PI) * 0.14

      // Optional on-demand 360° turntable showcase spin button!
      let demoSpinAngle = 0
      let demoLift = 0
      if (this.demoSpinTimer >= 0) {
        this.demoSpinTimer += dt
        const rawT = Math.min(1, this.demoSpinTimer / this.demoSpinDuration)
        // Smooth cubic ease-in-out
        const eased =
          rawT < 0.5
            ? 4 * rawT * rawT * rawT
            : 1 - Math.pow(-2 * rawT + 2, 3) / 2
        demoSpinAngle = eased * Math.PI * 2
        demoLift = Math.sin(eased * Math.PI) * 0.12
        if (rawT >= 1) {
          this.demoSpinTimer = -1
        }
      }

      this.model.group.rotation.y =
        spinT * Math.PI * 2 + demoSpinAngle + this.currentLeanY * squareFade
      this.model.group.rotation.x = this.currentLeanX * squareFade
      this.model.group.position.y = baseModelY + liftDuringSpin + demoLift + idleFloat

      // Controlled cinematic glide straight toward the CRT center (z: 7.15 -> 2.18)
      const crtWorldY = this.model.group.position.y + this.model.screenCenterLocal.y
      const camZ = THREE.MathUtils.lerp(baseZ, 2.18, diveT)
      const camY = THREE.MathUtils.lerp(0.16, crtWorldY, diveT)

      this.camera.position.set(0, camY, camZ)
      this.camera.lookAt(0, THREE.MathUtils.lerp(0.10, crtWorldY, diveT), 0)
    }

    if (this.useComposer && this.composer) {
      this.composer.render()
    } else {
      this.renderer.render(this.scene, this.camera)
    }
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId)
    for (const fn of this.cleanupFns) {
      fn()
    }
    this.screenCanvas.dispose()
    this.model.dispose()
    this.composer?.dispose()
    this.renderer.dispose()
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement)
    }
  }
}
