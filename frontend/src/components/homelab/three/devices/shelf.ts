import {
	CylinderGeometry,
	ExtrudeGeometry,
	Group,
	Mesh,
	MeshStandardMaterial,
	Path,
	Shape,
} from 'three'
import { paintedSteel, steel } from '../materials'
import { slotY, U } from '../rack'
import { tag, shadows, box } from './shared'

/* ------------------------------------------------------------------ */
/* VEVOR vented cantilever rack shelves:                               */
/* - 1U shelf in Slot 14 (`shelf`)                                     */
/* - 2U shelf in Slots 3–4 above the R730 (`shelf-2u`)                 */
/* Dimensions per VEVOR HT-W6415 spec: 44 cm tray width × 40 cm depth  */
/* ------------------------------------------------------------------ */

const TRAY_W = 0.44
const TRAY_D = 0.4
const SHEET_T = 0.0022
const REAR_LIP_H = 0.0165

function buildVentedTrayFloor(shelfMat: MeshStandardMaterial): Mesh {
	const hw = TRAY_W / 2
	const shape = new Shape()
	shape.moveTo(-hw, 0)
	shape.lineTo(hw, 0)
	shape.lineTo(hw, TRAY_D)
	shape.lineTo(-hw, TRAY_D)
	shape.closePath()

	// Two rear bands of longitudinal stadium cooling slots (as on VEVOR shelves)
	const slotCount = 15
	const spanW = 0.31
	const pitch = spanW / (slotCount - 1)
	const slotR = 0.0026
	const slotHalfLen = 0.036

	for (const bandCenterD of [0.235, 0.325]) {
		for (let i = 0; i < slotCount; i++) {
			const sx = -spanW / 2 + i * pitch
			const hole = new Path()
			hole.moveTo(sx - slotR, bandCenterD - slotHalfLen)
			hole.absarc(sx, bandCenterD - slotHalfLen, slotR, Math.PI, 0, false)
			hole.lineTo(sx + slotR, bandCenterD + slotHalfLen)
			hole.absarc(sx, bandCenterD + slotHalfLen, slotR, 0, Math.PI, false)
			hole.closePath()
			// Reverse CW winding for hole inside CCW outer shape
			const cwHole = new Path()
			const pts = hole.getPoints(8).reverse()
			cwHole.moveTo(pts[0].x, pts[0].y)
			for (let k = 1; k < pts.length; k++) {
				cwHole.lineTo(pts[k].x, pts[k].y)
			}
			cwHole.closePath()
			shape.holes.push(cwHole)
		}
	}

	const geo = new ExtrudeGeometry(shape, {
		depth: SHEET_T,
		bevelEnabled: false,
	})
	const mesh = new Mesh(geo, shelfMat)
	// Rotate so shape +X -> world +X, shape +Y -> world -Z (rearward), extrude +Z -> world +Y
	mesh.rotation.x = -Math.PI / 2
	mesh.position.set(0, 0.0025, 0)
	return mesh
}

function buildSlottedRearLip(shelfMat: MeshStandardMaterial): Mesh {
	const hw = TRAY_W / 2
	const shape = new Shape()
	shape.moveTo(-hw, 0)
	shape.lineTo(hw, 0)
	shape.lineTo(hw, REAR_LIP_H)
	shape.lineTo(-hw, REAR_LIP_H)
	shape.closePath()

	// 8 horizontal stadium slots along the upturned rear lip
	const slots = 8
	const span = 0.37
	const step = span / (slots - 1)
	const halfLen = 0.0145
	const sr = 0.0024
	const cy = REAR_LIP_H * 0.56

	for (let i = 0; i < slots; i++) {
		const cx = -span / 2 + i * step
		const hole = new Path()
		hole.moveTo(cx - halfLen, cy + sr)
		hole.lineTo(cx + halfLen, cy + sr)
		hole.absarc(cx + halfLen, cy, sr, Math.PI / 2, -Math.PI / 2, true)
		hole.lineTo(cx - halfLen, cy - sr)
		hole.absarc(cx - halfLen, cy, sr, -Math.PI / 2, Math.PI / 2, true)
		shape.holes.push(hole)
	}

	const geo = new ExtrudeGeometry(shape, {
		depth: SHEET_T,
		bevelEnabled: false,
	})
	const mesh = new Mesh(geo, shelfMat)
	mesh.position.set(0, 0.0025, -TRAY_D)
	return mesh
}

