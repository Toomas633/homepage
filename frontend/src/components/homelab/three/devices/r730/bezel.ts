import {
	BufferAttribute,
	BufferGeometry,
	CanvasTexture,
	CylinderGeometry,
	ExtrudeGeometry,
	Group,
	Mesh,
	MeshStandardMaterial,
	PlaneGeometry,
	Shape,
	SRGBColorSpace,
} from 'three'
import { dellBadgeTexture, plastic, steel } from '../../materials'
import { OPENING_W, PANEL_W } from '../../rack'
import { box } from '../shared'

function bezelMetallicTexture(): CanvasTexture {
	const w = 512
	const h = 128
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#8e949e'
		ctx.fillRect(0, 0, w, h)
		for (let i = 0; i < 300; i++) {
			const y = (i * 17) % h
			ctx.fillStyle =
				i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(18,20,24,0.035)'
			ctx.fillRect(0, y, w, 1)
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

interface Station {
	x: number
	yBot: number
	yTop: number
	z: number
}

type Vertex = readonly [x: number, y: number, z: number]

function appendQuad(
	positions: number[],
	a: Vertex,
	b: Vertex,
	c: Vertex,
	d: Vertex
): void {
	positions.push(...a, ...b, ...c, ...a, ...c, ...d)
}

/**
 * Builds a watertight, facet-shaded 3D polyhedral ribbon from X-stations,
 * giving crisp creases between the flat proud center band, the two sloped
 * 3D end wings, and the outer mounting shoulders (Pasted Image 1 & 2).
 */
function buildSculptedWingShellGeometry(
	stations: Station[],
	thickness: number,
	totalW: number,
	totalH: number
): BufferGeometry {
	const positions: number[] = []

	for (let i = 0; i < stations.length - 1; i++) {
		const s0 = stations[i]
		const s1 = stations[i + 1]
		const z0b = s0.z - thickness
		const z1b = s1.z - thickness

		// Front face (+Z outward normal)
		appendQuad(
			positions,
			[s0.x, s0.yBot, s0.z],
			[s1.x, s1.yBot, s1.z],
			[s1.x, s1.yTop, s1.z],
			[s0.x, s0.yTop, s0.z]
		)
		// Back face (-Z outward normal)
		appendQuad(
			positions,
			[s1.x, s1.yBot, z1b],
			[s0.x, s0.yBot, z0b],
			[s0.x, s0.yTop, z0b],
			[s1.x, s1.yTop, z1b]
		)
		// Top edge (+Y outward normal)
		appendQuad(
			positions,
			[s0.x, s0.yTop, s0.z],
			[s1.x, s1.yTop, s1.z],
			[s1.x, s1.yTop, z1b],
			[s0.x, s0.yTop, z0b]
		)
		// Bottom edge (-Y outward normal)
		appendQuad(
			positions,
			[s1.x, s1.yBot, s1.z],
			[s0.x, s0.yBot, s0.z],
			[s0.x, s0.yBot, z0b],
			[s1.x, s1.yBot, z1b]
		)
	}

	// Left & right end caps
	const first = stations[0]
	appendQuad(
		positions,
		[first.x, first.yBot, first.z - thickness],
		[first.x, first.yBot, first.z],
		[first.x, first.yTop, first.z],
		[first.x, first.yTop, first.z - thickness]
	)
	const last = stations.at(-1)!
	appendQuad(
		positions,
		[last.x, last.yBot, last.z],
		[last.x, last.yBot, last.z - thickness],
		[last.x, last.yTop, last.z - thickness],
		[last.x, last.yTop, last.z]
	)

	const uvs: number[] = []
	for (let i = 0; i < positions.length; i += 3) {
		uvs.push(
			(positions[i] + totalW / 2) / totalW,
			(positions[i + 1] + totalH / 2) / totalH
		)
	}

	const geo = new BufferGeometry()
	geo.setAttribute(
		'position',
		new BufferAttribute(new Float32Array(positions), 3)
	)
	geo.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2))
	geo.computeVertexNormals()
	return geo
}

