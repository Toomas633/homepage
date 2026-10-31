import {
	CanvasTexture,
	CatmullRomCurve3,
	CylinderGeometry,
	ExtrudeGeometry,
	Group,
	LinearMipmapLinearFilter,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	Path,
	PlaneGeometry,
	Shape,
	SRGBColorSpace,
	TubeGeometry,
	Vector3,
} from 'three'
import { led as ledMaterial, plastic, steel } from '../materials'
import { PANEL_W, slotY, U } from '../rack'
import { box, shadows, tag } from './shared'

/* ------------------------------------------------------------------ */
/* 3D-Printed 1U 6-Bay Raspberry Pi Rack Mount (Slot U12, inverted)   */
/* Exact STL geometry:                                                */
/* - 2× `raspberry-pi-rack-1u-ears.stl` (25.875 mm flange, 101 mm D)  */
/* - 6× `raspberry-pi-rack-1u-frame.stl` (71.808 × 42.142 × 90 mm,    */
/*       mounted closed-part UP, open U-mouth FACING DOWN)            */
/* - 6× `Pi sled.stl` (61.5 × 92.5 mm w/ curved front pull lip)       */
/* - 1× Raspberry Pi 5 + Waveshare PoE M.2 HAT+ (upside down)         */
/* - 3× Raspberry Pi 4B + Waveshare PoE HAT (D) (upside down)         */
/* ------------------------------------------------------------------ */

const FRAME_COUNT = 6
const FRAME_W = 0.071808
const FRAME_H = 0.04214
const FRAME_D = 0.09
const EAR_W = (PANEL_W - FRAME_COUNT * FRAME_W) / 2 // 0.025876 m (matches 25.875 mm STL!)
const FRONT_Z = 0.005 // Front face of 5 mm thick 3D-printed rack ears & frames

interface PiRackMaterials {
	petgMat: MeshStandardMaterial
	petgTrimMat: MeshStandardMaterial
	rodSteelMat: MeshStandardMaterial
	brassMat: MeshStandardMaterial
	portShieldMat: MeshStandardMaterial
	darkCavityMat: MeshStandardMaterial
	usb3BlueMat: MeshStandardMaterial
	piGreenPcbMat: MeshStandardMaterial
	piSolderTopMat: MeshStandardMaterial
	poeM2HatMat: MeshStandardMaterial
	poeM2DecalMat: MeshStandardMaterial
	poeHatDMat: MeshStandardMaterial
	poeHatDDecalMat: MeshStandardMaterial
	fanBlackMat: MeshStandardMaterial
	kaptonYellowMat: MeshStandardMaterial
	nvmeSsdMat: MeshStandardMaterial
	ledGreenMat: MeshBasicMaterial
	ledAmberMat: MeshBasicMaterial
	ledRedMat: MeshBasicMaterial
}

