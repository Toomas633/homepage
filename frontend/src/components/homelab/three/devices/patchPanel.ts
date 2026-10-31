import {
	CanvasTexture,
	CylinderGeometry,
	Group,
	LinearMipmapLinearFilter,
	Mesh,
	MeshStandardMaterial,
	PlaneGeometry,
	SRGBColorSpace,
} from 'three'
import { paintedSteel, plastic, steel } from '../materials'
import { slotY, U } from '../rack'
import {
	tag,
	shadows,
	box,
	rackEarSlotX,
	rackEarSlotYs,
	slottedRackEar,
} from './shared'

/* ------------------------------------------------------------------ */
/* Generic 19" 1U 24-Port Cat6 Keystone Patch Panel, slot 10           */
/* Slotted 19" steel frame, 4×6 numbered write-on label holders,       */
/* 24 snap-in RJ45 Cat6 keystone modules with gold pins & rear bodies, */
/* and rear horizontal cable-management strain-relief support bar.     */
/* ------------------------------------------------------------------ */

const FACE_W = 0.443
const PANEL_H = U - 0.0028
const PORT_PITCH = 0.0165
const GROUP_GAP = 0.0044
const TOTAL_PORT_SPAN = 23 * PORT_PITCH + 3 * GROUP_GAP

function portCenterX(index: number): number {
	return (
		-TOTAL_PORT_SPAN / 2 +
		index * PORT_PITCH +
		Math.floor(index / 6) * GROUP_GAP
	)
}

function labelAndNumberTexture(): CanvasTexture {
	const w = 2048
	const h = 160
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.clearRect(0, 0, w, h)
		const toPxX = (xMeters: number) => ((xMeters + FACE_W / 2) / FACE_W) * w

		// Draw 4×6 write-on white label strips with grey cell dividers & bold port numbers 1..24
		for (let g = 0; g < 4; g++) {
			const xStart = toPxX(portCenterX(g * 6) - PORT_PITCH * 0.48)
			const xEnd = toPxX(portCenterX(g * 6 + 5) + PORT_PITCH * 0.48)
			const bw = xEnd - xStart

			// Plastic holder bezel around the 6-port label strip
			ctx.fillStyle = '#2a2d34'
			ctx.fillRect(xStart - 4, 82, bw + 8, 60)

			// White write-on paper insert
			ctx.fillStyle = '#e9edf2'
			ctx.fillRect(xStart, 88, bw, 48)

			// Cell dividers between each of the 6 port label boxes
			ctx.strokeStyle = '#aeb4be'
			ctx.lineWidth = 2
			for (let p = 1; p < 6; p++) {
				const divX = xStart + (bw / 6) * p
				ctx.beginPath()
				ctx.moveTo(divX, 88)
				ctx.lineTo(divX, 136)
				ctx.stroke()
			}
		}

		// Crisp white silkscreen port numbers 1..24 above each label box
		ctx.fillStyle = '#eef2f7'
		ctx.font = 'bold 42px Arial'
		ctx.textAlign = 'center'
		ctx.textBaseline = 'middle'
		for (let i = 0; i < 24; i++) {
			const px = toPxX(portCenterX(i))
			ctx.fillText(String(i + 1), px, 44)
		}

		// Subtle 'CAT.6' silkscreen mark at far right of the header band
		ctx.fillStyle = '#9aa0aa'
		ctx.font = 'bold 26px Arial'
		ctx.textAlign = 'right'
		ctx.fillText('CAT.6', w - 18, 44)
	}

	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function buildSlottedRackEar(
	side: -1 | 1,
	innerX: number,
	earMat: MeshStandardMaterial,
	screwMat: MeshStandardMaterial
): Group {
	const earGroup = new Group()
	const earW = 0.029
	const flange = slottedRackEar(side, side * innerX, 0, earMat, {
		width: earW,
		height: PANEL_H,
		cornerRadius: 0.004,
		slotHalfSpan: 0.0035,
		slotRadius: 0.0023,
		depth: 0.0024,
		bevel: true,
		curveSegments: 12,
	})
	earGroup.add(flange)

	// Cage-nut mounting screws at top & bottom ear slots
	for (const sy of rackEarSlotYs) {
		const screw = new Mesh(
			new CylinderGeometry(0.0028, 0.003, 0.0016, 14),
			screwMat
		)
		screw.rotation.x = Math.PI / 2
		screw.position.set(side * (innerX + rackEarSlotX(earW)), sy, 0.003)
		earGroup.add(screw)
	}

	return earGroup
}

