import {
	CanvasTexture,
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
	Shape,
	SRGBColorSpace,
	TorusGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { paintedSteel, plastic, steel } from '../materials'
import { RACK_D, slotY, U } from '../rack'
import { tag, shadows, box, slottedRackEar } from './shared'

/* ------------------------------------------------------------------ */
/* Linkbasic CFD60-A 1U telescopic sliding shelf, slot 13              */
/* Official CAD dimensions: 428 mm tray width × 350 mm tray depth,     */
/* 380 mm outer slide carrier + rear spacer extensions to -RACK_D.     */
/* Contents: SkyRC iMAX B6 at front-left corner + 2× HRB 4S LiPos.     */
/* ------------------------------------------------------------------ */

const TRAY_W = 0.428
const TRAY_D = 0.35
const PAN_H = 0.023
const SHEET_T = 0.0018

function imaxB6TopTexture(): CanvasTexture {
	const w = 512
	const h = 336
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Deep metallic royal-blue faceplate decal with silver perimeter frame
		const bg = ctx.createLinearGradient(0, 0, 0, h)
		bg.addColorStop(0, '#0d4a96')
		bg.addColorStop(0.5, '#1158b0')
		bg.addColorStop(1, '#0b3f82')
		ctx.fillStyle = bg
		ctx.fillRect(0, 0, w, h)

		ctx.strokeStyle = '#c8d2e0'
		ctx.lineWidth = 5
		ctx.beginPath()
		ctx.roundRect(10, 10, w - 20, h - 20, 14)
		ctx.stroke()

		// Top branding: SKYRC + iMAX B6 LiPro Balance Charger
		ctx.fillStyle = '#eef4fc'
		ctx.font = 'bold 22px Arial'
		ctx.textAlign = 'left'
		ctx.fillText('SKYRC', 28, 44)

		ctx.fillStyle = '#ffffff'
		ctx.font = 'italic bold 32px Arial'
		ctx.textAlign = 'right'
		ctx.fillText('iMAX B6', w - 30, 44)

		ctx.fillStyle = '#9ed2ff'
		ctx.font = 'bold 14px Arial'
		ctx.fillText('LiPro Balance Charger', w - 30, 64)

		// Left & right port callouts matching real B6 silkscreen
		ctx.fillStyle = '#dce8f8'
		ctx.textAlign = 'left'
		ctx.font = 'bold 12px Arial'
		ctx.fillText('◀ DC 11~18V', 22, 110)
		ctx.fillText('◀ Temp.Sensor', 22, 170)

		ctx.textAlign = 'right'
		ctx.fillText('OUTPUT + - ▶', w - 22, 104)
		ctx.fillText('2S•3S•4S•5S•6S ▶', w - 22, 174)

		// Bottom 4-button red/silver legend pills under the tactile buttons
		const labels = [
			['BATT.TYPE', 'STOP'],
			['DEC.', '◀'],
			['INC.', '▶'],
			['ENTER', 'START'],
		]
		const btnXs = [118, 210, 302, 394]
		ctx.textAlign = 'center'
		for (let i = 0; i < 4; i++) {
			const bx = btnXs[i]
			ctx.fillStyle = i === 0 || i === 3 ? '#c62828' : '#1d3557'
			ctx.beginPath()
			ctx.roundRect(bx - 40, 272, 80, 40, 6)
			ctx.fill()
			ctx.strokeStyle = '#d4deec'
			ctx.lineWidth = 1.8
			ctx.stroke()

			ctx.fillStyle = '#f4f7fc'
			ctx.font = 'bold 12px Arial'
			ctx.fillText(labels[i][0], bx, 287)
			ctx.fillText(labels[i][1], bx, 304)
		}
	}

	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function imaxB6LcdTexture(): CanvasTexture {
	const w = 384
	const h = 128
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Classic SkyRC backlit blue 16x2 character LCD
		ctx.fillStyle = '#1264cc'
		ctx.fillRect(0, 0, w, h)

		// Subtle character-cell matrix grid (16 columns × 2 rows)
		ctx.fillStyle = 'rgba(6, 38, 92, 0.32)'
		const cellW = (w - 24) / 16
		const cellH = (h - 24) / 2
		for (let r = 0; r < 2; r++) {
			for (let c = 0; c < 16; c++) {
				ctx.fillRect(
					12 + c * cellW + 1.5,
					12 + r * cellH + 2,
					cellW - 3,
					cellH - 4
				)
			}
		}

		ctx.fillStyle = '#e8f7ff'
		ctx.font = 'bold 34px "Courier New", monospace'
		ctx.textAlign = 'left'
		ctx.textBaseline = 'middle'
		ctx.fillText('Li4S 3.3A 16.42V', 16, 40)
		ctx.fillText('BAL 018:45 01982', 16, 90)
	}

	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function hrbLipoLabelTexture(): CanvasTexture {
	const w = 640
	const h = 224
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Top & bottom black bands with middle white band and red pinstripes
		ctx.fillStyle = '#0d0f13'
		ctx.fillRect(0, 0, w, h)

		// White center band (y = 82..148) + crimson top/bottom pinstripes
		ctx.fillStyle = '#f5f7fa'
		ctx.fillRect(0, 82, w, 66)
		ctx.fillStyle = '#d41e24'
		ctx.fillRect(0, 78, w, 5)
		ctx.fillRect(0, 148, w, 5)

		// Top band: bold italic white 'HRB® Power   Li-Poly Battery'
		ctx.fillStyle = '#ffffff'
		ctx.font = 'italic bold 54px Arial'
		ctx.textAlign = 'left'
		ctx.fillText('HRB', 28, 60)

		ctx.font = 'bold 16px Arial'
		ctx.fillText('®', 164, 30)

		ctx.font = 'bold 21px Arial'
		ctx.fillText('Power', 186, 60)
		ctx.fillText('Li-Poly Battery', 302, 60)

		// Blue Earth globe + orbital ring on the upper-right
		const gx = w - 68
		const gy = 62
		const gr = 32
		const globeGrad = ctx.createRadialGradient(gx - 10, gy - 10, 4, gx, gy, gr)
		globeGrad.addColorStop(0, '#a8ecff')
		globeGrad.addColorStop(0.45, '#1b95e8')
		globeGrad.addColorStop(0.85, '#07488c')
		globeGrad.addColorStop(1, '#03224a')
		ctx.fillStyle = globeGrad
		ctx.beginPath()
		ctx.arc(gx, gy, gr, 0, Math.PI * 2)
		ctx.fill()

		// Continents highlight flecks on the globe
		ctx.fillStyle = 'rgba(220, 248, 255, 0.55)'
		ctx.beginPath()
		ctx.ellipse(gx - 8, gy - 6, 11, 7, -0.3, 0, Math.PI * 2)
		ctx.ellipse(gx + 10, gy + 6, 9, 6, 0.4, 0, Math.PI * 2)
		ctx.fill()

		// Tilted white/silver orbital ring around the globe
		ctx.save()
		ctx.translate(gx, gy)
		ctx.rotate(-0.24)
		ctx.strokeStyle = 'rgba(225, 240, 255, 0.78)'
		ctx.lineWidth = 3.5
		ctx.beginPath()
		ctx.ellipse(0, 3, gr + 16, 9, 0, -0.3, Math.PI + 0.3)
		ctx.stroke()
		ctx.restore()

		// Middle white band: bold italic sky-blue '5000mAh 14.8v 50C'
		ctx.fillStyle = '#168be0'
		ctx.font = 'italic bold 46px Arial'
		ctx.textAlign = 'center'
		ctx.fillText('5000mAh 14.8v 50C', w * 0.45, 131)

		// Bottom black band: discharge ratings + website + gold CE/RoHS/WEEE icons
		ctx.fillStyle = '#eaedf2'
		ctx.textAlign = 'left'
		ctx.font = 'bold 17px Arial'
		ctx.fillText('• 50C/Discharge   • 100C/Burst', 238, 176)

		ctx.font = 'bold 18px Arial'
		ctx.fillText('www.yoowooo.com', 54, 206)

		ctx.font = '15px Arial'
		ctx.fillText('Made in China', 330, 206)

		// Gold CE / RoHS / crossed-out bin markings at bottom-right
		ctx.fillStyle = '#dfc14b'
		ctx.strokeStyle = '#dfc14b'
		ctx.font = 'bold 20px Arial'
		ctx.fillText('CE', 462, 207)
		ctx.font = 'bold 15px Arial'
		ctx.fillText('RoHS', 512, 206)
		ctx.lineWidth = 2
		ctx.strokeRect(574, 188, 18, 22)
		ctx.beginPath()
		ctx.moveTo(568, 185)
		ctx.lineTo(598, 213)
		ctx.moveTo(598, 185)
		ctx.lineTo(568, 213)
		ctx.stroke()
	}

	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function filamentTapeTexture(): CanvasTexture {
	const w = 64
	const h = 128
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#181a1f'
		ctx.fillRect(0, 0, w, h)
		ctx.fillStyle = 'rgba(210, 218, 228, 0.42)'
		for (let y = 3; y < h; y += 6) {
			ctx.fillRect(0, y, w, 1.8)
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function buildCfd60Tray(floorY: number, trayMat: MeshStandardMaterial): Group {
	const trayGroup = new Group()
	const hw = TRAY_W / 2

	// Vented tray floor (428 × 350 mm) with 2 columns × 3 rows × 10 stadium slots
	const shape = new Shape()
	shape.moveTo(-hw, 0)
	shape.lineTo(hw, 0)
	shape.lineTo(hw, TRAY_D)
	shape.lineTo(-hw, TRAY_D)
	shape.closePath()

	const slotR = 0.0024
	const slotHalfLen = 0.019
	for (const colCenter of [-0.1, 0.1]) {
		for (const rowCenterD of [0.085, 0.175, 0.265]) {
			for (let i = 0; i < 10; i++) {
				const sx = colCenter - 0.0675 + i * 0.015
				const tmp = new Path()
				tmp.moveTo(sx - slotR, rowCenterD - slotHalfLen)
				tmp.absarc(sx, rowCenterD - slotHalfLen, slotR, Math.PI, 0, false)
				tmp.lineTo(sx + slotR, rowCenterD + slotHalfLen)
				tmp.absarc(sx, rowCenterD + slotHalfLen, slotR, 0, Math.PI, false)
				tmp.closePath()

				const cwHole = new Path()
				const pts = tmp.getPoints(6).reverse()
				cwHole.moveTo(pts[0].x, pts[0].y)
				for (let k = 1; k < pts.length; k++) {
					cwHole.lineTo(pts[k].x, pts[k].y)
				}
				cwHole.closePath()
				shape.holes.push(cwHole)
			}
		}
	}

	const floorGeo = new ExtrudeGeometry(shape, {
		depth: SHEET_T,
		bevelEnabled: false,
	})
	const floorMesh = new Mesh(floorGeo, trayMat)
	floorMesh.rotation.x = -Math.PI / 2
	floorMesh.position.set(0, floorY, 0)
	trayGroup.add(floorMesh)

	// Perimeter pan walls (clean handle-less front, rear, left, right) + folded inward box-rim flanges
	const wallCy = floorY + PAN_H / 2
	const rimY = floorY + PAN_H - SHEET_T / 2
	const rimW = 0.0075

	for (const [zWall, zRim] of [
		[-SHEET_T / 2, -rimW / 2],
		[-TRAY_D + SHEET_T / 2, -TRAY_D + rimW / 2],
	]) {
		const wall = box(TRAY_W, PAN_H, SHEET_T, trayMat)
		wall.position.set(0, wallCy, zWall)
		trayGroup.add(wall)

		const rim = box(TRAY_W, SHEET_T, rimW, trayMat)
		rim.position.set(0, rimY, zRim)
		trayGroup.add(rim)
	}

	for (const side of [-1, 1]) {
		const sideWall = box(SHEET_T, PAN_H, TRAY_D - SHEET_T * 2, trayMat)
		sideWall.position.set(side * (hw - SHEET_T / 2), wallCy, -TRAY_D / 2)
		trayGroup.add(sideWall)

		const sideRim = box(rimW, SHEET_T, TRAY_D - rimW * 2, trayMat)
		sideRim.position.set(side * (hw - rimW / 2), rimY, -TRAY_D / 2)
		trayGroup.add(sideRim)
	}

	return trayGroup
}

function buildRailEar(
	side: -1 | 1,
	innerX: number,
	zPos: number,
	earMat: MeshStandardMaterial
): Mesh {
	return slottedRackEar(side, side * innerX, zPos, earMat, {
		width: 0.028,
		height: U - 0.0035,
		cornerRadius: 0.0038,
		slotHalfSpan: 0.0034,
		slotRadius: 0.0023,
		depth: 0.0022,
		bevel: false,
		curveSegments: 12,
	})
}

function buildFixedRailsAndSpacers(railMat: MeshStandardMaterial): Group {
	const rails = new Group()
	const spacerMat = plastic('#16181d', 0.72)
	const boltMat = steel('#b8bec7', 0.32)
	const railX = TRAY_W / 2 + 0.0075
	const earInnerX = 0.2225
	const rearRailEndZ = -RACK_D - 0.0406

	for (const side of [-1, 1] as const) {
		// Front slotted 1U rack-mount ear flush on the front post
		rails.add(buildRailEar(side, earInnerX, 0, railMat))

		// Linkbasic 380 mm fixed outer C-channel carrier
		const outerLen = 0.38
		const outerWeb = box(0.0025, 0.03, outerLen, railMat)
		outerWeb.position.set(side * railX, -0.002, -outerLen / 2)
		rails.add(outerWeb)

		for (const sy of [-1, 1]) {
			const lip = box(0.007, 0.0022, outerLen, railMat)
			lip.position.set(
				side * (railX - 0.0022),
				-0.002 + sy * 0.014,
				-outerLen / 2
			)
			rails.add(lip)
		}

		// Adjustable rear slide bracket + spacer block reaching the rear rack post (-RACK_D)
		const extStart = -0.33
		const spacerStart = -0.52
		const extLen = extStart - spacerStart
		const extBar = box(0.0026, 0.026, extLen, railMat)
		extBar.position.set(
			side * (railX + 0.0022),
			-0.002,
			(extStart + spacerStart) / 2
		)
		rails.add(extBar)

		// Locking M5 bolts along the extension overlap
		for (const bz of [-0.345, -0.37]) {
			const lockBolt = new Mesh(
				new CylinderGeometry(0.002, 0.002, 0.006, 10),
				boltMat
			)
			lockBolt.rotation.z = Math.PI / 2
			lockBolt.position.set(side * (railX + 0.002), -0.002, bz)
			rails.add(lockBolt)
		}

		// Rigid rear spacer extension bridging from the CFD60-A rail end to the rear post
		const spacerLen = spacerStart - rearRailEndZ
		const spacerBody = box(0.011, 0.032, spacerLen, spacerMat)
		spacerBody.position.set(
			side * (railX + 0.003),
			-0.001,
			(spacerStart + rearRailEndZ) / 2
		)
		rails.add(spacerBody)

		for (const bz of [spacerStart - 0.015, rearRailEndZ + 0.018]) {
			const spacerBolt = new Mesh(
				new CylinderGeometry(0.0022, 0.0022, 0.013, 10),
				boltMat
			)
			spacerBolt.rotation.z = Math.PI / 2
			spacerBolt.position.set(side * (railX + 0.003), -0.001, bz)
			rails.add(spacerBolt)
		}

		// Rear slotted 1U ear bolted to the rear post
		rails.add(buildRailEar(side, earInnerX, rearRailEndZ - 0.0022, railMat))
	}

	return rails
}

function buildImaxB6(b6X: number, floorTopY: number, b6Z: number): Group {
	const b6 = new Group()
	const caseW = 0.125
	const endT = 0.004
	const depth = 0.087
	const height = 0.03

	// Sculpted royal-blue anodized extruded aluminium profile with curved flanks
	const aluMat = new MeshStandardMaterial({
		color: new Color('#1462b8'),
		metalness: 0.62,
		roughness: 0.34,
	})
	const hd = depth / 2
	const profile = new Shape()
	profile.moveTo(-hd + 0.003, 0)
	profile.lineTo(hd - 0.003, 0)
	profile.quadraticCurveTo(hd + 0.001, height * 0.45, hd - 0.004, height)
	profile.lineTo(-hd + 0.004, height)
	profile.quadraticCurveTo(-hd - 0.001, height * 0.45, -hd + 0.003, 0)
	profile.closePath()

	const bodyGeo = new ExtrudeGeometry(profile, {
		depth: caseW,
		bevelEnabled: false,
		curveSegments: 12,
	})
	const bodyMesh = new Mesh(bodyGeo, aluMat)
	// profile +X -> world +Z, profile +Y -> world +Y, extrude +Z -> world -X
	bodyMesh.rotation.y = -Math.PI / 2
	bodyMesh.position.set(b6X + caseW / 2, floorTopY, b6Z)
	b6.add(bodyMesh)

	// Heatsink cooling fins along the rear upper edge of the blue extrusion
	for (let f = 0; f < 5; f++) {
		const fin = box(caseW - 0.002, 0.0018, 0.0012, aluMat)
		fin.position.set(
			b6X,
			floorTopY + height - 0.0025 - f * 0.0034,
			b6Z - hd + 0.0015
		)
		b6.add(fin)
	}

	// Left & right matte-black anodized end-plates + 4 corner hex screws each
	const endMat = paintedSteel('#13151a', 0.48)
	const screwMat = steel('#c8ced8', 0.28)
	for (const side of [-1, 1]) {
		const plateX = b6X + side * (caseW / 2 + endT / 2)
		const endPlate = new Mesh(
			new RoundedBoxGeometry(endT, height + 0.0008, depth, 2, 0.0015),
			endMat
		)
		endPlate.position.set(plateX, floorTopY + height / 2, b6Z)
		b6.add(endPlate)

		for (const sy of [0.006, height - 0.005]) {
			for (const sz of [-hd + 0.008, hd - 0.008]) {
				const screw = new Mesh(
					new CylinderGeometry(0.0012, 0.0012, 0.0008, 8),
					screwMat
				)
				screw.rotation.z = Math.PI / 2
				screw.position.set(
					plateX + side * (endT / 2 + 0.0003),
					floorTopY + sy,
					b6Z + sz
				)
				b6.add(screw)
			}
		}
	}

	// Left end-plate: DC 11–18V barrel jack + plugged right-angle DC cord
	const leftOuterX = b6X - caseW / 2 - endT
	const dcJack = new Mesh(
		new CylinderGeometry(0.0042, 0.0042, 0.003, 14),
		plastic('#0a0b0e', 0.5)
	)
	dcJack.rotation.z = Math.PI / 2
	dcJack.position.set(leftOuterX - 0.001, floorTopY + 0.017, b6Z - 0.018)
	b6.add(dcJack)

	const dcPlug = box(0.009, 0.008, 0.016, plastic('#181a20', 0.5))
	dcPlug.position.set(leftOuterX - 0.0045, floorTopY + 0.017, b6Z - 0.023)
	b6.add(dcPlug)

	// Right end-plate: Red (+) & Black (-) 4mm banana sockets + 5 white JST-XH balance headers
	const rightOuterX = b6X + caseW / 2 + endT
	for (const [color, dz] of [
		['#d61f26', -0.026],
		['#14161b', -0.013],
	] as const) {
		const socket = new Mesh(
			new CylinderGeometry(0.0038, 0.0038, 0.0032, 14),
			plastic(color, 0.42)
		)
		socket.rotation.z = Math.PI / 2
		socket.position.set(rightOuterX + 0.0014, floorTopY + 0.016, b6Z + dz)
		b6.add(socket)

		const bore = new Mesh(
			new CylinderGeometry(0.0019, 0.0019, 0.0036, 12),
			steel('#c8a654', 0.3)
		)
		bore.rotation.z = Math.PI / 2
		bore.position.set(rightOuterX + 0.0015, floorTopY + 0.016, b6Z + dz)
		b6.add(bore)
	}

	const jstWhite = plastic('#ebeff5', 0.45)
	for (let s = 0; s < 5; s++) {
		const portD = 0.0075 + s * 0.0018
		const jst = box(0.0026, 0.0052, portD, jstWhite)
		const rowY = s < 3 ? 0.02 : 0.011
		const rowZ = s < 3 ? 0.002 + s * 0.012 : 0.008 + (s - 3) * 0.016
		jst.position.set(rightOuterX + 0.001, floorTopY + rowY, b6Z + rowZ)
		b6.add(jst)
	}

	// Top graphic faceplate overlay
	const topY = floorTopY + height + 0.00025
	const faceplate = new Mesh(
		new PlaneGeometry(caseW - 0.004, depth - 0.01),
		new MeshStandardMaterial({
			map: imaxB6TopTexture(),
			roughness: 0.46,
			metalness: 0.08,
		})
	)
	faceplate.rotation.x = -Math.PI / 2
	faceplate.position.set(b6X, topY, b6Z)
	b6.add(faceplate)

	// Recessed 16×2 backlit blue LCD window & bezel
	const lcdBezel = box(0.064, 0.0014, 0.023, plastic('#0d1015', 0.5))
	lcdBezel.position.set(b6X, topY + 0.0005, b6Z - 0.006)
	b6.add(lcdBezel)

	const lcdMat = new MeshBasicMaterial({
		map: imaxB6LcdTexture(),
	})
	const lcdScreen = new Mesh(new PlaneGeometry(0.058, 0.0185), lcdMat)
	lcdScreen.rotation.x = -Math.PI / 2
	lcdScreen.position.set(b6X, topY + 0.0013, b6Z - 0.006)
	b6.add(lcdScreen)

	// 4 tactile round chrome push-buttons across the lower faceplate
	const btnBezelMat = plastic('#171a20', 0.5)
	const btnCapMat = steel('#d4d9e2', 0.24)
	for (let i = 0; i < 4; i++) {
		const bx = b6X - 0.033 + i * 0.022
		const bz = b6Z + 0.0185
		const ring = new Mesh(
			new CylinderGeometry(0.0046, 0.0048, 0.0014, 16),
			btnBezelMat
		)
		ring.position.set(bx, topY + 0.0006, bz)
		b6.add(ring)

		const cap = new Mesh(
			new CylinderGeometry(0.0034, 0.0034, 0.0026, 16),
			btnCapMat
		)
		cap.position.set(bx, topY + 0.0015, bz)
		b6.add(cap)
	}

	return b6
}

function buildHrbLipoPack(
	packX: number,
	floorTopY: number,
	packZ: number
): Group {
	const pack = new Group()
	const w = 0.046
	const h = 0.031
	const d = 0.148
	const cellH = h / 4

	// Clear-wrapped bright silver/aluminium-foil 4-cell pouch stack (matching HRB 5000mAh 50C)
	const pouchSilverMat = steel('#d4d8df', 0.28)
	const seamDarkMat = steel('#7a808a', 0.45)
	for (let c = 0; c < 4; c++) {
		const cy = floorTopY + cellH * (c + 0.5)
		const cell = new Mesh(
			new RoundedBoxGeometry(w, cellH - 0.0005, d, 2, 0.0018),
			pouchSilverMat
		)
		cell.position.set(packX, cy, packZ)
		pack.add(cell)

		if (c > 0) {
			const seam = box(w + 0.0004, 0.0005, d - 0.004, seamDarkMat)
			seam.position.set(packX, floorTopY + cellH * c, packZ)
			pack.add(seam)
		}
	}

	// Black fiberglass filament reinforced tape band around the front wire-exit end
	const tapeW = 0.02
	const frontEndZ = packZ + d / 2
	const tapeMat = new MeshStandardMaterial({
		map: filamentTapeTexture(),
		roughness: 0.42,
		metalness: 0.08,
	})
	const tapeBand = new Mesh(
		new RoundedBoxGeometry(w + 0.001, h + 0.0008, tapeW, 2, 0.0018),
		tapeMat
	)
	tapeBand.position.set(packX, floorTopY + h / 2, frontEndZ - tapeW / 2 - 0.002)
	pack.add(tapeBand)

	// Authentic HRB 5000mAh 14.8v 50C top label (black/white/black with blue Earth globe)
	const labelMat = new MeshStandardMaterial({
		map: hrbLipoLabelTexture(),
		roughness: 0.38,
		metalness: 0.04,
	})
	const labelLen = d - tapeW - 0.008
	const topSticker = new Mesh(new PlaneGeometry(labelLen, w - 0.003), labelMat)
	topSticker.rotation.x = -Math.PI / 2
	topSticker.rotation.z = -Math.PI / 2
	topSticker.position.set(
		packX,
		floorTopY + h + 0.0005,
		packZ - tapeW / 2 + 0.001
	)
	pack.add(topSticker)

	// U-bent red & black 10AWG silicone wires looping back to a yellow XT60 resting along the left flank
	const wireRed = plastic('#dc2226', 0.45)
	const wireBlack = plastic('#14161b', 0.48)
	const sideFlankX = packX - w / 2 - 0.0055

	for (const [wireMat, dy, shrinkCol] of [
		[wireRed, 0.0115, '#dc2226'],
		[wireBlack, 0.0055, '#14161b'],
	] as const) {
		const uLoop = new Mesh(
			new TorusGeometry(0.011, 0.0024, 10, 18, Math.PI),
			wireMat
		)
		uLoop.rotation.x = -Math.PI / 2
		uLoop.position.set(
			packX - w / 2 + 0.0055,
			floorTopY + dy,
			frontEndZ + 0.001
		)
		pack.add(uLoop)

		const straightRun = new Mesh(
			new CylinderGeometry(0.0024, 0.0024, 0.022, 10),
			wireMat
		)
		straightRun.rotation.x = Math.PI / 2
		straightRun.position.set(sideFlankX, floorTopY + dy, frontEndZ - 0.01)
		pack.add(straightRun)

		const shrink = new Mesh(
			new CylinderGeometry(0.0028, 0.0028, 0.008, 10),
			plastic(shrinkCol, 0.5)
		)
		shrink.rotation.x = Math.PI / 2
		shrink.position.set(sideFlankX, floorTopY + dy, frontEndZ - 0.023)
		pack.add(shrink)
	}

	// Molded amber-yellow XT60 female connector tucked alongside the silver cell stack
	const xt60Mat = plastic('#ebb01e', 0.38)
	const xt60 = new Mesh(
		new RoundedBoxGeometry(0.0086, 0.0158, 0.0165, 2, 0.0012),
		xt60Mat
	)
	xt60.position.set(sideFlankX, floorTopY + 0.0085, frontEndZ - 0.035)
	pack.add(xt60)

	for (const dy of [-0.0036, 0.0036]) {
		const pin = new Mesh(
			new CylinderGeometry(0.0018, 0.0018, 0.002, 10),
			steel('#c8a44c', 0.3)
		)
		pin.rotation.x = Math.PI / 2
		pin.position.set(sideFlankX, floorTopY + 0.0085 + dy, frontEndZ - 0.043)
		pack.add(pin)
	}

	// 5-wire multi-color (red, white, blue, yellow, black) 4S balance harness + white JST-XH plug
	const balColors = ['#d82226', '#eef1f6', '#1e6fd9', '#ebb81a', '#16181e']
	for (let b = 0; b < 5; b++) {
		const bWire = new Mesh(
			new TorusGeometry(0.013, 0.00085, 6, 14, Math.PI * 0.72),
			plastic(balColors[b], 0.48)
		)
		bWire.rotation.y = Math.PI / 2 - 0.25
		bWire.position.set(
			packX - w / 2 + 0.007 + b * 0.0018,
			floorTopY + 0.018,
			frontEndZ - 0.002
		)
		pack.add(bWire)
	}

	const jstPlug = box(0.0135, 0.0052, 0.0085, plastic('#f0f2f6', 0.42))
	jstPlug.rotation.x = -0.5
	jstPlug.rotation.z = -0.25
	jstPlug.position.set(
		packX - w / 2 + 0.011,
		floorTopY + 0.029,
		frontEndZ + 0.005
	)
	pack.add(jstPlug)

	return pack
}

export function buildDrawer(): { group: Group; slide: Group } {
	const group = new Group()
	const slide = new Group()
	group.add(slide)

	const trayMat = paintedSteel('#1b1d22', 0.56)
	const railMat = paintedSteel('#1e2026', 0.52)
	const runnerZincMat = steel('#787e88', 0.36)

	const floorBottomY = -U / 2 + 0.0015
	const floorTopY = floorBottomY + SHEET_T

	// Fixed outer CFD60-A rail C-channels + rear spacer brackets reaching -RACK_D
	group.add(buildFixedRailsAndSpacers(railMat))

	// Sliding Linkbasic CFD60-A vented pan tray (428 × 350 mm, handle-less front)
	slide.add(buildCfd60Tray(floorBottomY, trayMat))

	// Telescopic inner ball-bearing runners riding out with the tray
	for (const side of [-1, 1]) {
		const runner = box(0.0042, 0.018, TRAY_D - 0.008, runnerZincMat)
		runner.position.set(
			side * (TRAY_W / 2 + 0.0025),
			floorBottomY + 0.012,
			-TRAY_D / 2
		)
		slide.add(runner)
	}

	// SkyRC iMAX B6 balance charger positioned at the front-left corner of the shelf
	const b6X = -TRAY_W / 2 + 0.014 + 0.133 / 2
	const b6Z = -0.016 - 0.087 / 2
	slide.add(buildImaxB6(b6X, floorTopY, b6Z))

	// Two HRB 5000mAh 14.8v 50C 4S LiPo packs positioned in the back-right corner of the shelf
	const backRightZ = -TRAY_D + 0.014 + 0.148 / 2
	slide.add(
		buildHrbLipoPack(TRAY_W / 2 - 0.012 - 0.046 / 2, floorTopY, backRightZ)
	)
	slide.add(
		buildHrbLipoPack(TRAY_W / 2 - 0.08 - 0.046 / 2, floorTopY, backRightZ)
	)

	group.position.set(0, slotY(13) + U / 2, 0.0206)
	tag(group, 'lipo-drawer')
	shadows(group)
	return { group, slide }
}
