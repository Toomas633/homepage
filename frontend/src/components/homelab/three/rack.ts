import {
	BoxGeometry,
	CanvasTexture,
	CylinderGeometry,
	ExtrudeGeometry,
	Group,
	LinearMipmapLinearFilter,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	Path,
	PlaneGeometry,
	RepeatWrapping,
	Shape,
	SRGBColorSpace,
} from 'three'
import { contactShadowTexture, paintedSteel, steel } from './materials'

/** Rack geometry constants (metres). */
export const U = 0.04445
export const RACK_UNITS = 15
export const RAILS_H = U * RACK_UNITS
/** y of the bottom of slot 1 */
export const BASE_Y = 0.12
/** Opening between the mounting rails */
export const OPENING_W = 0.451
/** Full 19" panel width */
export const PANEL_W = 0.4826
/** Extended depth between front and rear posts (fits Dell R730 + ReadyRails inside) */
export const RACK_D = 0.64
export const POST_T = 0.04
export const TOP_Y = BASE_Y + RAILS_H + 0.048

/** y of the bottom of a slot */
export function slotY(slot: number): number {
	return BASE_Y + (slot - 1) * U
}

/**
 * White silkscreen U-space numbers (15 at top .. 1 at bottom) and white
 * horizontal unit-boundary lines flanking the square cage-nut holes.
 */
function railMarkingsTexture(units: number, side: -1 | 1): CanvasTexture {
	const w = 160
	const uPx = 96
	const h = uPx * units
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.clearRect(0, 0, w, h)
		const lineColor = '#e6eaf2'
		const textColor = '#eef2f7'

		// Hole column spans [39..77] on right post (side=1) and [83..121] on left post (side=-1)
		const innerTickStart = side === 1 ? 6 : 127
		const innerTickEnd = side === 1 ? 33 : 154
		const outerLineStart = side === 1 ? 84 : 10
		const outerLineEnd = side === 1 ? 150 : 76
		const numCenterX = side === 1 ? 118 : 42

		// White horizontal divider lines where each rack unit begins/ends
		ctx.strokeStyle = lineColor
		ctx.lineWidth = 2.6
		for (let boundary = 0; boundary <= units; boundary++) {
			const y = Math.min(h - 1.5, Math.max(1.5, boundary * uPx))
			ctx.beginPath()
			ctx.moveTo(innerTickStart, y)
			ctx.lineTo(innerTickEnd, y)
			ctx.moveTo(outerLineStart, y)
			ctx.lineTo(outerLineEnd, y)
			ctx.stroke()
		}

		// White U-space numbers: 15 at top down to 1 at bottom
		ctx.fillStyle = textColor
		ctx.font = 'bold 26px Arial'
		ctx.textAlign = 'center'
		ctx.textBaseline = 'middle'
		for (let row = 0; row < units; row++) {
			const uNumber = units - row
			const cy = row * uPx + uPx / 2
			ctx.fillText(String(uNumber), numCenterX, cy)
		}
	}

	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

