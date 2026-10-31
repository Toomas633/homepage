import {
	CanvasTexture,
	CatmullRomCurve3,
	Color,
	CylinderGeometry,
	ExtrudeGeometry,
	Group,
	LinearMipmapLinearFilter,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	Path,
	PlaneGeometry,
	PointLight,
	Shape,
	SRGBColorSpace,
	TubeGeometry,
	Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {
	glass,
	hexMeshTexture,
	paintedSteel,
	plastic,
	steel,
} from '../materials'
import { TOP_Y } from '../rack'
import {
	type BambuFilamentSpec,
	createBambuFilamentMaterial,
	pickRandomBambuSpools,
} from './bambuFilaments'
import { bambuDiscLogoTexture, tag, shadows, box } from './shared'

/* ------------------------------------------------------------------ */
/* Bambu Lab P2S CoreXY 3D Printer + Official Side Spool Holder       */
/* + Rear Filament Buffer & PTFE Bowden Tubes + 3DBenchy on PEI bed.  */
/* Official dimensions: 392 × 406 × 478 mm, anodized space-grey body. */
/* Positioned at the front-right corner of the rack top, rotated +90° */
/* around Y so the front glass door faces outward (+X).               */
/* ------------------------------------------------------------------ */

export const P2S_W = 0.392
export const P2S_D = 0.406
export const P2S_H = 0.478
export const TOP_GLASS_T = 0.005

/** Shared stack transform on top of the rack (front-right corner with margin, facing +X). */
export const STACK_POS = {
	x: 0.024,
	y: TOP_Y + 0.0005,
	z: -0.22,
}
export const STACK_ROT_Y = Math.PI / 2

export interface PrinterBuild {
	group: Group
	doorPivot: Group
	chamberLight: PointLight
	chamberLedMat: MeshBasicMaterial
	benchyFilament: BambuFilamentSpec
}

function p2sTouchscreenTexture(benchySpec: BambuFilamentSpec): CanvasTexture {
	const w = 384
	const h = 232
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Official Bambu P2S dark UI: left icon rail, middle telemetry pills, right 3D wireframe cube
		ctx.fillStyle = '#14161b'
		ctx.fillRect(0, 0, w, h)

		// Left vertical icon rail
		ctx.fillStyle = '#1d2027'
		ctx.fillRect(10, 12, 36, h - 24)
		for (let i = 0; i < 5; i++) {
			ctx.fillStyle = i === 0 ? '#e8ecf2' : '#7b828e'
			ctx.beginPath()
			ctx.roundRect(20, 24 + i * 40, 16, 16, 4)
			ctx.fill()
		}

		// Middle telemetry pill rows (Nozzle, Bed, Speed, Chamber)
		for (let r = 0; r < 4; r++) {
			const py = 20 + r * 48
			ctx.fillStyle = '#20242c'
			ctx.beginPath()
			ctx.roundRect(58, py, 126, 38, 7)
			ctx.fill()

			ctx.fillStyle = '#c8cfd8'
			ctx.font = 'bold 14px Arial'
			ctx.textAlign = 'left'
			const labels = [
				'220 / 220°C',
				'60 / 60°C',
				'100% Standard',
				'38°C Chamber',
			]
			ctx.fillText(labels[r], 72, py + 24)
		}

		// Right 3D printer wireframe cube preview + tan PEI plate + green ready pill
		ctx.fillStyle = '#191c22'
		ctx.beginPath()
		ctx.roundRect(196, 20, 174, 192, 8)
		ctx.fill()

		ctx.strokeStyle = 'rgba(185, 195, 210, 0.45)'
		ctx.lineWidth = 2
		ctx.strokeRect(224, 44, 114, 124)
		ctx.beginPath()
		ctx.moveTo(224, 44)
		ctx.lineTo(244, 30)
		ctx.lineTo(358, 30)
		ctx.lineTo(358, 154)
		ctx.lineTo(338, 168)
		ctx.moveTo(358, 30)
		ctx.lineTo(338, 44)
		ctx.stroke()

		// Gold PEI bed polygon inside wireframe cube
		ctx.fillStyle = '#b99668'
		ctx.beginPath()
		ctx.moveTo(232, 158)
		ctx.lineTo(328, 158)
		ctx.lineTo(346, 144)
		ctx.lineTo(250, 144)
		ctx.closePath()
		ctx.fill()

		// Tiny Benchy preview silhouette in the active AMS filament color on the LCD bed
		ctx.fillStyle = benchySpec.renderHex ?? benchySpec.hex
		ctx.beginPath()
		ctx.moveTo(276, 149)
		ctx.lineTo(298, 149)
		ctx.lineTo(304, 141)
		ctx.lineTo(293, 141)
		ctx.lineTo(293, 132)
		ctx.lineTo(283, 132)
		ctx.lineTo(283, 141)
		ctx.lineTo(274, 141)
		ctx.closePath()
		ctx.fill()

		// Green status pill at bottom-right
		ctx.fillStyle = '#38b858'
		ctx.beginPath()
		ctx.roundRect(330, 188, 28, 12, 6)
		ctx.fill()
	}

	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function bambuSideLogoTexture(): CanvasTexture {
	const w = 256
	const h = 256
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.clearRect(0, 0, w, h)
		ctx.fillStyle = '#181a1e'

		// Left & right vertical Bambu geometric bars split by an angled diagonal gap
		// Left column: upper block + lower block
		ctx.beginPath()
		ctx.moveTo(92, 42)
		ctx.lineTo(122, 42)
		ctx.lineTo(122, 108)
		ctx.lineTo(92, 124)
		ctx.closePath()
		ctx.fill()

		ctx.beginPath()
		ctx.moveTo(92, 132)
		ctx.lineTo(122, 116)
		ctx.lineTo(122, 168)
		ctx.lineTo(92, 168)
		ctx.closePath()
		ctx.fill()

		// Right column: upper block + lower block
		ctx.beginPath()
		ctx.moveTo(130, 42)
		ctx.lineTo(160, 42)
		ctx.lineTo(160, 102)
		ctx.lineTo(130, 86)
		ctx.closePath()
		ctx.fill()

		ctx.beginPath()
		ctx.moveTo(130, 94)
		ctx.lineTo(160, 110)
		ctx.lineTo(160, 168)
		ctx.lineTo(130, 168)
		ctx.closePath()
		ctx.fill()

		// 'Bambu Lab' wordmark below emblem
		ctx.font = 'bold 28px Arial'
		ctx.textAlign = 'center'
		ctx.textBaseline = 'middle'
		ctx.fillText('Bambu Lab', w / 2, 198)
	}

	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function buildPlateTexture(): CanvasTexture {
	const size = 512
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.clearRect(0, 0, size, size)

		// Exact P2S Textured PEI Plate silhouette (asymmetrical left-to-center front grip tab + rear center notch)
		ctx.save()
		ctx.beginPath()
		ctx.moveTo(28, 22)
		ctx.lineTo(222, 22)
		ctx.lineTo(232, 12)
		ctx.lineTo(280, 12)
		ctx.lineTo(290, 22)
		ctx.lineTo(484, 22)
		ctx.lineTo(494, 32)
		ctx.lineTo(494, 474)
		ctx.lineTo(484, 484)
		// Right half of front edge steps back behind the asymmetrical front grip lip (Pasted Image 8 & 9)
		ctx.lineTo(306, 484)
		ctx.lineTo(292, 502)
		ctx.lineTo(28, 502)
		ctx.lineTo(18, 492)
		ctx.lineTo(18, 32)
		ctx.closePath()
		ctx.clip()

		// Rich metallic dark bronze-gold PEI base (matching Pasted Image 8 & 9 — no grid lines)
		ctx.fillStyle = '#6f5b3e'
		ctx.fillRect(0, 0, size, size)

		// Dense fine metallic PEI sparkle grain
		for (let i = 0; i < 2800; i++) {
			const x = (i * 97 + (i % 7) * 13) % size
			const y = (i * 151 + (i % 11) * 19) % size

			if (i % 3 === 0) {
				ctx.fillStyle = 'rgba(232, 204, 152, 0.16)'
			} else if (i % 3 === 1) {
				ctx.fillStyle = 'rgba(38, 28, 14, 0.2)'
			} else {
				ctx.fillStyle = 'rgba(168, 138, 92, 0.14)'
			}

			ctx.fillRect(x, y, 2.5, 2.5)
		}

		// Subtle centered laser-etched Bambu Lab 4-quadrant emblem outline (Pasted Image 8!)
		ctx.strokeStyle = 'rgba(218, 196, 156, 0.36)'
		ctx.lineWidth = 2.2
		// Left upper & lower quadrants
		ctx.beginPath()
		ctx.moveTo(212, 198)
		ctx.lineTo(251, 198)
		ctx.lineTo(251, 248)
		ctx.lineTo(212, 262)
		ctx.closePath()
		ctx.stroke()

		ctx.beginPath()
		ctx.moveTo(212, 270)
		ctx.lineTo(251, 256)
		ctx.lineTo(251, 308)
		ctx.lineTo(212, 308)
		ctx.closePath()
		ctx.stroke()

		// Right upper & lower quadrants
		ctx.beginPath()
		ctx.moveTo(261, 198)
		ctx.lineTo(300, 198)
		ctx.lineTo(300, 244)
		ctx.lineTo(261, 230)
		ctx.closePath()
		ctx.stroke()

		ctx.beginPath()
		ctx.moveTo(261, 238)
		ctx.lineTo(300, 252)
		ctx.lineTo(300, 308)
		ctx.lineTo(261, 308)
		ctx.closePath()
		ctx.stroke()

		// Subtle laser-etched 'Bambu Textured PEI Plate' along left margin (Pasted Image 8)
		ctx.save()
		ctx.translate(34, 150)
		ctx.rotate(Math.PI / 2)
		ctx.fillStyle = 'rgba(218, 196, 156, 0.38)'
		ctx.font = 'bold 13px Arial'
		ctx.fillText('Bambu Textured PEI Plate', 0, 0)
		ctx.restore()

		// Front-left & front-right corner alignment slot cutouts (Pasted Image 8 & 9)
		ctx.fillStyle = '#1b1d23'
		ctx.fillRect(28, 488, 28, 8)
		ctx.fillRect(452, 472, 28, 6)

		ctx.restore()
	}

	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function yellowWarningStickerTexture(): CanvasTexture {
	const size = 64
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#1d2026'
		ctx.fillRect(0, 0, size, size)
		ctx.fillStyle = '#f2c218'
		ctx.beginPath()
		ctx.moveTo(32, 8)
		ctx.lineTo(54, 44)
		ctx.lineTo(10, 44)
		ctx.closePath()
		ctx.fill()
		ctx.strokeStyle = '#14161a'
		ctx.lineWidth = 2.5
		ctx.stroke()
		ctx.fillStyle = '#9aa0a8'
		ctx.fillRect(12, 50, 40, 4)
		ctx.fillRect(16, 56, 32, 3)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function coreXyBeltTexture(): CanvasTexture {
	const w = 256
	const h = 32
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#17191e'
		ctx.fillRect(0, 0, w, h)
		ctx.fillStyle = '#2d313a'
		for (let x = 0; x < w; x += 6) {
			ctx.fillRect(x, 2, 3, h - 4)
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function toolheadWordmarkTexture(): CanvasTexture {
	const w = 256
	const h = 48
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.clearRect(0, 0, w, h)
		ctx.fillStyle = '#32363e'
		ctx.font = 'bold 26px Arial'
		ctx.textAlign = 'center'
		ctx.textBaseline = 'middle'
		ctx.fillText('Bambu Lab', w / 2, h / 2)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function rearRatingStickerTexture(): CanvasTexture {
	const w = 256
	const h = 160
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#8b9098'
		ctx.fillRect(0, 0, w, h)
		ctx.fillStyle = '#23262c'
		ctx.fillRect(14, 14, 12, 16)
		ctx.fillRect(28, 14, 12, 16)
		ctx.font = 'bold 16px Arial'
		ctx.fillText('Bambu Lab  P2S', 50, 28)
		ctx.font = 'bold 24px Arial'
		ctx.fillText('FC   CE   UKCA', 16, 86)
		ctx.font = '13px Arial'
		ctx.fillText('100-240V~ 50/60Hz', 16, 122)
		ctx.fillText('MADE IN CHINA', 16, 142)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function pillHandleTexture(): CanvasTexture {
	const w = 192
	const h = 64
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#cfd4dc'
		ctx.fillRect(0, 0, w, h)
		ctx.fillStyle = '#252830'
		ctx.font = 'bold 24px Arial'
		ctx.textAlign = 'center'
		ctx.textBaseline = 'middle'
		ctx.fillText('Bambu Lab', w / 2, h / 2 + 1)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

/** Sculpted 1:1 scale #3DBenchy tugboat (60 × 31 × 48 mm) in the chosen AMS spool filament. */
function buildBenchy(
	bedSurfaceY: number,
	benchyFilament: BambuFilamentSpec
): Group {
	const benchy = new Group()
	benchy.name = 'benchy'
	benchy.userData.filament = benchyFilament
	const hullMat = createBambuFilamentMaterial(benchyFilament)

	// Swept side profile of the Benchy hull (length = 60 mm along X, extruded 30 mm along Z)
	const hullShape = new Shape()
	hullShape.moveTo(-0.024, 0)
	hullShape.lineTo(0.016, 0)
	// Upswept overhanging bow curve
	hullShape.quadraticCurveTo(0.026, 0.006, 0.031, 0.019)
	// Bow sheer line sloping gently down toward midships then rising slightly to stern
	hullShape.quadraticCurveTo(0.008, 0.0155, -0.028, 0.015)
	// Angled transom stern
	hullShape.lineTo(-0.024, 0)
	hullShape.closePath()

	const hullW = 0.028
	const hullGeo = new ExtrudeGeometry(hullShape, {
		depth: hullW,
		bevelEnabled: true,
		bevelThickness: 0.0018,
		bevelSize: 0.0015,
		bevelSegments: 2,
		curveSegments: 16,
	})
	const hull = new Mesh(hullGeo, hullMat)
	hull.position.set(0, 0, -hullW / 2)
	benchy.add(hull)

	// Raised gunwale bulwark lip around the deck perimeter
	for (const sz of [-1, 1]) {
		const gunwale = box(0.052, 0.0032, 0.0022, hullMat)
		gunwale.rotation.z = 0.04
		gunwale.position.set(-0.001, 0.0168, sz * (hullW / 2 - 0.0005))
		benchy.add(gunwale)
	}

	// Bow anchor hawseholes on port & starboard bow cheeks
	const holeMat = plastic('#08090c', 0.65)
	for (const sz of [-1, 1]) {
		const hawse = new Mesh(
			new CylinderGeometry(0.002, 0.002, 0.002, 10),
			holeMat
		)
		hawse.rotation.x = Math.PI / 2
		hawse.position.set(0.022, 0.014, sz * (hullW / 2 + 0.001))
		benchy.add(hawse)
	}

	// Wheelhouse cabin with genuine arched side doorway cutouts
	const cabW = 0.02
	const cabLen = 0.02
	const cabH = 0.021
	const cabSideShape = new Shape()
	cabSideShape.moveTo(-cabLen / 2, 0)
	cabSideShape.lineTo(cabLen / 2, 0)
	cabSideShape.lineTo(cabLen * 0.42, cabH)
	cabSideShape.lineTo(-cabLen * 0.46, cabH)
	cabSideShape.closePath()

	const archDoor = new Path()
	archDoor.moveTo(-0.0042, 0.002)
	archDoor.lineTo(-0.0042, 0.013)
	archDoor.absarc(0, 0.013, 0.0042, Math.PI, 0, true)
	archDoor.lineTo(0.0042, 0.002)
	archDoor.closePath()
	cabSideShape.holes.push(archDoor)

	const sideWallGeo = new ExtrudeGeometry(cabSideShape, {
		depth: 0.0024,
		bevelEnabled: false,
		curveSegments: 12,
	})
	for (const sz of [-1, 1]) {
		const cabSide = new Mesh(sideWallGeo, hullMat)
		cabSide.position.set(0.003, 0.015, sz === 1 ? cabW / 2 - 0.0024 : -cabW / 2)
		benchy.add(cabSide)
	}

	// Front & rear cabin bulkheads with window openings (corner pillars + lower/upper sills)
	for (const sx of [-1, 1]) {
		const bulkheadLow = box(0.0024, 0.007, cabW - 0.004, hullMat)
		bulkheadLow.position.set(0.003 + sx * (cabLen * 0.44), 0.0185, 0)
		benchy.add(bulkheadLow)

		const bulkheadTop = box(0.0024, 0.0035, cabW - 0.004, hullMat)
		bulkheadTop.position.set(0.003 + sx * (cabLen * 0.42), 0.034, 0)
		benchy.add(bulkheadTop)
	}

	// Curved overhanging cabin roof bridge
	const roof = new Mesh(
		new RoundedBoxGeometry(0.025, 0.0032, 0.024, 2, 0.001),
		hullMat
	)
	roof.rotation.z = -0.05
	roof.position.set(0.003, 0.037, 0)
	benchy.add(roof)

	// Aft cargo box behind the wheelhouse
	const cargoBox = box(0.012, 0.007, 0.014, hullMat)
	cargoBox.position.set(-0.015, 0.016, 0)
	benchy.add(cargoBox)

	// Iconic angled cylindrical Benchy smokestack chimney + stepped top collar
	const chimneyGroup = new Group()
	chimneyGroup.position.set(-0.002, 0.038, 0)
	chimneyGroup.rotation.z = 0.24

	const stack = new Mesh(
		new CylinderGeometry(0.0032, 0.0032, 0.01, 14),
		hullMat
	)
	stack.position.y = 0.0045
	chimneyGroup.add(stack)

	const stackCollar = new Mesh(
		new CylinderGeometry(0.004, 0.004, 0.0026, 14),
		hullMat
	)
	stackCollar.position.y = 0.0095
	chimneyGroup.add(stackCollar)

	const stackBore = new Mesh(
		new CylinderGeometry(0.0022, 0.0022, 0.001, 12),
		holeMat
	)
	stackBore.position.y = 0.0105
	chimneyGroup.add(stackBore)
	benchy.add(chimneyGroup)

	benchy.traverse((obj) => {
		if ((obj as Mesh).isMesh) {
			obj.userData.skipHighlight = true
		}
	})
	benchy.rotation.y = 0.35
	benchy.position.set(0.006, bedSurfaceY, 0.008)
	return benchy
}

function ptfeTube(points: Vector3[], ptfeMat: MeshStandardMaterial): Mesh {
	const curve = new CatmullRomCurve3(points)
	const geo = new TubeGeometry(curve, 28, 0.0021, 10, false)
	return new Mesh(geo, ptfeMat)
}

function buildUndersideBase(darkTrimMat: MeshStandardMaterial): Group {
	const base = new Group()
	const footMat = plastic('#101216', 0.85)
	const pulleyMat = plastic('#191c22', 0.5)

	// Molded dark underside base pan + 4 corner recessed circular feet (Pasted Image 11)
	const underBase = box(P2S_W - 0.012, 0.006, P2S_D - 0.012, darkTrimMat)
	underBase.position.y = 0.0045
	base.add(underBase)

	for (const sx of [-1, 1]) {
		for (const sz of [-1, 1]) {
			const foot = new Mesh(
				new CylinderGeometry(0.016, 0.016, 0.0035, 18),
				footMat
			)
			foot.position.set(
				sx * (P2S_W / 2 - 0.028),
				0.0018,
				sz * (P2S_D / 2 - 0.028)
			)
			base.add(foot)
		}
	}

	// 3 synchronous Z-axis belt pulleys + closed triangular timing belt underneath (Pasted Image 11)
	const zCoords: [number, number][] = [
		[-0.156, 0.118],
		[0.156, 0.118],
		[0, -0.158],
	]
	for (const [px, pz] of zCoords) {
		const pulley = new Mesh(
			new CylinderGeometry(0.021, 0.021, 0.003, 18),
			pulleyMat
		)
		pulley.position.set(px, 0.002, pz)
		base.add(pulley)
	}
	const zBeltLoop = new CatmullRomCurve3(
		[
			new Vector3(-0.156, 0.002, 0.118),
			new Vector3(0.156, 0.002, 0.118),
			new Vector3(0, 0.002, -0.158),
		],
		true
	)
	base.add(
		new Mesh(
			new TubeGeometry(zBeltLoop, 24, 0.002, 6, true),
			plastic('#0c0d10', 0.7)
		)
	)

	return base
}

function buildHollowEnclosure(
	panelMat: MeshStandardMaterial,
	darkTrimMat: MeshStandardMaterial,
	innerWallMat: MeshStandardMaterial
): Group {
	const chassis = new Group()
	const wallT = 0.016
	const sillH = 0.028
	const headerH = 0.048

	chassis.add(buildUndersideBase(darkTrimMat))

	// Space-grey front bottom sill bar between the two vertical corner columns
	const frontSill = box(P2S_W - 0.056, sillH - 0.006, 0.026, panelMat)
	frontSill.position.set(0, 0.006 + (sillH - 0.006) / 2, P2S_D / 2 - 0.013)
	chassis.add(frontSill)

	// Dark interior chamber floor
	const chamberFloor = box(
		P2S_W - wallT * 1.5,
		0.018,
		P2S_D - wallT * 1.5,
		innerWallMat
	)
	chamberFloor.position.y = 0.016
	chassis.add(chamberFloor)

	// Smooth satin space-grey Left (-X) & Right (+X) outer side panels with Bambu Lab logo & bottom carry notch (Pasted Image 10)
	const sideLogoMat = new MeshStandardMaterial({
		map: bambuSideLogoTexture(),
		transparent: true,
		roughness: 0.5,
		metalness: 0.1,
	})
	sideLogoMat.userData.keepTransparent = true
	const bareInnerSheetMat = paintedSteel('#8a8f97', 0.48)
	const darkCollarMat = plastic('#282b32', 0.52)

	for (const side of [-1, 1]) {
		const outerSide = new Mesh(
			new RoundedBoxGeometry(wallT, P2S_H - 0.006, P2S_D - 0.016, 2, 0.005),
			panelMat
		)
		outerSide.position.set(
			side * (P2S_W / 2 - wallT / 2),
			0.006 + (P2S_H - 0.006) / 2,
			-0.004
		)
		chassis.add(outerSide)

		// Left (-X) inner chamber wall is bare light-grey sheet metal (Pasted Image 1, 8, 9); Right (+X) gets the dark aux plenum
		const linerMat = side === -1 ? bareInnerSheetMat : innerWallMat
		const liner = box(0.003, P2S_H - 0.04, P2S_D - 0.04, linerMat)
		liner.position.set(side * (P2S_W / 2 - wallT - 0.001), P2S_H / 2, -0.004)
		chassis.add(liner)

		// Centered black Bambu Lab emblem + wordmark on both side walls
		const logoPlane = new Mesh(new PlaneGeometry(0.115, 0.115), sideLogoMat)
		logoPlane.rotation.y = (side * Math.PI) / 2
		logoPlane.position.set(side * (P2S_W / 2 + 0.0005), P2S_H * 0.48, -0.005)
		chassis.add(logoPlane)

		// Bottom-center trapezoidal carry-handle recess notch (Pasted Image 10)
		const handleNotch = box(0.006, 0.016, 0.105, darkTrimMat)
		handleNotch.position.set(side * (P2S_W / 2 - 0.001), 0.014, -0.005)
		chassis.add(handleNotch)
	}

	// Small silver pan-head fasteners + dark mid-height horizontal tie rail on the bare left (-X) inner sheet metal (Pasted Image 8 & 9)
	const leftInnerX = -P2S_W / 2 + wallT + 0.0015
	const leftRail = box(0.004, 0.014, P2S_D - 0.056, darkCollarMat)
	leftRail.position.set(leftInnerX + 0.001, 0.308, -0.005)
	chassis.add(leftRail)

	const screwMat = steel('#cfd4dc', 0.3)
	for (const [sy, sz] of [
		[0.245, -0.04],
		[0.185, -0.04],
	]) {
		const panScrew = new Mesh(
			new CylinderGeometry(0.0028, 0.0028, 0.002, 10),
			screwMat
		)
		panScrew.rotation.z = Math.PI / 2
		panScrew.position.set(leftInnerX + 0.001, sy, sz)
		chassis.add(panScrew)
	}

	// Rounded space-grey front-left & front-right vertical corner pillars (+Z) & rear-left/rear-right rounded corners (-Z)
	for (const side of [-1, 1]) {
		const frontCorner = new Mesh(
			new RoundedBoxGeometry(0.028, P2S_H - 0.006, 0.028, 3, 0.008),
			panelMat
		)
		frontCorner.position.set(
			side * (P2S_W / 2 - 0.014),
			0.006 + (P2S_H - 0.006) / 2,
			P2S_D / 2 - 0.014
		)
		chassis.add(frontCorner)

		const rearCorner = new Mesh(
			new RoundedBoxGeometry(0.028, P2S_H - 0.006, 0.028, 3, 0.008),
			panelMat
		)
		rearCorner.position.set(
			side * (P2S_W / 2 - 0.014),
			0.006 + (P2S_H - 0.006) / 2,
			-P2S_D / 2 + 0.014
		)
		chassis.add(rearCorner)

		// Subtle vertical seam lines on front & rear (Pasted Image 5 & 10)
		const fSeam = box(0.0012, P2S_H - 0.008, 0.0015, darkTrimMat)
		fSeam.position.set(
			side * (P2S_W / 2 - 0.028),
			0.006 + (P2S_H - 0.006) / 2,
			P2S_D / 2 + 0.0002
		)
		chassis.add(fSeam)

		const rSeam = box(0.0012, P2S_H - 0.008, 0.0015, darkTrimMat)
		rSeam.position.set(
			side * (P2S_W / 2 - 0.032),
			0.006 + (P2S_H - 0.006) / 2,
			-P2S_D / 2 - 0.0002
		)
		chassis.add(rSeam)
	}

	// Space-grey rear outer sheet-metal wall (-Z)
	const rearOuter = box(P2S_W - 0.048, P2S_H - 0.006, wallT, panelMat)
	rearOuter.position.set(0, 0.006 + (P2S_H - 0.006) / 2, -P2S_D / 2 + wallT / 2)
	chassis.add(rearOuter)

	// Space-grey upper front header beam + front top ledge (with USB-A port & lid pad from Pasted Image 1 & 10!)
	const frontHeader = box(P2S_W - 0.056, headerH, 0.032, panelMat)
	frontHeader.position.set(0, P2S_H - headerH / 2, P2S_D / 2 - 0.016)
	chassis.add(frontHeader)

	// Recessed top-front USB Type-A port (Pasted Image 1 & 10)
	const usbOuter = box(0.016, 0.003, 0.0075, darkTrimMat)
	usbOuter.position.set(-0.148, P2S_H + 0.0002, P2S_D / 2 - 0.018)
	chassis.add(usbOuter)
	const usbTongue = box(0.012, 0.002, 0.0025, steel('#cfd4dc', 0.3))
	usbTongue.position.set(-0.148, P2S_H + 0.0006, P2S_D / 2 - 0.018)
	chassis.add(usbTongue)

	// Small oval top-front lid bumper pad at x=0 (Pasted Image 1)
	const lidBumper = new Mesh(
		new RoundedBoxGeometry(0.022, 0.002, 0.008, 2, 0.002),
		plastic('#a8aeb8', 0.45)
	)
	lidBumper.position.set(0, P2S_H + 0.0005, P2S_D / 2 - 0.016)
	chassis.add(lidBumper)

	// Dark-charcoal recessed top perimeter collar on left, right, and rear for the top glass (Pasted Image 1, 2, 10)
	const rearTopCollar = box(P2S_W - 0.024, 0.024, 0.022, darkCollarMat)
	rearTopCollar.position.set(0, P2S_H - 0.012, -P2S_D / 2 + 0.016)
	chassis.add(rearTopCollar)

	for (const sx of [-1, 1]) {
		const sideTopCollar = box(0.018, 0.036, P2S_D - 0.054, darkCollarMat)
		sideTopCollar.position.set(sx * (P2S_W / 2 - 0.015), P2S_H - 0.018, -0.004)
		chassis.add(sideTopCollar)
	}

	return chassis
}

function buildScreenAndDoor(
	panelMat: MeshStandardMaterial,
	benchyFilament: BambuFilamentSpec
): {
	headerUi: Group
	doorPivot: Group
} {
	const headerUi = new Group()

	// 5-inch capacitive touchscreen with space-grey rounded rear shell (Pasted Image 10) & dark front glass bezel
	const screenGroup = new Group()
	screenGroup.position.set(-P2S_W / 2 + 0.098, P2S_H - 0.004, P2S_D / 2 + 0.011)
	screenGroup.rotation.x = -0.38

	const neck = box(0.054, 0.022, 0.022, panelMat)
	neck.position.set(0, -0.01, -0.011)
	screenGroup.add(neck)

	const rearShell = new Mesh(
		new RoundedBoxGeometry(0.13, 0.08, 0.006, 3, 0.004),
		panelMat
	)
	rearShell.position.z = -0.002
	screenGroup.add(rearShell)

	const bezel = new Mesh(
		new RoundedBoxGeometry(0.128, 0.078, 0.005, 3, 0.004),
		plastic('#181a20', 0.36)
	)
	bezel.position.z = 0.0015
	screenGroup.add(bezel)

	const lcdMat = new MeshBasicMaterial({
		map: p2sTouchscreenTexture(benchyFilament),
	})
	const lcd = new Mesh(new PlaneGeometry(0.118, 0.068), lcdMat)
	lcd.position.z = 0.0043
	screenGroup.add(lcd)
	headerUi.add(screenGroup)

	// Dark charcoal 'Bambu Lab | P2S' front header wordmark on upper-right of space-grey header
	const badgeCanvas = document.createElement('canvas')
	badgeCanvas.width = 384
	badgeCanvas.height = 64
	const bctx = badgeCanvas.getContext('2d')
	if (bctx) {
		bctx.clearRect(0, 0, 384, 64)
		bctx.fillStyle = '#25282e'
		bctx.textAlign = 'left'
		bctx.font = 'bold 16px Arial'
		bctx.fillText('Bambu', 44, 24)
		bctx.fillText('Lab', 44, 42)
		bctx.font = 'bold 34px Arial'
		bctx.fillText('P2S', 122, 42)
	}
	const badgeTex = new CanvasTexture(badgeCanvas)
	badgeTex.colorSpace = SRGBColorSpace
	const badgeMat = new MeshStandardMaterial({
		map: badgeTex,
		transparent: true,
		roughness: 0.5,
		metalness: 0.1,
	})
	badgeMat.userData.keepTransparent = true
	const badge = new Mesh(new PlaneGeometry(0.125, 0.021), badgeMat)
	badge.position.set(P2S_W / 2 - 0.095, P2S_H - 0.027, P2S_D / 2 + 0.0012)
	headerUi.add(badge)

	// Full-height smoked glass front door with dark ceramic frit border & silver Bambu pill handle
	const doorW = P2S_W - 0.054
	const doorH = P2S_H - 0.028 - 0.048 - 0.004
	const hingeX = -doorW / 2
	const doorCy = 0.028 + doorH / 2 + 0.002

	const doorPivot = new Group()
	doorPivot.position.set(hingeX, doorCy, P2S_D / 2 + 0.001)

	const doorGlassMat = glass('#101318', 0.34)
	doorGlassMat.userData.keepTransparent = true
	const doorPane = new Mesh(
		new RoundedBoxGeometry(doorW, doorH, 0.004, 1, 0.0005),
		doorGlassMat
	)
	doorPane.userData.skipHighlight = true
	doorPane.position.set(doorW / 2, 0, 0)
	doorPivot.add(doorPane)

	// Wide black ceramic frit mask around all 4 edges of the smoked glass door
	const fritMat = plastic('#0c0e12', 0.32)
	for (const sy of [-1, 1]) {
		const hFrit = box(doorW, 0.015, 0.0043, fritMat)
		hFrit.position.set(doorW / 2, sy * (doorH / 2 - 0.0075), 0)
		doorPivot.add(hFrit)
	}
	for (const [fx, fw] of [
		[0.01, 0.02],
		[doorW - 0.008, 0.016],
	]) {
		const vFrit = box(fw, doorH - 0.03, 0.0043, fritMat)
		vFrit.position.set(fx, 0, 0)
		doorPivot.add(vFrit)
	}

	// 4 small dark circular hinge button screw caps at top-left and bottom-left of glass
	const screwCapMat = plastic('#23262d', 0.4)
	for (const sy of [-doorH / 2 + 0.014, doorH / 2 - 0.014]) {
		for (const sx of [0.018, 0.042]) {
			const cap = new Mesh(
				new CylinderGeometry(0.0038, 0.0038, 0.002, 12),
				screwCapMat
			)
			cap.rotation.x = Math.PI / 2
			cap.position.set(sx, sy, 0.0022)
			doorPivot.add(cap)
		}
	}

	// Iconic horizontal light-silver capsule pill door handle ('Bambu Lab') on the right edge
	const pillGroup = new Group()
	pillGroup.position.set(doorW - 0.006, -0.018, 0.0055)
	const pillBody = new Mesh(
		new RoundedBoxGeometry(0.038, 0.0115, 0.005, 3, 0.005),
		steel('#d2d6de', 0.28)
	)
	pillGroup.add(pillBody)
	const pillLabel = new Mesh(
		new PlaneGeometry(0.032, 0.0085),
		new MeshStandardMaterial({
			map: pillHandleTexture(),
			roughness: 0.35,
			metalness: 0.2,
		})
	)
	pillLabel.position.z = 0.0027
	pillGroup.add(pillLabel)
	doorPivot.add(pillGroup)

	// Keep the swung-open glass door & dark frit border true-color instead of tinting red when P2S is selected
	doorPivot.traverse((obj) => {
		if ((obj as Mesh).isMesh) {
			obj.userData.skipHighlight = true
		}
	})

	return { headerUi, doorPivot }
}

function buildMoldedChamberWalls(): Group {
	const molded = new Group()
	const bulkheadMat = plastic('#23262d', 0.52)
	const darkSlotMat = plastic('#0c0d11', 0.72)

	// Molded dark-charcoal rear chamber bulkhead split around the deep center Z-leadscrew recess (Pasted Image 3, 4, 6, 7, 9!)
	const rearWallZ = -0.156
	const bulkheadH = 0.292
	const bulkheadCy = 0.022 + bulkheadH / 2

	const leftRearBulkhead = new Mesh(
		new RoundedBoxGeometry(0.146, bulkheadH, 0.026, 2, 0.005),
		bulkheadMat
	)
	leftRearBulkhead.position.set(-0.09, bulkheadCy, rearWallZ)
	molded.add(leftRearBulkhead)

	const rightRearBulkhead = new Mesh(
		new RoundedBoxGeometry(0.146, bulkheadH, 0.026, 2, 0.005),
		bulkheadMat
	)
	rightRearBulkhead.position.set(0.09, bulkheadCy, rearWallZ)
	molded.add(rightRearBulkhead)

	// Light space-grey bare metal upper rear panel above the dark bulkhead (creating crisp contrast behind the black CoreXY belts & chrome X-rods — Pasted Image 3 & 9!)
	const upperRearSheet = box(0.336, 0.125, 0.004, paintedSteel('#848992', 0.46))
	upperRearSheet.position.set(0, 0.372, rearWallZ - 0.012)
	molded.add(upperRearSheet)

	// Deep center vertical channel backplate behind the rear Z-axis leadscrew (Pasted Image 3, 6, 9)
	const zRecessBack = box(0.036, bulkheadH, 0.008, darkSlotMat)
	zRecessBack.position.set(0, bulkheadCy, rearWallZ - 0.014)
	molded.add(zRecessBack)

	// Protruding rounded-bottom Purge ("Poop") Chute bucket + nozzle wiper roller + flapper lever (Pasted Image 3, 4, 6!)
	const chuteBucket = new Mesh(
		new RoundedBoxGeometry(0.044, 0.082, 0.034, 3, 0.008),
		plastic('#1c1f26', 0.46)
	)
	chuteBucket.position.set(-0.048, 0.268, rearWallZ + 0.014)
	molded.add(chuteBucket)

	const chuteMouth = box(0.034, 0.016, 0.024, darkSlotMat)
	chuteMouth.position.set(-0.048, 0.304, rearWallZ + 0.014)
	molded.add(chuteMouth)

	const wiperBlock = box(0.011, 0.01, 0.014, plastic('#14161b', 0.5))
	wiperBlock.position.set(-0.032, 0.309, rearWallZ + 0.022)
	molded.add(wiperBlock)

	const purgeFlapper = box(0.014, 0.016, 0.018, bulkheadMat)
	purgeFlapper.rotation.z = -0.28
	purgeFlapper.position.set(-0.045, 0.322, rearWallZ + 0.004)
	molded.add(purgeFlapper)

	// Round black sensor/plug cap on top ledge of right rear bulkhead (Pasted Image 4)
	const topPlug = new Mesh(
		new CylinderGeometry(0.007, 0.007, 0.004, 14),
		plastic('#181a20', 0.5)
	)
	topPlug.position.set(0.065, 0.315, rearWallZ + 0.002)
	molded.add(topPlug)

	// Tall framed 3-tier vertical-louver air-filter intake grille on right rear bulkhead (RED BOX in Pasted Image 7!)
	const filterFrame = box(0.064, 0.168, 0.005, darkSlotMat)
	filterFrame.position.set(0.064, 0.205, rearWallZ + 0.012)
	molded.add(filterFrame)

	for (let s = 0; s < 13; s++) {
		const louver = box(0.0022, 0.158, 0.004, bulkheadMat)
		louver.position.set(0.037 + s * 0.0045, 0.205, rearWallZ + 0.0135)
		molded.add(louver)
	}
	for (const tierY of [0.152, 0.205, 0.258]) {
		const crossbar = box(0.06, 0.003, 0.0045, bulkheadMat)
		crossbar.position.set(0.064, tierY, rearWallZ + 0.0138)
		molded.add(crossbar)
	}

	// Sculpted Right-Side (+X) Auxiliary Part-Cooling Plenum Wall + 5-slot top air nozzle (RED BOX in Pasted Image 6!)
	const plenumLower = new Mesh(
		new RoundedBoxGeometry(0.036, 0.235, 0.245, 3, 0.008),
		bulkheadMat
	)
	plenumLower.position.set(0.162, 0.142, -0.018)
	molded.add(plenumLower)

	// Angled upper shoulder beveling from the plenum inward face up toward the right gantry wall (Pasted Image 6)
	const plenumShoulder = new Mesh(
		new RoundedBoxGeometry(0.034, 0.062, 0.24, 2, 0.006),
		bulkheadMat
	)
	plenumShoulder.rotation.z = -0.36
	plenumShoulder.position.set(0.168, 0.278, -0.018)
	molded.add(plenumShoulder)

	// Wide horizontal 5-slot Aux Part-Cooling air-curtain nozzle bar at the top of the right plenum (Pasted Image 3 & 6!)
	const airNozzleBar = new Mesh(
		new RoundedBoxGeometry(0.016, 0.014, 0.155, 2, 0.003),
		plastic('#15181e', 0.45)
	)
	airNozzleBar.position.set(0.172, 0.312, -0.025)
	molded.add(airNozzleBar)

	for (let slotIdx = 0; slotIdx < 5; slotIdx++) {
		const airSlot = box(0.006, 0.006, 0.024, darkSlotMat)
		airSlot.position.set(0.164, 0.312, -0.085 + slotIdx * 0.03)
		molded.add(airSlot)
	}

	// Small rectangular recessed vent patch on middle face of right plenum (Pasted Image 6)
	const midPatch = box(0.003, 0.028, 0.044, darkSlotMat)
	midPatch.position.set(0.1435, 0.195, -0.02)
	molded.add(midPatch)

	return molded
}

function buildHeatedBedAndLeadscrews(benchyFilament: BambuFilamentSpec): Group {
	const bedGroup = new Group()
	const rodMat = steel('#c2c8d2', 0.22)
	const bracketMat = plastic('#15171c', 0.55)

	// 2 front corner Z-leadscrews + smooth guide rods & black bed carrier brackets, plus 1 rear-center Z-leadscrew (Pasted Image 8 & 9!)
	const bedY = 0.162
	for (const sx of [-1, 1]) {
		const frontScrew = new Mesh(
			new CylinderGeometry(0.0042, 0.0042, 0.34, 14),
			rodMat
		)
		frontScrew.position.set(sx * 0.156, 0.195, 0.118)
		bedGroup.add(frontScrew)

		const guideRod = new Mesh(
			new CylinderGeometry(0.0035, 0.0035, 0.34, 12),
			rodMat
		)
		guideRod.position.set(sx * 0.164, 0.195, 0.092)
		bedGroup.add(guideRod)

		const zBracket = box(0.032, 0.016, 0.046, bracketMat)
		zBracket.position.set(sx * 0.146, bedY - 0.008, 0.104)
		bedGroup.add(zBracket)
	}

	const rearScrew = new Mesh(
		new CylinderGeometry(0.0042, 0.0042, 0.33, 14),
		rodMat
	)
	rearScrew.position.set(0, 0.19, -0.158)
	bedGroup.add(rearScrew)

	// Dark heated bed stage + silver rear alignment stop bracket + right-side grey hot-warning tab (Pasted Image 6, 8, 9!)
	const bedStage = box(0.258, 0.01, 0.258, paintedSteel('#1b1d23', 0.55))
	bedStage.position.set(-0.004, bedY - 0.0055, -0.004)
	bedGroup.add(bedStage)

	const rearStop = box(0.044, 0.006, 0.01, steel('#aeb4be', 0.3))
	rearStop.position.set(0.042, bedY + 0.001, -0.136)
	bedGroup.add(rearStop)

	const rightWarnTab = box(0.018, 0.004, 0.056, plastic('#989ea8', 0.45))
	rightWarnTab.position.set(0.134, bedY - 0.003, 0.042)
	bedGroup.add(rightWarnTab)
	const warnDot = box(0.008, 0.0045, 0.008, plastic('#f0be18', 0.4))
	warnDot.position.set(0.134, bedY - 0.0028, 0.024)
	bedGroup.add(warnDot)

	// Shaped Textured Bronze-Gold PEI spring-steel build plate (with center Bambu emblem & asymmetrical front grip lip — Pasted Image 8 & 9!)
	const peiMat = new MeshStandardMaterial({
		map: buildPlateTexture(),
		transparent: true,
		alphaTest: 0.3,
		metalness: 0.48,
		roughness: 0.46,
	})
	peiMat.userData.keepTransparent = true
	const peiPlate = new Mesh(new PlaneGeometry(0.264, 0.272), peiMat)
	peiPlate.rotation.x = -Math.PI / 2
	peiPlate.position.set(-0.004, bedY + 0.0005, 0.001)
	bedGroup.add(peiPlate)

	// Sculpted 3DBenchy tugboat sitting on the PEI build plate in one of the 4 loaded AMS spool colors
	bedGroup.add(buildBenchy(bedY + 0.0007, benchyFilament))

	return bedGroup
}

function buildCoreXyGantryAndToolhead(chamberLedMat: MeshBasicMaterial): {
	gantryGroup: Group
	chamberLight: PointLight
} {
	const gantryGroup = new Group()
	const gantryY = 0.36
	const gantryZ = 0.022
	const chromeRodMat = new MeshStandardMaterial({
		color: new Color('#eef2f8'),
		metalness: 0.88,
		roughness: 0.14,
	})
	chromeRodMat.envMapIntensity = 1.1
	const darkBlockMat = plastic('#1c1f26', 0.48)

	// Left & Right Y-axis polished chrome steel linear rods + Y-timing belts (Pasted Image 1, 2, 3)
	for (const sx of [-1, 1]) {
		const yRod = new Mesh(
			new CylinderGeometry(0.004, 0.004, 0.31, 14),
			chromeRodMat
		)
		yRod.rotation.x = Math.PI / 2
		yRod.position.set(sx * 0.166, gantryY, -0.01)
		gantryGroup.add(yRod)

		const xyCarriage = new Mesh(
			new RoundedBoxGeometry(0.024, 0.052, 0.038, 2, 0.004),
			darkBlockMat
		)
		xyCarriage.position.set(sx * 0.16, gantryY, gantryZ)
		gantryGroup.add(xyCarriage)
	}

	// Rear-left & rear-right black XY stepper motor mounts with yellow triangular warning stickers (Pasted Image 3 & 4!)
	const warnMat = new MeshStandardMaterial({
		map: yellowWarningStickerTexture(),
		roughness: 0.45,
		metalness: 0.05,
	})
	for (const sx of [-1, 1]) {
		const motorMount = new Mesh(
			new RoundedBoxGeometry(0.044, 0.052, 0.044, 2, 0.004),
			plastic('#15181e', 0.52)
		)
		motorMount.position.set(sx * 0.118, 0.342, -0.148)
		gantryGroup.add(motorMount)

		const warnSticker = new Mesh(new PlaneGeometry(0.022, 0.022), warnMat)
		warnSticker.position.set(sx * 0.118, 0.338, -0.1255)
		gantryGroup.add(warnSticker)
	}

	// Dual polished chrome stainless-steel X-axis rods + dual parallel black toothed CoreXY belts (RED BOXES in Pasted Image 3!)
	for (const dy of [-0.018, 0.018]) {
		const xRod = new Mesh(
			new CylinderGeometry(0.0044, 0.0044, 0.324, 16),
			chromeRodMat
		)
		xRod.rotation.z = Math.PI / 2
		xRod.position.set(0, gantryY + dy, gantryZ)
		gantryGroup.add(xRod)
	}

	const beltMat = new MeshStandardMaterial({
		map: coreXyBeltTexture(),
		roughness: 0.72,
		metalness: 0.05,
	})
	for (const bdy of [-0.009, 0.009]) {
		const belt = box(0.316, 0.0065, 0.0022, beltMat)
		belt.position.set(0, gantryY + bdy, gantryZ - 0.003)
		gantryGroup.add(belt)
	}

	// Bambu Lab P2S Toolhead: rounded cool-grey shroud, open top PTFE slot, 'Bambu Lab' text, large black fan intake & fanged dark lower duct (Pasted Image 1 & 3!)
	const thX = -0.004
	const thGroup = new Group()
	thGroup.position.set(thX, gantryY, gantryZ)

	const shroudMat = plastic('#9ea4ad', 0.38)
	const thUpper = new Mesh(
		new RoundedBoxGeometry(0.054, 0.06, 0.052, 3, 0.007),
		shroudMat
	)
	thUpper.position.y = 0.008
	thGroup.add(thUpper)

	// Recessed open top extruder pocket + 3 top louver slots (Pasted Image 1 & 3)
	const topPocket = box(0.032, 0.006, 0.02, plastic('#14161b', 0.65))
	topPocket.position.set(0, 0.0365, 0.004)
	thGroup.add(topPocket)

	// 'Bambu Lab' wordmark above the circular front fan
	const thLogoMat = new MeshStandardMaterial({
		map: toolheadWordmarkTexture(),
		transparent: true,
		roughness: 0.45,
	})
	thLogoMat.userData.keepTransparent = true
	const thLogo = new Mesh(new PlaneGeometry(0.036, 0.007), thLogoMat)
	thLogo.position.set(0, 0.024, 0.0265)
	thGroup.add(thLogo)

	// Large recessed matte-black circular cooling fan intake + flat center hub cap (Pasted Image 1 & 3)
	const fanOuter = new Mesh(
		new CylinderGeometry(0.0185, 0.0185, 0.004, 28),
		plastic('#111318', 0.55)
	)
	fanOuter.rotation.x = Math.PI / 2
	fanOuter.position.set(0, 0.001, 0.0258)
	thGroup.add(fanOuter)

	const fanHub = new Mesh(
		new CylinderGeometry(0.0108, 0.0108, 0.005, 24),
		plastic('#262a32', 0.44)
	)
	fanHub.rotation.x = Math.PI / 2
	fanHub.position.set(0, 0.001, 0.0265)
	thGroup.add(fanHub)

	// Stepped dark-charcoal lower hotend fan duct + twin cooling fangs + yellow heater strip & nozzle tip (Pasted Image 3!)
	const ductMat = plastic('#3c4048', 0.48)
	const thLower = new Mesh(
		new RoundedBoxGeometry(0.053, 0.016, 0.05, 2, 0.003),
		ductMat
	)
	thLower.position.y = -0.027
	thGroup.add(thLower)

	for (const fx of [-0.017, 0.017]) {
		const fang = box(0.016, 0.009, 0.044, ductMat)
		fang.position.set(fx, -0.038, -0.001)
		thGroup.add(fang)
	}

	const heaterStrip = box(0.01, 0.0035, 0.01, plastic('#e5a31a', 0.45))
	heaterStrip.position.set(0, -0.036, 0.006)
	thGroup.add(heaterStrip)

	const nozzle = new Mesh(
		new CylinderGeometry(0.0032, 0.0008, 0.007, 12),
		steel('#cfd4dc', 0.25)
	)
	nozzle.position.set(0, -0.041, 0.006)
	thGroup.add(nozzle)

	gantryGroup.add(thGroup)

	// Rear-wall black open-link cable drag chain with bright YELLOW ribbon cable core + smoky-blue PTFE tube (visible right above upper X-rod in Pasted Image 3 & 9!)
	const chainAnchor = new Mesh(
		new RoundedBoxGeometry(0.056, 0.02, 0.014, 2, 0.005),
		plastic('#32363f', 0.5)
	)
	chainAnchor.position.set(-0.088, 0.404, -0.168)
	gantryGroup.add(chainAnchor)

	const chainCurve = new CatmullRomCurve3([
		new Vector3(-0.062, 0.405, -0.166),
		new Vector3(0.045, 0.405, -0.162),
		new Vector3(0.132, 0.402, -0.128),
		new Vector3(0.116, 0.398, -0.042),
		new Vector3(thX + 0.016, gantryY + 0.038, gantryZ - 0.008),
	])
	// Continuous bright yellow inner ribbon cable + 15 spaced open black drag-chain links along the curve
	gantryGroup.add(
		new Mesh(
			new TubeGeometry(chainCurve, 24, 0.0038, 8, false),
			plastic('#f7b516', 0.38)
		)
	)
	const linkMat = plastic('#121419', 0.55)
	for (let k = 1; k <= 15; k++) {
		const t = k / 16
		const pt = chainCurve.getPoint(t)
		const tan = chainCurve.getTangent(t)
		const link = box(0.0058, 0.0115, 0.0115, linkMat)
		link.position.copy(pt)
		link.lookAt(pt.clone().add(tan))
		gantryGroup.add(link)
	}

	// Smoky-blue chamber PTFE tube clipped alongside the drag chain into top of toolhead (Pasted Image 1 & 2)
	const innerBluePtfeMat = plastic('#8ab0d8', 0.28)
	gantryGroup.add(
		ptfeTube(
			[
				new Vector3(-0.118, 0.414, -0.17),
				new Vector3(0.035, 0.413, -0.162),
				new Vector3(0.145, 0.408, -0.11),
				new Vector3(0.122, 0.404, 0.012),
				new Vector3(thX, gantryY + 0.052, gantryZ + 0.006),
				new Vector3(thX, gantryY + 0.034, gantryZ + 0.004),
			],
			innerBluePtfeMat
		)
	)

	// Upper-left (-X) angled internal Chamber LED diffuser bar + housing (clearly visible below doorway top in Pasted Image 2, 3, 9!)
	const ledHousingGroup = new Group()
	ledHousingGroup.position.set(-0.168, 0.412, 0.058)
	ledHousingGroup.rotation.z = -0.62

	const ledHousing = new Mesh(
		new RoundedBoxGeometry(0.014, 0.014, 0.102, 2, 0.003),
		plastic('#585d66', 0.45)
	)
	ledHousingGroup.add(ledHousing)

	const ledLens = new Mesh(new PlaneGeometry(0.011, 0.094), chamberLedMat)
	ledLens.rotation.y = Math.PI / 2
	ledLens.position.x = 0.0072
	ledHousingGroup.add(ledLens)
	gantryGroup.add(ledHousingGroup)

	// Dynamic chamber PointLight positioned right at the upper-left angled LED bar (intensity = 0 until P2S is selected)
	const chamberLight = new PointLight('#fff7eb', 0, 0.95, 1.15)
	chamberLight.position.set(-0.105, 0.398, 0.055)
	gantryGroup.add(chamberLight)

	return { gantryGroup, chamberLight }
}

function buildChamberInterior(
	chamberLedMat: MeshBasicMaterial,
	benchyFilament: BambuFilamentSpec
): { interior: Group; chamberLight: PointLight } {
	const interior = new Group()
	interior.add(buildMoldedChamberWalls())
	interior.add(buildHeatedBedAndLeadscrews(benchyFilament))

	const { gantryGroup, chamberLight } =
		buildCoreXyGantryAndToolhead(chamberLedMat)
	interior.add(gantryGroup)

	// Preserve crisp true-to-life chamber interior colors (chrome rods, black belts, yellow drag chain, bronze PEI, Benchy) when P2S is selected
	interior.traverse((obj) => {
		if ((obj as Mesh).isMesh) {
			obj.userData.skipHighlight = true
		}
	})

	return { interior, chamberLight }
}

function buildTopGlassCover(): Group {
	const topGroup = new Group()
	const glassW = P2S_W - 0.018
	const glassD = P2S_D - 0.036
	const glassZ = -0.01

	// Clear/smoked tempered top glass cover framed by wide black ceramic frit border (Pasted Image 10!)
	const topGlassMat = glass('#141820', 0.32)
	topGlassMat.userData.keepTransparent = true
	const topGlass = new Mesh(
		new RoundedBoxGeometry(glassW, TOP_GLASS_T, glassD, 2, 0.0015),
		topGlassMat
	)
	topGlass.userData.skipHighlight = true
	topGlass.position.set(0, P2S_H + TOP_GLASS_T / 2, glassZ)
	topGroup.add(topGlass)

	const fritMat = plastic('#0e1014', 0.34)
	const borderW = 0.022
	for (const sz of [-1, 1]) {
		const zFrit = box(glassW - 0.002, TOP_GLASS_T + 0.0004, borderW, fritMat)
		zFrit.position.set(
			0,
			P2S_H + TOP_GLASS_T / 2,
			glassZ + sz * (glassD / 2 - borderW / 2)
		)
		topGroup.add(zFrit)
	}
	for (const sx of [-1, 1]) {
		const xFrit = box(
			borderW,
			TOP_GLASS_T + 0.0004,
			glassD - borderW * 2,
			fritMat
		)
		xFrit.position.set(
			sx * (glassW / 2 - borderW / 2),
			P2S_H + TOP_GLASS_T / 2,
			glassZ
		)
		topGroup.add(xFrit)
	}

	// Centered cylindrical brushed-silver top-glass knob with 4-quadrant Bambu Lab emblem on top (Pasted Image 10!)
	const knobZ = glassZ + glassD / 2 - 0.018
	const knobRing = new Mesh(
		new CylinderGeometry(0.0135, 0.014, 0.0085, 24),
		steel('#cfd4dc', 0.25)
	)
	knobRing.position.set(0, P2S_H + TOP_GLASS_T + 0.0042, knobZ)
	topGroup.add(knobRing)

	const knobLogo = new Mesh(
		new CylinderGeometry(0.013, 0.013, 0.0006, 24),
		new MeshStandardMaterial({
			map: bambuDiscLogoTexture('#c8cdd6', '#181a1f'),
			roughness: 0.32,
			metalness: 0.28,
		})
	)
	knobLogo.position.set(0, P2S_H + TOP_GLASS_T + 0.0086, knobZ)
	topGroup.add(knobLogo)

	return topGroup
}

function buildSideSpoolHolderAndRear(
	panelMat: MeshStandardMaterial,
	ptfeMat: MeshStandardMaterial
): Group {
	const ext = new Group()
	const darkPlastic = plastic('#15171c', 0.58)
	const rearZ = -P2S_D / 2

	// Upper-right (from rear, x = -0.132) yellow/orange molded rubber PTFE inlet boot + blue push-collar (Pasted Image 5 & 10!)
	const orangeBoot = new Mesh(
		new RoundedBoxGeometry(0.024, 0.012, 0.012, 2, 0.004),
		plastic('#f59b1a', 0.42)
	)
	orangeBoot.position.set(-0.132, P2S_H - 0.026, rearZ - 0.005)
	ext.add(orangeBoot)

	const blueCollar = new Mesh(
		new CylinderGeometry(0.0042, 0.0042, 0.005, 12),
		plastic('#1e78d6', 0.38)
	)
	blueCollar.rotation.z = Math.PI / 2
	blueCollar.position.set(-0.144, P2S_H - 0.026, rearZ - 0.006)
	ext.add(blueCollar)

	// Left & right recessed metal rear accessory mounting pockets + black oval cap tab on +X side (Pasted Image 5 & 10)
	for (const mx of [-0.132, 0.138]) {
		const mountPocket = box(0.032, 0.036, 0.004, steel('#949aa4', 0.42))
		mountPocket.position.set(mx, 0.372, rearZ - 0.001)
		ext.add(mountPocket)
	}
	const ovalTab = new Mesh(
		new RoundedBoxGeometry(0.044, 0.018, 0.006, 2, 0.005),
		plastic('#22252c', 0.55)
	)
	ovalTab.position.set(0.142, 0.334, rearZ - 0.003)
	ext.add(ovalTab)

	// Official P2S side-extending external Spool Holder + upward PTFE guide arm mounted on the +X rear mount
	const sideX = P2S_W / 2
	const spindleLen = 0.074
	const holderBracket = new Mesh(
		new RoundedBoxGeometry(0.032, 0.042, 0.02, 2, 0.003),
		plastic('#32363e', 0.5)
	)
	holderBracket.position.set(sideX - 0.018, 0.372, rearZ - 0.01)
	ext.add(holderBracket)

	const spindle = new Mesh(
		new CylinderGeometry(0.015, 0.015, spindleLen, 20),
		plastic('#32363e', 0.5)
	)
	spindle.rotation.z = Math.PI / 2
	spindle.position.set(sideX + spindleLen / 2 - 0.004, 0.372, rearZ - 0.01)
	ext.add(spindle)

	const spindleCap = new Mesh(
		new CylinderGeometry(0.02, 0.018, 0.006, 20),
		plastic('#32363e', 0.5)
	)
	spindleCap.rotation.z = Math.PI / 2
	spindleCap.position.set(sideX + spindleLen - 0.002, 0.372, rearZ - 0.01)
	ext.add(spindleCap)

	const tubeArm = box(0.011, 0.056, 0.014, plastic('#32363e', 0.5))
	tubeArm.position.set(sideX + spindleLen + 0.003, 0.396, rearZ - 0.01)
	ext.add(tubeArm)

	const sideCoupler = new Mesh(
		new CylinderGeometry(0.004, 0.004, 0.009, 12),
		steel('#c8a44c', 0.32)
	)
	sideCoupler.position.set(sideX + spindleLen + 0.003, 0.428, rearZ - 0.01)
	ext.add(sideCoupler)

	// Lower-right (from rear) recessed black sloped Purge ("Poop") Chute + tall perforated Exhaust Grille beside it (RED BOX in Pasted Image 5 & 10!)
	const chuteFrame = new Mesh(
		new RoundedBoxGeometry(0.048, 0.106, 0.008, 2, 0.005),
		darkPlastic
	)
	chuteFrame.position.set(-0.044, 0.182, rearZ - 0.001)
	ext.add(chuteFrame)

	const chuteCavity = box(0.04, 0.096, 0.012, plastic('#07080b', 0.35))
	chuteCavity.position.set(-0.044, 0.182, rearZ + 0.002)
	ext.add(chuteCavity)

	const fanTex = hexMeshTexture('#6c7078', '#14161b')
	const exhaustGrille = new Mesh(
		new PlaneGeometry(0.036, 0.106),
		new MeshStandardMaterial({ map: fanTex, roughness: 0.55, metalness: 0.18 })
	)
	exhaustGrille.rotation.y = Math.PI
	exhaustGrille.position.set(-0.102, 0.182, rearZ - 0.0012)
	ext.add(exhaustGrille)

	// Bottom-left (from rear, +X side) vertical black IEC C14 AC inlet + black I/O rocker switch + silver CE/FCC rating sticker (Pasted Image 5!)
	const acModule = box(0.032, 0.054, 0.006, darkPlastic)
	acModule.position.set(0.128, 0.064, rearZ - 0.002)
	ext.add(acModule)

	const pwrRocker = box(0.018, 0.014, 0.004, plastic('#262930', 0.45))
	pwrRocker.position.set(0.128, 0.078, rearZ - 0.0045)
	ext.add(pwrRocker)

	const ratingSticker = new Mesh(
		new PlaneGeometry(0.056, 0.036),
		new MeshStandardMaterial({
			map: rearRatingStickerTexture(),
			roughness: 0.48,
			metalness: 0.15,
		})
	)
	ratingSticker.rotation.y = Math.PI
	ratingSticker.position.set(0.076, 0.064, rearZ - 0.001)
	ext.add(ratingSticker)

	// Space-grey center Filament Buffer box with horizontal oval slot, black coil spring & bright ORANGE slider (Pasted Image 5 & 10!)
	const bufferZ = rearZ - 0.013
	const bufferX = 0.022
	const bufferY = 0.288
	const bufferBody = new Mesh(
		new RoundedBoxGeometry(0.096, 0.052, 0.024, 2, 0.003),
		panelMat
	)
	bufferBody.position.set(bufferX, bufferY, bufferZ)
	ext.add(bufferBody)

	const bufferSlot = new Mesh(
		new RoundedBoxGeometry(0.074, 0.013, 0.008, 2, 0.004),
		plastic('#0c0e12', 0.65)
	)
	bufferSlot.position.set(bufferX, bufferY, bufferZ - 0.01)
	ext.add(bufferSlot)

	// Coiled dark spring on +X half of slot + bright orange internal slider block on -X half (Pasted Image 5!)
	for (let c = 0; c < 5; c++) {
		const coil = new Mesh(
			new CylinderGeometry(0.0042, 0.0042, 0.002, 10),
			steel('#32363f', 0.4)
		)
		coil.rotation.z = Math.PI / 2
		coil.position.set(bufferX + 0.014 + c * 0.0042, bufferY, bufferZ - 0.011)
		ext.add(coil)
	}
	const orangeSlider = box(0.028, 0.0095, 0.008, plastic('#f07818', 0.42))
	orangeSlider.position.set(bufferX - 0.012, bufferY, bufferZ - 0.011)
	ext.add(orangeSlider)

	// 6-pin Bambu Bus plug entering TOP of the space-grey Filament Buffer box (Pasted Image 5!)
	const busPlug = box(0.014, 0.012, 0.012, darkPlastic)
	busPlug.position.set(bufferX + 0.016, bufferY + 0.03, bufferZ)
	ext.add(busPlug)

	// Bowden Tube A: AMS 2 Pro center-rear grommet -> sweeping down into +X side of Filament Buffer (exact loop in Pasted Image 5!)
	const amsBaseY = P2S_H + TOP_GLASS_T
	ext.add(
		ptfeTube(
			[
				new Vector3(0, amsBaseY + 0.056, -0.035 - 0.14 - 0.004),
				new Vector3(0.095, amsBaseY + 0.02, rearZ - 0.022),
				new Vector3(0.165, 0.365, rearZ - 0.024),
				new Vector3(0.125, bufferY + 0.008, bufferZ - 0.004),
				new Vector3(bufferX + 0.05, bufferY, bufferZ),
			],
			ptfeMat
		)
	)

	// Bowden Tube B: Filament Buffer -X outlet -> wide graceful C-loop up to top-right yellow/orange PTFE boot (EXACT Pasted Image 5 routing!)
	ext.add(
		ptfeTube(
			[
				new Vector3(bufferX - 0.05, bufferY, bufferZ),
				new Vector3(-0.095, bufferY + 0.004, rearZ - 0.018),
				new Vector3(-0.188, 0.365, rearZ - 0.022),
				new Vector3(-0.176, 0.442, rearZ - 0.016),
				new Vector3(-0.146, P2S_H - 0.026, rearZ - 0.006),
			],
			ptfeMat
		)
	)

	// Bowden Tube C: External Side Spool Holder upward coupler -> routing toward top PTFE feed
	ext.add(
		ptfeTube(
			[
				new Vector3(sideX + spindleLen + 0.003, 0.433, rearZ - 0.01),
				new Vector3(sideX + 0.035, 0.462, rearZ - 0.02),
				new Vector3(0.02, 0.466, rearZ - 0.024),
				new Vector3(-0.135, P2S_H - 0.022, rearZ - 0.01),
			],
			ptfeMat
		)
	)

	// Black 6-pin Bambu Bus cable from AMS 2 Pro center-rear bus port -> into TOP of Filament Buffer (Pasted Image 5!)
	const busCableMat = plastic('#111317', 0.55)
	const busCurve = new CatmullRomCurve3([
		new Vector3(0.008, amsBaseY + 0.026, -0.035 - 0.14 - 0.003),
		new Vector3(0.018, 0.445, rearZ - 0.022),
		new Vector3(0.034, 0.365, rearZ - 0.018),
		new Vector3(bufferX + 0.016, bufferY + 0.034, bufferZ),
	])
	ext.add(
		new Mesh(new TubeGeometry(busCurve, 20, 0.002, 8, false), busCableMat)
	)

	return ext
}

export function buildPrinter(
	benchyFilament: BambuFilamentSpec = pickRandomBambuSpools(1)[0]
): PrinterBuild {
	const group = new Group()

	// Official Bambu Lab P2S satin medium space-grey outer body & dark charcoal trim
	const panelMat = new MeshStandardMaterial({
		color: new Color('#82858b'),
		metalness: 0.26,
		roughness: 0.44,
	})
	const darkTrimMat = plastic('#191b20', 0.52)
	const innerWallMat = paintedSteel('#14161b', 0.62)
	const ptfeMat = plastic('#8c929c', 0.34)

	// Chamber LED strip material (off = frosted grey #626872; smoothly ramped to bright white when selected — Pasted Image 2!)
	const chamberLedMat = new MeshBasicMaterial({ color: new Color('#626872') })
	chamberLedMat.toneMapped = false

	group.add(buildHollowEnclosure(panelMat, darkTrimMat, innerWallMat))

	const { headerUi, doorPivot } = buildScreenAndDoor(panelMat, benchyFilament)
	group.add(headerUi)
	group.add(doorPivot)

	const { interior, chamberLight } = buildChamberInterior(
		chamberLedMat,
		benchyFilament
	)
	group.add(interior)

	group.add(buildTopGlassCover())
	group.add(buildSideSpoolHolderAndRear(panelMat, ptfeMat))

	// Positioned at the front-right corner of the rack top with margin, rotated +90° to face +X
	group.position.set(STACK_POS.x, STACK_POS.y, STACK_POS.z)
	group.rotation.y = STACK_ROT_Y
	tag(group, 'bambu-p2s')
	shadows(group)
	group.traverse((child) => {
		if (
			child instanceof Mesh &&
			(child.material as MeshStandardMaterial).transparent &&
			!(child.material as MeshStandardMaterial).alphaTest
		) {
			child.castShadow = false
			;(child.material as MeshStandardMaterial).depthWrite = false
			if (child.renderOrder === 0) {
				child.renderOrder = 2
			}
		}
	})

	return {
		group,
		doorPivot,
		chamberLight,
		chamberLedMat,
		benchyFilament,
	}
}
