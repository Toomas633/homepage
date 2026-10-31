import {
	CanvasTexture,
	Color,
	CylinderGeometry,
	ExtrudeGeometry,
	Group,
	LinearMipmapLinearFilter,
	Mesh,
	MeshStandardMaterial,
	Path,
	PlaneGeometry,
	RepeatWrapping,
	Shape,
	SRGBColorSpace,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {
	hexMeshTexture,
	led as ledMaterial,
	paintedSteel,
	plastic,
	steel,
} from '../materials'
import { slotY, U } from '../rack'
import { tag, shadows, box, slottedRackEar } from './shared'

/* ------------------------------------------------------------------ */
/* Ubiquiti UniFi Switch 8 150W (US-8-150W) + original mounting ears  */
/* + 3D-printed black honeycomb mesh filler bar, slot 11              */
/* Official dimensions: 235 × 43 × 204 mm                             */
/* ------------------------------------------------------------------ */

const SW_W = 0.235
const SW_H = 0.043
const SW_D = 0.204

const CHASSIS_COLOR = '#e2e4e8'
const FACEPLATE_COLOR = '#dfe2e6'
const UNIFI_BLUE = '#1672dc'
const LED_AMBER = '#ffb000'
const LED_GREEN = '#1ce84e'
const LED_OFF = '#2a2d33'

function faceplateSilkscreenTexture(): CanvasTexture {
	const w = 2048
	const h = 340
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.clearRect(0, 0, w, h)
		const pxX = (mm: number) => (mm / 235) * w
		const pxY = (mmFromBot: number) => h - (mmFromBot / 39) * h

		// Subtle Ubiquiti 'U' emblem inside the left System LED square (mmX=21.5, mmY=19.5)
		const uCx = pxX(21.5)
		const uCy = pxY(19.5)
		ctx.strokeStyle = '#c1c5ce'
		ctx.lineWidth = 8
		ctx.lineCap = 'butt'
		ctx.beginPath()
		ctx.moveTo(uCx - 16, uCy - 18)
		ctx.lineTo(uCx - 16, uCy + 4)
		ctx.arc(uCx, uCy + 4, 16, Math.PI, 0, true)
		ctx.lineTo(uCx + 16, uCy - 6)
		ctx.stroke()
		// Broken pixel accents at top-right of the Ubiquiti 'U'
		ctx.fillStyle = '#c1c5ce'
		ctx.fillRect(uCx + 12, uCy - 20, 8, 8)
		ctx.fillRect(uCx + 3, uCy - 14, 6, 6)

		// Port numbers 1..8 centered beneath the two 4-port RJ45 blocks
		ctx.fillStyle = '#6c7078'
		ctx.font = 'bold 21px Arial'
		ctx.textAlign = 'center'
		ctx.textBaseline = 'middle'
		for (let i = 0; i < 8; i++) {
			const portMmX = 61.15 + i * 16.05 + (i >= 4 ? 0.5 : 0)
			ctx.fillText(String(i + 1), pxX(portMmX), pxY(3.6))
		}

		// Two-row PoE / LINK status legend above ports 6..8
		const legX = pxX(132.5)
		const row1Y = pxY(32)
		const row2Y = pxY(26.2)
		ctx.textAlign = 'left'
		ctx.font = 'bold 13px Arial'

		// Mini RJ45 outlines showing left (PoE) vs right (LINK) LED corner
		ctx.strokeStyle = '#7b8088'
		ctx.lineWidth = 2
		ctx.strokeRect(legX, row1Y - 6, 20, 12)
		ctx.fillStyle = '#7b8088'
		ctx.fillRect(legX + 1, row1Y - 5, 6, 4)

		ctx.strokeRect(legX, row2Y - 6, 20, 12)
		ctx.fillRect(legX + 13, row2Y - 5, 6, 4)

		ctx.fillStyle = '#686c74'
		ctx.fillText('PoE', legX + 25, row1Y)
		ctx.fillText('LINK', legX + 25, row2Y)

		// PoE legend swatches: OFF | PoE+ | 24V
		const sw1 = legX + 68
		ctx.fillStyle = '#2d3036'
		ctx.fillRect(sw1, row1Y - 5, 8, 8)
		ctx.fillStyle = '#686c74'
		ctx.fillText('OFF', sw1 + 12, row1Y)

		ctx.fillStyle = '#e59a00'
		ctx.fillRect(sw1 + 64, row1Y - 5, 8, 8)
		ctx.fillStyle = '#686c74'
		ctx.fillText('PoE+', sw1 + 76, row1Y)

		ctx.fillStyle = '#22b845'
		ctx.fillRect(sw1 + 136, row1Y - 5, 8, 8)
		ctx.fillStyle = '#686c74'
		ctx.fillText('24V', sw1 + 148, row1Y)

		// LINK legend swatches: DOWN | 10/100 | 1G
		ctx.fillStyle = '#2d3036'
		ctx.fillRect(sw1, row2Y - 5, 8, 8)
		ctx.fillStyle = '#686c74'
		ctx.fillText('DOWN', sw1 + 12, row2Y)

		ctx.fillStyle = '#e59a00'
		ctx.fillRect(sw1 + 64, row2Y - 5, 8, 8)
		ctx.fillStyle = '#686c74'
		ctx.fillText('10/100', sw1 + 76, row2Y)

		ctx.fillStyle = '#22b845'
		ctx.fillRect(sw1 + 136, row2Y - 5, 8, 8)
		ctx.fillStyle = '#686c74'
		ctx.fillText('1G', sw1 + 148, row2Y)

		// SFP port numbers '9' and '10' to the left of the stacked SFP cage
		ctx.textAlign = 'right'
		ctx.font = 'bold 18px Arial'
		ctx.fillStyle = '#6c7078'
		ctx.fillText('9', pxX(194.8), pxY(30.2))
		ctx.fillText('10', pxX(194.8), pxY(11.6))

		// SFP link legend to the upper-right of port 9
		ctx.textAlign = 'left'
		ctx.font = 'bold 12px Arial'
		ctx.fillStyle = '#34373d'
		ctx.fillText('▲▼', pxX(214), pxY(34.2))
		ctx.fillStyle = '#6c7078'
		ctx.fillText('DOWN', pxX(218.8), pxY(34.2))

		ctx.fillStyle = '#22b845'
		ctx.fillText('▲▼', pxX(214), pxY(29.8))
		ctx.fillStyle = '#6c7078'
		ctx.fillText('1G', pxX(218.8), pxY(29.8))

		// Circular reset arrow icon next to the Reset pinhole (mmX=221.2, mmY=11.0)
		const rx = pxX(221.5)
		const ry = pxY(11)
		ctx.strokeStyle = '#686c74'
		ctx.lineWidth = 2.6
		ctx.beginPath()
		ctx.arc(rx, ry, 8, 0.35, Math.PI * 1.85)
		ctx.stroke()
		ctx.fillStyle = '#686c74'
		ctx.beginPath()
		ctx.moveTo(rx + 8, ry - 7)
		ctx.lineTo(rx + 12, ry + 1)
		ctx.lineTo(rx + 3, ry - 1)
		ctx.closePath()
		ctx.fill()
	}

	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function sideVentTexture(): CanvasTexture {
	const w = 512
	const h = 128
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = CHASSIS_COLOR
		ctx.fillRect(0, 0, w, h)
		ctx.fillStyle = '#22242a'
		const cols = 38
		const rows = 6
		for (let r = 0; r < rows; r++) {
			const y = 24 + r * 16
			for (let c = 0; c < cols; c++) {
				const x = 18 + c * 12.6
				ctx.beginPath()
				ctx.arc(x, y, 3.3, 0, Math.PI * 2)
				ctx.fill()
			}
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 4
	return texture
}

function buildSystemLedSquare(x: number, y: number, frontZ: number): Group {
	const ledGroup = new Group()
	const outerSize = 0.026
	const ringT = 0.0021
	const outerR = 0.0036
	const innerSize = outerSize - ringT * 2
	const innerR = 0.0022

	// Rounded-square UniFi blue glowing ring
	const halfO = outerSize / 2
	const shape = new Shape()
	shape.moveTo(-halfO + outerR, -halfO)
	shape.lineTo(halfO - outerR, -halfO)
	shape.absarc(halfO - outerR, -halfO + outerR, outerR, -Math.PI / 2, 0, false)
	shape.lineTo(halfO, halfO - outerR)
	shape.absarc(halfO - outerR, halfO - outerR, outerR, 0, Math.PI / 2, false)
	shape.lineTo(-halfO + outerR, halfO)
	shape.absarc(
		-halfO + outerR,
		halfO - outerR,
		outerR,
		Math.PI / 2,
		Math.PI,
		false
	)
	shape.lineTo(-halfO, -halfO + outerR)
	shape.absarc(
		-halfO + outerR,
		-halfO + outerR,
		outerR,
		Math.PI,
		Math.PI * 1.5,
		false
	)
	shape.closePath()

	const halfI = innerSize / 2
	const hole = new Path()
	hole.moveTo(-halfI + innerR, halfI)
	hole.lineTo(halfI - innerR, halfI)
	hole.absarc(halfI - innerR, halfI - innerR, innerR, Math.PI / 2, 0, true)
	hole.lineTo(halfI, -halfI + innerR)
	hole.absarc(halfI - innerR, -halfI + innerR, innerR, 0, -Math.PI / 2, true)
	hole.lineTo(-halfI + innerR, -halfI)
	hole.absarc(
		-halfI + innerR,
		-halfI + innerR,
		innerR,
		-Math.PI / 2,
		-Math.PI,
		true
	)
	hole.lineTo(-halfI, halfI - innerR)
	hole.absarc(
		-halfI + innerR,
		halfI - innerR,
		innerR,
		Math.PI,
		Math.PI / 2,
		true
	)
	shape.holes.push(hole)

	const ringGeo = new ExtrudeGeometry(shape, {
		depth: 0.0007,
		bevelEnabled: false,
		curveSegments: 12,
	})
	const ringMat = new MeshStandardMaterial({
		color: new Color(UNIFI_BLUE),
		emissive: new Color('#0e5cb8'),
		emissiveIntensity: 0.48,
		roughness: 0.55,
		metalness: 0,
		envMapIntensity: 0.2,
	})
	const ring = new Mesh(ringGeo, ringMat)
	ring.position.set(x, y, frontZ + 0.0001)
	ledGroup.add(ring)

	return ledGroup
}

function buildRj45Block(
	swLeftX: number,
	swBotY: number,
	frontZ: number
): Group {
	const portsGroup = new Group()
	const shieldMat = steel('#9499a1', 0.38)
	const darkCavityMat = plastic('#0c0e12', 0.5)
	const pinGoldMat = steel('#c8a858', 0.32)

	const blockCenterY = swBotY + 0.0167
	// Recessed dark cutout housing the two 4-port shielded cages
	const recess = box(0.1302, 0.0162, 0.002, plastic('#26282e', 0.55))
	recess.position.set(swLeftX + 0.1175, blockCenterY, frontZ - 0.0004)
	portsGroup.add(recess)

	// Two 4-port shielded metal RJ45 cages (ports 1-4 and 5-8)
	for (const bank of [0, 1]) {
		const bankW = 0.0641
		const bankCx = swLeftX + 0.0531 + bankW / 2 + bank * (bankW + 0.0008)
		const cage = box(bankW, 0.0154, 0.0018, shieldMat)
		cage.position.set(bankCx, blockCenterY, frontZ - 0.0001)
		portsGroup.add(cage)
	}

	// Individual RJ45 port cavities, top latch notches, pins, and dual corner LEDs
	for (let i = 0; i < 8; i++) {
		const bankOffset = i >= 4 ? 0.0008 : 0
		const px = swLeftX + 0.06115 + i * 0.016 + bankOffset

		// Main jack opening + upper central tab slot
		const cavity = box(0.0118, 0.0096, 0.0024, darkCavityMat)
		cavity.position.set(px, blockCenterY - 0.0014, frontZ + 0.0001)
		portsGroup.add(cavity)

		const latchNotch = box(0.0044, 0.003, 0.0024, darkCavityMat)
		latchNotch.position.set(px, blockCenterY + 0.0044, frontZ + 0.0001)
		portsGroup.add(latchNotch)

		// Subtle contact pins strip inside upper jack
		const contacts = box(0.0076, 0.0009, 0.0008, pinGoldMat)
		contacts.position.set(px, blockCenterY + 0.0018, frontZ + 0.0008)
		portsGroup.add(contacts)

		// Bottom metallic EMI spring tab highlight
		const groundLip = box(0.0088, 0.0007, 0.0008, steel('#b8bdc5', 0.3))
		groundLip.position.set(px, blockCenterY - 0.0064, frontZ + 0.0009)
		portsGroup.add(groundLip)

		// Top-left PoE LED (amber on PoE+ ports) & top-right Link LED (green on 1G ports)
		const poeOn = i < 6
		const linkOn = i < 7
		const poeLed = new Mesh(
			new PlaneGeometry(0.0029, 0.0019),
			poeOn ? ledMaterial(LED_AMBER) : plastic(LED_OFF, 0.45)
		)
		poeLed.position.set(px - 0.0043, blockCenterY + 0.0052, frontZ + 0.0014)
		portsGroup.add(poeLed)

		const linkLed = new Mesh(
			new PlaneGeometry(0.0029, 0.0019),
			linkOn ? ledMaterial(LED_GREEN) : plastic(LED_OFF, 0.45)
		)
		linkLed.position.set(px + 0.0043, blockCenterY + 0.0052, frontZ + 0.0014)
		portsGroup.add(linkLed)
	}

	return portsGroup
}

function buildStackedSfpAndReset(
	swLeftX: number,
	swBotY: number,
	frontZ: number
): Group {
	const sfpGroup = new Group()
	const cageMat = steel('#8c9199', 0.36)
	const dividerMat = steel('#a4a9b2', 0.38)
	const darkSlotMat = plastic('#0b0d11', 0.5)

	const sfpCx = swLeftX + 0.2046
	const sfpCy = swBotY + 0.0236
	const cageW = 0.0152
	const cageH = 0.0288

	// Outer dual-stacked SFP metal cage
	const outerCage = box(cageW, cageH, 0.0022, cageMat)
	outerCage.position.set(sfpCx, sfpCy, frontZ - 0.0001)
	sfpGroup.add(outerCage)

	// Top (port 9) and bottom (port 10) recessed SFP bays
	for (const sy of [1, -1]) {
		const slotYPos = sfpCy + sy * 0.0084
		const slot = box(0.0132, 0.0102, 0.0026, darkSlotMat)
		slot.position.set(sfpCx, slotYPos, frontZ + 0.0001)
		sfpGroup.add(slot)

		const innerRail = box(0.0114, 0.001, 0.0012, dividerMat)
		innerRail.position.set(sfpCx, slotYPos - sy * 0.0036, frontZ + 0.0008)
		sfpGroup.add(innerRail)
	}

	// Centre divider bar between SFP 9 and SFP 10 with dual triangle status LEDs
	const bridge = box(cageW - 0.0012, 0.0056, 0.0024, dividerMat)
	bridge.position.set(sfpCx, sfpCy, frontZ + 0.0002)
	sfpGroup.add(bridge)

	const triShape = (up: boolean) => {
		const s = new Shape()
		const r = 0.0012
		if (up) {
			s.moveTo(0, r)
			s.lineTo(-r, -r * 0.8)
			s.lineTo(r, -r * 0.8)
		} else {
			s.moveTo(0, -r)
			s.lineTo(r, r * 0.8)
			s.lineTo(-r, r * 0.8)
		}
		s.closePath()
		return new ExtrudeGeometry(s, { depth: 0.0003, bevelEnabled: false })
	}

	const sfp9Led = new Mesh(triShape(true), ledMaterial(LED_GREEN))
	sfp9Led.position.set(sfpCx - 0.003, sfpCy, frontZ + 0.0015)
	sfpGroup.add(sfp9Led)

	const sfp10Led = new Mesh(triShape(false), plastic(LED_OFF, 0.45))
	sfp10Led.position.set(sfpCx + 0.003, sfpCy, frontZ + 0.0015)
	sfpGroup.add(sfp10Led)

	// Recessed Reset pinhole to the lower-right of SFP 10
	const resetHole = new Mesh(
		new CylinderGeometry(0.00095, 0.00095, 0.0016, 14),
		plastic('#101216', 0.5)
	)
	resetHole.rotation.x = Math.PI / 2
	resetHole.position.set(swLeftX + 0.2178, swBotY + 0.0128, frontZ + 0.0002)
	sfpGroup.add(resetHole)

	return sfpGroup
}

function buildRearPanel(bodyX: number, swLeftX: number, rearZ: number): Group {
	const rear = new Group()

	// Fanless cooling perforation grid (left side when viewed from the rear = +X side)
	const ventPlate = new Mesh(
		new PlaneGeometry(0.168, 0.028),
		new MeshStandardMaterial({
			map: sideVentTexture(),
			metalness: 0.2,
			roughness: 0.45,
		})
	)
	ventPlate.rotation.y = Math.PI
	ventPlate.position.set(swLeftX + 0.143, -0.002, rearZ - 0.0008)
	rear.add(ventPlate)

	// Black snap-in IEC C14 AC inlet (right side when viewed from the rear = behind PSU on -X side)
	const iecX = swLeftX + 0.031
	const iecY = -0.001
	const bezW = 0.034
	const bezH = 0.027
	const bezD = 0.0032
	const wallT = 0.0042
	const bezMat = plastic('#1c1e24', 0.48)

	const wellBack = box(
		bezW - wallT,
		bezH - wallT,
		0.001,
		plastic('#06070a', 0.65)
	)
	wellBack.position.set(iecX, iecY, rearZ - 0.0008)
	rear.add(wellBack)

	for (const sy of [-1, 1]) {
		const hWall = box(bezW, wallT, bezD, bezMat)
		hWall.position.set(
			iecX,
			iecY + sy * (bezH / 2 - wallT / 2),
			rearZ - bezD / 2 - 0.0003
		)
		rear.add(hWall)
	}
	for (const sx of [-1, 1]) {
		const vWall = box(wallT, bezH - wallT * 2, bezD, bezMat)
		vWall.position.set(
			iecX + sx * (bezW / 2 - wallT / 2),
			iecY,
			rearZ - bezD / 2 - 0.0003
		)
		rear.add(vWall)
	}

	const prongMat = steel('#c0c4cc', 0.3)
	for (const [dx, dy] of [
		[-0.0068, -0.0015],
		[0, 0.0028],
		[0.0068, -0.0015],
	]) {
		const prong = box(0.0015, 0.0046, 0.0024, prongMat)
		prong.position.set(iecX + dx, iecY + dy, rearZ - 0.0021)
		rear.add(prong)
	}

	// Rear top-corner Phillips chassis screws
	const screwMat = steel('#b4b8c0', 0.35)
	for (const sx of [bodyX - SW_W / 2 + 0.012, bodyX + SW_W / 2 - 0.012]) {
		const screw = new Mesh(
			new CylinderGeometry(0.0022, 0.0022, 0.0012, 12),
			screwMat
		)
		screw.rotation.x = Math.PI / 2
		screw.position.set(sx, SW_H / 2 - 0.007, rearZ - 0.0008)
		rear.add(screw)
	}

	return rear
}

function buildSlottedFlange(
	side: -1 | 1,
	innerX: number,
	earW: number,
	earH: number,
	zPos: number,
	mat: MeshStandardMaterial
): Mesh {
	return slottedRackEar(side, innerX, zPos, mat, {
		width: earW,
		height: earH,
		cornerRadius: 0.0042,
		slotHalfSpan: 0.0036,
		slotRadius: 0.0024,
		depth: 0.0022,
		bevel: true,
		curveSegments: 14,
	})
}

function buildUbiquitiMountingEars(
	swLeftX: number,
	swRightX: number,
	earMat: MeshStandardMaterial
): Group {
	const ears = new Group()
	const earH = SW_H - 0.0014
	const earW = 0.0295
	const screwMat = steel('#c2c6ce', 0.32)

	// Right Ubiquiti mounting ear (bolts onto right 19" rack rail)
	ears.add(buildSlottedFlange(1, swRightX, earW, earH, 0, earMat))
	const rightArm = box(0.002, earH, 0.036, earMat)
	rightArm.position.set(swRightX + 0.001, 0, -0.017)
	ears.add(rightArm)

	// Left Ubiquiti mounting ear (attached to left side of switch, bolted to 3D-printed filler)
	ears.add(buildSlottedFlange(-1, swLeftX, earW, earH, 0.0008, earMat))
	const leftArm = box(0.002, earH, 0.036, earMat)
	leftArm.position.set(swLeftX - 0.001, 0, -0.017)
	ears.add(leftArm)

	// 2x2 countersunk M4 bracket screws on both side arms (matching real US-8-150W holes)
	for (const [sideSign, wallX] of [
		[1, swRightX + 0.0022],
		[-1, swLeftX - 0.0022],
	] as const) {
		for (const sy of [-0.012, 0.012]) {
			for (const sz of [-0.008, -0.026]) {
				const screw = new Mesh(
					new CylinderGeometry(0.0018, 0.0018, 0.0008, 10),
					screwMat
				)
				screw.rotation.z = (sideSign * Math.PI) / 2
				screw.position.set(wallX, sy, sz)
				ears.add(screw)
			}
		}
	}

	return ears
}

function buildMeshFillerBar(swLeftX: number): Group {
	const fillerGroup = new Group()
	const fillerH = SW_H - 0.0014
	const petgFrameMat = plastic('#18191e', 0.72)
	const boltMat = paintedSteel('#23252b', 0.45)

	// Left slotted rack-ear flange of the 3D-printed filler bar on the left rack post
	const leftRailInnerX = -0.222
	fillerGroup.add(
		buildSlottedFlange(-1, leftRailInnerX, 0.0295, fillerH, 0, petgFrameMat)
	)

	// Rear mating tab behind the switch's left Ubiquiti mounting ear + 2 fastening bolts
	const mateW = 0.03
	const mateTab = box(mateW, fillerH, 0.0045, petgFrameMat)
	mateTab.position.set(swLeftX - mateW / 2 - 0.001, 0, -0.0016)
	fillerGroup.add(mateTab)

	for (const sy of [-0.0128, 0.0128]) {
		const bolt = new Mesh(
			new CylinderGeometry(0.0022, 0.0022, 0.0012, 12),
			boltMat
		)
		bolt.rotation.x = Math.PI / 2
		bolt.position.set(swLeftX - 0.0165, sy, 0.0031)
		fillerGroup.add(bolt)
	}

	// Main 3D-printed perimeter frame spanning from the left switch ear to the left rack rail
	const spanLeft = leftRailInnerX
	const spanRight = swLeftX - 0.0295
	const spanW = spanRight - spanLeft
	const spanCx = (spanLeft + spanRight) / 2
	const borderT = 0.0042
	const frameD = 0.0065

	for (const sy of [-1, 1]) {
		const hRail = box(spanW, borderT, frameD, petgFrameMat)
		hRail.position.set(
			spanCx,
			sy * (fillerH / 2 - borderT / 2),
			frameD / 2 - 0.001
		)
		fillerGroup.add(hRail)
	}
	for (const sx of [-1, 1]) {
		const vRail = box(borderT, fillerH - borderT * 2, frameD, petgFrameMat)
		vRail.position.set(
			spanCx + sx * (spanW / 2 - borderT / 2),
			0,
			frameD / 2 - 0.001
		)
		fillerGroup.add(vRail)
	}

	// Recessed 3D-printed hexagonal honeycomb infill mesh panel
	const hexTex = hexMeshTexture('#1b1c21', '#060709')
	hexTex.wrapS = RepeatWrapping
	hexTex.wrapT = RepeatWrapping
	hexTex.repeat.set(5, 1.15)
	const meshPanel = new Mesh(
		new PlaneGeometry(spanW - borderT * 2, fillerH - borderT * 2),
		new MeshStandardMaterial({
			map: hexTex,
			roughness: 0.78,
			metalness: 0.04,
		})
	)
	meshPanel.position.set(spanCx, 0, 0.0022)
	fillerGroup.add(meshPanel)

	// Dark backing inside the honeycomb depth so slots read three-dimensionally
	const meshBack = box(
		spanW - borderT * 2,
		fillerH - borderT * 2,
		0.002,
		plastic('#08090c', 0.85)
	)
	meshBack.position.set(spanCx, 0, 0.0005)
	fillerGroup.add(meshBack)

	return fillerGroup
}

export function buildSwitch(): Group {
	const group = new Group()

	// Switch sits on the right half of Slot 11 with its right ear on the right rack post
	const swRightX = 0.222
	const swLeftX = swRightX - SW_W
	const bodyX = (swLeftX + swRightX) / 2
	const swBotY = -SW_H / 2
	const frontZ = 0.0034
	const rearZ = frontZ - SW_D
	const bodyCenterZ = (frontZ + rearZ) / 2

	const chassisMat = new MeshStandardMaterial({
		color: new Color(CHASSIS_COLOR),
		metalness: 0.2,
		roughness: 0.42,
	})
	const faceplateMat = new MeshStandardMaterial({
		color: new Color(FACEPLATE_COLOR),
		metalness: 0.16,
		roughness: 0.46,
	})

	// Main pearl-silver-white powder-coated steel clamshell body
	const body = new Mesh(
		new RoundedBoxGeometry(SW_W, SW_H, SW_D, 3, 0.002),
		chassisMat
	)
	body.position.set(bodyX, 0, bodyCenterZ)
	group.add(body)

	// Rolled top & bottom front sheet-metal clamshell lips + dark hairline seams
	const seamMat = paintedSteel('#9aa0aa', 0.55)
	for (const sy of [-1, 1]) {
		const lip = box(SW_W - 0.001, 0.002, 0.0012, chassisMat)
		lip.position.set(bodyX, sy * (SW_H / 2 - 0.001), frontZ + 0.0002)
		group.add(lip)

		const seam = box(SW_W - 0.002, 0.00045, 0.0008, seamMat)
		seam.position.set(bodyX, sy * (SW_H / 2 - 0.0022), frontZ + 0.0003)
		group.add(seam)
	}

	// Slightly inset front faceplate panel
	const faceplate = new Mesh(
		new PlaneGeometry(SW_W - 0.002, SW_H - 0.0046),
		faceplateMat
	)
	faceplate.position.set(bodyX, 0, frontZ + 0.0001)
	group.add(faceplate)

	// Front-panel silkscreen markings (Ubiquiti 'U', port numbers, PoE/LINK & SFP legends, reset icon)
	const silkMat = new MeshStandardMaterial({
		map: faceplateSilkscreenTexture(),
		transparent: true,
		roughness: 0.5,
		metalness: 0.05,
	})
	silkMat.userData.keepTransparent = true
	const silkMesh = new Mesh(new PlaneGeometry(SW_W, SW_H - 0.004), silkMat)
	silkMesh.position.set(bodyX, 0, frontZ + 0.00035)
	group.add(silkMesh)

	// Left rounded-square UniFi blue System LED ring
	group.add(buildSystemLedSquare(swLeftX + 0.0215, 0, frontZ))

	// 8x GbE PoE+ RJ45 ports in dual 4-port shielded cages with amber/green corner LEDs
	group.add(buildRj45Block(swLeftX, swBotY, frontZ))

	// 2x vertically stacked 1G SFP ports (9 & 10) + triangle LEDs + Reset pinhole
	group.add(buildStackedSfpAndReset(swLeftX, swBotY, frontZ))

	// Side fanless cooling perforation strips along both left & right chassis walls
	const sideVentMat = new MeshStandardMaterial({
		map: sideVentTexture(),
		metalness: 0.2,
		roughness: 0.42,
	})
	for (const [sideSign, wallX] of [
		[1, swRightX + 0.0002],
		[-1, swLeftX - 0.0002],
	] as const) {
		const ventStrip = new Mesh(new PlaneGeometry(0.142, 0.032), sideVentMat)
		ventStrip.rotation.y = (sideSign * Math.PI) / 2
		ventStrip.position.set(wallX, 0, bodyCenterZ - 0.018)
		group.add(ventStrip)
	}

	// Rear fanless perforations + IEC C14 AC inlet
	group.add(buildRearPanel(bodyX, swLeftX, rearZ))

	// Original Ubiquiti silver-white metal mounting ears attached to both sides of the switch
	const earMat = new MeshStandardMaterial({
		color: new Color('#dcdfe4'),
		metalness: 0.26,
		roughness: 0.42,
	})
	group.add(buildUbiquitiMountingEars(swLeftX, swRightX, earMat))

	// 3D-printed matte-black honeycomb mesh filler bar bridging to the left rack rail
	group.add(buildMeshFillerBar(swLeftX))

	// Mounted proud of the front rack posts (front face z=0.0205)
	group.position.set(0, slotY(11) + U / 2, 0.021)
	tag(group, 'unifi-switch')
	shadows(group)
	return group
}
