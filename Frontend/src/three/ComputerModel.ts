import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type KeyAction = 'prev' | 'enter' | 'next'

export interface InteractiveKeyMesh {
  action: KeyAction
  mesh: THREE.Mesh
  restZ: number
  currentOffset: number
  targetOffset: number
}

/**
 * 100% Procedural 3D Retro Computer for NutzyCraft India
 * Precision-aligned geometry: front housing sits at z = 0.86, recessed black CRT shroud
 * at z = 0.875, full convex rectangular CRT glass at z = 0.905..0.955 (zero oval clipping!),
 * deep beveled bezel framing z = 0.86..1.00, and symmetrically aligned deck, keys & ticker.
 */
export class ComputerModel {
  public readonly group: THREE.Group
  public readonly keys: InteractiveKeyMesh[] = []
  public readonly clickableMeshes: THREE.Object3D[] = []
  public readonly screenCenterLocal = new THREE.Vector3(0, 0.52, 0.94)

  private tickerCanvas: HTMLCanvasElement
  private tickerCtx: CanvasRenderingContext2D
  private tickerTexture: THREE.CanvasTexture
  private tickerOffset = 0
  private disposables: Array<{ dispose: () => void }> = []

  constructor(screenTexture: THREE.Texture) {
    this.group = new THREE.Group()

    const grainTexture = this.createGrainTexture()
    const chassisMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F3F1EC'),
      roughness: 0.64,
      roughnessMap: grainTexture,
      metalness: 0.04,
    })
    const bezelLipMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E8E5DD'),
      roughness: 0.58,
      roughnessMap: grainTexture,
      metalness: 0.04,
    })
    const baseMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E7E4DC'),
      roughness: 0.68,
      roughnessMap: grainTexture,
      metalness: 0.04,
    })
    const darkRecessMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#111114'),
      roughness: 0.55,
      metalness: 0.1,
    })
    const ventMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#27262B'),
      roughness: 0.78,
      metalness: 0.05,
    })
    this.disposables.push(chassisMat, bezelLipMat, baseMat, darkRecessMat, ventMat)

    // ------------------------------------------------------------------
    // 1. MAIN MONITOR CHASSIS (Front face cleanly at z = 0.86)
    //    Width = 2.66 (-1.33..+1.33), Height = 2.38 (-0.95..+1.43)
    // ------------------------------------------------------------------
    const frontHousingGeo = new RoundedBoxGeometry(2.66, 2.38, 1.32, 6, 0.14)
    const frontHousing = new THREE.Mesh(frontHousingGeo, chassisMat)
    frontHousing.position.set(0, 0.24, 0.20) // front face = 0.20 + 0.66 = 0.86
    frontHousing.castShadow = true
    frontHousing.receiveShadow = true
    this.group.add(frontHousing)
    this.disposables.push(frontHousingGeo)

    // Tapered CRT rear shell
    const rearMidGeo = new RoundedBoxGeometry(2.30, 1.92, 0.90, 5, 0.16)
    const rearMid = new THREE.Mesh(rearMidGeo, chassisMat)
    rearMid.position.set(0, 0.28, -0.60)
    rearMid.castShadow = true
    rearMid.receiveShadow = true
    this.group.add(rearMid)
    this.disposables.push(rearMidGeo)

    const rearTailGeo = new RoundedBoxGeometry(1.78, 1.44, 0.62, 5, 0.14)
    const rearTail = new THREE.Mesh(rearTailGeo, baseMat)
    rearTail.position.set(0, 0.30, -1.06) // back face = -1.06 - 0.31 = -1.37
    rearTail.castShadow = true
    rearTail.receiveShadow = true
    this.group.add(rearTail)
    this.disposables.push(rearTailGeo)

    // ------------------------------------------------------------------
    // 2. DEEP RECTANGULAR CRT BEZEL (y = +0.52, outer y: [-0.24, +1.28])
    //    Strictly proud of frontHousing (z = 0.86 -> 1.00) so ZERO clipping!
    // ------------------------------------------------------------------
    const crtCenterY = 0.52
    const bezelGroup = new THREE.Group()
    bezelGroup.position.set(0, crtCenterY, 0.93)

    // Solid black CRT interior backing strictly in front of frontHousing (world z = 0.875)
    const innerShroudGeo = new THREE.BoxGeometry(2.10, 1.40, 0.04)
    const innerShroud = new THREE.Mesh(innerShroudGeo, darkRecessMat)
    innerShroud.position.set(0, 0, -0.055) // world z front = 0.895

    // Crisp dark inner CRT tube frame trim
    const innerTrimTopGeo = new THREE.BoxGeometry(2.12, 0.045, 0.075)
    const innerTrimTop = new THREE.Mesh(innerTrimTopGeo, darkRecessMat)
    innerTrimTop.position.set(0, 0.68, -0.01)
    const innerTrimBot = new THREE.Mesh(innerTrimTopGeo, darkRecessMat)
    innerTrimBot.position.set(0, -0.68, -0.01)

    const innerTrimSideGeo = new THREE.BoxGeometry(0.045, 1.40, 0.075)
    const innerTrimLeft = new THREE.Mesh(innerTrimSideGeo, darkRecessMat)
    innerTrimLeft.position.set(-1.04, 0, -0.01)
    const innerTrimRight = new THREE.Mesh(innerTrimSideGeo, darkRecessMat)
    innerTrimRight.position.set(1.04, 0, -0.01)

    // Outer raised beveled bezel walls (world z = 0.855..1.005)
    const topLipGeo = new RoundedBoxGeometry(2.30, 0.115, 0.15, 4, 0.03)
    const topLip = new THREE.Mesh(topLipGeo, bezelLipMat)
    topLip.position.set(0, 0.725, 0)
    topLip.castShadow = true
    topLip.receiveShadow = true

    const botLip = new THREE.Mesh(topLipGeo, bezelLipMat)
    botLip.position.set(0, -0.725, 0)
    botLip.castShadow = true
    botLip.receiveShadow = true

    const sideLipGeo = new RoundedBoxGeometry(0.115, 1.565, 0.15, 4, 0.03)
    const leftLip = new THREE.Mesh(sideLipGeo, bezelLipMat)
    leftLip.position.set(-1.095, 0, 0)
    leftLip.castShadow = true
    leftLip.receiveShadow = true

    const rightLip = new THREE.Mesh(sideLipGeo, bezelLipMat)
    rightLip.position.set(1.095, 0, 0)
    rightLip.castShadow = true
    rightLip.receiveShadow = true

    bezelGroup.add(
      innerShroud,
      innerTrimTop,
      innerTrimBot,
      innerTrimLeft,
      innerTrimRight,
      topLip,
      botLip,
      leftLip,
      rightLip,
    )
    this.group.add(bezelGroup)
    this.disposables.push(
      innerShroudGeo,
      innerTrimTopGeo,
      innerTrimSideGeo,
      topLipGeo,
      sideLipGeo,
    )

    // ------------------------------------------------------------------
    // 3. FULL RECTANGULAR CONVEX CRT SCREEN (world z = 0.915..0.960)
    //    Entire surface sits cleanly in front of innerShroud (0.895)
    //    and recessed behind the outer bezel rim (1.005) -> ZERO clipping!
    // ------------------------------------------------------------------
    const screenW = 2.04
    const screenH = 1.32
    const screenGeo = this.createCurvedCrtGeometry(screenW, screenH, 28, 22, 0.045)
    const screenMat = new THREE.MeshBasicMaterial({
      map: screenTexture,
      toneMapped: false,
    })
    const screenMesh = new THREE.Mesh(screenGeo, screenMat)
    screenMesh.position.set(0, crtCenterY, 0.912)
    this.group.add(screenMesh)
    this.disposables.push(screenGeo, screenMat)
    this.screenCenterLocal.set(0, crtCenterY, 0.955)

    // Glossy glass reflection overlay strictly 0.008 in front of screenMesh
    const glassGeo = this.createCurvedCrtGeometry(screenW, screenH, 24, 18, 0.045)
    const glareTex = this.createGlassGlareTexture()
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFFFFF'),
      transparent: true,
      opacity: 0.19,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      alphaMap: glareTex,
      depthWrite: false,
    })
    const glassMesh = new THREE.Mesh(glassGeo, glassMat)
    glassMesh.position.set(0, crtCenterY, 0.920)
    this.group.add(glassMesh)
    this.disposables.push(glassGeo, glassMat)

    // ------------------------------------------------------------------
    // 4. FRONT CONTROL DECK (Cleanly aligned below CRT bezel: y = -0.49)
    //    Bezel bottom is at y = -0.26 -> generous 0.08 gap to deck top (-0.34)!
    // ------------------------------------------------------------------
    const deckY = -0.49
    const frontFaceZ = 0.86

    // Left 4-point coral sparkle decal (#FF786F) symmetrically mirrored with right power button
    const sparkleTex = this.createSparkleTexture('#FF786F')
    const sparkleGeo = new THREE.PlaneGeometry(0.17, 0.17)
    const sparkleMat = new THREE.MeshBasicMaterial({
      map: sparkleTex,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
    const sparkleMesh = new THREE.Mesh(sparkleGeo, sparkleMat)
    sparkleMesh.position.set(-0.98, deckY, frontFaceZ + 0.006)
    this.group.add(sparkleMesh)
    this.disposables.push(sparkleGeo, sparkleMat)

    // Symmetrical recessed dark key well centered dead on X = 0
    const keyWellGeo = new RoundedBoxGeometry(1.52, 0.31, 0.07, 4, 0.03)
    const keyWell = new THREE.Mesh(keyWellGeo, darkRecessMat)
    keyWell.position.set(0, deckY, frontFaceZ + 0.01)
    this.group.add(keyWell)
    this.disposables.push(keyWellGeo)

    // Three Chunky Extruded Physical Keys — mathematically symmetric around x = 0!
    // Left (-0.525, w=0.35), Center (0.0, w=0.62), Right (+0.525, w=0.35) -> uniform 0.04 gaps
    this.addPhysicalKey('prev', -0.525, deckY, frontFaceZ + 0.055, 0.35, 0.23, '#7B9EFF', '←')
    this.addPhysicalKey('enter', 0.0, deckY, frontFaceZ + 0.055, 0.62, 0.23, '#B890FF', 'ENTER')
    this.addPhysicalKey('next', 0.525, deckY, frontFaceZ + 0.055, 0.35, 0.23, '#FF786F', '→')

    // Right circular recessed power/status button mirrored symmetrically at x = +0.98
    const powerHousingGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.032, 28)
    const powerHousing = new THREE.Mesh(powerHousingGeo, darkRecessMat)
    powerHousing.rotation.x = Math.PI / 2
    powerHousing.position.set(0.98, deckY, frontFaceZ + 0.008)
    this.group.add(powerHousing)

    const powerCoreGeo = new THREE.CylinderGeometry(0.064, 0.064, 0.04, 28)
    const powerCore = new THREE.Mesh(powerCoreGeo, chassisMat)
    powerCore.rotation.x = Math.PI / 2
    powerCore.position.set(0.98, deckY, frontFaceZ + 0.014)
    this.group.add(powerCore)

    const powerLedGeo = new THREE.CircleGeometry(0.018, 20)
    const powerLedMat = new THREE.MeshBasicMaterial({ color: '#FF786F' })
    const powerLed = new THREE.Mesh(powerLedGeo, powerLedMat)
    powerLed.position.set(0.98, deckY, frontFaceZ + 0.036)
    this.group.add(powerLed)
    this.disposables.push(powerHousingGeo, powerCoreGeo, powerLedGeo, powerLedMat)

    // ------------------------------------------------------------------
    // 5. SCROLLING LED TICKER STRIP (y = -0.78, balanced below key well)
    // ------------------------------------------------------------------
    const tickerY = -0.78
    const tickerBezelGeo = new RoundedBoxGeometry(2.14, 0.155, 0.055, 4, 0.055)
    const tickerBezel = new THREE.Mesh(tickerBezelGeo, darkRecessMat)
    tickerBezel.position.set(0, tickerY, frontFaceZ + 0.012)
    this.group.add(tickerBezel)
    this.disposables.push(tickerBezelGeo)

    this.tickerCanvas = document.createElement('canvas')
    this.tickerCanvas.width = 1024
    this.tickerCanvas.height = 96
    this.tickerCtx = this.tickerCanvas.getContext('2d')!
    this.tickerTexture = new THREE.CanvasTexture(this.tickerCanvas)
    this.tickerTexture.colorSpace = THREE.SRGBColorSpace
    this.tickerTexture.minFilter = THREE.LinearFilter
    this.disposables.push(this.tickerTexture)

    const tickerScreenGeo = new THREE.PlaneGeometry(2.02, 0.105)
    const tickerScreenMat = new THREE.MeshBasicMaterial({
      map: this.tickerTexture,
      toneMapped: false,
    })
    const tickerScreen = new THREE.Mesh(tickerScreenGeo, tickerScreenMat)
    tickerScreen.position.set(0, tickerY, frontFaceZ + 0.042)
    this.group.add(tickerScreen)
    this.disposables.push(tickerScreenGeo, tickerScreenMat)

    // ------------------------------------------------------------------
    // 6. LOWER BASE UNIT (y = -1.16, flush front alignment at z = 0.86)
    // ------------------------------------------------------------------
    const seamGeo = new THREE.BoxGeometry(2.22, 0.05, 1.38)
    const seam = new THREE.Mesh(seamGeo, darkRecessMat)
    seam.position.set(0, -0.965, 0.12)
    this.group.add(seam)

    const baseUnitGeo = new RoundedBoxGeometry(2.36, 0.35, 1.54, 5, 0.07)
    const baseUnit = new THREE.Mesh(baseUnitGeo, baseMat)
    baseUnit.position.set(0, -1.16, 0.09) // front face = 0.09 + 0.77 = 0.86!
    baseUnit.castShadow = true
    baseUnit.receiveShadow = true
    this.group.add(baseUnit)
    this.disposables.push(seamGeo, baseUnitGeo)

    // Symmetrical rubber feet pads
    const footGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.045, 16)
    const footCoords: [number, number][] = [
      [-0.88, 0.62],
      [0.88, 0.62],
      [-0.88, -0.44],
      [0.88, -0.44],
    ]
    footCoords.forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(footGeo, darkRecessMat)
      foot.position.set(fx, -1.35, fz)
      this.group.add(foot)
    })
    this.disposables.push(footGeo)

    // Front-right ventilation louvers evenly spaced
    const louverGeo = new THREE.BoxGeometry(0.03, 0.13, 0.024)
    for (let i = 0; i < 8; i++) {
      const louver = new THREE.Mesh(louverGeo, ventMat)
      louver.position.set(0.12 + i * 0.068, -1.16, frontFaceZ + 0.004)
      this.group.add(louver)
    }
    this.disposables.push(louverGeo)

    // Recessed connector/floppy port cleanly aligned on right front face
    const portOuterGeo = new RoundedBoxGeometry(0.24, 0.17, 0.032, 2, 0.02)
    const portOuter = new THREE.Mesh(portOuterGeo, darkRecessMat)
    portOuter.position.set(0.89, -1.16, frontFaceZ + 0.002)
    this.group.add(portOuter)

    const portSlotGeo = new THREE.BoxGeometry(0.16, 0.032, 0.018)
    const portSlot = new THREE.Mesh(portSlotGeo, ventMat)
    portSlot.position.set(0.89, -1.155, frontFaceZ + 0.016)
    this.group.add(portSlot)
    this.disposables.push(portOuterGeo, portSlotGeo)

    // Rear ventilation louver slots aligned cleanly on rear tail (-1.37)
    const rearVentGeo = new THREE.BoxGeometry(0.82, 0.032, 0.03)
    for (let i = 0; i < 6; i++) {
      const rv = new THREE.Mesh(rearVentGeo, ventMat)
      rv.position.set(0, 0.72 - i * 0.082, -1.368)
      this.group.add(rv)
    }
    this.disposables.push(rearVentGeo)

    // 7. FRONT NUTZYCRAFT NAMEPLATE + SIDE & BACK DIE-CUT STICKERS
    this.addFrontBrandPlate()
    this.addRightSideStickers()
    this.addBackPanelStickers()

    this.updateTicker(0)
  }

  private addPhysicalKey(
    action: KeyAction,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    colorHex: string,
    label: string,
  ): void {
    const keyGeo = new RoundedBoxGeometry(w, h, 0.105, 4, 0.032)
    const sideMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex).multiplyScalar(0.86),
      roughness: 0.36,
      metalness: 0.04,
    })
    const frontTex = this.createKeyCapTexture(colorHex, label, w > 0.5)
    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      roughness: 0.3,
      metalness: 0.04,
    })

    const materials = [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
    const mesh = new THREE.Mesh(keyGeo, materials)
    const restZ = z
    mesh.position.set(x, y, restZ)
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.userData = { keyAction: action }

    this.group.add(mesh)
    this.clickableMeshes.push(mesh)
    this.keys.push({
      action,
      mesh,
      restZ,
      currentOffset: 0,
      targetOffset: 0,
    })
    this.disposables.push(keyGeo, sideMat, frontMat, frontTex)
  }

  private addFrontBrandPlate(): void {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 112
    const ctx = c.getContext('2d')!

    const drawPlate = (img?: HTMLImageElement) => {
      ctx.clearRect(0, 0, 512, 112)
      ctx.fillStyle = '#141418'
      this.drawRounded(ctx, 4, 14, 504, 84, 16)
      ctx.fill()

      // Crisp Indian Tricolor micro-stripes on front nameplate
      ctx.fillStyle = '#FF9933'
      ctx.fillRect(458, 28, 10, 56)
      ctx.fillStyle = '#F3F1EC'
      ctx.fillRect(472, 28, 10, 56)
      ctx.fillStyle = '#138808'
      ctx.fillRect(486, 28, 10, 56)

      if (img) {
        ctx.drawImage(img, 18, 16, 78, 78)
      }

      ctx.fillStyle = '#F3F1EC'
      ctx.font = '700 36px "Geist", sans-serif'
      ctx.textBaseline = 'middle'
      ctx.fillText('NutzyCraft', 108, 45)

      ctx.fillStyle = '#5EEAD4'
      ctx.font = '600 17px "Geist Mono", monospace'
      ctx.fillText('BHOPAL · INDIA STUDIO', 110, 77)
    }

    drawPlate()
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      drawPlate(img)
      tex.needsUpdate = true
    }
    img.src = '/images/nutzy-mascot-transparent.png'

    // Cleanly mounted on lower-left pedestal front face (z = 0.86 + 0.008)
    this.addStickerPlane(
      tex,
      0.86,
      0.19,
      new THREE.Vector3(-0.62, -1.16, 0.868),
      new THREE.Euler(0, 0, 0),
    )
  }

  private addRightSideStickers(): void {
    const sideX = 1.336

    this.addStickerPlane(
      this.createPillSticker('#FF9933', '#0B0B0D', 'NAMASTE IN'),
      0.56,
      0.22,
      new THREE.Vector3(sideX, 0.84, 0.42),
      new THREE.Euler(0, Math.PI / 2, -0.09),
    )

    this.addStickerPlane(
      this.createChakraLotusSticker(),
      0.42,
      0.42,
      new THREE.Vector3(sideX, 0.34, 0.48),
      new THREE.Euler(0, Math.PI / 2, 0.07),
    )

    this.addStickerPlane(
      this.createStarBadgeSticker('#FF9933', '#B890FF'),
      0.32,
      0.32,
      new THREE.Vector3(sideX, 0.46, -0.06),
      new THREE.Euler(0, Math.PI / 2, -0.16),
    )

    this.addStickerPlane(
      this.createSquareSticker('#B890FF', '#111111', 'BHOPAL', '₹3.5K+'),
      0.30,
      0.30,
      new THREE.Vector3(sideX, -0.26, 0.42),
      new THREE.Euler(0, Math.PI / 2, 0.06),
    )

    this.addStickerPlane(
      this.createMascotStickerTexture(),
      0.54,
      0.54,
      new THREE.Vector3(sideX, -0.24, -0.08),
      new THREE.Euler(0, Math.PI / 2, -0.07),
    )
  }

  private addBackPanelStickers(): void {
    const backZ = -1.376
    const rotY = Math.PI

    this.addStickerPlane(
      this.createRectSticker('#FF9933', '#0B0B0D', 'CHAI + CODE'),
      0.66,
      0.23,
      new THREE.Vector3(-0.34, -0.04, backZ),
      new THREE.Euler(0, rotY, 0.05),
    )

    this.addStickerPlane(
      this.createSplitCircleSticker('NUTZY', 'CRAFT', '#F3F1EC', '#111111', '#B890FF'),
      0.46,
      0.46,
      new THREE.Vector3(0.42, 0.02, backZ),
      new THREE.Euler(0, rotY, -0.08),
    )

    this.addStickerPlane(
      this.createRectSticker('#5EEAD4', '#0B0B0D', 'HEART OF INDIA'),
      0.76,
      0.19,
      new THREE.Vector3(-0.18, -0.34, backZ),
      new THREE.Euler(0, rotY, -0.03),
    )

    this.addStickerPlane(
      this.createSplitCircleSticker('BHOPAL', '2026', '#111111', '#F3F1EC', '#138808'),
      0.35,
      0.35,
      new THREE.Vector3(0.55, -0.44, backZ),
      new THREE.Euler(0, rotY, 0.12),
    )

    this.addStickerPlane(
      this.createMascotStickerTexture(),
      0.52,
      0.52,
      new THREE.Vector3(-0.62, 0.36, backZ + 0.32),
      new THREE.Euler(0, rotY, -0.07),
    )
  }

  private addStickerPlane(
    tex: THREE.Texture,
    w: number,
    h: number,
    pos: THREE.Vector3,
    rot: THREE.Euler,
  ): void {
    const geo = new THREE.PlaneGeometry(w, h)
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      roughness: 0.35,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.copy(pos)
    mesh.rotation.copy(rot)
    this.group.add(mesh)
    this.disposables.push(geo, mat, tex)
  }

  public pressKey(action: KeyAction): void {
    const target = this.keys.find((k) => k.action === action)
    if (!target) return
    target.targetOffset = -0.055
    window.setTimeout(() => {
      target.targetOffset = 0
    }, 130)
  }

  public update(dt: number): void {
    for (const k of this.keys) {
      k.currentOffset += (k.targetOffset - k.currentOffset) * Math.min(1, dt * 26)
      k.mesh.position.z = k.restZ + k.currentOffset
    }
    this.updateTicker(dt)
  }

  private updateTicker(dt: number): void {
    const ctx = this.tickerCtx
    const w = this.tickerCanvas.width
    const h = this.tickerCanvas.height
    const message =
      'namaste bhopal · nutzycraft india · chai + code  /  100+ projects · 10+ countries · websites from ₹3,500+  /  secret: type "diwali" or "chai"  /  '

    ctx.fillStyle = '#0F0F12'
    ctx.fillRect(0, 0, w, h)

    ctx.fillStyle = 'rgba(255,255,255,0.03)'
    for (let x = 0; x < w; x += 8) {
      ctx.fillRect(x, 0, 1, h)
    }

    ctx.font = '500 34px "Geist Mono", monospace'
    ctx.fillStyle = '#F3F1EC'
    ctx.textBaseline = 'middle'

    const textWidth = ctx.measureText(message).width
    this.tickerOffset = (this.tickerOffset + dt * 92) % textWidth

    let drawX = -this.tickerOffset
    while (drawX < w) {
      ctx.fillText(message, drawX, h * 0.52)
      drawX += textWidth
    }

    this.tickerTexture.needsUpdate = true
  }

  private createCurvedCrtGeometry(
    width: number,
    height: number,
    segX: number,
    segY: number,
    bulge: number,
  ): THREE.PlaneGeometry {
    const geo = new THREE.PlaneGeometry(width, height, segX, segY)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const nx = pos.getX(i) / (width * 0.5)
      const ny = pos.getY(i) / (height * 0.5)
      // Smooth pillowed CRT glass bulge: stays strictly >= 0 at corners, bulges +bulge at center
      const dome = Math.max(0, 1 - (nx * nx * 0.42 + ny * ny * 0.42))
      pos.setZ(i, bulge * dome)
    }
    geo.computeVertexNormals()
    return geo
  }

  private createGrainTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = 128
    c.height = 128
    const ctx = c.getContext('2d')!
    const img = ctx.createImageData(128, 128)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 148 + Math.floor(Math.random() * 44)
      img.data[i] = v
      img.data[i + 1] = v
      img.data[i + 2] = v
      img.data[i + 3] = 255
    }
    ctx.putImageData(img, 0, 0)
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(4, 4)
    this.disposables.push(tex)
    return tex
  }

  private createGlassGlareTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 256
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, 256, 256)

    const grad = ctx.createLinearGradient(120, 0, 256, 170)
    grad.addColorStop(0, 'rgba(255,255,255,0)')
    grad.addColorStop(0.42, 'rgba(255,255,255,0.65)')
    grad.addColorStop(0.68, 'rgba(255,255,255,0.14)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 256, 256)

    const tex = new THREE.CanvasTexture(c)
    this.disposables.push(tex)
    return tex
  }

  private createKeyCapTexture(
    colorHex: string,
    label: string,
    isWide: boolean,
  ): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = isWide ? 384 : 256
    c.height = 192
    const ctx = c.getContext('2d')!

    ctx.fillStyle = colorHex
    ctx.fillRect(0, 0, c.width, c.height)

    const grad = ctx.createRadialGradient(
      c.width * 0.5,
      c.height * 0.44,
      10,
      c.width * 0.5,
      c.height * 0.5,
      c.width * 0.56,
    )
    grad.addColorStop(0, 'rgba(255,255,255,0.22)')
    grad.addColorStop(1, 'rgba(0,0,0,0.12)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, c.width, c.height)

    ctx.fillStyle = '#0D0D10'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = isWide
      ? '600 54px "Geist Mono", monospace'
      : '700 84px "Geist", sans-serif'
    ctx.fillText(label, c.width / 2, c.height / 2 + 2)

    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }

  private createSparkleTexture(color: string): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = 128
    c.height = 128
    const ctx = c.getContext('2d')!
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(64, 8)
    ctx.quadraticCurveTo(64, 64, 120, 64)
    ctx.quadraticCurveTo(64, 64, 64, 120)
    ctx.quadraticCurveTo(64, 64, 8, 64)
    ctx.quadraticCurveTo(64, 64, 64, 8)
    ctx.fill()
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    this.disposables.push(tex)
    return tex
  }

  private createPillSticker(bg: string, fg: string, text: string): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = 320
    c.height = 128
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#FFFFFF'
    this.drawRounded(ctx, 6, 6, 308, 116, 58)
    ctx.fill()
    ctx.fillStyle = bg
    this.drawRounded(ctx, 16, 16, 288, 96, 48)
    ctx.fill()
    ctx.fillStyle = fg
    ctx.font = '700 38px "Geist Mono", monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 160, 66)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }

  private createRectSticker(bg: string, fg: string, text: string): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = 384
    c.height = 128
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#FFFFFF'
    this.drawRounded(ctx, 4, 4, 376, 120, 18)
    ctx.fill()
    ctx.fillStyle = bg
    this.drawRounded(ctx, 14, 14, 356, 100, 12)
    ctx.fill()
    ctx.fillStyle = fg
    ctx.font = '700 34px "Geist Mono", monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 192, 66)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }

  private createSquareSticker(
    bg: string,
    fg: string,
    line1: string,
    line2: string,
  ): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 256
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#FFFFFF'
    this.drawRounded(ctx, 8, 8, 240, 240, 28)
    ctx.fill()
    ctx.fillStyle = bg
    this.drawRounded(ctx, 20, 20, 216, 216, 20)
    ctx.fill()
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '700 44px "Geist Mono", monospace'
    ctx.fillText(line1, 128, 104)
    ctx.font = '500 28px "Geist Mono", monospace'
    ctx.fillText(line2, 128, 158)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }

  private createChakraLotusSticker(): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 256
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.arc(128, 128, 120, 0, Math.PI * 2)
    ctx.fill()

    // Tricolor outer ring border
    ctx.fillStyle = '#14141A'
    ctx.beginPath()
    ctx.arc(128, 128, 108, 0, Math.PI * 2)
    ctx.fill()

    // Subtle tricolor arc bands
    ctx.lineWidth = 8
    ctx.strokeStyle = '#FF9933'
    ctx.beginPath()
    ctx.arc(128, 128, 96, -Math.PI * 0.85, -Math.PI * 0.15)
    ctx.stroke()

    ctx.strokeStyle = '#138808'
    ctx.beginPath()
    ctx.arc(128, 128, 96, Math.PI * 0.15, Math.PI * 0.85)
    ctx.stroke()

    // Geometric 12-petal Chakra / Lotus emblem in center
    ctx.strokeStyle = '#7B9EFF'
    ctx.lineWidth = 3.5
    ctx.beginPath()
    ctx.arc(128, 128, 62, 0, Math.PI * 2)
    ctx.stroke()

    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12
      ctx.beginPath()
      ctx.moveTo(128 + Math.cos(a) * 16, 128 + Math.sin(a) * 16)
      ctx.lineTo(128 + Math.cos(a) * 62, 128 + Math.sin(a) * 62)
      ctx.stroke()
    }

    ctx.fillStyle = '#5EEAD4'
    ctx.beginPath()
    ctx.arc(128, 128, 16, 0, Math.PI * 2)
    ctx.fill()

    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }

  private createStarBadgeSticker(c1: string, c2: string): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 256
    const ctx = c.getContext('2d')!
    const drawStar = (outer: number, inner: number, fill: string | CanvasGradient) => {
      ctx.fillStyle = fill
      ctx.beginPath()
      for (let i = 0; i < 16; i++) {
        const r = i % 2 === 0 ? outer : inner
        const a = (i * Math.PI) / 8
        const x = 128 + Math.cos(a) * r
        const y = 128 + Math.sin(a) * r
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fill()
    }
    drawStar(118, 72, '#FFFFFF')
    const grad = ctx.createLinearGradient(20, 20, 236, 236)
    grad.addColorStop(0, c1)
    grad.addColorStop(1, c2)
    drawStar(104, 62, grad)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }

  private createSplitCircleSticker(
    topText: string,
    botText: string,
    bg: string,
    fg: string,
    accent: string,
  ): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 256
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.arc(128, 128, 122, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = bg
    ctx.beginPath()
    ctx.arc(128, 128, 110, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = accent
    ctx.fillRect(24, 122, 208, 12)
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '700 40px "Geist Mono", monospace'
    ctx.fillText(topText, 128, 84)
    ctx.fillText(botText, 128, 174)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }

  private createMascotStickerTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 256
    const ctx = c.getContext('2d')!

    const drawFrame = (img?: HTMLImageElement) => {
      ctx.clearRect(0, 0, 256, 256)
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.arc(128, 128, 122, 0, Math.PI * 2)
      ctx.fill()

      ctx.save()
      ctx.beginPath()
      ctx.arc(128, 128, 108, 0, Math.PI * 2)
      ctx.clip()
      ctx.fillStyle = '#F3F1EC'
      ctx.fillRect(0, 0, 256, 256)
      if (img) {
        ctx.drawImage(img, 24, 24, 208, 208)
      }
      ctx.restore()

      ctx.strokeStyle = '#5EEAD4'
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.arc(128, 128, 108, 0, Math.PI * 2)
      ctx.stroke()
    }

    drawFrame()
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      drawFrame(img)
      tex.needsUpdate = true
    }
    img.src = '/images/nutzy-mascot-transparent.png'
    return tex
  }

  private drawRounded(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
  }

  public dispose(): void {
    for (const d of this.disposables) {
      d.dispose()
    }
  }
}
