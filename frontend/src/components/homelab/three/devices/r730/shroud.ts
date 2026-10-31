import {
	BufferGeometry,
	CanvasTexture,
	ExtrudeGeometry,
	Float32BufferAttribute,
	Group,
	LinearMipmapLinearFilter,
	Mesh,
	MeshStandardMaterial,
	PlaneGeometry,
	Shape,
	SRGBColorSpace,
} from 'three'
import { box } from '../shared'

function cpuBridgeTexture(cpuNum: 1 | 2): CanvasTexture {
	const size = 256
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Matte textured charcoal-black ABS/PC plastic finish
		ctx.fillStyle = '#1d2026'
		ctx.fillRect(0, 0, size, size)

		// Subtle EDM micro-grain speckle matching injection-molded Dell baffle plastic
		for (let i = 0; i < 420; i++) {
			const gx = (i * 73) % size
			const gy = (i * 137) % size
			ctx.fillStyle =
				i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.12)'
			ctx.fillRect(gx, gy, 3, 3)
		}

		// Debossed Dell diamond CPU marker ('◇ 1' on left bridge, '◇ 2' on right bridge — Pasted Image 1, 2, 3, 5!)
		const cx = size / 2 - 14
		const cy = size * 0.66
		ctx.strokeStyle = '#0e1014'
		ctx.lineWidth = 4.5
		ctx.beginPath()
		ctx.moveTo(cx, cy - 14)
		ctx.lineTo(cx + 18, cy)
		ctx.lineTo(cx, cy + 14)
		ctx.lineTo(cx - 18, cy)
		ctx.closePath()
		ctx.stroke()

		ctx.strokeStyle = 'rgba(255,255,255,0.1)'
		ctx.lineWidth = 1.5
		ctx.stroke()

		ctx.fillStyle = '#0d0f13'
		ctx.font = 'bold 26px sans-serif'
		ctx.textAlign = 'left'
		ctx.textBaseline = 'middle'
		ctx.fillText(String(cpuNum), cx + 26, cy + 1)
		ctx.fillStyle = 'rgba(255,255,255,0.12)'
		ctx.fillText(String(cpuNum), cx + 25, cy)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 4
	return texture
}

function sunkenRearDeckTexture(): CanvasTexture {
	const w = 1024
	const h = 256
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#1a1d23'
		ctx.fillRect(0, 0, w, h)

		// Subtle smooth-vs-matte molded pad rectangles on the sunken rear deck (Pasted Image 1 & 3!)
		ctx.fillStyle = '#20242c'
		ctx.strokeStyle = '#121419'
		ctx.lineWidth = 2.5
		ctx.fillRect(320, 32, 130, 176)
		ctx.strokeRect(320, 32, 130, 176)
		ctx.fillRect(472, 24, 248, 196)
		ctx.strokeRect(472, 24, 248, 196)

		// Crisp silver/white circular DELL badge on the sunken rear deck (upright from front — Pasted Image 1 & 5!)
		const bx = 528
		const by = 118
		ctx.fillStyle = '#161920'
		ctx.beginPath()
		ctx.arc(bx, by, 38, 0, Math.PI * 2)
		ctx.fill()
		ctx.strokeStyle = '#d8dee8'
		ctx.lineWidth = 4.5
		ctx.stroke()

		ctx.fillStyle = '#dce2ec'
		ctx.font = 'bold 22px sans-serif'
		ctx.textAlign = 'center'
		ctx.textBaseline = 'middle'
		ctx.fillText('DELL', bx, by + 1)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 4
	return texture
}

function dimmWindowLegendTexture(labels: readonly string[]): CanvasTexture {
	const w = 512
	const h = 64
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Black legend border along front edge + translucent frosted polycarbonate window strip w/ white triangles
		ctx.fillStyle = '#111318'
		ctx.fillRect(0, 0, w, 24)
		ctx.fillStyle = 'rgba(215, 224, 236, 0.78)'
		ctx.fillRect(0, 24, w, h - 24)

		const step = w / labels.length
		ctx.font = 'bold 12px monospace'
		ctx.textAlign = 'center'
		labels.forEach((lbl, idx) => {
			const lx = step * (idx + 0.5)
			ctx.fillStyle = idx % 3 === 0 ? '#eef3fa' : '#b8c2d0'
			ctx.fillText(lbl, lx, 16)

			// Small dark indicator triangles along the clear window strip (Pasted Image 1 & 3!)
			ctx.fillStyle = '#262b34'
			ctx.beginPath()
			ctx.moveTo(lx, 30)
			ctx.lineTo(lx - 4.5, 39)
			ctx.lineTo(lx + 4.5, 39)
			ctx.closePath()
			ctx.fill()
		})

		// Molded diamond embossing in the clear plastic strip
		ctx.strokeStyle = 'rgba(70, 78, 92, 0.65)'
		ctx.lineWidth = 2
		ctx.beginPath()
		ctx.moveTo(w / 2, 36)
		ctx.lineTo(w / 2 + 11, 46)
		ctx.lineTo(w / 2, 56)
		ctx.lineTo(w / 2 - 11, 46)
		ctx.closePath()
		ctx.stroke()
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 4
	return texture
}

