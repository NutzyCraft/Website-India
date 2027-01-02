import * as THREE from 'three'
import { GLOBE_CARDS, type GlobeCardItem } from '../data/works'

interface CardMeshRecord {
  mesh: THREE.Mesh
  item: GlobeCardItem
  baseScale: number
}

/**
 * Interactive 3D Fibonacci Sphere of 22 Floating Work Cards on #000000
 * Supports drag inertia, hover highlight, auto-rotation, and click-to-open-Library.
 */
export class CardGlobe {
  private container: HTMLElement
  private renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private sphereGroup: THREE.Group
  private cards: CardMeshRecord[] = []
  private raycaster = new THREE.Raycaster()
  private pointer = new THREE.Vector2(-99, -99)
  private hovered: CardMeshRecord | null = null

  private isDragging = false
  private didDrag = false
  private lastX = 0
  private lastY = 0
  private velX = 0
  private velY = 0
  private rafId = 0
  private isVisible = false
  private reducedMotion = false
  private onSelectWork: (workIndex: number) => void
  private onHoverCard?: () => void
  private disposables: Array<{ dispose: () => void }> = []

  constructor(
    container: HTMLElement,
    onSelectWork: (workIndex: number) => void,
    reducedMotion: boolean,
    onHoverCard?: () => void,
  ) {
    this.container = container
    this.onSelectWork = onSelectWork
    this.reducedMotion = reducedMotion
    this.onHoverCard = onHoverCard

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color('#000000')

    const w = container.clientWidth || window.innerWidth
    const h = container.clientHeight || 620
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100)
    this.camera.position.set(0, 0, w < 480 ? 11.6 : w < 768 ? 10.6 : 8.4)

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    this.renderer.setSize(w, h)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(this.renderer.domElement)

    this.sphereGroup = new THREE.Group()
    this.scene.add(this.sphereGroup)

    // Faint inner wireframe meridian cage for retro-futuristic spatial depth
    const cageGeo = new THREE.SphereGeometry(2.65, 22, 14)
    const cageMat = new THREE.MeshBasicMaterial({
      color: '#5A2FC4',
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    })
    const cage = new THREE.Mesh(cageGeo, cageMat)
    this.sphereGroup.add(cage)
    this.disposables.push(cageGeo, cageMat)