/** Perforated 3-row adjustment hole texture for the telescoping side channels. */
function telescopingSideTexture(): CanvasTexture {
	const w = 256
	const h = 96
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#1c1d21'
		ctx.fillRect(0, 0, w, h)
		ctx.fillStyle = '#07080a'
		for (const y of [22, 48, 74]) {
			for (let x = 10; x < w; x += 18) {
				ctx.beginPath()
				ctx.roundRect(x, y - 4.5, 8, 9, 3.5)
				ctx.fill()
			}
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.wrapS = RepeatWrapping
	texture.wrapT = RepeatWrapping
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 4
	return texture
}

/** Post mounting flange with 45 genuine extruded square cage-nut holes (3 per U). */
function buildPostFlangeGeometry(
	postH: number,
	holeOffsetX: number
): ExtrudeGeometry {
	const halfW = POST_T / 2
	const halfH = postH / 2
	const shape = new Shape()
	shape.moveTo(-halfW, -halfH)
	shape.lineTo(halfW, -halfH)
	shape.lineTo(halfW, halfH)
	shape.lineTo(-halfW, halfH)
	shape.closePath()

	const holeS = 0.0092
	const hs = holeS / 2
	const eiaOffsets = [0.00635, 0.022225, 0.0381]
	for (let u = 0; u < RACK_UNITS; u++) {
		const uBase = -RAILS_H / 2 + u * U
		for (const off of eiaOffsets) {
			const cy = uBase + off
			const hole = new Path()
			hole.moveTo(holeOffsetX - hs, cy + hs)
			hole.lineTo(holeOffsetX + hs, cy + hs)
			hole.lineTo(holeOffsetX + hs, cy - hs)
			hole.lineTo(holeOffsetX - hs, cy - hs)
			hole.closePath()
			shape.holes.push(hole)
		}
	}

	return new ExtrudeGeometry(shape, {
		depth: 0.0032,
		bevelEnabled: false,
	})
}

/** Rear cross-bar face with two keyhole wall-mounting cutouts (as on VEVOR HT-W6415). */
function buildRearKeyholeBeam(
	beamW: number,
	beamH: number,
	material: MeshStandardMaterial
): Mesh {
	const hw = beamW / 2
	const hh = beamH / 2
	const shape = new Shape()
	shape.moveTo(-hw, -hh)
	shape.lineTo(hw, -hh)
	shape.lineTo(hw, hh)
	shape.lineTo(-hw, hh)
	shape.closePath()

	for (const kx of [-0.185, 0.185]) {
		const hole = new Path()
		const rLow = 0.0055
		const rHigh = 0.003
		hole.moveTo(kx - rHigh, 0.008)
		hole.absarc(kx, 0.008, rHigh, Math.PI, 0, true)
		hole.lineTo(kx + rHigh, -0.001)
		hole.absarc(kx, -0.005, rLow, 0.35, Math.PI - 0.35, true)
		hole.lineTo(kx - rHigh, 0.008)
		shape.holes.push(hole)
	}

	const geo = new ExtrudeGeometry(shape, { depth: 0.0034, bevelEnabled: false })
	const mesh = new Mesh(geo, material)
	mesh.castShadow = true
	mesh.receiveShadow = true
	return mesh
}

/** Hooded twin-wheel swivel caster matching VEVOR HT-W6415 casters. */
function buildTwinCaster(
	hoodMat: MeshStandardMaterial,
	wheelMat: MeshStandardMaterial,
	boltMat: MeshStandardMaterial
): Group {
	const group = new Group()

	// Rectangular top mounting plate bolted under the corner
	const plate = new Mesh(new BoxGeometry(0.054, 0.005, 0.054), hoodMat)
	plate.position.y = 0.0025
	plate.castShadow = true
	group.add(plate)

	// Swivel stem + curved caster hood
	const stem = new Mesh(new CylinderGeometry(0.011, 0.013, 0.018, 16), hoodMat)
	stem.position.y = -0.008
	group.add(stem)

	const hood = new Mesh(
		new CylinderGeometry(0.029, 0.029, 0.028, 20, 1, false, 0, Math.PI),
		hoodMat
	)
	hood.rotation.z = Math.PI / 2
	hood.rotation.y = Math.PI / 2
	hood.position.set(0, -0.044, -0.005)
	hood.castShadow = true
	group.add(hood)

	// Center axle yoke + twin parallel wheels
	const yoke = new Mesh(new BoxGeometry(0.006, 0.032, 0.024), hoodMat)
	yoke.position.set(0, -0.032, -0.004)
	group.add(yoke)

	for (const sx of [-1, 1]) {
		const wheel = new Mesh(
			new CylinderGeometry(0.027, 0.027, 0.0105, 24),
			wheelMat
		)
		wheel.rotation.z = Math.PI / 2
		wheel.position.set(sx * 0.0105, -0.048, -0.005)
		wheel.castShadow = true
		group.add(wheel)
	}

	const axle = new Mesh(
		new CylinderGeometry(0.0032, 0.0032, 0.034, 10),
		boltMat
	)
	axle.rotation.z = Math.PI / 2
	axle.position.set(0, -0.048, -0.005)
	group.add(axle)

	return group
}

function addRackPosts(
	rack: Group,
	frameBlack: MeshStandardMaterial,
	postDetails: {
		leftFlangeGeo: ExtrudeGeometry
		rightFlangeGeo: ExtrudeGeometry
		leftMarksMat: MeshStandardMaterial
		rightMarksMat: MeshStandardMaterial
	},
	postX: number,
	railsCenterY: number,
	postH: number
): void {
	for (const side of [-1, 1] as const) {
		const px = side * postX
		const flangeGeo =
			side === -1 ? postDetails.leftFlangeGeo : postDetails.rightFlangeGeo

		const frontFlange = new Mesh(flangeGeo, frameBlack)
		frontFlange.position.set(px, railsCenterY, POST_T / 2 - 0.0032)
		frontFlange.castShadow = true
		frontFlange.receiveShadow = true
		rack.add(frontFlange)

		const frontMarks = new Mesh(
			new PlaneGeometry(POST_T, RAILS_H),
			side === -1 ? postDetails.leftMarksMat : postDetails.rightMarksMat
		)
		frontMarks.position.set(px, railsCenterY, POST_T / 2 + 0.00025)
		rack.add(frontMarks)

		const frontWeb = new Mesh(
			new BoxGeometry(0.0034, postH, POST_T),
			frameBlack
		)
		frontWeb.position.set(
			side * (OPENING_W / 2 + POST_T - 0.0017),
			railsCenterY,
			0
		)
		frontWeb.castShadow = true
		frontWeb.receiveShadow = true
		rack.add(frontWeb)

		const rearFlange = new Mesh(flangeGeo, frameBlack)
		rearFlange.position.set(px, railsCenterY, -RACK_D - POST_T / 2)
		rearFlange.castShadow = true
		rearFlange.receiveShadow = true
		rack.add(rearFlange)

		const rearMarks = new Mesh(
			new PlaneGeometry(POST_T, RAILS_H),
			side === -1 ? postDetails.rightMarksMat : postDetails.leftMarksMat
		)
		rearMarks.rotation.y = Math.PI
		rearMarks.position.set(px, railsCenterY, -RACK_D - POST_T / 2 - 0.00025)
		rack.add(rearMarks)

		const rearWeb = new Mesh(new BoxGeometry(0.0034, postH, POST_T), frameBlack)
		rearWeb.position.set(
			side * (OPENING_W / 2 + POST_T - 0.0017),
			railsCenterY,
			-RACK_D
		)
		rearWeb.castShadow = true
		rearWeb.receiveShadow = true
		rack.add(rearWeb)
	}
}

function addRackBeams(
	rack: Group,
	frameBlack: MeshStandardMaterial,
	boltDark: MeshStandardMaterial,
	totalW: number,
	postX: number
): void {
	const beamH = 0.046
	const frameYs = [BASE_Y - 0.023, BASE_Y + RAILS_H + 0.023]
	const sidePerfTex = telescopingSideTexture()
	sidePerfTex.repeat.set(3.2, 1)
	const sidePerfMat = new MeshStandardMaterial({
		map: sidePerfTex,
		metalness: 0.3,
		roughness: 0.62,
	})

	for (const fy of frameYs) {
		const frontBeam = new Mesh(
			new BoxGeometry(totalW, beamH, 0.004),
			frameBlack
		)
		frontBeam.position.set(0, fy, POST_T / 2 - 0.0015)
		frontBeam.castShadow = true
		frontBeam.receiveShadow = true
		rack.add(frontBeam)

		const frontReturn = new Mesh(
			new BoxGeometry(totalW - 0.007, 0.0035, POST_T - 0.004),
			frameBlack
		)
		frontReturn.position.set(0, fy - beamH / 2 + 0.0018, 0)
		rack.add(frontReturn)

		for (const side of [-1, 1]) {
			for (const dy of [-0.012, 0.012]) {
				const bolt = new Mesh(
					new CylinderGeometry(0.0024, 0.0024, 0.0012, 10),
					boltDark
				)
				bolt.rotation.x = Math.PI / 2
				bolt.position.set(
					side * (totalW / 2 - 0.011),
					fy + dy,
					POST_T / 2 + 0.0008
				)
				rack.add(bolt)
			}
		}

		const rearBeam = buildRearKeyholeBeam(totalW, beamH, frameBlack)
		rearBeam.position.set(0, fy, -RACK_D - POST_T / 2 - 0.0002)
		rack.add(rearBeam)

		const sleeveLen = RACK_D * 0.58
		for (const side of [-1, 1] as const) {
			const outerX = side * (OPENING_W / 2 + POST_T)
			const frontSleeve = new Mesh(
				new BoxGeometry(0.004, beamH, sleeveLen),
				frameBlack
			)
			frontSleeve.position.set(
				outerX - side * 0.0022,
				fy,
				-sleeveLen / 2 + 0.01
			)
			frontSleeve.castShadow = true
			frontSleeve.receiveShadow = true
			rack.add(frontSleeve)

			const rearSleeve = new Mesh(
				new BoxGeometry(0.004, beamH - 0.004, sleeveLen),
				frameBlack
			)
			rearSleeve.position.set(
				outerX - side * 0.0055,
				fy,
				-RACK_D + sleeveLen / 2 - 0.01
			)
			rearSleeve.castShadow = true
			rearSleeve.receiveShadow = true
			rack.add(rearSleeve)

			const perfStrip = new Mesh(
				new PlaneGeometry(RACK_D - 0.02, beamH - 0.004),
				sidePerfMat
			)
			perfStrip.rotation.y = (side * Math.PI) / 2
			perfStrip.position.set(outerX + side * 0.0003, fy, -RACK_D / 2)
			rack.add(perfStrip)

			const channelLip = new Mesh(
				new BoxGeometry(POST_T - 0.006, 0.0035, RACK_D - POST_T),
				frameBlack
			)
			channelLip.position.set(
				side * postX,
				fy - beamH / 2 + 0.0018,
				-RACK_D / 2
			)
			rack.add(channelLip)
		}
	}
}

function addRackTop(
	rack: Group,
	frameBlack: MeshStandardMaterial,
	boltDark: MeshStandardMaterial,
	totalW: number
): void {
	const topPlateD = RACK_D + POST_T - 0.004
	const topPlate = new Mesh(
		new BoxGeometry(totalW - 0.002, 0.0032, topPlateD),
		frameBlack
	)
	topPlate.position.set(0, TOP_Y - 0.0016, -RACK_D / 2)
	topPlate.castShadow = true
	topPlate.receiveShadow = true
	rack.add(topPlate)

	for (const zBolt of [
		POST_T / 2 - 0.012,
		-RACK_D * 0.33,
		-RACK_D * 0.67,
		-RACK_D - POST_T / 2 + 0.012,
	]) {
		for (const sx of [-1, 1]) {
			const topBolt = new Mesh(
				new CylinderGeometry(0.003, 0.003, 0.0018, 10),
				boltDark
			)
			topBolt.position.set(sx * (totalW / 2 - 0.016), TOP_Y + 0.0008, zBolt)
			rack.add(topBolt)
		}
	}

	for (const xBolt of [-0.14, 0.14]) {
		for (const zEdge of [POST_T / 2 - 0.012, -RACK_D - POST_T / 2 + 0.012]) {
			const edgeBolt = new Mesh(
				new CylinderGeometry(0.003, 0.003, 0.0018, 10),
				boltDark
			)
			edgeBolt.position.set(xBolt, TOP_Y + 0.0008, zEdge)
			rack.add(edgeBolt)
		}
	}
}

function addRackCasters(
	rack: Group,
	boltDark: MeshStandardMaterial,
	postX: number
): void {
	const casterHoodMat = paintedSteel('#222328', 0.5)
	const casterWheelMat = steel('#141518', 0.38)
	const shadowTexture = contactShadowTexture()
	const corners: Array<[number, number]> = [
		[-postX, 0],
		[postX, 0],
		[-postX, -RACK_D],
		[postX, -RACK_D],
	]
	for (const [cx, cz] of corners) {
		const caster = buildTwinCaster(casterHoodMat, casterWheelMat, boltDark)
		caster.position.set(cx, BASE_Y - 0.046, cz)
		rack.add(caster)

		const contact = new Mesh(
			new PlaneGeometry(0.16, 0.16),
			new MeshBasicMaterial({
				map: shadowTexture,
				transparent: true,
				depthWrite: false,
			})
		)
		contact.rotation.x = -Math.PI / 2
		contact.position.set(cx, 0.0015, cz)
		rack.add(contact)
	}
}

/** VEVOR HT-W6415 15U open-frame 4-post server rack, extended for Dell R730. */
export function buildRack(): Group {
	const rack = new Group()
	rack.userData.deviceId = 'rack'

	const frameBlack = paintedSteel('#1c1d21', 0.6)
	const boltDark = steel('#2d3036', 0.45)
	const postX = OPENING_W / 2 + POST_T / 2
	const totalW = OPENING_W + POST_T * 2
	const railsCenterY = BASE_Y + RAILS_H / 2
	const postH = RAILS_H + 0.092

	const leftFlangeGeo = buildPostFlangeGeometry(postH, 0.0055)
	const rightFlangeGeo = buildPostFlangeGeometry(postH, -0.0055)
	const leftMarksMat = new MeshStandardMaterial({
		map: railMarkingsTexture(RACK_UNITS, -1),
		transparent: true,
		depthWrite: false,
		roughness: 0.55,
		metalness: 0.1,
	})
	leftMarksMat.userData.keepTransparent = true
	const rightMarksMat = new MeshStandardMaterial({
		map: railMarkingsTexture(RACK_UNITS, 1),
		transparent: true,
		depthWrite: false,
		roughness: 0.55,
		metalness: 0.1,
	})
	rightMarksMat.userData.keepTransparent = true

	addRackPosts(
		rack,
		frameBlack,
		{ leftFlangeGeo, rightFlangeGeo, leftMarksMat, rightMarksMat },
		postX,
		railsCenterY,
		postH
	)
	addRackBeams(rack, frameBlack, boltDark, totalW, postX)
	addRackTop(rack, frameBlack, boltDark, totalW)
	addRackCasters(rack, boltDark, postX)

	rack.traverse((child) => {
		child.userData.deviceId = 'rack'
	})
	return rack
}
