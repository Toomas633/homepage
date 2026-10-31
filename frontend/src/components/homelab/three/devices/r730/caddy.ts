import {
	BoxGeometry,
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
	Shape,
	SRGBColorSpace,
	TorusGeometry,
} from 'three'
import { led as ledMaterial, plastic, steel } from '../../materials'

function drawSsdCasingBackground(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number
): void {
	// Brushed satin silver-aluminium 2.5" SSD casing background (Pasted Image 3)
	ctx.fillStyle = '#cfd4dc'
	ctx.fillRect(0, 0, w, h)
	for (let i = 0; i < 240; i++) {
		const y = (i * 13) % h
		ctx.fillStyle =
			i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(30,34,42,0.04)'
		ctx.fillRect(0, y, w, 1)
	}
}

function drawSsdLabelShape(ctx: CanvasRenderingContext2D, h: number): void {
	ctx.save()
	ctx.beginPath()
	ctx.moveTo(22, 18)
	ctx.lineTo(356, 18)
	ctx.quadraticCurveTo(426, 192, 336, h - 18)
	ctx.lineTo(22, h - 18)
	ctx.closePath()
	ctx.fillStyle = '#f2f4f7'
	ctx.fill()
	ctx.strokeStyle = '#6c727d'
	ctx.lineWidth = 3
	ctx.stroke()
	ctx.clip()
}

function drawSsdBranding(ctx: CanvasRenderingContext2D): void {
	ctx.fillStyle = '#181a20'
	ctx.font = 'bold 28px Arial'
	ctx.textAlign = 'left'
	ctx.fillText('DELL', 206, 60)

	ctx.strokeStyle = '#23262e'
	ctx.lineWidth = 4
	ctx.beginPath()
	ctx.arc(252, 102, 26, 0, Math.PI * 2)
	ctx.stroke()
	ctx.lineWidth = 1.5
	ctx.beginPath()
	ctx.arc(252, 102, 19, 0, Math.PI * 2)
	ctx.stroke()
	ctx.font = 'bold 8px Arial'
	ctx.textAlign = 'center'
	ctx.fillText('ENTERPRISE', 252, 100)
	ctx.fillText('CERTIFIED', 252, 110)

	ctx.textAlign = 'left'
	ctx.strokeRect(300, 36, 52, 24)
	ctx.font = 'bold 11px Arial'
	ctx.fillText('SATA', 309, 52)
	ctx.font = 'bold 13px Arial'
	ctx.fillText('1.92TB SSD', 278, 82)
}

function drawSsdQrCode(ctx: CanvasRenderingContext2D): void {
	ctx.fillStyle = '#181a20'
	for (let r = 0; r < 9; r++) {
		for (let c = 0; c < 9; c++) {
			if ((r * 3 + c * 5) % 2 === 0 || r === 0 || c === 0 || r === 8) {
				ctx.fillRect(38 + c * 5, 52 + r * 5, 4, 4)
			}
		}
	}
}

function drawSsdBarcodes(ctx: CanvasRenderingContext2D): void {
	for (const [by, bw] of [
		[116, 172],
		[154, 156],
		[192, 142],
	]) {
		for (let bx = 38; bx < 38 + bw; bx += 5) {
			const barW = (bx * 7) % 3 === 0 ? 3 : 1.5
			ctx.fillRect(bx, by, barW, 18)
		}
		ctx.fillStyle = '#3a3f48'
		ctx.fillRect(38, by + 21, bw * 0.72, 4)
		ctx.fillStyle = '#181a20'
	}
}

function drawSsdRegulatoryMarks(ctx: CanvasRenderingContext2D): void {
	ctx.font = 'bold 22px Arial'
	ctx.fillText('CE', 168, 326)
	ctx.strokeRect(98, 286, 42, 22)
	ctx.font = 'bold 12px Arial'
	ctx.fillText('VCI', 108, 302)
	ctx.beginPath()
	ctx.arc(248, 316, 14, 0, Math.PI * 2)
	ctx.stroke()
	ctx.fillText('20', 241, 320)
}