/**
 * Builds a watertight 3D rectangular/trapezoidal prism in the XY plane extruded
 * from z = -depth to z = 0 with outward normals on all 6 faces (zero EarCut holes).
 */
function buildPlanarTrapezoidPrism(
	xNear0: number,
	xNear1: number,
	yNear: number,
	xFar0: number,
	xFar1: number,
	yFar: number,
	depth: number
): BufferGeometry {
	const positions: number[] = []

	// Ensure yBot < yTop for deterministic CCW front-face winding
	const isPositiveY = yFar > yNear
	const bx0 = isPositiveY ? xNear0 : xFar0
	const bx1 = isPositiveY ? xNear1 : xFar1
	const by = isPositiveY ? yNear : yFar
	const tx0 = isPositiveY ? xFar0 : xNear0
	const tx1 = isPositiveY ? xFar1 : xNear1
	const ty = isPositiveY ? yFar : yNear
	const zF = 0
	const zB = -depth

	// Front (+Z), Back (-Z), Top (+Y), Bottom (-Y), Left (-X), Right (+X)
	appendQuad(
		positions,
		[bx0, by, zF],
		[bx1, by, zF],
		[tx1, ty, zF],
		[tx0, ty, zF]
	)
	appendQuad(
		positions,
		[bx1, by, zB],
		[bx0, by, zB],
		[tx0, ty, zB],
		[tx1, ty, zB]
	)
	appendQuad(
		positions,
		[tx0, ty, zF],
		[tx1, ty, zF],
		[tx1, ty, zB],
		[tx0, ty, zB]
	)
	appendQuad(
		positions,
		[bx1, by, zF],
		[bx0, by, zF],
		[bx0, by, zB],
		[bx1, by, zB]
	)
	appendQuad(
		positions,
		[bx0, by, zB],
		[bx0, by, zF],
		[tx0, ty, zF],
		[tx0, ty, zB]
	)
	appendQuad(
		positions,
		[bx1, by, zF],
		[bx1, by, zB],
		[tx1, ty, zB],
		[tx1, ty, zF]
	)

	const geo = new BufferGeometry()
	geo.setAttribute(
		'position',
		new BufferAttribute(new Float32Array(positions), 3)
	)
	geo.computeVertexNormals()
	return geo
}

/**
 * Builds one of the two 3D sloped matte-black 5-window grille frames (top roof
 * or bottom belly) out of explicit 3D rails & 6 sloped struts — guaranteeing all
 * 5 upper and 5 lower windows are 100% unobstructed open empty space!
 */
function buildSlopedFiveWindowCage(
	creaseX: number,
	shoulderX: number,
	slantH: number,
	signY: 1 | -1,
	blackMat: MeshStandardMaterial
): Group {
	const cage = new Group()
	const depth = 0.0042
	const railNearH = 0.0042
	const railFarH = 0.0046
	const y0 = 0
	const y1 = signY * railNearH
	const y2 = signY * (slantH - railFarH)
	const y3 = signY * slantH

	const spanAt = (t: number) => creaseX + (shoulderX - creaseX) * t
	const w1 = spanAt(railNearH / slantH)
	const w2 = spanAt((slantH - railFarH) / slantH)

	// Near longitudinal rail (along the proud silver center band crease)
	cage.add(
		new Mesh(
			buildPlanarTrapezoidPrism(-creaseX, creaseX, y0, -w1, w1, y1, depth),
			blackMat
		)
	)
	// Far longitudinal rail (along the chassis top/bottom edge)
	cage.add(
		new Mesh(
			buildPlanarTrapezoidPrism(-w2, w2, y2, -shoulderX, shoulderX, y3, depth),
			blackMat
		)
	)

	// 6 sloped struts dividing the span into 5 open windows (2 outer wing-border rails + 4 inner struts — Pasted Image 1 & 2!)
	const struts: Array<[number, number, number, number]> = [
		[-w1, -w1 + 0.007, -w2, -w2 + 0.008],
		[-0.104, -0.095, -0.123, -0.113],
		[-0.041, -0.032, -0.047, -0.037],
		[0.032, 0.041, 0.037, 0.047],
		[0.095, 0.104, 0.113, 0.123],
		[w1 - 0.007, w1, w2 - 0.008, w2],
	]
	for (const [nx0, nx1, fx0, fx1] of struts) {
		cage.add(
			new Mesh(
				buildPlanarTrapezoidPrism(nx0, nx1, y1, fx0, fx1, y2, depth),
				blackMat
			)
		)
	}

	return cage
}