/**
 * Builds a watertight 3D sloped wedge/ramp prism spanning X in [-w/2, +w/2],
 * sloping from (zFront, yFrontTop) down to (zRear, yRearTop) over base yBot.
 */
function createSlopedRampGeometry(
	w: number,
	zFront: number,
	zRear: number,
	yFrontTop: number,
	yRearTop: number,
	yBot: number
): BufferGeometry {
	const hw = w / 2
	// 6 vertices of triangular/trapezoidal prism extruded along X
	const p = [
		// Left (-hw): 0=frontBot, 1=frontTop, 2=rearTop, 3=rearBot
		[-hw, yBot, zFront],
		[-hw, yFrontTop, zFront],
		[-hw, yRearTop, zRear],
		[-hw, yBot, zRear],
		// Right (+hw): 4=frontBot, 5=frontTop, 6=rearTop, 7=rearBot
		[hw, yBot, zFront],
		[hw, yFrontTop, zFront],
		[hw, yRearTop, zRear],
		[hw, yBot, zRear],
	]
	const quads: [number, number, number, number][] = [
		[1, 5, 6, 2], // Sloped top ramp face (+Y/+Z normal)
		[0, 4, 5, 1], // Front face (+Z)
		[3, 2, 6, 7], // Rear face (-Z)
		[0, 3, 7, 4], // Bottom face (-Y)
		[0, 1, 2, 3], // Left cheek (-X)
		[4, 7, 6, 5], // Right cheek (+X)
	]
	const positions: number[] = []
	for (const [a, b, c, d] of quads) {
		positions.push(...p[a], ...p[b], ...p[c], ...p[a], ...p[c], ...p[d])
	}
	const geo = new BufferGeometry()
	geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
	geo.computeVertexNormals()
	return geo
}

function createRearTongueGeometry(): ExtrudeGeometry {
	// Protruding rear-center flat tongue w/ 45° chamfered -X tip corner meeting midRearFin at x = -0.022 (Pasted Image 1, 3, 4, 5!)
	const s = new Shape()
	s.moveTo(-0.022, 0)
	s.lineTo(0.048, 0)
	s.lineTo(0.048, 0.035)
	s.lineTo(-0.008, 0.035)
	s.lineTo(-0.022, 0.021)
	s.closePath()
	return new ExtrudeGeometry(s, { depth: 0.0028, bevelEnabled: false })
}

/**
 * Builds a 3D mechanical chassis-intrusion / retention plunger block with the signature
 * light-blue circular top pin seen in Pasted Image 1, 2, 3, and 5.
 */
function buildPlungerSwitchBlock(
	bodyMat: MeshStandardMaterial,
	trimMat: MeshStandardMaterial,
	metalMat: MeshStandardMaterial,
	blueDotMat: MeshStandardMaterial
): Group {
	const sw = new Group()
	const tower = box(0.017, 0.017, 0.018, bodyMat)
	tower.position.set(0, 0.0085, 0)
	sw.add(tower)

	const topCap = box(0.013, 0.0024, 0.013, trimMat)
	topCap.position.set(0.001, 0.018, -0.001)
	sw.add(topCap)

	// Light-blue circular indicator ring/dot on top of the switch block (Pasted Image 1 & 3!)
	const ring = box(0.0052, 0.001, 0.0052, metalMat)
	ring.position.set(0.001, 0.0195, -0.001)
	sw.add(ring)

	const bluePin = box(0.0034, 0.0014, 0.0034, blueDotMat)
	bluePin.position.set(0.001, 0.0199, -0.001)
	sw.add(bluePin)

	// Forward mechanical lever arm next to switch block
	const arm = box(0.0045, 0.014, 0.015, trimMat)
	arm.position.set(-0.009, 0.007, 0.005)
	sw.add(arm)

	return sw
}