function buildSideGusset(
	side: -1 | 1,
	units: 1 | 2,
	earH: number,
	shelfMat: MeshStandardMaterial
): Mesh {
	// Profile in (depthFromFront, heightAboveTray): 2U shelf stays full height to ~60% depth then chamfers down
	const shape = new Shape()
	const topH = earH - 0.0025
	const plateauD = units === 2 ? 0.245 : 0.055

	shape.moveTo(0, 0)
	shape.lineTo(TRAY_D, 0)
	shape.lineTo(TRAY_D, REAR_LIP_H)
	shape.lineTo(plateauD, topH)
	shape.lineTo(0, topH)
	shape.closePath()

	const geo = new ExtrudeGeometry(shape, {
		depth: SHEET_T,
		bevelEnabled: false,
	})
	const mesh = new Mesh(geo, shelfMat)
	// Rotate so shape +X -> world -Z (rearward), shape +Y -> world +Y, extrude +Z -> world +X
	mesh.rotation.y = Math.PI / 2
	const xPos = side === 1 ? TRAY_W / 2 - SHEET_T : -TRAY_W / 2
	mesh.position.set(xPos, 0.0025, 0)
	return mesh
}

function buildShelfEarAndScrews(
	side: -1 | 1,
	units: 1 | 2,
	earH: number,
	shelfMat: MeshStandardMaterial,
	screwMat: MeshStandardMaterial
): Group {
	const earGroup = new Group()
	const innerX = TRAY_W / 2 - SHEET_T
	const earW = 0.031
	const cornerR = 0.0038

	const shape = new Shape()
	shape.moveTo(0, 0)
	shape.lineTo(earW - cornerR, 0)
	shape.absarc(earW - cornerR, cornerR, cornerR, -Math.PI / 2, 0, false)
	shape.lineTo(earW, earH - cornerR)
	shape.absarc(earW - cornerR, earH - cornerR, cornerR, 0, Math.PI / 2, false)
	shape.lineTo(0, earH)
	shape.closePath()

	const geo = new ExtrudeGeometry(shape, {
		depth: 0.0024,
		bevelEnabled: true,
		bevelThickness: 0.00025,
		bevelSize: 0.00025,
		bevelSegments: 2,
		curveSegments: 12,
	})
	const ear = new Mesh(geo, shelfMat)
	if (side === -1) {
		ear.rotation.z = Math.PI
		ear.position.set(-innerX, earH + 0.0015, 0)
	} else {
		ear.position.set(innerX, 0.0015, 0)
	}
	earGroup.add(ear)

	// Bright silver M6 cage-nut washer screws at top and bottom of the mounting ear
	const bottomScrewY = 0.00635
	const topScrewY = (units - 1) * U + 0.0381
	const screwX = side * 0.24

	for (const sy of [bottomScrewY, topScrewY]) {
		const washer = new Mesh(
			new CylinderGeometry(0.0046, 0.0046, 0.0008, 16),
			screwMat
		)
		washer.rotation.x = Math.PI / 2
		washer.position.set(screwX, sy, 0.0029)
		earGroup.add(washer)

		const head = new Mesh(
			new CylinderGeometry(0.0031, 0.0034, 0.002, 16),
			screwMat
		)
		head.rotation.x = Math.PI / 2
		head.position.set(screwX, sy, 0.0038)
		earGroup.add(head)
	}

	return earGroup
}

function buildCantileverShelf(
	slot: number,
	units: 1 | 2,
	deviceId: string
): Group {
	const group = new Group()
	const shelfMat = paintedSteel('#1e2025', 0.54)
	const screwMat = steel('#d4d8e0', 0.28)
	const earH = units * U - 0.003

	// Vented steel tray floor + slim downward-folded front stiffening hem
	group.add(buildVentedTrayFloor(shelfMat))

	const frontHem = box(TRAY_W, 0.0045, SHEET_T, shelfMat)
	frontHem.position.set(0, 0.0025, -SHEET_T / 2)
	group.add(frontHem)

	// Upturned rear lip with 8 horizontal stadium slots
	group.add(buildSlottedRearLip(shelfMat))

	// Tapered side gusset walls + 19" mounting ears with silver M6 bolts
	for (const side of [-1, 1] as const) {
		group.add(buildSideGusset(side, units, earH, shelfMat))
		group.add(buildShelfEarAndScrews(side, units, earH, shelfMat, screwMat))
	}

	// Mounted proud of the front rack posts (front face z=0.02)
	group.position.set(0, slotY(slot), 0.0206)
	tag(group, deviceId)
	shadows(group)
	return group
}

/** 1U vented cantilever shelf in Slot 14. */
export function buildShelf(): Group {
	return buildCantileverShelf(14, 1, 'shelf')
}

/** 2U vented cantilever shelf in Slots 3–4 (directly above the Dell R730). */
export function buildShelf2U(): Group {
	return buildCantileverShelf(3, 2, 'shelf-2u')
}