function buildKeystonePorts(frontZ: number): Group {
	const ports = new Group()
	const portY = -0.0062

	const cutoutMat = plastic('#0d0f13', 0.6)
	const keystoneBezelMat = plastic('#2c3038', 0.46)
	const cavityDarkMat = plastic('#060709', 0.55)
	const goldPinMat = steel('#cfa84c', 0.3)
	const rearModuleMat = plastic('#23262d', 0.55)
	const rearClipMat = steel('#8e949e', 0.38)

	for (let i = 0; i < 24; i++) {
		const x = portCenterX(i)

		// Steel cutout recess + top keystone retention clip tab
		const cutout = box(0.015, 0.0196, 0.0012, cutoutMat)
		cutout.position.set(x, portY, frontZ + 0.0003)
		ports.add(cutout)

		// Snap-in Cat6 keystone module front bezel
		const bezel = box(0.0142, 0.0168, 0.0018, keystoneBezelMat)
		bezel.position.set(x, portY - 0.0004, frontZ + 0.0009)
		ports.add(bezel)

		// Upper retention latch clip showing above bezel inside the steel slot
		const latch = box(0.0076, 0.0016, 0.0016, keystoneBezelMat)
		latch.position.set(x, portY + 0.0086, frontZ + 0.0008)
		ports.add(latch)

		// Stepped RJ45 jack opening (main rectangular bore + upper latch tab notch)
		const rjMain = box(0.0114, 0.0094, 0.002, cavityDarkMat)
		rjMain.position.set(x, portY - 0.0018, frontZ + 0.0011)
		ports.add(rjMain)

		const rjTab = box(0.0044, 0.0028, 0.002, cavityDarkMat)
		rjTab.position.set(x, portY + 0.0038, frontZ + 0.0011)
		ports.add(rjTab)

		// Row of gold-plated Cat6 contact pins inside upper throat
		const pins = box(0.0076, 0.0009, 0.0008, goldPinMat)
		pins.position.set(x, portY + 0.0015, frontZ + 0.0016)
		ports.add(pins)

		// Rear snap-in keystone housing & IDC cap extending behind the steel panel
		const rearBody = box(0.014, 0.0162, 0.024, rearModuleMat)
		rearBody.position.set(x, portY, -0.0125)
		ports.add(rearBody)

		const rearShieldCap = box(0.0132, 0.0148, 0.003, rearClipMat)
		rearShieldCap.position.set(x, portY, -0.0255)
		ports.add(rearShieldCap)
	}

	return ports
}

function buildRearCableSupportBar(frameMat: MeshStandardMaterial): Group {
	const support = new Group()
	const barDepth = 0.088
	const barY = -0.008

	// Left & right detachable steel side arms extending 88 mm behind the faceplate
	for (const side of [-1, 1]) {
		const arm = box(0.0025, 0.016, barDepth, frameMat)
		arm.position.set(side * (FACE_W / 2 - 0.004), barY, -barDepth / 2)
		support.add(arm)
	}

	// Horizontal rear strain-relief / zip-tie cross-bar with rolled edge
	const crossBar = box(FACE_W - 0.006, 0.014, 0.003, frameMat)
	crossBar.position.set(0, barY, -barDepth)
	support.add(crossBar)

	const topRoll = box(FACE_W - 0.006, 0.003, 0.008, frameMat)
	topRoll.position.set(0, barY + 0.0065, -barDepth + 0.003)
	support.add(topRoll)

	// T-slot cable tie notches along the top of the rear support bar
	const slotMat = plastic('#090a0d', 0.7)
	for (let i = 0; i < 24; i++) {
		const tieSlot = box(0.0055, 0.0035, 0.0034, slotMat)
		tieSlot.position.set(portCenterX(i), barY + 0.003, -barDepth)
		support.add(tieSlot)
	}

	return support
}

export function buildPatchPanel(): Group {
	const group = new Group()
	const frameMat = paintedSteel('#181a1f', 0.54)
	const screwMat = steel('#c8cdd6', 0.3)
	const frontZ = 0.0026

	// Main 1U folded sheet-metal faceplate + top/bottom rearward stiffening flanges
	const faceplate = box(FACE_W, PANEL_H, 0.0024, frameMat)
	faceplate.position.set(0, 0, frontZ - 0.0012)
	group.add(faceplate)

	for (const sy of [-1, 1]) {
		const flange = box(FACE_W, 0.0022, 0.011, frameMat)
		flange.position.set(0, sy * (PANEL_H / 2 - 0.0011), -0.003)
		group.add(flange)
	}

	// Slotted 19" left & right mounting ears with M6 rack screws
	for (const side of [-1, 1] as const) {
		group.add(buildSlottedRackEar(side, FACE_W / 2, frameMat, screwMat))
	}

	// Upper band: numbered silkscreen 1..24 + 4×6 write-on white label strips
	const headerMat = new MeshStandardMaterial({
		map: labelAndNumberTexture(),
		transparent: true,
		roughness: 0.5,
		metalness: 0.05,
	})
	headerMat.userData.keepTransparent = true
	const headerStrip = new Mesh(new PlaneGeometry(FACE_W, 0.0138), headerMat)
	headerStrip.position.set(0, 0.0124, frontZ + 0.0003)
	group.add(headerStrip)

	// 24 Cat6 RJ45 snap-in keystone jacks + rear IDC module housings
	group.add(buildKeystonePorts(frontZ))

	// Rear cable-management strain-relief bar
	group.add(buildRearCableSupportBar(frameMat))

	// Mounted proud of the front rack posts (front face z=0.02)
	group.position.set(0, slotY(10) + U / 2, 0.0206)
	tag(group, 'patch-panel')
	shadows(group)
	return group
}
