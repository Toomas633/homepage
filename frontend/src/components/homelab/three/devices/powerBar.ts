import {
	CanvasTexture,
	Color,
	CylinderGeometry,
	ExtrudeGeometry,
	Group,
	LinearMipmapLinearFilter,
	Mesh,
	MeshStandardMaterial,
	PlaneGeometry,
	Shape,
	SRGBColorSpace,
	TorusGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { brushedTexture, paintedSteel, plastic, steel } from '../materials'
import { slotY, U } from '../rack'
import { tag, shadows, box, slottedRackEar } from './shared'

/* ------------------------------------------------------------------ */
/* Infitronic INSV1001 19" 1U Rack Power Distribution Unit, slot 15   */
/* Black anodized extruded aluminium housing with cyan-blue plastic   */
/* end-cap collars on left & right, slotted black steel rack ears,    */
/* cyan INFITRONIC infinity logo on front-left, dark grey spec label  */
/* along the grooved top face, illuminated blue 2-pole rocker switch  */
/* (vertical, | over O) on front-right, and 8 Schuko rear outlets.    */
/* ------------------------------------------------------------------ */

const COLLAR_BLUE = '#38a6df'
const LOGO_CYAN = '#56c0f0'
const ROCKER_BLUE_BASE = '#085ca3'

function drawInfinityRibbon(
	ctx: CanvasRenderingContext2D,
	cx: number,
	cy: number,
	rx: number,
	ry: number,
	color: string,
	cutoutBg?: string
) {
	ctx.save()
	ctx.translate(cx, cy)
	ctx.strokeStyle = color
	ctx.lineCap = 'round'
	ctx.lineJoin = 'round'

	// Under-passing figure-eight strand (bottom-left to top-right)
	ctx.lineWidth = ry * 0.24
	ctx.beginPath()
	ctx.moveTo(-rx * 0.28, ry * 0.34)
	ctx.bezierCurveTo(
		-rx * 0.62,
		ry * 0.98,
		-rx * 1.06,
		ry * 0.72,
		-rx,
		-0.04 * ry
	)
	ctx.bezierCurveTo(
		-rx * 0.94,
		-ry * 0.86,
		-rx * 0.42,
		-ry * 0.94,
		0,
		-ry * 0.08
	)
	ctx.bezierCurveTo(rx * 0.42, ry * 0.78, rx * 0.94, ry * 0.86, rx, 0.04 * ry)
	ctx.bezierCurveTo(
		rx * 1.06,
		-ry * 0.72,
		rx * 0.62,
		-ry * 0.98,
		rx * 0.24,
		-ry * 0.32
	)
	ctx.stroke()

	// Thin secondary outer crescent ribbons on upper-left and lower-right lobes
	ctx.lineWidth = ry * 0.13
	ctx.beginPath()
	ctx.moveTo(-rx * 0.98, -ry * 0.16)
	ctx.bezierCurveTo(
		-rx * 0.92,
		-ry * 1.18,
		-rx * 0.26,
		-ry * 1.14,
		rx * 0.12,
		-ry * 0.26
	)
	ctx.stroke()

	ctx.beginPath()
	ctx.moveTo(rx * 0.98, ry * 0.16)
	ctx.bezierCurveTo(
		rx * 0.92,
		ry * 1.18,
		rx * 0.26,
		ry * 1.14,
		-rx * 0.12,
		ry * 0.26
	)
	ctx.stroke()

	// Optional dark gap at central crossover so over-passing ribbon reads cleanly
	if (cutoutBg) {
		ctx.strokeStyle = cutoutBg
		ctx.lineWidth = ry * 0.42
		ctx.beginPath()
		ctx.moveTo(-rx * 0.26, -ry * 0.36)
		ctx.lineTo(rx * 0.26, ry * 0.36)
		ctx.stroke()
	}

	// Over-passing bold diagonal ribbon sweep (top-left through centre to bottom-right)
	ctx.strokeStyle = color
	ctx.lineWidth = ry * 0.28
	ctx.beginPath()
	ctx.moveTo(-rx * 0.74, -ry * 0.56)
	ctx.bezierCurveTo(-rx * 0.44, -ry * 0.78, -rx * 0.18, -ry * 0.38, 0, 0)
	ctx.bezierCurveTo(
		rx * 0.18,
		ry * 0.38,
		rx * 0.44,
		ry * 0.78,
		rx * 0.74,
		ry * 0.56
	)
	ctx.stroke()

	ctx.restore()
}

function infitronicLogoTexture(): CanvasTexture {
	const w = 512
	const h = 384
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.clearRect(0, 0, w, h)
		drawInfinityRibbon(ctx, 242, 146, 174, 76, LOGO_CYAN, '#1a1c21')

		// Registered trademark (R) symbol at upper-right of the infinity mark
		ctx.strokeStyle = LOGO_CYAN
		ctx.fillStyle = LOGO_CYAN
		ctx.lineWidth = 4.5
		ctx.beginPath()
		ctx.arc(444, 62, 23, 0, Math.PI * 2)
		ctx.stroke()
		ctx.font = 'bold 27px Arial'
		ctx.textAlign = 'center'
		ctx.textBaseline = 'middle'
		ctx.fillText('R', 444, 63)

		// Bold INFITRONIC wordmark spanning full width beneath the infinity mark
		const wordY = 316
		ctx.fillStyle = LOGO_CYAN
		ctx.font = 'bold 58px Arial'
		ctx.textBaseline = 'middle'
		const leftChars = ['I', 'N', 'F', 'I', 'T', 'R']
		const leftXs = [46, 86, 132, 172, 212, 260]
		for (let i = 0; i < leftChars.length; i++) {
			ctx.fillText(leftChars[i], leftXs[i], wordY)
		}

		// Power-symbol 'O' between R and N
		const ox = 316
		const oy = wordY - 1
		const or = 21
		ctx.strokeStyle = LOGO_CYAN
		ctx.lineWidth = 8.5
		ctx.lineCap = 'round'
		ctx.beginPath()
		ctx.arc(ox, oy, or, -Math.PI * 0.3, Math.PI * 1.3)
		ctx.stroke()
		ctx.beginPath()
		ctx.moveTo(ox, oy - or - 5)
		ctx.lineTo(ox, oy + 2)
		ctx.stroke()

		const rightChars = ['N', 'I', 'C']
		const rightXs = [370, 412, 452]
		for (let i = 0; i < rightChars.length; i++) {
			ctx.fillText(rightChars[i], rightXs[i], wordY)
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function topSpecStickerTexture(): CanvasTexture {
	const w = 2048
	const h = 224
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Dark charcoal-grey sticker base with subtle border
		ctx.fillStyle = '#2b2e34'
		ctx.fillRect(0, 0, w, h)
		ctx.strokeStyle = 'rgba(255,255,255,0.14)'
		ctx.lineWidth = 3
		ctx.strokeRect(2, 2, w - 4, h - 4)

		// Left column: white Infitronic mark + INSV1001 + rating specs
		drawInfinityRibbon(ctx, 118, 76, 62, 26, '#eef1f5')
		ctx.fillStyle = '#eef1f5'
		ctx.font = 'bold 20px Arial'
		ctx.textAlign = 'center'
		ctx.fillText('INFITRONIC', 118, 134)

		ctx.textAlign = 'left'
		ctx.font = 'bold 58px Arial'
		ctx.fillText('INSV1001', 214, 96)

		ctx.font = 'bold 26px Arial'
		ctx.fillText('19" 1U RACK POWER DISTRIBUTION UNIT', 508, 56)
		ctx.font = 'bold 21px Arial'
		ctx.fillStyle = '#dcdfe5'
		ctx.fillText('8X SCHUKO REAR OUTLETS + 1X DOUBLE SWITCH', 508, 88)
		ctx.fillText('Rated: 250V~ 50/60Hz / Max. 16A / 3680W', 508, 118)

		ctx.fillStyle = '#bfc4cc'
		ctx.font = '18px Arial'
		ctx.fillText(
			'Infitronic GmbH • Otto-Hahn-Strasse 20 • 61381 Friedrichsdorf • Germany • www.infitronic.de',
			48,
			188
		)

		// Middle column: German safety notice + warning box
		const midX = 1090
		ctx.fillStyle = '#eef1f5'
		ctx.font = 'bold 20px Arial'
		ctx.fillText('SICHERHEITSHINWEISE:', midX, 46)
		ctx.fillStyle = '#cfd3da'
		ctx.font = '17px Arial'
		ctx.fillText('• Gehäuse nicht öffnen', midX, 72)
		ctx.fillText('• Nur in trockenen Innenräumen verwenden', midX, 95)
		ctx.fillText('• Nicht hintereinander stecken', midX, 118)

		ctx.strokeStyle = '#dcdfe5'
		ctx.lineWidth = 2.5
		ctx.strokeRect(midX, 136, 360, 58)
		ctx.font = 'bold 28px Arial'
		ctx.fillStyle = '#eef1f5'
		ctx.fillText('▲', midX + 10, 174)
		ctx.fillText('▲', midX + 324, 174)
		ctx.font = '16px Arial'
		ctx.fillText('Spannungsfrei nur bei gezogenem', midX + 44, 160)
		ctx.fillText('Netzstecker!', midX + 44, 182)

		// Right column: English safety advice + CE & WEEE + origin
		const rightX = 1510
		ctx.fillStyle = '#eef1f5'
		ctx.font = 'bold 20px Arial'
		ctx.fillText('SAFETY ADVICE:', rightX, 46)
		ctx.fillStyle = '#cfd3da'
		ctx.font = '17px Arial'
		ctx.fillText('• Do not open housing', rightX, 72)
		ctx.fillText('• For dry indoor use only', rightX, 95)
		ctx.fillText('• Do not connect in series', rightX, 118)
		ctx.fillText('• Note max power connected', rightX, 141)

		// CE & WEEE markings
		ctx.fillStyle = '#eef1f5'
		ctx.font = 'bold 44px Arial'
		ctx.fillText('CE', 1858, 128)
		ctx.strokeStyle = '#eef1f5'
		ctx.lineWidth = 3
		ctx.strokeRect(1948, 92, 30, 38)
		ctx.beginPath()
		ctx.moveTo(1940, 86)
		ctx.lineTo(1986, 136)
		ctx.moveTo(1986, 86)
		ctx.lineTo(1940, 136)
		ctx.stroke()

		ctx.font = 'bold 18px Arial'
		ctx.fillText('DESIGNED IN GERMANY, MADE IN CHINA', rightX, 188)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function rockerFaceTexture(half: 'top' | 'bottom'): CanvasTexture {
	const w = 192
	const h = 192
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Deep translucent cerulean plastic gradient with darker side ribs
		const horiz = ctx.createLinearGradient(0, 0, w, 0)
		horiz.addColorStop(0, '#043d70')
		horiz.addColorStop(0.14, '#0b68b5')
		horiz.addColorStop(0.5, half === 'top' ? '#0d70bf' : '#127ed0')
		horiz.addColorStop(0.86, '#0b68b5')
		horiz.addColorStop(1, '#043d70')
		ctx.fillStyle = horiz
		ctx.fillRect(0, 0, w, h)

		// Subtle translucent vertical ribs along left border (visible in product photo)
		ctx.fillStyle = 'rgba(3, 32, 62, 0.38)'
		ctx.fillRect(10, 0, 8, h)
		ctx.fillRect(w - 18, 0, 8, h)

		// Crease shading where upper and lower rocker halves meet
		const creaseGrad =
			half === 'top'
				? ctx.createLinearGradient(0, h - 26, 0, h)
				: ctx.createLinearGradient(0, 0, 0, 26)
		if (half === 'top') {
			creaseGrad.addColorStop(0, 'rgba(0,0,0,0)')
			creaseGrad.addColorStop(1, 'rgba(2, 24, 48, 0.55)')
			ctx.fillStyle = creaseGrad
			ctx.fillRect(0, h - 26, w, 26)
		} else {
			creaseGrad.addColorStop(0, 'rgba(2, 24, 48, 0.45)')
			creaseGrad.addColorStop(1, 'rgba(0,0,0,0)')
			ctx.fillStyle = creaseGrad
			ctx.fillRect(0, 0, w, 26)
			// Subtle highlight along proud lower edge
			ctx.fillStyle = 'rgba(130, 210, 255, 0.28)'
			ctx.fillRect(14, h - 10, w - 28, 6)
		}

		// Crisp white IEC markings: '|' on upper half, 'O' on lower half
		ctx.strokeStyle = '#eef5fb'
		ctx.lineWidth = 14
		ctx.lineCap = 'round'
		if (half === 'top') {
			ctx.beginPath()
			ctx.moveTo(w / 2, 54)
			ctx.lineTo(w / 2, 134)
			ctx.stroke()
		} else {
			ctx.beginPath()
			ctx.arc(w / 2, 96, 36, 0, Math.PI * 2)
			ctx.stroke()
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function buildRackEar(
	side: -1 | 1,
	innerX: number,
	earH: number,
	earMat: MeshStandardMaterial
): Group {
	const earGroup = new Group()
	const flange = slottedRackEar(side, side * innerX, 0, earMat, {
		width: 0.03,
		height: earH,
		cornerRadius: 0.0045,
		slotHalfSpan: 0.0038,
		slotRadius: 0.0025,
		centerSlot: true,
		depth: 0.0024,
		bevel: true,
		curveSegments: 16,
	})
	earGroup.add(flange)

	// L-bracket side arm bolted along the end-cap side
	const arm = box(0.0022, earH - 0.001, 0.032, earMat)
	arm.position.set(side * (innerX + 0.0011), 0, -0.015)
	earGroup.add(arm)

	return earGroup
}

function buildEndCollar(
	side: -1 | 1,
	bodyW: number,
	bodyH: number,
	bodyD: number,
	bodyCenterZ: number
): Group {
	const collarGroup = new Group()
	const collarW = 0.006
	const collarMat = plastic(COLLAR_BLUE, 0.36)
	const collar = new Mesh(
		new RoundedBoxGeometry(collarW, bodyH + 0.001, bodyD + 0.001, 2, 0.0016),
		collarMat
	)
	const cx = side * (bodyW / 2 + collarW / 2)
	collar.position.set(cx, 0, bodyCenterZ)
	collarGroup.add(collar)

	// Dark recessed end-plate inside the blue collar perimeter
	const endPlate = box(
		0.0008,
		bodyH - 0.0055,
		bodyD - 0.0065,
		paintedSteel('#131519', 0.55)
	)
	endPlate.position.set(side * (bodyW / 2 + collarW - 0.0001), 0, bodyCenterZ)
	collarGroup.add(endPlate)

	return collarGroup
}

function buildRockerSwitch(switchX: number, frontZ: number): Group {
	const sw = new Group()
	const bezelW = 0.0255
	const bezelH = 0.036
	const bezelD = 0.0044
	const frameT = 0.0036
	const bezelOuterMat = plastic('#20232a', 0.42)
	const bezelWallMat = plastic('#0a0c0f', 0.52)

	// Deep jet-black recessed switch well backplate
	const wellBack = box(
		bezelW - frameT * 1.4,
		bezelH - frameT * 1.4,
		0.0012,
		plastic('#030406', 0.8)
	)
	wellBack.position.set(switchX, 0, frontZ + 0.0004)
	sw.add(wellBack)

	// Stepped outer flange base sitting proud on the front face
	const outerFlange = new Mesh(
		new RoundedBoxGeometry(bezelW + 0.0014, bezelH + 0.0014, 0.0016, 2, 0.0006),
		bezelOuterMat
	)
	outerFlange.position.set(switchX, 0, frontZ + 0.0008)
	sw.add(outerFlange)

	// 4 bezel walls enclosing the dark recessed well around the rocker
	for (const sy of [-1, 1]) {
		const hBar = box(bezelW, frameT, bezelD, bezelWallMat)
		hBar.position.set(
			switchX,
			sy * (bezelH / 2 - frameT / 2),
			frontZ + bezelD / 2
		)
		sw.add(hBar)
	}
	for (const sx of [-1, 1]) {
		const vBar = box(frameT, bezelH - frameT * 2, bezelD, bezelWallMat)
		vBar.position.set(
			switchX + sx * (bezelW / 2 - frameT / 2),
			0,
			frontZ + bezelD / 2
		)
		sw.add(vBar)
	}

	// Crisp front rim highlight frame around the bezel perimeter
	const rimT = 0.0009
	for (const sy of [-1, 1]) {
		const hRim = box(bezelW - 0.0008, rimT, 0.0006, bezelOuterMat)
		hRim.position.set(
			switchX,
			sy * (bezelH / 2 - rimT / 2 - 0.0004),
			frontZ + bezelD + 0.0002
		)
		sw.add(hRim)
	}
	for (const sx of [-1, 1]) {
		const vRim = box(rimT, bezelH - 0.0024, 0.0006, bezelOuterMat)
		vRim.position.set(
			switchX + sx * (bezelW / 2 - rimT / 2 - 0.0004),
			0,
			frontZ + bezelD + 0.0002
		)
		sw.add(vRim)
	}

	// Two-facet V-profile blue rocker body (top '|' pressed in, bottom 'O' angled out)
	const rockerW = 0.0144
	const halfH = 0.0122
	const zTop = 0.0028
	const zMid = 0.0031
	const zBot = 0.0078

	const profile = new Shape()
	profile.moveTo(0.0008, -halfH)
	profile.lineTo(zBot, -halfH)
	profile.lineTo(zMid, 0)
	profile.lineTo(zTop, halfH)
	profile.lineTo(0.0008, halfH)
	profile.closePath()

	const rockerGeo = new ExtrudeGeometry(profile, {
		depth: rockerW,
		bevelEnabled: false,
	})
	const rockerSideMat = new MeshStandardMaterial({
		color: new Color(ROCKER_BLUE_BASE),
		emissive: new Color('#053563'),
		emissiveIntensity: 0.28,
		roughness: 0.72,
		metalness: 0,
	})
	const rocker = new Mesh(rockerGeo, rockerSideMat)
	rocker.rotation.y = -Math.PI / 2
	rocker.position.set(switchX + rockerW / 2, 0, frontZ)
	sw.add(rocker)

	// Textured upper ('|') and lower ('O') facets flush with the 3D rocker wedge
	const topLen = Math.hypot(halfH, zMid - zTop)
	const topAngle = Math.atan2(zMid - zTop, halfH)
	const topFaceMat = new MeshStandardMaterial({
		map: rockerFaceTexture('top'),
		emissive: new Color('#07447a'),
		emissiveIntensity: 0.28,
		roughness: 0.75,
		metalness: 0,
		envMapIntensity: 0.15,
	})
	const topFace = new Mesh(new PlaneGeometry(rockerW, topLen), topFaceMat)
	topFace.rotation.x = -topAngle
	topFace.position.set(switchX, halfH / 2, frontZ + (zTop + zMid) / 2 + 0.0002)
	sw.add(topFace)

	const botLen = Math.hypot(halfH, zBot - zMid)
	const botAngle = Math.atan2(zBot - zMid, halfH)
	const botFaceMat = new MeshStandardMaterial({
		map: rockerFaceTexture('bottom'),
		emissive: new Color('#084d8a'),
		emissiveIntensity: 0.3,
		roughness: 0.75,
		metalness: 0,
		envMapIntensity: 0.15,
	})
	const botFace = new Mesh(new PlaneGeometry(rockerW, botLen), botFaceMat)
	botFace.rotation.x = -botAngle
	botFace.position.set(switchX, -halfH / 2, frontZ + (zMid + zBot) / 2 + 0.0002)
	sw.add(botFace)

	return sw
}

function buildRearOutletsAndCord(bodyW: number, rearZ: number): Group {
	const rear = new Group()
	const cupMat = plastic('#0b0b0d', 0.55)
	const rimMat = plastic('#141519', 0.48)
	const pinMat = plastic('#040405', 0.4)
	const clipMat = steel('#9aa0a8', 0.35)

	// 8 recessed 45-degree angled Schuko sockets across the rear face
	for (let i = 0; i < 8; i++) {
		const x = -bodyW / 2 + 0.038 + i * 0.0475
		const socket = new Group()
		socket.position.set(x, 0, rearZ)

		const cup = new Mesh(
			new CylinderGeometry(0.0148, 0.0148, 0.002, 24),
			cupMat
		)
		cup.rotation.x = Math.PI / 2
		cup.position.z = -0.0012
		socket.add(cup)

		const rim = new Mesh(new TorusGeometry(0.0155, 0.0022, 10, 24), rimMat)
		rim.position.z = -0.0022
		socket.add(rim)

		const contacts = new Group()
		contacts.rotation.z = Math.PI / 4
		for (const side of [-1, 1]) {
			const pin = new Mesh(
				new CylinderGeometry(0.002, 0.002, 0.0016, 10),
				pinMat
			)
			pin.rotation.x = Math.PI / 2
			pin.position.set(side * 0.0085, 0, -0.0022)
			contacts.add(pin)

			const clip = box(0.0038, 0.0014, 0.0026, clipMat)
			clip.position.set(0, side * 0.0126, -0.0026)
			contacts.add(clip)
		}
		socket.add(contacts)
		rear.add(socket)
	}

	// Rear-right strain-relief gland and 2 m power feed cable
	const cableX = bodyW / 2 - 0.018
	const gland = new Mesh(
		new CylinderGeometry(0.0058, 0.0074, 0.012, 16),
		plastic('#0a0a0c', 0.5)
	)
	gland.rotation.x = Math.PI / 2
	gland.position.set(cableX, 0, rearZ - 0.006)
	rear.add(gland)

	const cordMat = plastic('#121215', 0.45)
	const lead = new Mesh(new CylinderGeometry(0.0042, 0.0042, 0.05, 12), cordMat)
	lead.rotation.x = Math.PI / 2 + 0.35
	lead.position.set(cableX, -0.009, rearZ - 0.034)
	rear.add(lead)

	const leadBend = new Mesh(
		new TorusGeometry(0.012, 0.0042, 8, 12, Math.PI / 2),
		cordMat
	)
	leadBend.rotation.y = Math.PI / 2
	leadBend.position.set(cableX, -0.021, rearZ - 0.052)
	rear.add(leadBend)

	return rear
}

export function buildPowerBar(): Group {
	const group = new Group()

	const bodyW = 0.431
	const collarW = 0.006
	const bodyH = U - 0.003
	const bodyD = 0.0445
	const frontZ = 0.0062
	const rearZ = frontZ - bodyD
	const bodyCenterZ = (frontZ + rearZ) / 2

	// Matte-black anodized extruded aluminium body
	const aluTex = brushedTexture('#1a1c21', '#101216')
	aluTex.repeat.set(4, 1)
	const aluMat = new MeshStandardMaterial({
		map: aluTex,
		metalness: 0.45,
		roughness: 0.48,
	})
	const body = new Mesh(
		new RoundedBoxGeometry(bodyW, bodyH, bodyD, 3, 0.0014),
		aluMat
	)
	body.position.set(0, 0, bodyCenterZ)
	group.add(body)

	// Longitudinal extrusion ribs along the front and rear bands of the top face
	const grooveDarkMat = paintedSteel('#0f1115', 0.6)
	const ribHighlightMat = paintedSteel('#262930', 0.42)
	for (const bandSign of [-1, 1]) {
		const bandBaseZ = bandSign === 1 ? frontZ - 0.0048 : rearZ + 0.0048
		const trough = box(bodyW - 0.001, 0.0003, 0.0064, grooveDarkMat)
		trough.position.set(0, bodyH / 2 + 0.00005, bandBaseZ)
		group.add(trough)
		for (const offset of [-0.0022, 0, 0.0022]) {
			const rib = box(bodyW - 0.0006, 0.00055, 0.001, ribHighlightMat)
			rib.position.set(0, bodyH / 2 + 0.00025, bandBaseZ + offset)
			group.add(rib)
		}
	}

	// Subtle anodized front-top and front-bottom chamfer highlights
	const chamferMat = paintedSteel('#252830', 0.4)
	for (const sy of [-1, 1]) {
		const chamfer = box(bodyW - 0.0004, 0.0014, 0.0005, chamferMat)
		chamfer.rotation.x = -sy * (Math.PI / 4)
		chamfer.position.set(0, sy * (bodyH / 2 - 0.0005), frontZ - 0.0004)
		group.add(chamfer)
	}

	// Dark-grey specification label along the flat top channel
	const topLabelMat = new MeshStandardMaterial({
		map: topSpecStickerTexture(),
		roughness: 0.55,
		metalness: 0.04,
	})
	const topLabel = new Mesh(new PlaneGeometry(0.278, 0.0255), topLabelMat)
	topLabel.rotation.x = -Math.PI / 2
	topLabel.position.set(-0.008, bodyH / 2 + 0.00035, bodyCenterZ)
	group.add(topLabel)

	// Front-left cyan INFITRONIC infinity logo + wordmark
	const logoMat = new MeshStandardMaterial({
		map: infitronicLogoTexture(),
		transparent: true,
		roughness: 0.45,
		metalness: 0.05,
	})
	logoMat.userData.keepTransparent = true
	const logoMesh = new Mesh(new PlaneGeometry(0.041, 0.031), logoMat)
	logoMesh.position.set(-bodyW / 2 + 0.027, -0.001, frontZ + 0.00035)
	group.add(logoMesh)

	// Cyan-blue plastic end-cap collars on both ends of the extrusion
	for (const side of [-1, 1] as const) {
		group.add(buildEndCollar(side, bodyW, bodyH, bodyD, bodyCenterZ))
	}

	// Front-right illuminated blue 2-pole rocker switch in recessed black bezel
	const switchX = bodyW / 2 - 0.0305
	group.add(buildRockerSwitch(switchX, frontZ))

	// Rear 8x Schuko sockets and power feed cord
	group.add(buildRearOutletsAndCord(bodyW, rearZ))

	// Slotted black powder-coated steel 19" rack ears flush on the front rails
	const earMat = paintedSteel('#15171c', 0.5)
	const earInnerX = bodyW / 2 + collarW
	for (const side of [-1, 1] as const) {
		group.add(buildRackEar(side, earInnerX, bodyH, earMat))
	}

	// Mounted proud of the rack posts (front face z=0.0205)
	group.position.set(0, slotY(15) + U / 2, 0.021)
	tag(group, 'power-bar')
	shadows(group)
	return group
}