    this.buildCards()
    this.bindEvents()
    this.animate()
  }

  private buildCards(): void {
    const count = GLOBE_CARDS.length
    const radius = 3.15
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))
    const cardGeo = new THREE.PlaneGeometry(1.18, 0.84)
    this.disposables.push(cardGeo)

    const mascotImg = new Image()
    mascotImg.crossOrigin = 'anonymous'
    mascotImg.src = '/images/nutzy-mascot-transparent.png'

    GLOBE_CARDS.forEach((item, i) => {
      const y = 1 - (i / (count - 1)) * 2 // 1 to -1
      const ringRadius = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = goldenAngle * i

      const pos = new THREE.Vector3(
        Math.cos(theta) * ringRadius * radius,
        y * radius * 0.92,
        Math.sin(theta) * ringRadius * radius,
      )

      const tex = this.createCardTexture(item, mascotImg)
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        side: THREE.DoubleSide,
      })

      const mesh = new THREE.Mesh(cardGeo, mat)
      mesh.position.copy(pos)
      // Orient card outward from sphere center
      mesh.lookAt(pos.clone().multiplyScalar(2))
      mesh.userData = { workIndex: item.workIndex }

      this.sphereGroup.add(mesh)
      this.cards.push({ mesh, item, baseScale: 1 })
      this.disposables.push(tex, mat)
    })

    mascotImg.onload = () => {
      // Refresh mascot cards once loaded
      this.cards.forEach((rec) => {
        if (rec.item.pattern === 'mascot') {
          const mat = rec.mesh.material as THREE.MeshBasicMaterial
          const nextTex = this.createCardTexture(rec.item, mascotImg)
          mat.map?.dispose()
          mat.map = nextTex
          mat.needsUpdate = true
          this.disposables.push(nextTex)
        }
      })
    }
  }

  private createCardTexture(
    item: GlobeCardItem,
    mascotImg?: HTMLImageElement,
  ): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = 440
    c.height = 312
    const ctx = c.getContext('2d')!
    const isLight = item.bg === '#F3F1EC'

    ctx.fillStyle = item.bg
    ctx.fillRect(0, 0, c.width, c.height)

    // Crisp card border
    ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 4
    ctx.strokeRect(4, 4, c.width - 8, c.height - 8)

    // Accent strip
    ctx.fillStyle = item.accent
    ctx.fillRect(22, 22, 34, 8)

    // Tag
    ctx.font = '500 18px "Geist Mono", monospace'
    ctx.fillStyle = isLight ? '#44444A' : '#9E9EA8'
    ctx.fillText(item.tag, 68, 32)

    // Visual motif in middle
    if (item.pattern === 'mascot' && mascotImg && mascotImg.complete && mascotImg.naturalWidth > 0) {
      // Vibrant aura circle behind crisp transparent Nutzy mascot!
      const aura = ctx.createRadialGradient(328, 148, 10, 328, 148, 86)
      aura.addColorStop(0, `${item.accent}55`)
      aura.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = aura
      ctx.beginPath()
      ctx.arc(328, 148, 86, 0, Math.PI * 2)
      ctx.fill()
      ctx.drawImage(mascotImg, 250, 72, 152, 152)

      ctx.font = '600 16px "Geist Mono", monospace'
      ctx.fillStyle = isLight ? '#5A2FC4' : '#B890FF'
      ctx.fillText('INDIA STUDIO', 24, 118)
      ctx.font = '400 14px "Geist Mono", monospace'
      ctx.fillStyle = isLight ? '#3F3F46' : '#A1A1AA'
      ctx.fillText('DESIGN + FULL-STACK', 24, 146)
      ctx.fillText('WEB · MOBILE · AI', 24, 170)
    } else if (item.pattern === 'keys') {
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 7; col++) {
          ctx.fillStyle =
            r === 1 ? item.accent : isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.09)'
          ctx.fillRect(26 + col * 54, 72 + r * 36, 44, 26)
        }
      }
    } else if (item.pattern === 'bars') {
      for (let b = 0; b < 10; b++) {
        const bh = 28 + ((b * 37) % 88)
        ctx.fillStyle = b % 3 === 0 ? item.accent : isLight ? '#1A1A1F' : 'rgba(255,255,255,0.18)'
        ctx.fillRect(26 + b * 38, 178 - bh, 26, bh)
      }
    } else {
      // Stacked editorial layers
      for (let l = 0; l < 5; l++) {
        ctx.fillStyle =
          l === 2 ? item.accent : isLight ? `rgba(0,0,0,${0.08 + l * 0.04})` : `rgba(255,255,255,${0.06 + l * 0.03})`
        ctx.fillRect(26 + l * 18, 76 + l * 20, 260, 14)
      }
    }

    // Bottom title & tagline
    ctx.font = '600 28px "Geist", sans-serif'
    ctx.fillStyle = isLight ? '#09090B' : '#F3F1EC'
    ctx.fillText(item.subtitle, 24, 238)

    ctx.font = '400 20px "Geist", sans-serif'
    ctx.fillStyle = item.accent
    ctx.fillText(item.title, 24, 276)

    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement
    // Allow smooth vertical page scrolling on touch screens while dragging horizontally spins the globe
    dom.style.touchAction = 'pan-y'

    const updatePointer = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect()
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
    }

    const onPointerDown = (e: PointerEvent) => {
      updatePointer(e)
      this.isDragging = true
      this.didDrag = false
      this.lastX = e.clientX
      this.lastY = e.clientY
      if (e.pointerType !== 'touch') {
        dom.setPointerCapture(e.pointerId)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e)

      if (this.isDragging) {
        const dx = e.clientX - this.lastX
        const dy = e.clientY - this.lastY
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          this.didDrag = true
        }
        this.velY = dx * 0.0055
        this.velX = e.pointerType === 'touch' ? 0 : dy * 0.0045
        this.sphereGroup.rotation.y += this.velY
        this.sphereGroup.rotation.x = Math.max(
          -0.95,
          Math.min(0.95, this.sphereGroup.rotation.x + this.velX),
        )
        this.lastX = e.clientX
        this.lastY = e.clientY
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      const wasTap = !this.didDrag
      this.isDragging = false
      if (e.pointerType !== 'touch') {
        try {
          dom.releasePointerCapture(e.pointerId)
        } catch {
          // ignore
        }
      }
      if (wasTap) {
        updatePointer(e)
        this.raycaster.setFromCamera(this.pointer, this.camera)
        const hits = this.raycaster.intersectObjects(this.cards.map((c) => c.mesh))
        const hitCard =
          hits.length > 0
            ? this.cards.find((c) => c.mesh === hits[0].object) ?? null
            : this.hovered
        if (hitCard) {
          this.onSelectWork(hitCard.item.workIndex)
        }
      }
    }

    const onPointerCancel = () => {
      this.isDragging = false
      this.didDrag = true
    }

    const onPointerLeave = () => {
      this.pointer.set(-99, -99)
      this.isDragging = false
    }

    const onResize = () => {
      const w = this.container.clientWidth || window.innerWidth
      const h = this.container.clientHeight || 620
      this.camera.aspect = w / h
      this.camera.position.z = w < 480 ? 11.6 : w < 768 ? 10.6 : 8.4
      this.camera.updateProjectionMatrix()
      this.renderer.setSize(w, h)
    }

    // Only render 3D Card Globe while inside the viewport (0% GPU cost off-screen!)
    const io = new IntersectionObserver(
      (entries) => {
        this.isVisible = Boolean(entries[0]?.isIntersecting)
      },
      { rootMargin: '150px' },
    )
    io.observe(this.container)

    dom.addEventListener('pointerdown', onPointerDown)
    dom.addEventListener('pointermove', onPointerMove)
    dom.addEventListener('pointerup', onPointerUp)
    dom.addEventListener('pointercancel', onPointerCancel)
    dom.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('resize', onResize)

    this.disposables.push({
      dispose: () => {
        io.disconnect()
        dom.removeEventListener('pointerdown', onPointerDown)
        dom.removeEventListener('pointermove', onPointerMove)
        dom.removeEventListener('pointerup', onPointerUp)
        dom.removeEventListener('pointercancel', onPointerCancel)
        dom.removeEventListener('pointerleave', onPointerLeave)
        window.removeEventListener('resize', onResize)
      },
    })
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate)
    if (!this.isVisible) return

    if (!this.isDragging) {
      // Momentum decay + gentle auto-rotation
      this.velX *= 0.94
      this.velY *= 0.94
      this.sphereGroup.rotation.y += this.velY + (this.reducedMotion ? 0 : 0.0022)
      this.sphereGroup.rotation.x = Math.max(
        -0.95,
        Math.min(0.95, this.sphereGroup.rotation.x + this.velX),
      )
    }

    // Hover raycasting & scale highlight
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hits = this.raycaster.intersectObjects(this.cards.map((c) => c.mesh))
    const nextHovered =
      hits.length > 0
        ? this.cards.find((c) => c.mesh === hits[0].object) ?? null
        : null

    if (nextHovered !== this.hovered) {
      this.hovered = nextHovered
      this.renderer.domElement.style.cursor = nextHovered
        ? 'pointer'
        : this.isDragging
          ? 'grabbing'
          : 'grab'
      if (nextHovered && this.onHoverCard) {
        this.onHoverCard()
      }
    }

    for (const c of this.cards) {
      const target = c === this.hovered ? 1.16 : 1
      c.baseScale += (target - c.baseScale) * 0.14
      c.mesh.scale.setScalar(c.baseScale)
    }

    this.renderer.render(this.scene, this.camera)
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId)
    for (const d of this.disposables) {
      d.dispose()
    }
    this.renderer.dispose()
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement)
    }
  }
}