/** Builds the D-shaped black keylock escutcheon + latch slider + lock cylinder on the sloped left wing. */
function buildKeylockAssembly(blackMat: MeshStandardMaterial): Group {
	const lockGroup = new Group()

	// D-shaped escutcheon: flat left edge + rounded semicircular right side (Pasted Image 1!)
	const dShape = new Shape()
	const wL = -0.015
	const wFlatR = 0.004
	const r = 0.0115
	dShape.moveTo(wL, -r)
	dShape.lineTo(wFlatR, -r)
	dShape.absarc(wFlatR, 0, r, -Math.PI / 2, Math.PI / 2, false)
	dShape.lineTo(wL, r)
	dShape.closePath()

	const escGeo = new ExtrudeGeometry(dShape, {
		depth: 0.0026,
		bevelEnabled: true,
		bevelThickness: 0.0008,
		bevelSize: 0.0006,
		bevelSegments: 2,
		curveSegments: 20,
	})
	lockGroup.add(new Mesh(escGeo, blackMat))

	// Vertical rectangular latch slider on the left side of the black escutcheon (Pasted Image 1)
	const latchSlider = box(0.0036, 0.013, 0.0022, plastic('#0d0f13', 0.45))
	latchSlider.position.set(-0.0095, 0, 0.0032)
	lockGroup.add(latchSlider)

	// Recessed circular keylock cylinder on the rounded right side of the escutcheon (Pasted Image 1)
	const lockRim = new Mesh(
		new CylinderGeometry(0.0072, 0.0072, 0.002, 20),
		plastic('#0c0e12', 0.4)
	)
	lockRim.rotation.x = Math.PI / 2
	lockRim.position.set(0.004, 0, 0.003)
	lockGroup.add(lockRim)

	const lockCore = new Mesh(
		new CylinderGeometry(0.0052, 0.0052, 0.0026, 18),
		plastic('#1f2229', 0.36)
	)
	lockCore.rotation.x = Math.PI / 2
	lockGroup.add(lockCore)
	lockCore.position.set(0.004, 0, 0.0034)

	const keySlot = box(0.0014, 0.0052, 0.0012, plastic('#060709', 0.7))
	keySlot.position.set(0.004, 0, 0.0045)
	lockGroup.add(keySlot)

	return lockGroup
}