function printedLayerTexture(): CanvasTexture {
	const size = 128
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#1d2026'
		ctx.fillRect(0, 0, size, size)
		for (let y = 0; y < size; y += 2) {
			ctx.fillStyle =
				y % 4 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)'
			ctx.fillRect(0, y, size, 1)
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function piSolderSideTexture(): CanvasTexture {
	const w = 256
	const h = 384
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Classic Raspberry Pi green solder-side PCB (facing UP because Pi is mounted upside down!)
		ctx.fillStyle = '#1d6b35'
		ctx.fillRect(0, 0, w, h)

		ctx.strokeStyle = 'rgba(78, 178, 104, 0.42)'
		ctx.lineWidth = 1.5
		for (let i = 0; i < 22; i++) {
			const px = 28 + i * 9.5
			ctx.beginPath()
			ctx.moveTo(px, 24)
			ctx.lineTo(px, h - 24)
			ctx.stroke()
		}

		// 2×20 GPIO gold/silver through-hole solder pin array along the -X edge
		for (let row = 0; row < 20; row++) {
			for (let col = 0; col < 2; col++) {
				ctx.fillStyle = '#d8b84a'
				ctx.beginPath()
				ctx.arc(20 + col * 11, 118 + row * 11, 3.2, 0, Math.PI * 2)
				ctx.fill()
			}
		}

		// 4 gold-ringed M2.5 mounting holes
		for (const [mx, my] of [
			[24, 34],
			[w - 24, 34],
			[24, 298],
			[w - 24, 298],
		]) {
			ctx.fillStyle = '#dfc058'
			ctx.beginPath()
			ctx.arc(mx, my, 9, 0, Math.PI * 2)
			ctx.fill()
			ctx.fillStyle = '#15181e'
			ctx.beginPath()
			ctx.arc(mx, my, 4.2, 0, Math.PI * 2)
			ctx.fill()
		}

		ctx.fillStyle = 'rgba(235, 242, 238, 0.78)'
		ctx.font = 'bold 12px monospace'
		ctx.fillText('Raspberry Pi', 72, 198)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	return texture
}

function drawHatMountingRings(
	ctx: CanvasRenderingContext2D,
	width: number,
	height: number
) {
	for (const y of [24, height - 24]) {
		for (const x of [24, width - 24]) {
			ctx.fillStyle = '#dfc058'
			ctx.beginPath()
			ctx.arc(x, y, 9, 0, Math.PI * 2)
			ctx.fill()
			ctx.fillStyle = '#10141b'
			ctx.beginPath()
			ctx.arc(x, y, 4.5, 0, Math.PI * 2)
			ctx.fill()
		}
	}
}

function wavesharePoeM2HatTexture(): CanvasTexture {
	const w = 256
	const h = 320
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Waveshare PoE M.2 HAT+ deep teal-blue PCB (#19547c)
		ctx.fillStyle = '#19547c'
		ctx.fillRect(0, 0, w, h)

		// Copper traces & SMD pads
		ctx.strokeStyle = 'rgba(84, 162, 212, 0.35)'
		ctx.lineWidth = 1.5
		for (let i = 0; i < 16; i++) {
			ctx.beginPath()
			ctx.moveTo(16, 20 + i * 18)
			ctx.lineTo(w - 16, 20 + i * 18)
			ctx.stroke()
		}

		// Boxed 'HAT+' emblem & 'PoE M.2 HAT+' white silkscreen (matching reference photos!)
		ctx.strokeStyle = '#eef4fa'
		ctx.lineWidth = 2
		ctx.strokeRect(102, 42, 52, 22)
		ctx.fillStyle = '#eef4fa'
		ctx.font = 'bold 13px sans-serif'
		ctx.fillText('HAT+', 110, 58)

		ctx.font = 'bold 15px sans-serif'
		ctx.fillText('PoE M.2 HAT+', 74, 118)
		ctx.font = '11px monospace'
		ctx.fillText('2230', 62, 58)
		ctx.fillText('2242', 22, 58)
		ctx.fillText('Waveshare', 32, 276)

		// Gold M2.5 mounting rings
		drawHatMountingRings(ctx, w, h)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	return texture
}

function wavesharePoeHatDTexture(): CanvasTexture {
	const w = 256
	const h = 288
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Waveshare PoE HAT (D) bright royal-blue PCB (#144ca4)
		ctx.fillStyle = '#144ca4'
		ctx.fillRect(0, 0, w, h)

		ctx.strokeStyle = 'rgba(92, 152, 242, 0.35)'
		ctx.lineWidth = 1.5
		for (let i = 0; i < 14; i++) {
			ctx.beginPath()
			ctx.moveTo(16, 22 + i * 18)
			ctx.lineTo(w - 16, 22 + i * 18)
			ctx.stroke()
		}

		// White 'PoE HAT (D)' & 'WS Waveshare' silkscreen (matching reference photos!)
		ctx.fillStyle = '#f0f4fc'
		ctx.font = 'bold 16px sans-serif'
		ctx.fillText('PoE HAT (D)', 84, 266)
		ctx.font = 'bold 14px sans-serif'
		ctx.fillText('WS', 26, 48)
		ctx.font = '10px sans-serif'
		ctx.fillText('Waveshare', 22, 62)

		drawHatMountingRings(ctx, w, h)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	return texture
}

function createPiRackMaterials(): PiRackMaterials {
	return {
		petgMat: new MeshStandardMaterial({
			map: printedLayerTexture(),
			roughness: 0.62,
			metalness: 0.06,
		}),
		petgTrimMat: plastic('#252830', 0.56),
		rodSteelMat: steel('#c4cad4', 0.3),
		brassMat: steel('#d4af3c', 0.3),
		portShieldMat: steel('#b6bcc6', 0.32),
		darkCavityMat: plastic('#0b0d11', 0.65),
		usb3BlueMat: plastic('#1874d8', 0.42),
		piGreenPcbMat: plastic('#1b6430', 0.52),
		piSolderTopMat: new MeshStandardMaterial({
			map: piSolderSideTexture(),
			roughness: 0.52,
			metalness: 0.12,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		}),
		poeM2HatMat: plastic('#19547c', 0.48),
		poeM2DecalMat: new MeshStandardMaterial({
			map: wavesharePoeM2HatTexture(),
			roughness: 0.48,
			metalness: 0.14,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		}),
		poeHatDMat: plastic('#144ca4', 0.48),
		poeHatDDecalMat: new MeshStandardMaterial({
			map: wavesharePoeHatDTexture(),
			roughness: 0.48,
			metalness: 0.14,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		}),
		fanBlackMat: plastic('#15171d', 0.46),
		kaptonYellowMat: plastic('#e2b422', 0.38),
		nvmeSsdMat: plastic('#161a22', 0.45),
		ledGreenMat: ledMaterial('#2ee44e'),
		ledAmberMat: ledMaterial('#f5a618'),
		ledRedMat: ledMaterial('#ef342a'),
	}
}

/**
 * Builds one L-shaped 3D-printed rack ear (`raspberry-pi-rack-1u-ears.stl`) with:
 * - Front 1U flange (`25.875 × 42.14 × 5 mm`) + 2 oval EIA mounting slots + M6 rack bolts
 * - Side depth web (`101 mm` deep × `5 mm` thick) w/ rectangular side window & upper M5 rod bosses
 */
function buildPrintedRackEar(side: -1 | 1, mats: PiRackMaterials): Group {
	const ear = new Group()
	const innerX = side * ((FRAME_COUNT * FRAME_W) / 2)
	const outerX = side * (PANEL_W / 2)
	const flangeCx = (innerX + outerX) / 2
	const halfH = FRAME_H / 2

	// Front 1U flange with 2 stadium/oval mounting slots (`ExtrudeGeometry`)
	const hw = EAR_W / 2
	const shape = new Shape()
	shape.moveTo(-hw, -halfH)
	shape.lineTo(hw, -halfH)
	shape.lineTo(hw, halfH)
	shape.lineTo(-hw, halfH)
	shape.closePath()

	const holeX = side * 0.0032
	for (const hy of [-0.015875, 0.015875]) {
		const r = 0.0031
		const span = 0.0022
		const hole = new Path()
		hole.moveTo(holeX - span, hy + r)
		hole.lineTo(holeX + span, hy + r)
		hole.absarc(holeX + span, hy, r, Math.PI / 2, -Math.PI / 2, true)
		hole.lineTo(holeX - span, hy - r)
		hole.absarc(holeX - span, hy, r, -Math.PI / 2, Math.PI / 2, true)
		hole.closePath()
		shape.holes.push(hole)

		// M6 rack mounting bolt head + washer securing the ear to the VEVOR post
		const washer = new Mesh(
			new CylinderGeometry(0.0046, 0.0046, 0.0008, 16),
			mats.rodSteelMat
		)
		washer.rotation.x = Math.PI / 2
		washer.position.set(flangeCx + holeX, hy, FRONT_Z + 0.0004)
		ear.add(washer)

		const bolt = new Mesh(
			new CylinderGeometry(0.0032, 0.0032, 0.0024, 6),
			mats.petgTrimMat
		)
		bolt.rotation.x = Math.PI / 2
		bolt.position.set(flangeCx + holeX, hy, FRONT_Z + 0.0016)
		ear.add(bolt)
	}

	const flangeMesh = new Mesh(
		new ExtrudeGeometry(shape, { depth: 0.005, bevelEnabled: false }),
		mats.petgMat
	)
	flangeMesh.position.set(flangeCx, 0, 0)
	ear.add(flangeMesh)

	// Side 101 mm depth plate (`z = +0.005 .. -0.096`) with 70×24 mm rectangular cutout window
	const sideD = 0.096
	const sideShape = new Shape()
	sideShape.moveTo(0, -halfH)
	sideShape.lineTo(sideD, -halfH)
	sideShape.lineTo(sideD, halfH)
	sideShape.lineTo(0, halfH)
	sideShape.closePath()

	const win = new Path()
	win.moveTo(0.014, 0.011)
	win.lineTo(0.082, 0.011)
	win.lineTo(0.082, -0.013)
	win.lineTo(0.014, -0.013)
	win.closePath()
	sideShape.holes.push(win)

	const sideGeo = new ExtrudeGeometry(sideShape, {
		depth: 0.005,
		bevelEnabled: false,
	})
	const sidePlate = new Mesh(sideGeo, mats.petgMat)
	sidePlate.rotation.y = Math.PI / 2
	sidePlate.position.set(side === -1 ? innerX - 0.005 : innerX, 0, FRONT_Z)
	ear.add(sidePlate)

	// Upper front & rear M5 threaded-rod clamping bosses + stainless hex locknuts (closed-part UP!)
	const rodY = halfH - 0.0045
	for (const rodZ of [-0.002, -0.079]) {
		const nut = new Mesh(
			new CylinderGeometry(0.0042, 0.0042, 0.0038, 6),
			mats.rodSteelMat
		)
		nut.rotation.z = Math.PI / 2
		nut.position.set(innerX + side * 0.0068, rodY, rodZ)
		ear.add(nut)
	}

	return ear
}

/**
 * Builds one 3D-printed 1U modular frame (`raspberry-pi-rack-1u-frame.stl`),
 * oriented UPSIDE DOWN (`closed 9 mm top block UP`, `open 58 mm U-mouth FACING DOWN`)!
 */
function buildSingleInvertedFrame(mats: PiRackMaterials): Group {
	const frame = new Group()
	frame.name = 'pi-rack-frame'

	const w = FRAME_W - 0.00035 // 71.46 mm (crisp 0.35 mm seam between the 6 modular printed blocks)
	const halfW = w / 2
	const halfH = FRAME_H / 2
	const topBlockH = 0.009
	const sideWallT = 0.0068
	const zCenter = FRONT_Z - FRAME_D / 2

	// 1. Closed UPPER block (`9 mm` thick at top `+Y`) with 40 × 68 mm rectangular lightening cutout (`ExtrudeGeometry`)
	const topShape = new Shape()
	topShape.moveTo(-halfW, -FRAME_D / 2)
	topShape.lineTo(halfW, -FRAME_D / 2)
	topShape.lineTo(halfW, FRAME_D / 2)
	topShape.lineTo(-halfW, FRAME_D / 2)
	topShape.closePath()

	const topCutout = new Path()
	const cw = 0.02
	const cd = 0.034
	topCutout.moveTo(-cw, cd)
	topCutout.lineTo(cw, cd)
	topCutout.lineTo(cw, -cd)
	topCutout.lineTo(-cw, -cd)
	topCutout.closePath()
	topShape.holes.push(topCutout)

	const topBlock = new Mesh(
		new ExtrudeGeometry(topShape, { depth: topBlockH, bevelEnabled: false }),
		mats.petgMat
	)
	topBlock.rotation.x = -Math.PI / 2
	topBlock.position.set(0, halfH - topBlockH, zCenter)
	frame.add(topBlock)

	// 2. Left & Right Vertical Side Walls (`33.14 mm` tall hanging down from topBlock to `-halfH`, open bottom!)
	const legH = FRAME_H - topBlockH
	const legBotY = -halfH
	for (const sx of [-1, 1] as const) {
		const legShape = new Shape()
		legShape.moveTo(-FRAME_D / 2, 0)
		legShape.lineTo(FRAME_D / 2, 0)
		legShape.lineTo(FRAME_D / 2, legH)
		legShape.lineTo(-FRAME_D / 2, legH)
		legShape.closePath()

		// Side ventilation window in each vertical leg (matching Panels 3 & 4 of STL render!)
		const sideHole = new Path()
		sideHole.moveTo(-0.032, legH - 0.004)
		sideHole.lineTo(0.032, legH - 0.004)
		sideHole.lineTo(0.032, 0.006)
		sideHole.lineTo(-0.032, 0.006)
		sideHole.closePath()
		legShape.holes.push(sideHole)

		const legMesh = new Mesh(
			new ExtrudeGeometry(legShape, { depth: sideWallT, bevelEnabled: false }),
			mats.petgMat
		)
		legMesh.rotation.y = Math.PI / 2
		legMesh.position.set(
			sx === -1 ? -halfW : halfW - sideWallT,
			legBotY,
			zCenter
		)
		frame.add(legMesh)

		// Inner sled-guide retention rail shelf right below the upper groove (`y = halfH - 0.0128`)
		const railLedge = box(0.0022, 0.0022, FRAME_D - 0.004, mats.petgTrimMat)
		railLedge.position.set(
			sx * (halfW - sideWallT - 0.0011),
			halfH - 0.0128,
			zCenter
		)
		frame.add(railLedge)
	}

	return frame
}

/**
 * Builds one 3D-printed `Pi sled.stl` (`61.5 × 92.5 mm`) slid upside-down into the frame's
 * upper guide grooves, with its 42 × 52 mm center cutout, curved crescent front pull-lip,
 * and 4 downward-pointing M2.5 Raspberry Pi mounting posts!
 */
function buildInvertedPiSled(mats: PiRackMaterials): {
	sledGroup: Group
	sledUndersideY: number
} {
	const sledGroup = new Group()
	sledGroup.name = 'pi-rack-sled'

	const halfH = FRAME_H / 2
	const trayY = halfH - 0.0104 // Seated cleanly in the upper sled groove!
	const trayThick = 0.002
	const trayW = 0.0612
	const hw = trayW / 2

	// Sled tray + curved crescent front pull-tab (`z` from `FRONT_Z - 0.080` inside frame to `FRONT_Z + 0.0055` proud!)
	const sledShape = new Shape()
	sledShape.moveTo(-hw, -FRONT_Z)
	sledShape.quadraticCurveTo(0, -FRONT_Z - 0.011, hw, -FRONT_Z)
	sledShape.lineTo(hw, -FRONT_Z + 0.08)
	sledShape.lineTo(-hw, -FRONT_Z + 0.08)
	sledShape.closePath()

	// Rectangular 42 × 52 mm center cutout window in the sled floor
	const cut = new Path()
	cut.moveTo(-0.02, -FRONT_Z + 0.068)
	cut.lineTo(0.02, -FRONT_Z + 0.068)
	cut.lineTo(0.02, -FRONT_Z + 0.016)
	cut.lineTo(-0.02, -FRONT_Z + 0.016)
	cut.closePath()
	sledShape.holes.push(cut)

	const trayMesh = new Mesh(
		new ExtrudeGeometry(sledShape, { depth: trayThick, bevelEnabled: false }),
		mats.petgTrimMat
	)
	trayMesh.rotation.x = -Math.PI / 2
	trayMesh.position.set(0, trayY - trayThick / 2, 0)
	sledGroup.add(trayMesh)

	// Downward-pointing curved front finger-pull lip at the apex of the crescent handle
	const pullLip = box(0.024, 0.0038, 0.002, mats.petgTrimMat)
	pullLip.position.set(0, trayY - 0.0022, FRONT_Z + 0.0046)
	sledGroup.add(pullLip)

	// 4 downward-pointing M2.5 Raspberry Pi standoff bosses (`49 × 58 mm` Pi hole spacing!)
	const sledUndersideY = trayY - trayThick / 2
	const postH = 0.0038
	for (const mx of [-0.0245, 0.0245]) {
		for (const mz of [FRONT_Z - 0.009, FRONT_Z - 0.067]) {
			const post = new Mesh(
				new CylinderGeometry(0.0028, 0.0028, postH, 12),
				mats.petgTrimMat
			)
			post.position.set(mx, sledUndersideY - postH / 2, mz)
			sledGroup.add(post)
		}
	}

	return { sledGroup, sledUndersideY: sledUndersideY - postH }
}

function addActiveHatFan(
	parent: Group,
	cx: number,
	underY: number,
	cz: number,
	mats: PiRackMaterials
): void {
	const fanFrame = box(0.029, 0.0042, 0.029, mats.fanBlackMat)
	fanFrame.position.set(cx, underY - 0.0021, cz)
	parent.add(fanFrame)

	const bore = new Mesh(
		new CylinderGeometry(0.0128, 0.0128, 0.001, 20),
		mats.darkCavityMat
	)
	bore.position.set(cx, underY - 0.004, cz)
	parent.add(bore)

	const hub = new Mesh(
		new CylinderGeometry(0.0052, 0.0052, 0.0014, 16),
		mats.fanBlackMat
	)
	hub.position.set(cx, underY - 0.0042, cz)
	parent.add(hub)

	for (const [sx, sz] of [
		[-0.0115, -0.0115],
		[0.0115, -0.0115],
		[-0.0115, 0.0115],
		[0.0115, 0.0115],
	]) {
		const screw = new Mesh(
			new CylinderGeometry(0.0012, 0.0012, 0.0008, 8),
			mats.rodSteelMat
		)
		screw.position.set(cx + sx, underY - 0.0043, cz + sz)
		parent.add(screw)
	}
}

function addInvertedPiFrontPorts(
	node: Group,
	variant: 'pi4' | 'pi5',
	piUnderY: number,
	zPiFront: number,
	mats: PiRackMaterials
): void {
	// Upside-down Front I/O Ports (`+Z` front face):
	// Because the Pi is rolled 180° upside-down:
	// - Pi 4B upside-down: Left (-X) = GbE RJ45, Center = 2× USB 3.0 (blue), Right (+X) = 2× USB 2.0 (black)
	// - Pi 5  upside-down: Left (-X) = 2× USB 2.0 (black), Center = 2× USB 3.0 (blue), Right (+X) = GbE RJ45
	const ethX = variant === 'pi4' ? -0.0178 : 0.0178
	const usb3X = 0
	const usb2X = variant === 'pi4' ? 0.0175 : -0.0175

	// Shielded Gigabit Ethernet RJ45 jack hanging DOWN from `piUnderY` (inverted bottom latch!)
	const ethH = 0.0134
	const ethD = 0.021
	const ethCy = piUnderY - ethH / 2
	const ethBox = box(0.0158, ethH, ethD, mats.portShieldMat)
	ethBox.position.set(ethX, ethCy, zPiFront + 0.002 - ethD / 2)
	node.add(ethBox)

	const ethBore = box(0.0124, 0.0096, 0.003, mats.darkCavityMat)
	ethBore.position.set(ethX, ethCy + 0.0006, zPiFront + 0.0008)
	node.add(ethBore)
	const ethInvTab = box(0.0044, 0.0022, 0.003, mats.darkCavityMat)
	ethInvTab.position.set(ethX, ethCy - 0.0046, zPiFront + 0.0008)
	node.add(ethInvTab)

	// RJ45 link (green) & activity (amber) LEDs at inverted top corners of Ethernet jack
	const linkLed = box(0.002, 0.0014, 0.0012, mats.ledGreenMat)
	linkLed.position.set(ethX - 0.0052, piUnderY - 0.0018, zPiFront + 0.0022)
	node.add(linkLed)
	const actLed = box(0.002, 0.0014, 0.0012, mats.ledAmberMat)
	actLed.position.set(ethX + 0.0052, piUnderY - 0.0018, zPiFront + 0.0022)
	node.add(actLed)

	// Dual-stacked USB 3.0 (blue tongues) & USB 2.0 (black tongues) towers hanging DOWN from `piUnderY`
	const usbH = 0.0152
	const usbD = 0.0175
	const usbCy = piUnderY - usbH / 2
	for (const [ux, isUsb3] of [
		[usb3X, true],
		[usb2X, false],
	] as const) {
		const usbShell = box(0.0134, usbH, usbD, mats.portShieldMat)
		usbShell.position.set(ux, usbCy, zPiFront + 0.002 - usbD / 2)
		node.add(usbShell)

		for (const dy of [-0.0036, 0.0036]) {
			const usbCavity = box(0.0114, 0.0048, 0.0028, mats.darkCavityMat)
			usbCavity.position.set(ux, usbCy + dy, zPiFront + 0.0009)
			node.add(usbCavity)

			// Upside-down USB Type-A internal tongue (blue for USB 3.0, black for USB 2.0)
			const tongue = box(
				0.0096,
				0.0015,
				0.0024,
				isUsb3 ? mats.usb3BlueMat : mats.fanBlackMat
			)
			tongue.position.set(ux, usbCy + dy - 0.001, zPiFront + 0.0012)
			node.add(tongue)
		}
	}
}

/**
 * Builds an upside-down Raspberry Pi (`pi4` or `pi5`) mounted under `mountTopY` on the sled,
 * with swapped accurate upside-down Front USB/Ethernet port order AND its upside-down Waveshare PoE HAT!
 */
function buildInvertedPiWithPoeHat(
	variant: 'pi4' | 'pi5',
	mountTopY: number,
	mats: PiRackMaterials
): Group {
	const node = new Group()
	node.name = variant === 'pi5' ? 'pi-node-pi5' : 'pi-node-pi4'

	const piW = 0.056
	const piD = 0.085
	const pcbT = 0.0016
	const zPiFront = FRONT_Z - 0.0015
	const zPiCenter = zPiFront - piD / 2
	const piPcbCy = mountTopY - pcbT / 2
	const piUnderY = mountTopY - pcbT

	// 1. Upside-down green Raspberry Pi PCB + upward-facing solder-side decal + rear microSD card
	const piPcb = box(piW, pcbT, piD, mats.piGreenPcbMat)
	piPcb.position.set(0, piPcbCy, zPiCenter)
	node.add(piPcb)

	const solderPlane = new Mesh(
		new PlaneGeometry(piW - 0.001, piD - 0.001),
		mats.piSolderTopMat
	)
	solderPlane.rotation.x = -Math.PI / 2
	solderPlane.position.set(0, mountTopY + 0.0002, zPiCenter)
	node.add(solderPlane)

	const sdSlot = box(0.014, 0.0018, 0.015, mats.portShieldMat)
	sdSlot.position.set(0, mountTopY + 0.0009, zPiFront - piD + 0.008)
	node.add(sdSlot)
	const microSd = box(0.011, 0.001, 0.005, mats.fanBlackMat)
	microSd.position.set(0, mountTopY + 0.001, zPiFront - piD - 0.0015)
	node.add(microSd)

	// 2. Upside-down front I/O ports
	addInvertedPiFrontPorts(node, variant, piUnderY, zPiFront, mats)

	// Side USB-C + 2× micro-HDMI ports along +X underside edge + SoC heatsink
	for (const pz of [zPiFront - 0.074, zPiFront - 0.058, zPiFront - 0.044]) {
		const sidePort = box(0.0065, 0.0032, 0.0075, mats.portShieldMat)
		sidePort.position.set(piW / 2 - 0.0025, piUnderY - 0.0016, pz)
		node.add(sidePort)
	}
	const socHs = box(
		0.016,
		variant === 'pi5' ? 0.0055 : 0.0032,
		0.016,
		mats.rodSteelMat
	)
	socHs.position.set(0.004, piUnderY - 0.0028, zPiFront - 0.052)
	node.add(socHs)

	// 3. 4× Brass M2.5 Standoffs + 40-Pin GPIO Header Hanging the PoE HAT Underneath (`hatPcbCy`)
	const standoffH = 0.0145
	for (const mx of [-0.0245, 0.0245]) {
		for (const mz of [zPiFront - 0.024, zPiFront - 0.081]) {
			const hexPost = new Mesh(
				new CylinderGeometry(0.0022, 0.0022, standoffH, 6),
				mats.brassMat
			)
			hexPost.position.set(mx, piUnderY - standoffH / 2, mz)
			node.add(hexPost)
		}
	}

	const gpioRiser = box(0.005, standoffH, 0.051, mats.fanBlackMat)
	gpioRiser.position.set(-0.024, piUnderY - standoffH / 2, zPiFront - 0.052)
	node.add(gpioRiser)

	// 4. Upside-Down Waveshare PoE HAT (`PoE M.2 HAT+` on Pi 5 vs `PoE HAT (D)` on Pi 4B!)
	const hatT = 0.0016
	const hatTopY = piUnderY - standoffH
	const hatUnderY = hatTopY - hatT

	if (variant === 'pi5') {
		// Waveshare PoE M.2 HAT+ (`56.5 × 70.0 mm` deep teal-blue PCB w/ front port relief, active fan, PoE SMPS & M.2 2242 NVMe SSD!)
		const hatD = 0.068
		const hatZ = zPiFront - 0.015 - hatD / 2
		const hatPcb = box(piW, hatT, hatD, mats.poeM2HatMat)
		hatPcb.position.set(0, hatTopY - hatT / 2, hatZ)
		node.add(hatPcb)

		const hatDecal = new Mesh(
			new PlaneGeometry(piW - 0.001, hatD - 0.001),
			mats.poeM2DecalMat
		)
		hatDecal.rotation.x = Math.PI / 2
		hatDecal.position.set(0, hatUnderY - 0.0002, hatZ)
		node.add(hatDecal)

		// Downward-facing 30mm cooling fan + wire-wound PoE transformer + 2 SMD caps + M.2 2242 NVMe SSD
		addActiveHatFan(node, -0.005, hatUnderY, hatZ + 0.004, mats)

		const poeTx = box(0.014, 0.0044, 0.014, mats.fanBlackMat)
		poeTx.position.set(-0.016, hatUnderY - 0.0022, hatZ - 0.02)
		node.add(poeTx)

		for (const cxCap of [-0.002, 0.007]) {
			const cap = new Mesh(
				new CylinderGeometry(0.0028, 0.0028, 0.004, 12),
				mats.rodSteelMat
			)
			cap.position.set(cxCap, hatUnderY - 0.002, hatZ - 0.022)
			node.add(cap)
		}

		// Installed M.2 2242 NVMe SSD along +X half of the Waveshare PoE M.2 HAT+ + brass screw
		const m2Socket = box(0.022, 0.0032, 0.0055, mats.fanBlackMat)
		m2Socket.position.set(0.015, hatUnderY - 0.0016, hatZ - 0.026)
		node.add(m2Socket)

		const nvme2242 = box(0.022, 0.0012, 0.042, mats.nvmeSsdMat)
		nvme2242.position.set(0.015, hatUnderY - 0.0028, hatZ - 0.004)
		node.add(nvme2242)

		const m2Screw = new Mesh(
			new CylinderGeometry(0.002, 0.002, 0.001, 10),
			mats.rodSteelMat
		)
		m2Screw.position.set(0.015, hatUnderY - 0.0036, hatZ + 0.016)
		node.add(m2Screw)

		// 40mm 16-pin PCIe FPC ribbon cable curving from rear of Pi 5 down to rear of PoE M.2 HAT+
		const fpcCurve = new CatmullRomCurve3([
			new Vector3(0.008, piUnderY - 0.001, zPiFront - piD + 0.004),
			new Vector3(0.012, (piUnderY + hatTopY) / 2, zPiFront - piD - 0.003),
			new Vector3(0.008, hatTopY + 0.001, hatZ - hatD / 2 + 0.005),
		])
		node.add(
			new Mesh(
				new TubeGeometry(fpcCurve, 12, 0.0016, 6, false),
				mats.kaptonYellowMat
			)
		)
	} else {
		// Waveshare PoE HAT (D) (`56.5 × 65.0 mm` royal-blue PCB w/ 30mm fan & yellow Kapton-taped SMPS transformer!)
		const hatD = 0.063
		const hatZ = zPiFront - 0.018 - hatD / 2
		const hatPcb = box(piW, hatT, hatD, mats.poeHatDMat)
		hatPcb.position.set(0, hatTopY - hatT / 2, hatZ)
		node.add(hatPcb)

		const hatDecal = new Mesh(
			new PlaneGeometry(piW - 0.001, hatD - 0.001),
			mats.poeHatDDecalMat
		)
		hatDecal.rotation.x = Math.PI / 2
		hatDecal.position.set(0, hatUnderY - 0.0002, hatZ)
		node.add(hatDecal)

		// Active 30mm cooling fan on rear half + signature yellow-taped PoE transformer & 2 silver caps on front half!
		addActiveHatFan(node, 0.006, hatUnderY, hatZ - 0.012, mats)

		const yellowTx = box(0.015, 0.0044, 0.015, mats.kaptonYellowMat)
		yellowTx.position.set(-0.011, hatUnderY - 0.0022, hatZ + 0.014)
		node.add(yellowTx)
		const ferriteCore = box(0.016, 0.0024, 0.009, mats.fanBlackMat)
		ferriteCore.position.set(-0.011, hatUnderY - 0.0022, hatZ + 0.014)
		node.add(ferriteCore)

		for (const czCap of [hatZ + 0.008, hatZ + 0.021]) {
			const smdCap = new Mesh(
				new CylinderGeometry(0.0028, 0.0028, 0.004, 12),
				mats.rodSteelMat
			)
			smdCap.position.set(0.012, hatUnderY - 0.002, czCap)
			node.add(smdCap)
		}
	}

	// Red power LED glow at the rear of the upside-down Pi
	const pwrLed = box(0.0018, 0.0012, 0.0018, mats.ledRedMat)
	pwrLed.position.set(
		-piW / 2 + 0.003,
		piUnderY - 0.0008,
		zPiFront - piD + 0.008
	)
	node.add(pwrLed)

	return node
}

export interface PiSledHandle {
	id: string
	slide: Group
}

export interface PiRackBuild {
	group: Group
	populatedSleds: PiSledHandle[]
}

export const PI_SLED_IDS: ReadonlySet<string> = new Set([
	'pi-5',
	'pi-4-1',
	'pi-4-2',
	'pi-4-3',
])

export function buildPiRack(): PiRackBuild {
	const group = new Group()
	const mats = createPiRackMaterials()

	// 1. Left & Right 3D-printed rack ears (`raspberry-pi-rack-1u-ears.stl`)
	group.add(buildPrintedRackEar(-1, mats))
	group.add(buildPrintedRackEar(1, mats))

	// 2. Two full-width steel M5 threaded clamping rods spanning through both ears & all 6 inverted frames
	const rodLen = FRAME_COUNT * FRAME_W + 0.014
	const rodY = FRAME_H / 2 - 0.0045
	for (const rodZ of [-0.002, -0.079]) {
		const rod = new Mesh(
			new CylinderGeometry(0.0024, 0.0024, rodLen, 12),
			mats.rodSteelMat
		)
		rod.rotation.z = Math.PI / 2
		rod.position.set(0, rodY, rodZ)
		group.add(rod)
	}

	// 3. 6× Side-by-side inverted 1U frames (`closed part UP, open part DOWN`) + 6× `Pi sled.stl` sleds
	// Populated sleds (`Bays 1–4`) each slide outward when the mount is clicked and are individually selectable!
	const bayConfiguration: Array<
		{ variant: 'pi5' | 'pi4'; id: string } | { variant: 'empty' }
	> = [
		{ variant: 'pi5', id: 'pi-5' },
		{ variant: 'pi4', id: 'pi-4-1' },
		{ variant: 'pi4', id: 'pi-4-2' },
		{ variant: 'pi4', id: 'pi-4-3' },
		{ variant: 'empty' },
		{ variant: 'empty' },
	]

	const populatedSleds: PiSledHandle[] = []

	for (let i = 0; i < FRAME_COUNT; i++) {
		const bayGroup = new Group()
		const bayX = -(FRAME_COUNT * FRAME_W) / 2 + (i + 0.5) * FRAME_W
		bayGroup.position.x = bayX

		bayGroup.add(buildSingleInvertedFrame(mats))
		const { sledGroup, sledUndersideY } = buildInvertedPiSled(mats)

		const baySpec = bayConfiguration[i]
		if (baySpec.variant === 'empty') {
			bayGroup.add(sledGroup)
		} else {
			const slide = new Group()
			slide.name = `pi-sled-slide-${baySpec.id}`
			slide.add(sledGroup)
			slide.add(
				buildInvertedPiWithPoeHat(baySpec.variant, sledUndersideY, mats)
			)
			bayGroup.add(slide)
			populatedSleds.push({ id: baySpec.id, slide })
		}

		group.add(bayGroup)
	}

	// Mounted in Slot U12 with rear face of 3D-printed rack ears flush against the front rack posts (`z = 0.0205`)
	group.position.set(0, slotY(12) + U / 2, 0.0205)
	tag(group, 'pi-rack')
	for (const sled of populatedSleds) {
		tag(sled.slide, sled.id)
	}
	shadows(group)
	return { group, populatedSleds }
}