/**
 * Builds the authentic multi-level sculpted 3D Dell PowerEdge R730 Cooling Air Shroud (`04V47J`),
 * matching all 5 reference photos:
 * - Notched high front fan lip (`z = -0.186`) + 5 underside curved fan-splitter baffle legs
 * - Two high flat CPU bridges (`◇ 1` over CPU1, `◇ 2` over CPU2)
 * - Three steep downward-sloping DIMM airflow ramps leading into 3 translucent frosted DIMM-map windows
 * - Deeply sunken (`-27mm`) rear deck w/ upright circular `DELL` badge, protruding chamfered rear tongue,
 *   tall straight & angled diagonal vertical partition fins, and 2 light-blue-dotted intrusion/latch blocks.
 */
export function buildR730Shroud(H: number, bodyW: number): Group {
	const shroud = new Group()
	shroud.name = 'r730-shroud'

	const floorTopY = -H / 2 + 0.003
	const pcbTopY = floorTopY + 0.0022 + 0.0024
	const botY = pcbTopY + 0.001
	const topY = H / 2 - 0.0046 // +0.03835m
	const lowDeckY = 0.0115 // 26.8mm deeply recessed rear deck & window floor (clears Xeon heatsinks at +0.0052!)

	const zFront = -0.186
	const zLipRear = -0.203
	const zWindowFront = -0.252
	const zMid = -0.273
	const zRear = -0.366
	const halfW = bodyW / 2 - 0.004 // 0.2185m (strictly inside ±0.221m inner chassis walls)

	// Dedicated shroud-only materials so fading `r730Shroud` never mutates chassis or motherboard materials
	const shroudMat = new MeshStandardMaterial({
		color: '#1c1f25',
		roughness: 0.48,
		metalness: 0.08,
	})
	const shroudDarkMat = new MeshStandardMaterial({
		color: '#14171c',
		roughness: 0.54,
		metalness: 0.06,
	})
	const shroudTrimMat = new MeshStandardMaterial({
		color: '#252932',
		roughness: 0.44,
		metalness: 0.1,
	})
	const metalPinMat = new MeshStandardMaterial({
		color: '#aeb6c2',
		roughness: 0.32,
		metalness: 0.65,
	})
	const blueDotMat = new MeshStandardMaterial({
		color: '#5ca0e8',
		roughness: 0.38,
		metalness: 0.08,
	})

	// --- 1. Grounded Full-Length Outer Side Walls (-X & +X) w/ Exterior Molded Clip Tabs ---
	const totalD = zFront - zRear
	const centerZ = (zFront + zRear) / 2
	const fullWallH = topY - botY
	for (const sx of [-1, 1] as const) {
		const outerWall = box(0.003, fullWallH, totalD, shroudMat)
		outerWall.position.set(sx * (halfW - 0.0015), botY + fullWallH / 2, centerZ)
		shroud.add(outerWall)

		// 3 small exterior molded alignment tabs along each outer side wall (Pasted Image 1, 3, 5!)
		for (const tz of [-0.215, -0.275, -0.335]) {
			const sideTab = box(0.0014, 0.006, 0.014, shroudTrimMat)
			sideTab.position.set(sx * (halfW + 0.0004), topY - 0.005, tz)
			shroud.add(sideTab)
		}
	}

	// --- 2. Front High Fan-Seal Rim (`z = -0.186 .. -0.203`) w/ Sculpted Center U-Notch ---
	const notchHalfW = 0.031
	const sideRimW = halfW - notchHalfW
	for (const sx of [-1, 1] as const) {
		const frontRim = box(sideRimW, 0.0034, zFront - zLipRear, shroudMat)
		frontRim.position.set(
			sx * (notchHalfW + sideRimW / 2),
			topY - 0.0017,
			(zFront + zLipRear) / 2
		)
		shroud.add(frontRim)

		// Angled notch cheek walls framing the recessed center U-scoop (Pasted Image 1, 2, 3, 5!)
		const notchCheek = box(
			0.0028,
			0.011,
			zFront - zLipRear + 0.004,
			shroudTrimMat
		)
		notchCheek.rotation.z = sx * 0.28
		notchCheek.position.set(
			sx * notchHalfW,
			topY - 0.0055,
			(zFront + zLipRear) / 2 - 0.001
		)
		shroud.add(notchCheek)
	}
	// Recessed center U-notch shelf (clears the R730 top-cover latch!)
	const notchFloor = box(
		notchHalfW * 2,
		0.003,
		zFront - zLipRear + 0.004,
		shroudTrimMat
	)
	notchFloor.position.set(0, topY - 0.0095, (zFront + zLipRear) / 2 - 0.002)
	shroud.add(notchFloor)

	// --- 3. Two High Flat CPU Bridges (`◇ 1` at -X over CPU1, `◇ 2` at +X over CPU2) ---
	const cpuBridgeW = 0.102
	const cpuBridgeD = zLipRear - zMid // 0.070m
	const cpuBridgeZ = (zLipRear + zMid) / 2
	const cliffH = topY - lowDeckY // ~26.8mm dramatic vertical step!

	for (const [sx, cpuNum] of [
		[-1, 1],
		[1, 2],
	] as const) {
		const bx = sx * 0.105 // Spans [-0.156 .. -0.054] and [+0.054 .. +0.156]
		const bridgeSlab = box(
			cpuBridgeW,
			0.0036,
			cpuBridgeD,
			new MeshStandardMaterial({
				map: cpuBridgeTexture(cpuNum),
				roughness: 0.48,
				metalness: 0.08,
			})
		)
		bridgeSlab.position.set(bx, topY - 0.0018, cpuBridgeZ)
		shroud.add(bridgeSlab)

		// Inner & outer vertical sidewall cheeks of each high CPU bridge + rear step cliff down to lowDeckY
		for (const sideEdge of [-1, 1] as const) {
			const cheek = box(0.0026, cliffH, cpuBridgeD, shroudDarkMat)
			cheek.position.set(
				bx + sideEdge * (cpuBridgeW / 2 - 0.0013),
				lowDeckY + cliffH / 2,
				cpuBridgeZ
			)
			shroud.add(cheek)
		}
		const rearCliff = box(cpuBridgeW, cliffH, 0.0028, shroudDarkMat)
		rearCliff.position.set(bx, lowDeckY + cliffH / 2, zMid + 0.0014)
		shroud.add(rearCliff)

		// Grounded underside curved fan-splitter baffle legs resting on pcbTopY between CPU & DIMMs (Pasted Image 2 & 4!)
		for (const legEdge of [-1, 1] as const) {
			const legH = lowDeckY - botY + 0.004
			const leg = box(0.0026, legH, 0.14, shroudDarkMat)
			leg.position.set(
				bx + legEdge * (cpuBridgeW / 2 + 0.001),
				botY + legH / 2,
				centerZ + 0.012
			)
			shroud.add(leg)
		}
	}

	// --- 4. Three Steep Downward-Sloping DIMM Intake Ramps + Three Frosted Clear DIMM-Map Windows ---
	const rampSpecs: {
		cx: number
		w: number
		yStart: number
		labels: readonly string[]
	}[] = [
		{
			cx: -(0.156 + (halfW - 0.003)) / 2,
			w: halfW - 0.003 - 0.156,
			yStart: topY - 0.0015,
			labels: ['A6', 'A2', 'A10', 'A4', 'A8', 'A12'],
		},
		{
			cx: 0,
			w: 0.108,
			yStart: topY - 0.009,
			labels: [
				'A11',
				'A7',
				'A3',
				'A9',
				'A5',
				'A1',
				'B1',
				'B5',
				'B9',
				'B3',
				'B7',
				'B11',
			],
		},
		{
			cx: (0.156 + (halfW - 0.003)) / 2,
			w: halfW - 0.003 - 0.156,
			yStart: topY - 0.0015,
			labels: ['B12', 'B8', 'B4', 'B10', 'B2', 'B6'],
		},
	]

	const winD = zWindowFront - zMid // 0.021m
	const winZ = (zWindowFront + zMid) / 2

	for (const rSpec of rampSpecs) {
		const rampMesh = new Mesh(
			createSlopedRampGeometry(
				rSpec.w - 0.001,
				zLipRear,
				zWindowFront,
				rSpec.yStart,
				lowDeckY + 0.0022,
				lowDeckY
			),
			shroudTrimMat
		)
		rampMesh.position.x = rSpec.cx
		shroud.add(rampMesh)

		// Frosted translucent polycarbonate DIMM-map window strip at the bottom of each ramp (Pasted Image 1, 3, 5!)
		const winMat = new MeshStandardMaterial({
			map: dimmWindowLegendTexture(rSpec.labels),
			roughness: 0.25,
			metalness: 0.05,
			transparent: true,
			opacity: 0.78,
			depthWrite: false,
		})
		winMat.userData.keepTransparent = true
		winMat.userData.baseOpacity = 0.78

		const winPane = new Mesh(new PlaneGeometry(rSpec.w - 0.003, winD), winMat)
		winPane.rotation.x = -Math.PI / 2
		winPane.position.set(rSpec.cx, lowDeckY + 0.0024, winZ)
		shroud.add(winPane)

		// Dark frame bars bordering the clear window strip
		const winRearFrame = box(rSpec.w, 0.0035, 0.003, shroudDarkMat)
		winRearFrame.position.set(rSpec.cx, lowDeckY + 0.0018, zMid + 0.0015)
		shroud.add(winRearFrame)
	}

	// --- 5. Deeply Sunken Rear Deck (`z = -0.273 .. -0.366`, `y = lowDeckY`) + DELL Badge + Chamfered Rear Tongue ---
	const rearDeckW = (halfW - 0.003) * 2
	const rearDeckD = zMid - zRear // 0.093m
	const rearDeckZ = (zMid + zRear) / 2

	const rearDeckSlab = box(
		rearDeckW,
		0.0028,
		rearDeckD,
		new MeshStandardMaterial({
			map: sunkenRearDeckTexture(),
			roughness: 0.46,
			metalness: 0.08,
		})
	)
	rearDeckSlab.position.set(0, lowDeckY + 0.0014, rearDeckZ)
	shroud.add(rearDeckSlab)

	// Protruding chamfered rear-center flat tongue extending to z = -0.401 (Pasted Image 1, 3, 4, 5!)
	const rearTongue = new Mesh(createRearTongueGeometry(), shroudMat)
	rearTongue.rotation.x = -Math.PI / 2
	rearTongue.position.set(0, lowDeckY + 0.0002, zRear + 0.001)
	shroud.add(rearTongue)

	// --- 6. Tall Vertical Partition Fins & Diagonal Air Vane Rising Above the Sunken Rear Deck (Pasted Image 1, 2, 3, 5!) ---
	// Left-inner vertical partition fin (`x = -0.172`)
	const leftRearFin = box(0.0028, cliffH - 0.002, rearDeckD - 0.004, shroudMat)
	leftRearFin.position.set(-0.172, lowDeckY + (cliffH - 0.002) / 2, rearDeckZ)
	shroud.add(leftRearFin)

	// Center-left tall vertical partition wall right next to DELL badge & intrusion switch (`x = -0.022`)
	const midRearFin = box(0.003, cliffH, rearDeckD + 0.004, shroudTrimMat)
	midRearFin.position.set(-0.022, lowDeckY + cliffH / 2, rearDeckZ - 0.001)
	shroud.add(midRearFin)

	// Small vertical guide post stub at `x = +0.072` (Pasted Image 1, 2, 3!)
	const rightStub = box(0.006, 0.014, 0.012, shroudTrimMat)
	rightStub.position.set(0.072, lowDeckY + 0.008, zMid - 0.01)
	shroud.add(rightStub)

	// Signature angled diagonal vertical air-director fin on +X rear half (`(0.106, zMid)` -> `(0.146, zRear)` — Pasted Image 1, 2, 3, 5!)
	const diagDx = 0.146 - 0.106
	const diagDz = rearDeckD - 0.004
	const diagLen = Math.hypot(diagDx, diagDz)
	const diagFin = box(0.0028, cliffH - 0.001, diagLen, shroudTrimMat)
	diagFin.rotation.y = -Math.atan2(diagDx, diagDz)
	diagFin.position.set(0.126, lowDeckY + (cliffH - 0.001) / 2, rearDeckZ)
	shroud.add(diagFin)

	// --- 7. Two 3D Mechanical Intrusion / Plunger Switch Blocks w/ Light-Blue Dots (`x = -0.142` & `x = -0.035`) ---
	for (const swX of [-0.142, -0.035]) {
		const swBlock = buildPlungerSwitchBlock(
			shroudDarkMat,
			shroudTrimMat,
			metalPinMat,
			blueDotMat
		)
		swBlock.position.set(swX, lowDeckY + 0.0028, zMid - 0.013)
		shroud.add(swBlock)
	}

	return shroud
}