export function buildR730Bezel(H: number): Group {
	// Authentic 3D-Protruding Faceted Dell 08RFGM 13G 2U Security Bezel:
	// Spans cleanly between the inner faces of the left & right slam-latch rack ears (`±0.2188m`),
	// with `zBack = 0.0138m` flush with the front of the rack ears so its back face (`+0.0104m`) sits
	// strictly in front of all 16 SFF caddies (`z <= 0.0085m`) and left control-panel ports (`z <= 0.007m`).
	const bezel = new Group()
	const bodyW = OPENING_W - 0.006
	const earW = (PANEL_W - bodyW) / 2 + 0.003
	const bezW = PANEL_W - 2 * earW - 0.0014
	const bezH = H - 0.002
	const halfW = bezW / 2
	const halfH = bezH / 2

	const shoulderX = 0.204
	const creaseX = 0.136
	const bandHalfH = 0.014
	const zBack = 0.0138
	const zFront = 0.0355

	const silverMat = new MeshStandardMaterial({
		map: bezelMetallicTexture(),
		metalness: 0.38,
		roughness: 0.4,
	})
	const blackCageMat = plastic('#111318', 0.46)

	// 1. Watertight 3D sculpted silver-grey shell: Left Shoulder -> Left 3D Wing -> Proud Center Band -> Right 3D Wing -> Right Shoulder
	const shellGeo = buildSculptedWingShellGeometry(
		[
			{ x: -halfW, yBot: -halfH, yTop: halfH, z: zBack },
			{ x: -shoulderX, yBot: -halfH, yTop: halfH, z: zBack },
			{ x: -creaseX, yBot: -bandHalfH, yTop: bandHalfH, z: zFront },
			{ x: creaseX, yBot: -bandHalfH, yTop: bandHalfH, z: zFront },
			{ x: shoulderX, yBot: -halfH, yTop: halfH, z: zBack },
			{ x: halfW, yBot: -halfH, yTop: halfH, z: zBack },
		],
		0.0034,
		bezW,
		bezH
	)
	bezel.add(new Mesh(shellGeo, silverMat))

	// 2. Top & Bottom 3D Sloped Matte-Black 5-Window Grille Cages (sloping from zFront back to zBack)
	const dy = halfH - bandHalfH
	const dz = zFront - zBack
	const slantH = Math.hypot(dy, dz)
	const tiltAngle = Math.atan2(dz, dy)

	const topCage = buildSlopedFiveWindowCage(
		creaseX,
		shoulderX,
		slantH,
		1,
		blackCageMat
	)
	topCage.position.set(0, bandHalfH, zFront)
	topCage.rotation.x = -tiltAngle
	bezel.add(topCage)

	const bottomCage = buildSlopedFiveWindowCage(
		creaseX,
		shoulderX,
		slantH,
		-1,
		blackCageMat
	)
	bottomCage.position.set(0, -bandHalfH, zFront)
	bottomCage.rotation.x = tiltAngle
	bezel.add(bottomCage)

	// 3. Clean tucked rear perimeter side skirts & ear-pocket latch blocks strictly inside ±halfW (zero side bleed!)
	for (const sx of [-1, 1] as const) {
		const sideSkirt = box(0.003, bezH - 0.002, 0.0085, blackCageMat)
		sideSkirt.position.set(sx * (halfW - 0.0015), 0, zBack - 0.0055)
		bezel.add(sideSkirt)
	}

	// 4. D-shaped black keylock escutcheon mounted flush on the 3D-angled Left Silver Wing (Pasted Image 1 & 2!)
	const wingDx = shoulderX - creaseX
	const wingAngleY = -Math.atan2(dz, wingDx)
	const tLock = 0.34
	const keylock = buildKeylockAssembly(blackCageMat)
	keylock.position.set(
		-shoulderX + tLock * wingDx,
		-0.0015,
		zBack + tLock * dz + 0.0003
	)
	keylock.rotation.y = wingAngleY
	bezel.add(keylock)

	// 5. Centered round chrome-rimmed dark DELL badge on the proud zFront center band (Pasted Image 1 & 2!)
	const badgeRim = new Mesh(
		new CylinderGeometry(0.0112, 0.0112, 0.0022, 28),
		steel('#d0d5de', 0.24)
	)
	badgeRim.rotation.x = Math.PI / 2
	badgeRim.position.set(0, 0.0005, zFront + 0.001)
	bezel.add(badgeRim)

	const badgeMat = new MeshStandardMaterial({
		map: dellBadgeTexture(),
		transparent: true,
		depthWrite: false,
		roughness: 0.3,
		metalness: 0.25,
	})
	badgeMat.userData.keepTransparent = true
	const badgeFace = new Mesh(new PlaneGeometry(0.0208, 0.0208), badgeMat)
	badgeFace.renderOrder = 3
	badgeFace.position.set(0, 0.0005, zFront + 0.0023)
	bezel.add(badgeFace)

	// Rear edges (zBack = 0.002) sit right against the chassis front (z ≈ 0.006), while the center band juts out to z = +0.028!
	bezel.position.set(0, 0, 0.005)
	return bezel
}