function dellEnterpriseSsdTexture(): CanvasTexture {
	const w = 512
	const h = 384
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		drawSsdCasingBackground(ctx, w, h)
		drawSsdLabelShape(ctx, h)
		drawSsdBranding(ctx)
		drawSsdQrCode(ctx)
		ctx.font = 'bold 11px Arial'
		ctx.fillText('Made in China   DP/N 08FKXC', 92, 62)
		ctx.fillText('+5V  1.4A', 302, 168)
		drawSsdBarcodes(ctx)
		drawSsdRegulatoryMarks(ctx)
		ctx.restore()
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function drawFrontHoneycomb(ctx: CanvasRenderingContext2D, w: number): void {
	const r = 7.5
	const dx = r * 1.85
	const dy = r * 1.62

	ctx.fillStyle = '#121419'
	for (let row = 0; row < 10; row++) {
		const cy = 56 + row * dy
		const xShift = (row % 2) * (dx / 2)
		for (let col = 0; col < 4; col++) {
			const cx = 18 + col * dx + xShift
			if (cx <= w - 14) drawHexagon(ctx, cx, cy, r * 0.76)
		}
	}
}

function drawHexagon(
	ctx: CanvasRenderingContext2D,
	cx: number,
	cy: number,
	r: number
): void {
	ctx.beginPath()
	for (let k = 0; k < 6; k++) {
		const angle = (Math.PI / 3) * k
		const px = cx + Math.cos(angle) * r
		const py = cy + Math.sin(angle) * r
		if (k === 0) ctx.moveTo(px, py)
		else ctx.lineTo(px, py)
	}
	ctx.closePath()
	ctx.fill()
}

function drawFrontHoneycombScrews(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number
): void {
	for (const sy of [32, h - 32]) {
		ctx.fillStyle = '#dfe4ec'
		ctx.beginPath()
		ctx.arc(w / 2, sy, 10, 0, Math.PI * 2)
		ctx.fill()
		ctx.strokeStyle = '#686e78'
		ctx.lineWidth = 2
		ctx.stroke()
	}
}

function frontHoneycombBridgeTexture(): CanvasTexture {
	const w = 96
	const h = 256
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#b8bec8'
		ctx.fillRect(0, 0, w, h)

		// Stamped hexagonal honeycomb EMI perforations across the middle of the bridge (Pasted Image 4!)
		drawFrontHoneycomb(ctx, w)

		// Two silver pan-head screws flanking the honeycomb region (Pasted Image 4)
		drawFrontHoneycombScrews(ctx, w, h)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function caddyCapacityStickerTexture(): CanvasTexture {
	const w = 64
	const h = 128
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Authentic Dell 2-tone drive capacity label: white half 'SAS' + black half '1.92TB SSD'
		ctx.fillStyle = '#eaedf2'
		ctx.fillRect(0, 0, w / 2, h)
		ctx.fillStyle = '#15171c'
		ctx.fillRect(w / 2, 0, w / 2, h)
		ctx.strokeStyle = '#707680'
		ctx.lineWidth = 2
		ctx.strokeRect(1, 1, w - 2, h - 2)

		ctx.save()
		ctx.translate(17, h / 2)
		ctx.rotate(-Math.PI / 2)
		ctx.fillStyle = '#181a20'
		ctx.font = 'bold 16px Arial'
		ctx.textAlign = 'center'
		ctx.fillText('SAS', 0, 4)
		ctx.restore()

		ctx.save()
		ctx.translate(47, h / 2)
		ctx.rotate(-Math.PI / 2)
		ctx.fillStyle = '#eef2f7'
		ctx.font = 'bold 13px Arial'
		ctx.textAlign = 'center'
		ctx.fillText('1.92TB SSD', 0, 4)
		ctx.restore()
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function innerRailQrStickerTexture(): CanvasTexture {
	const w = 128
	const h = 48
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#eef1f6'
		ctx.fillRect(0, 0, w, h)
		ctx.fillStyle = '#181a20'
		for (let r = 0; r < 6; r++) {
			for (let c = 0; c < 6; c++) {
				if ((r + c * 2) % 2 === 0 || r === 0 || c === 0) {
					ctx.fillRect(8 + c * 5, 8 + r * 5, 4, 4)
				}
			}
		}
		ctx.font = 'bold 10px Arial'
		ctx.fillText('CN-08FKXC', 44, 20)
		ctx.fillText('REV A00', 44, 35)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function topIconCapTexture(): CanvasTexture {
	const size = 64
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#16181e'
		ctx.fillRect(0, 0, size, size)
		// White drive cylinder / status silkscreen icon on top-right of black cap (Pasted Image 1 & 2)
		ctx.strokeStyle = '#dcdfe6'
		ctx.lineWidth = 3
		ctx.beginPath()
		ctx.ellipse(44, 22, 9, 5, 0, 0, Math.PI * 2)
		ctx.stroke()
		ctx.strokeRect(35, 22, 18, 16)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function createFourSlotHandleGeometry(
	trayW: number,
	grilleH: number
): ExtrudeGeometry {
	const w = trayW - 0.0014
	const hw = w / 2
	const shape = new Shape()
	shape.moveTo(-hw, 0)
	shape.lineTo(hw, 0)
	shape.lineTo(hw, grilleH)
	shape.lineTo(-hw, grilleH)
	shape.closePath()

	// 4 stacked rectangular open through-windows along the handle (Pasted Image 1, 2, 5, 6!)
	const padX = 0.0025
	const padY = 0.0024
	const barH = 0.0018
	const slotH = (grilleH - padY * 2 - barH * 3) / 4
	const slotHalfW = hw - padX

	for (let s = 0; s < 4; s++) {
		const y0 = padY + s * (slotH + barH)
		const y1 = y0 + slotH
		// Clockwise hole winding
		const hole = new Path()
		hole.moveTo(-slotHalfW, y1)
		hole.lineTo(slotHalfW, y1)
		hole.lineTo(slotHalfW, y0)
		hole.lineTo(-slotHalfW, y0)
		hole.closePath()
		shape.holes.push(hole)
	}

	return new ExtrudeGeometry(shape, {
		depth: 0.0028,
		bevelEnabled: true,
		bevelThickness: 0.0005,
		bevelSize: 0.0004,
		bevelSegments: 1,
	})
}

export interface R730CaddyResources {
	trayW: number
	trayH: number
	dieCastMat: MeshStandardMaterial
	emiChromeMat: MeshStandardMaterial
	blackCapMat: MeshStandardMaterial
	topIconMat: MeshStandardMaterial
	coralRingMat: MeshStandardMaterial
	gunmetalHandleMat: MeshStandardMaterial
	bridgeHoneycombMat: MeshStandardMaterial
	capacityStickerMat: MeshStandardMaterial
	railQrMat: MeshStandardMaterial
	ssdCaseMat: MeshStandardMaterial
	ssdLabelMat: MeshStandardMaterial
	ssdPcbMat: MeshStandardMaterial
	goldPinMat: MeshStandardMaterial
	lightPipeMat: MeshStandardMaterial
	handleGrilleGeo: ExtrudeGeometry
	railGeo: BoxGeometry
	railStepGeo: BoxGeometry
	screwGeo: CylinderGeometry
	ringGeo: TorusGeometry
	ssdBodyGeo: BoxGeometry
	ssdLabelGeo: PlaneGeometry
}

export function createR730CaddyResources(
	trayW: number,
	trayH: number
): R730CaddyResources {
	const gunmetalHandleMat = new MeshStandardMaterial({
		color: new Color('#5c5754'),
		metalness: 0.64,
		roughness: 0.33,
	})
	const emiChromeMat = new MeshStandardMaterial({
		color: new Color('#e4e8f0'),
		metalness: 0.88,
		roughness: 0.15,
	})
	const ssdCaseMat = new MeshStandardMaterial({
		color: new Color('#cfd4dc'),
		metalness: 0.65,
		roughness: 0.32,
	})
	const ssdLabelMat = new MeshStandardMaterial({
		map: dellEnterpriseSsdTexture(),
		metalness: 0.18,
		roughness: 0.44,
	})
	const bridgeHoneycombMat = new MeshStandardMaterial({
		map: frontHoneycombBridgeTexture(),
		metalness: 0.52,
		roughness: 0.38,
	})
	const capacityStickerMat = new MeshStandardMaterial({
		map: caddyCapacityStickerTexture(),
		roughness: 0.48,
		metalness: 0.08,
	})
	const railQrMat = new MeshStandardMaterial({
		map: innerRailQrStickerTexture(),
		roughness: 0.52,
	})
	const topIconMat = new MeshStandardMaterial({
		map: topIconCapTexture(),
		roughness: 0.5,
	})

	const railLen = 0.104
	const leverTotalH = trayH - 0.0185
	const grilleH = leverTotalH - 0.0225 - 0.004

	return {
		trayW,
		trayH,
		dieCastMat: steel('#b2b8c2', 0.38),
		emiChromeMat,
		blackCapMat: plastic('#17191f', 0.48),
		topIconMat,
		coralRingMat: plastic('#dc4c28', 0.4),
		gunmetalHandleMat,
		bridgeHoneycombMat,
		capacityStickerMat,
		railQrMat,
		ssdCaseMat,
		ssdLabelMat,
		ssdPcbMat: plastic('#164624', 0.6),
		goldPinMat: steel('#d4af37', 0.28),
		lightPipeMat: plastic('#cfd8e6', 0.25),
		handleGrilleGeo: createFourSlotHandleGeometry(trayW, grilleH),
		railGeo: new BoxGeometry(trayW - 0.0022, 0.0036, railLen),
		railStepGeo: new BoxGeometry(0.0032, 0.0022, railLen - 0.006),
		screwGeo: new CylinderGeometry(0.0022, 0.0022, 0.0012, 12),
		ringGeo: new TorusGeometry(0.0025, 0.0006, 8, 20),
		ssdBodyGeo: new BoxGeometry(0.007, 0.0668, 0.098),
		ssdLabelGeo: new PlaneGeometry(0.095, 0.064),
	}
}

function buildMountedEnterpriseSsd(res: R730CaddyResources): Group {
	const ssd = new Group()
	ssd.name = 'r730-ssd'
	const ssdZ = -0.054

	// 1:1 2.5" 7mm SFF Enterprise SSD brushed-aluminium housing sitting flush near the +X face of the open U-frame rails (Pasted Image 3!)
	const casing = new Mesh(res.ssdBodyGeo, res.ssdCaseMat)
	casing.position.set(0.0018, 0, ssdZ)
	ssd.add(casing)

	// Curved Dell Enterprise 800GB SSD top label facing +X (toward camera orbit!)
	const labelMesh = new Mesh(res.ssdLabelGeo, res.ssdLabelMat)
	labelMesh.rotation.y = Math.PI / 2
	labelMesh.position.set(0.0055, 0, ssdZ)
	ssd.add(labelMesh)

	// Subtle green internal SSD controller PCB edge + rear 22-pin SATA/SAS gold-finger connector
	const pcbRim = new Mesh(new BoxGeometry(0.0012, 0.064, 0.096), res.ssdPcbMat)
	pcbRim.position.set(-0.0018, 0, ssdZ)
	ssd.add(pcbRim)

	const sataPlug = new Mesh(
		new BoxGeometry(0.0042, 0.036, 0.005),
		res.blackCapMat
	)
	sataPlug.position.set(-0.001, -0.006, ssdZ - 0.05)
	ssd.add(sataPlug)

	const sataGoldPins = new Mesh(
		new BoxGeometry(0.0012, 0.031, 0.0035),
		res.goldPinMat
	)
	sataGoldPins.position.set(0.0008, -0.006, ssdZ - 0.051)
	ssd.add(sataGoldPins)

	// Keep the internal 2.5" SSD casing and white Dell label crisp and untinted when R730 is selected
	ssd.traverse((obj) => {
		if ((obj as Mesh).isMesh) {
			obj.userData.skipHighlight = true
		}
	})

	return ssd
}

/**
 * Builds one complete Dell 13G (`08FKXC`) 2.5" SFF hot-swap caddy + mounted 2.5" Enterprise SSD
 * matching all 6 reference photos (open U-frame die-cast side rails w/ 4 mounting screws & QR label,
 * front hexagonal-honeycomb cross-bridge, 5-tabbed chrome EMI spring strip, top dual light-pipes +
 * coral-ring release button, and bottom-hinged dark titanium-bronze 4-window swing-out handle).
 */
export function buildR730SffCaddy(
	index: number,
	res: R730CaddyResources
): Group {
	const { trayW, trayH } = res
	const tray = new Group()
	const railLen = 0.104
	const railZ = -railLen / 2

	// --- 1. Open U-Frame Die-Cast Alloy Upper (+Y) & Lower (-Y) Carrier Rails + 4 SSD Mounting Screws (Pasted Image 1, 3, 4, 5) ---
	for (const sy of [-1, 1] as const) {
		const railY = sy * (trayH / 2 - 0.0018)
		const rail = new Mesh(res.railGeo, res.dieCastMat)
		rail.position.set(0, railY, railZ)
		tray.add(rail)

		// Stepped inner L-channel lip cradling the 2.5" SSD
		const stepLip = new Mesh(res.railStepGeo, res.dieCastMat)
		stepLip.position.set(0.0042, railY - sy * 0.002, railZ - 0.002)
		tray.add(stepLip)

		// Stamped stainless EMI spring leaf along the outer rail side (Pasted Image 1 & 5)
		const railSpring = new Mesh(
			new BoxGeometry(0.004, 0.0012, 0.018),
			res.emiChromeMat
		)
		railSpring.position.set(0.002, railY + sy * 0.0016, -0.036)
		tray.add(railSpring)

		// Two silver countersunk Phillips SSD mounting screws per rail (Pasted Image 1 & 3)
		for (const sz of [-0.024, -0.082]) {
			const screw = new Mesh(res.screwGeo, res.emiChromeMat)
			screw.position.set(-0.001, railY + sy * 0.0019, sz)
			tray.add(screw)
		}
	}

	// Clear acrylic light-pipe channel along the lower rail + white CN-08FKXC QR sticker on upper rail (Pasted Image 1 & 4)
	const lightPipe = new Mesh(
		new BoxGeometry(0.0016, 0.0014, railLen - 0.008),
		res.lightPipeMat
	)
	lightPipe.position.set(-trayW / 2 + 0.0022, -trayH / 2 + 0.0038, railZ)
	tray.add(lightPipe)

	const qrSticker = new Mesh(new PlaneGeometry(0.024, 0.003), res.railQrMat)
	qrSticker.rotation.y = Math.PI / 2
	qrSticker.position.set(trayW / 2 - 0.001, trayH / 2 - 0.0018, -0.056)
	tray.add(qrSticker)

	// --- 2. Front Stamped Hexagonal-Honeycomb Cross-Bridge (revealed when handle swings open — Pasted Image 4!) ---
	const bridgeH = trayH - 0.008
	const frontBridge = new Mesh(
		new BoxGeometry(trayW - 0.0026, bridgeH, 0.0032),
		res.bridgeHoneycombMat
	)
	frontBridge.position.set(0, 0, -0.0012)
	tray.add(frontBridge)

	// --- 3. 5-Tabbed Chrome Castellated EMI Grounding Spring Strip on matte-black backing along +X right front edge (Pasted Image 1–6!) ---
	const emiSpanH = 0.044
	const emiStartY = -0.018
	const emiBacking = new Mesh(
		new BoxGeometry(0.0038, emiSpanH + 0.002, 0.0075),
		res.blackCapMat
	)
	emiBacking.position.set(trayW / 2 - 0.0022, emiStartY + emiSpanH / 2, 0.001)
	tray.add(emiBacking)

	const tabPitch = emiSpanH / 5
	for (let t = 0; t < 5; t++) {
		const ty = emiStartY + tabPitch * (t + 0.5)
		const fingerSide = new Mesh(
			new BoxGeometry(0.001, tabPitch - 0.0018, 0.0072),
			res.emiChromeMat
		)
		fingerSide.position.set(trayW / 2 - 0.0004, ty, 0.0014)
		tray.add(fingerSide)

		const fingerFront = new Mesh(
			new BoxGeometry(0.0042, tabPitch - 0.0018, 0.0012),
			res.emiChromeMat
		)
		fingerFront.position.set(trayW / 2 - 0.0023, ty, 0.0048)
		tray.add(fingerFront)
	}

	// --- 4. Top Matte-Black LED Light-Pipe Cap & Coral-Ring Release Button (Pasted Image 1, 2, 6!) ---
	const headerH = 0.0175
	const headerCy = trayH / 2 - headerH / 2
	const headerBox = new Mesh(
		new BoxGeometry(trayW - 0.001, headerH, 0.0062),
		res.blackCapMat
	)
	headerBox.position.set(0, headerCy, 0.0022)
	tray.add(headerBox)

	const iconPlane = new Mesh(
		new PlaneGeometry(trayW - 0.0014, 0.0058),
		res.topIconMat
	)
	iconPlane.position.set(0, trayH / 2 - 0.0032, 0.0055)
	tray.add(iconPlane)

	// Two vertical rectangular drive status & activity LED windows on -X top-left (Pasted Image 1, 2, 6!)
	const onlineColor = index === 5 || index === 11 ? '#72f242' : '#2ee048'
	for (const [dy, col] of [
		[-0.0022, onlineColor],
		[-0.0046, '#28bd3e'],
	] as const) {
		const ledWin = new Mesh(
			new BoxGeometry(0.0028, 0.0015, 0.0012),
			ledMaterial(col)
		)
		ledWin.position.set(-trayW / 2 + 0.0032, trayH / 2 + dy, 0.0056)
		tray.add(ledWin)
	}

	// Recessed square black release button + vivid coral/red-orange ring (Pasted Image 1, 2, 6!)
	const btnY = trayH / 2 - 0.0112
	const releaseBtn = new Mesh(
		new BoxGeometry(0.0102, 0.0092, 0.0024),
		plastic('#22252d', 0.45)
	)
	releaseBtn.position.set(-0.0008, btnY, 0.0052)
	tray.add(releaseBtn)

	const btnRing = new Mesh(res.ringGeo, res.coralRingMat)
	btnRing.position.set(-0.0008, btnY, 0.0065)
	tray.add(btnRing)

	// --- 5. Bottom-Hinged Dark Titanium-Bronze Swing-Out Handle w/ 4 Open Rectangular Windows & SAS/800GB Sticker (Pasted Image 1, 2, 5, 6!) ---
	const handle = new Group()
	const leverTotalH = trayH - 0.0185
	const gripH = 0.0225
	const grilleH = leverTotalH - gripH - 0.004

	// Lower proud solid grip block (stepped forward in +Z) + 2-tone SAS / 800GB SSD sticker
	const gripBlock = new Mesh(
		new BoxGeometry(trayW - 0.0012, gripH, 0.0044),
		res.gunmetalHandleMat
	)
	gripBlock.position.set(0, gripH / 2, 0.003)
	handle.add(gripBlock)

	const capSticker = new Mesh(
		new PlaneGeometry(0.0082, gripH - 0.0035),
		res.capacityStickerMat
	)
	capSticker.position.set(-trayW / 2 + 0.0052, gripH / 2, 0.0054)
	handle.add(capSticker)

	// Stepped 4-window open rectangular grille section (`ExtrudeGeometry` with 4 genuine rectangular through-holes!)
	const grilleMesh = new Mesh(res.handleGrilleGeo, res.gunmetalHandleMat)
	grilleMesh.position.set(0, gripH, 0.0012)
	handle.add(grilleMesh)

	// Top latch lip + inner black latch catch + bottom cam lock tooth (Pasted Image 4, 5, 6)
	const topLip = new Mesh(
		new BoxGeometry(trayW - 0.0016, 0.0038, 0.0038),
		res.gunmetalHandleMat
	)
	topLip.position.set(0, gripH + grilleH + 0.0018, 0.0025)
	handle.add(topLip)

	const innerCatch = new Mesh(
		new BoxGeometry(0.006, 0.004, 0.0045),
		res.blackCapMat
	)
	innerCatch.position.set(0, gripH + grilleH, -0.001)
	handle.add(innerCatch)

	const camDog = new Mesh(
		new BoxGeometry(0.005, 0.0035, 0.0055),
		res.blackCapMat
	)
	camDog.position.set(0, -0.001, -0.001)
	handle.add(camDog)

	handle.position.set(0, -trayH / 2 + 0.001, 0.0012)
	tray.add(handle)
	tray.userData.handle = handle

	// --- 6. Mounted 2.5" Enterprise 7mm SFF SSD inside the open U-frame caddy (Pasted Image 3!) ---
	tray.add(buildMountedEnterpriseSsd(res))

	return tray
}
