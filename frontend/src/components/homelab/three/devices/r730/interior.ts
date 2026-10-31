import {
	CanvasTexture,
	CatmullRomCurve3,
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
	TubeGeometry,
	Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { plastic, steel } from '../../materials'
import { box } from '../shared'

function slottedDriveBayPlateTexture(): CanvasTexture {
	const w = 512
	const h = 192
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Stamped galvanized steel drive-bay floor/ceiling guide comb (matching Pasted Image 1 & 2!)
		ctx.fillStyle = '#adb3bd'
		ctx.fillRect(0, 0, w, h)

		const colW = w / 16
		for (let i = 0; i < 16; i++) {
			const cx = i * colW + colW / 2
			// Guide rib line between bays
			ctx.fillStyle = '#7e848e'
			ctx.fillRect(i * colW, 0, 2, h)

			// Front square cam-dog latch cutout + 4 longitudinal stamped airflow/rail slots per bay
			ctx.fillStyle = '#14161b'
			ctx.fillRect(cx - 8, h - 22, 16, 12)
			for (let r = 0; r < 4; r++) {
				ctx.fillRect(cx - 7, 16 + r * 36, 14, 22)
			}
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function drawMotherboardTraces(
	ctx: CanvasRenderingContext2D,
	size: number
): void {
	ctx.strokeStyle = 'rgba(58, 148, 82, 0.45)'
	ctx.lineWidth = 1.6
	for (let i = 0; i < 64; i++) {
		const x = 20 + ((i * 29) % (size - 40))
		ctx.beginPath()
		ctx.moveTo(x, 18)
		ctx.lineTo(x, size - 18)
		ctx.stroke()
	}
	ctx.strokeStyle = 'rgba(72, 164, 96, 0.32)'
	for (let j = 0; j < 36; j++) {
		const y = 24 + ((j * 41) % (size - 48))
		ctx.beginPath()
		ctx.moveTo(24, y)
		ctx.lineTo(size - 24, y)
		ctx.stroke()
	}
}

function drawMotherboardLabel(ctx: CanvasRenderingContext2D): void {
	ctx.fillStyle = '#edf1f7'
	ctx.fillRect(352, 576, 62, 30)
	ctx.fillStyle = '#15181f'
	for (let qy = 0; qy < 5; qy++) {
		for (let qx = 0; qx < 5; qx++) {
			if ((qx * 3 + qy) % 2 === 0 || qx === 0 || qy === 0) {
				ctx.fillRect(356 + qx * 4, 580 + qy * 4, 3, 3)
			}
		}
	}
	ctx.font = 'bold 7px monospace'
	ctx.fillText('CN-072T6D', 378, 588)
	ctx.fillText('072T6D', 378, 599)
}

function drawMotherboardSilkscreen(
	ctx: CanvasRenderingContext2D,
	size: number
): void {
	// White silkscreen keep-out outlines, socket frames, labels & gold mounting ground rings
	ctx.strokeStyle = 'rgba(228, 234, 242, 0.55)'
	ctx.lineWidth = 2
	ctx.strokeRect(184, 520, 210, 240)
	ctx.strokeRect(630, 520, 210, 240)

	ctx.fillStyle = 'rgba(235, 240, 246, 0.8)'
	ctx.font = 'bold 18px monospace'
	ctx.fillText('CPU1', 265, 510)
	ctx.fillText('CPU2', 710, 510)
	ctx.fillText('DELL P/N 0599V5  REV A00', 540, 980)
	ctx.font = 'bold 14px monospace'
	ctx.fillText('A1-A6', 32, 512)
	ctx.fillText('A7-B12', 456, 512)
	ctx.fillText('B1-B6', 896, 512)
	ctx.fillText('RISER3', 482, 240)
	ctx.fillText('RISER2', 782, 240)
	ctx.fillText('RISER1', 862, 240)
	ctx.fillText('PERC', 748, 430)
	ctx.fillText('iDRAC8', 862, 195)
	ctx.fillText('PCH C610', 835, 355)
	ctx.fillText('INT_USB', 404, 492)
	ctx.fillText('J_PS1', 274, 456)
	ctx.fillText('J_PS2', 112, 456)
	ctx.fillText('J_BP_SIG0', 62, 566)
	ctx.fillText('PWB 38Y6R REV A02', 298, 594)

	drawMotherboardLabel(ctx)

	// Dense SMD MLCC capacitor & resistor arrays across the board
	for (let i = 0; i < 160; i++) {
		const sx = 28 + ((i * 97) % (size - 56))
		const sy = 28 + ((i * 67) % (size - 56))
		let componentColor = '#161920'
		if (i % 3 === 0) componentColor = '#cfd4dc'
		if (i % 7 === 0) componentColor = '#d4af37'
		ctx.fillStyle = componentColor
		ctx.fillRect(sx, sy, i % 5 === 0 ? 10 : 5, i % 5 === 0 ? 8 : 4)
	}

	// 8 copper/gold chassis standoff mounting holes
	for (const [mx, my] of [
		[36, 42],
		[512, 42],
		[988, 42],
		[36, 490],
		[988, 490],
		[36, 980],
		[512, 980],
		[988, 980],
	]) {
		ctx.fillStyle = '#d4af37'
		ctx.beginPath()
		ctx.arc(mx, my, 10, 0, Math.PI * 2)
		ctx.fill()
		ctx.fillStyle = '#101216'
		ctx.beginPath()
		ctx.arc(mx, my, 5, 0, Math.PI * 2)
		ctx.fill()
	}
}

function motherboardPcbTexture(): CanvasTexture {
	const size = 1024
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#1b582a'
		ctx.fillRect(0, 0, size, size)
		drawMotherboardTraces(ctx, size)
		drawMotherboardSilkscreen(ctx, size)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function orangeFanImpellerTexture(): CanvasTexture {
	const size = 128
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#1d2026'
		ctx.fillRect(0, 0, size, size)
		ctx.fillStyle = '#090a0d'
		ctx.beginPath()
		ctx.arc(64, 64, 56, 0, Math.PI * 2)
		ctx.fill()

		ctx.strokeStyle = '#dc5818'
		ctx.lineWidth = 5
		ctx.beginPath()
		ctx.arc(64, 64, 52, 0, Math.PI * 2)
		ctx.stroke()

		ctx.fillStyle = '#d45216'
		for (let b = 0; b < 5; b++) {
			const a0 = (b * Math.PI * 2) / 5 + 0.25
			ctx.save()
			ctx.translate(64, 64)
			ctx.rotate(a0)
			ctx.beginPath()
			ctx.moveTo(12, -5)
			ctx.quadraticCurveTo(36, -18, 49, -6)
			ctx.quadraticCurveTo(38, 8, 14, 6)
			ctx.closePath()
			ctx.fill()
			ctx.restore()
		}

		ctx.fillStyle = '#e05c1a'
		ctx.beginPath()
		ctx.arc(64, 64, 18, 0, Math.PI * 2)
		ctx.fill()
		ctx.strokeStyle = '#181a20'
		ctx.lineWidth = 2
		ctx.stroke()
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	return texture
}

function fanTopCapTexture(): CanvasTexture {
	const w = 128
	const h = 96
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#252830'
		ctx.fillRect(0, 0, w, h)
		ctx.strokeStyle = '#15171c'
		ctx.lineWidth = 3
		ctx.strokeRect(2, 2, w - 4, h - 4)

		ctx.fillStyle = '#0c0e12'
		ctx.beginPath()
		ctx.arc(w - 14, h / 2, 16, Math.PI / 2, -Math.PI / 2, false)
		ctx.fill()
		ctx.beginPath()
		ctx.arc(12, h / 2, 16, -Math.PI / 2, Math.PI / 2, false)
		ctx.fill()

		ctx.strokeStyle = '#f06418'
		ctx.lineWidth = 6
		ctx.beginPath()
		ctx.arc(10, h / 2, 11, -Math.PI / 2, Math.PI / 2, false)
		ctx.stroke()

		ctx.fillStyle = '#14161b'
		ctx.beginPath()
		ctx.moveTo(w / 2, 22)
		ctx.lineTo(w / 2 + 13, 42)
		ctx.lineTo(w / 2 + 6, 42)
		ctx.lineTo(w / 2 + 6, 66)
		ctx.lineTo(w / 2 - 6, 66)
		ctx.lineTo(w / 2 - 6, 42)
		ctx.lineTo(w / 2 - 13, 42)
		ctx.closePath()
		ctx.fill()
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function ndcSfpPcbTexture(): CanvasTexture {
	const w = 256
	const h = 256
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Dell green rNDC PCB (`0C63DV` / `0FM487` — 2× 10GbE SFP+ + 2× 1GbE RJ45)
		ctx.fillStyle = '#185426'
		ctx.fillRect(0, 0, w, h)

		ctx.strokeStyle = 'rgba(72, 168, 96, 0.45)'
		ctx.lineWidth = 1.6
		for (let i = 0; i < 18; i++) {
			const px = 16 + i * 13
			ctx.beginPath()
			ctx.moveTo(px, 14)
			ctx.lineTo(px, h - 14)
			ctx.stroke()
		}

		// White Dell DP/N barcode label on front-left of rNDC PCB
		ctx.fillStyle = '#f0f3f8'
		ctx.fillRect(20, 178, 108, 48)
		ctx.fillStyle = '#161920'
		for (let x = 26; x < 118; x += 5) {
			ctx.fillRect(x, 184, x % 10 === 0 ? 3 : 1.5, 20)
		}
		ctx.font = 'bold 11px monospace'
		ctx.fillText('DP/N 0C63DV', 26, 218)

		ctx.fillStyle = 'rgba(232, 238, 246, 0.8)'
		ctx.font = 'bold 11px monospace'
		ctx.fillText('10GbE SFP+ / 1GbE', 132, 224)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	return texture
}

function percH330PcbTexture(): CanvasTexture {
	const w = 256
	const h = 192
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Compact cacheless Dell PERC H330 Mini Monolithic (`0GDJ3J`) green PCB
		ctx.fillStyle = '#175225'
		ctx.fillRect(0, 0, w, h)

		ctx.strokeStyle = 'rgba(76, 172, 100, 0.42)'
		ctx.lineWidth = 1.5
		for (let i = 0; i < 16; i++) {
			const y = 14 + i * 10.5
			ctx.beginPath()
			ctx.moveTo(12, y)
			ctx.lineTo(w - 12, y)
			ctx.stroke()
		}

		// Crisp white Dell CN-0GDJ3J QR/barcode sticker along rear edge of H330 Mini Mono
		ctx.fillStyle = '#f2f5fa'
		ctx.fillRect(108, 16, 128, 38)
		ctx.fillStyle = '#14171d'
		for (let bx = 114; bx < 228; bx += 5) {
			ctx.fillRect(bx, 21, bx % 10 === 0 ? 3 : 1.5, 16)
		}
		ctx.font = 'bold 10px monospace'
		ctx.fillText('CN-0GDJ3J H330', 114, 49)

		ctx.fillStyle = 'rgba(235, 240, 248, 0.85)'
		ctx.font = 'bold 12px monospace'
		ctx.fillText('PERC H330 MINI', 112, 174)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	return texture
}

function createNotchedHeatsinkCapGeometry(): ExtrudeGeometry {
	const hw = 0.036
	const hd = 0.022
	const notchW = 0.008
	const notchHalfD = 0.0042
	const s = new Shape()
	s.moveTo(-hw, -hd)
	s.lineTo(hw, -hd)
	s.lineTo(hw, -notchHalfD)
	s.lineTo(hw - notchW, -notchHalfD)
	s.absarc(hw - notchW, 0, notchHalfD, -Math.PI / 2, Math.PI / 2, true)
	s.lineTo(hw, notchHalfD)
	s.lineTo(hw, hd)
	s.lineTo(-hw, hd)
	s.lineTo(-hw, notchHalfD)
	s.lineTo(-hw + notchW, notchHalfD)
	s.absarc(-hw + notchW, 0, notchHalfD, Math.PI / 2, -Math.PI / 2, true)
	s.lineTo(-hw, -notchHalfD)
	s.closePath()

	return new ExtrudeGeometry(s, {
		depth: 0.0032,
		bevelEnabled: false,
		curveSegments: 10,
	})
}

function createRiser1CageRoofGeometry(w: number, d: number): ExtrudeGeometry {
	const hw = w / 2
	const hd = d / 2
	const s = new Shape()
	// Stamped galvanized Riser 1 metal cage roof w/ Dell angled front relief notch & 2 oval cutouts
	s.moveTo(-hw, -hd)
	s.lineTo(hw, -hd)
	s.lineTo(hw, hd)
	s.lineTo(0.01, hd)
	s.lineTo(0.003, 0.012)
	s.lineTo(-0.018, 0.012)
	s.lineTo(-0.024, hd)
	s.lineTo(-hw, hd)
	s.closePath()

	for (const oz of [-0.038, 0.04]) {
		const hole = new Path()
		hole.absellipse(hw - 0.016, oz, 0.0065, 0.012, 0, Math.PI * 2, true, 0)
		s.holes.push(hole)
	}

	return new ExtrudeGeometry(s, {
		depth: 0.0022,
		bevelEnabled: false,
		curveSegments: 14,
	})
}

function drawNvmeProSilkscreen(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number
): void {
	// White M.2 outline box + size labels reading 2280 (rear/-Z) -> 2260 -> 2242 -> 2230 -> J1 (front/+Z)
	ctx.strokeStyle = 'rgba(236, 240, 246, 0.78)'
	ctx.lineWidth = 2
	ctx.strokeRect(162, 52, 224, 344)

	ctx.fillStyle = '#eef2f8'
	ctx.font = 'bold 15px sans-serif'
	for (const [ly, text] of [
		[68, '2280'],
		[146, '2260'],
		[228, '2242'],
		[306, '2230'],
	] as const) {
		ctx.save()
		ctx.translate(152, ly)
		ctx.rotate(-Math.PI / 2)
		ctx.fillText(text, 0, 0)
		ctx.restore()
	}

	// Large white CE, FC, PCI EXPRESS, MADE IN CHINA, and RoHS markings along -X side (matching reference photo!)
	ctx.save()
	ctx.translate(98, 178)
	ctx.rotate(-Math.PI / 2)
	ctx.font = 'bold 28px sans-serif'
	ctx.fillText('CE  FC', 0, 0)
	ctx.restore()

	ctx.save()
	ctx.translate(88, 366)
	ctx.rotate(-Math.PI / 2)
	ctx.font = 'bold 20px sans-serif'
	ctx.fillText('PCI>', 0, 0)
	ctx.font = 'bold 14px sans-serif'
	ctx.fillText('EXPRESS', 0, 15)
	ctx.font = '11px monospace'
	ctx.fillText('MADE IN CHINA', -8, 30)
	ctx.restore()

	ctx.save()
	ctx.translate(96, 456)
	ctx.rotate(-Math.PI / 2)
	ctx.font = 'bold 24px sans-serif'
	ctx.fillText('RoHS', 0, 0)
	ctx.restore()

	// Front-tip (+Z) 'NVME [PRO]' vertical white emblem past J1 M.2 connector!
	ctx.fillStyle = '#f0f4fa'
	ctx.font = 'bold 17px sans-serif'
	ctx.fillText('NVME', 236, h - 38)
	ctx.strokeStyle = '#f0f4fa'
	ctx.lineWidth = 2
	ctx.beginPath()
	ctx.roundRect(234, h - 32, 56, 20, 5)
	ctx.stroke()
	ctx.font = 'bold 13px sans-serif'
	ctx.fillText('PRO', 246, h - 17)

	// Translucent yellow-green LED2 pill window + LED1/R1/C2/C4 SMD pads along +X outer edge
	ctx.fillStyle = '#5e6b3a'
	ctx.beginPath()
	ctx.roundRect(w - 58, 212, 16, 36, 8)
	ctx.fill()
	ctx.fillStyle = '#dce4ec'
	ctx.font = '10px monospace'
	ctx.fillText('LED2', w - 62, 262)
	ctx.fillText('LED1 C2', w - 74, 382)
}

function nvmeAdapterPcbTexture(): CanvasTexture {
	const w = 448
	const h = 512
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Matte-black 'NVME PRO' PCIe x4 adapter PCB (px: 0=-X slot side .. w=+X outer edge; py: 0=-Z bracket .. h=+Z front)
		ctx.fillStyle = '#14161b'
		ctx.fillRect(0, 0, w, h)

		// Bright gold-plated copper thermal plane w/ 4 × 15 black square cutouts & 3 circular standoff holes!
		const gx = 176
		const gy = 60
		const gw = 196
		const gh = 324
		ctx.fillStyle = '#dfc262'
		ctx.fillRect(gx, gy, gw, gh)

		ctx.fillStyle = '#121419'
		const cols = 4
		const rows = 15
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < cols; c++) {
				const sx = gx + 14 + c * 46
				const sy = gy + 10 + r * 21
				ctx.fillRect(sx, sy, 28, 13)
			}
		}

		// 3 white-ringed M.2 standoff holes (2260, 2242, 2230) centered in the gold copper grid
		for (const hy of [138, 220, 300]) {
			ctx.fillStyle = '#e8ecf2'
			ctx.beginPath()
			ctx.arc(gx + gw / 2, hy, 11, 0, Math.PI * 2)
			ctx.fill()
			ctx.fillStyle = '#0d0f14'
			ctx.beginPath()
			ctx.arc(gx + gw / 2, hy, 6, 0, Math.PI * 2)
			ctx.fill()
		}

		// Rear (-Z) gold-ringed bracket-screw corner pads + brass standoff pad on -X side
		for (const cxPad of [64, w - 42]) {
			ctx.fillStyle = '#d8b448'
			ctx.beginPath()
			ctx.arc(cxPad, 28, 16, 0, Math.PI * 2)
			ctx.fill()
			ctx.fillStyle = '#cfd6e0'
			ctx.beginPath()
			ctx.arc(cxPad, 28, 10, 0, Math.PI * 2)
			ctx.fill()
		}
		ctx.fillStyle = '#d8b448'
		ctx.beginPath()
		ctx.arc(54, 72, 14, 0, Math.PI * 2)
		ctx.fill()
		ctx.fillStyle = '#121419'
		ctx.beginPath()
		ctx.arc(54, 72, 5, 0, Math.PI * 2)
		ctx.fill()

		// Gold PCIe x4 edge-finger pads along -X slot side (front-middle half, matching photo!)
		ctx.fillStyle = '#dfc056'
		for (let f = 0; f < 26; f++) {
			if (f === 8 || f === 9) continue
			ctx.fillRect(2, 246 + f * 6.8, 28, 4.6)
		}

		drawNvmeProSilkscreen(ctx, w, h)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 4
	return texture
}

/**
 * Builds the user's exact Half-Height 'NVME PRO' PCIe x4-to-M.2 adapter card (matte-black Low-Profile
 * bracket w/ dual inward screw tabs, gold 4×15 square-grid copper pad, '220 10V' SMD capacitor, front J1
 * M.2 socket, installed M.2 2280 NVMe SSD, and grooved black aluminum M.2 heatsink w/ 2 retention bands).
 */
function buildNvmePcieAdapter(
	r1X: number,
	r1OuterX: number,
	slotY: number,
	DEPTH: number
): Group {
	const card = new Group()
	card.name = 'r730-nvme-adapter'

	const cardW = 0.054
	const cardD = 0.106
	const pcbThick = 0.0016
	const cardCenterX = r1X + 0.0055 + cardW / 2
	const cardCenterZ = -DEPTH + 0.006 + cardD / 2

	const darkPcbEdge = plastic('#12151b', 0.55)
	const goldMat = steel('#d8b648', 0.26)
	const blackBracketMat = plastic('#16181e', 0.44)
	const brightScrew = steel('#e2e7ef', 0.22)
	const heatsinkBlack = plastic('#1d2026', 0.4)
	const clipBandMat = plastic('#111318', 0.62)

	// Gold PCIe x4 edge connector tongue + rear retention tab plugged (-X) into Riser 1's top-most slot
	const edgeFingers = box(0.007, pcbThick - 0.0002, 0.032, goldMat)
	edgeFingers.position.set(r1X + 0.005, slotY, cardCenterZ + 0.012)
	card.add(edgeFingers)

	const retentionTab = box(0.0055, pcbThick, 0.008, darkPcbEdge)
	retentionTab.position.set(r1X + 0.0055, slotY, cardCenterZ - 0.012)
	card.add(retentionTab)

	// Matte-black 'NVME PRO' Half-Height PCIe adapter PCB + high-res gold-grid/silkscreen decal
	const pcbBody = box(cardW, pcbThick, cardD, darkPcbEdge)
	pcbBody.position.set(cardCenterX, slotY, cardCenterZ)
	card.add(pcbBody)

	const pcbTopPlane = new Mesh(
		new PlaneGeometry(cardW - 0.0012, cardD - 0.0012),
		new MeshStandardMaterial({
			map: nvmeAdapterPcbTexture(),
			roughness: 0.46,
			metalness: 0.22,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		})
	)
	pcbTopPlane.rotation.x = -Math.PI / 2
	pcbTopPlane.position.set(
		cardCenterX,
		slotY + pcbThick / 2 + 0.0003,
		cardCenterZ
	)
	card.add(pcbTopPlane)

	// Matte-black Low-Profile PCIe bracket + 2 inward mounting ears w/ silver Phillips screws (matching left of photo!)
	const bracketSpan = r1OuterX - (r1X + 0.004)
	const rearBracket = box(bracketSpan, 0.0105, 0.0022, blackBracketMat)
	rearBracket.position.set((r1X + 0.004 + r1OuterX) / 2, slotY, -DEPTH + 0.0055)
	card.add(rearBracket)

	const bracketLip = box(0.0055, 0.0022, 0.012, blackBracketMat)
	bracketLip.position.set(r1OuterX - 0.0015, slotY + 0.004, -DEPTH + 0.011)
	card.add(bracketLip)

	const pcbSurfY = slotY + pcbThick / 2
	for (const tabX of [cardCenterX - 0.019, cardCenterX + 0.02]) {
		const earTab = box(0.007, 0.0014, 0.009, blackBracketMat)
		earTab.position.set(tabX, pcbSurfY + 0.0007, -DEPTH + 0.0105)
		card.add(earTab)

		const earScrew = new Mesh(
			new CylinderGeometry(0.0024, 0.0024, 0.0012, 12),
			brightScrew
		)
		earScrew.position.set(tabX, pcbSurfY + 0.0018, -DEPTH + 0.0115)
		card.add(earScrew)
	}

	// Cylindrical silver SMD electrolytic capacitor ('220 10V VT') next to PCIe x4 fingers (matching photo!)
	const capBase = box(0.0052, 0.001, 0.0052, clipBandMat)
	capBase.position.set(
		cardCenterX - 0.016,
		pcbSurfY + 0.0005,
		cardCenterZ + 0.006
	)
	card.add(capBase)
	const smdCap = new Mesh(
		new CylinderGeometry(0.0023, 0.0023, 0.0032, 14),
		brightScrew
	)
	smdCap.position.set(
		cardCenterX - 0.016,
		pcbSurfY + 0.0024,
		cardCenterZ + 0.006
	)
	card.add(smdCap)

	// --- Front J1 M.2 M-Key Socket (+Z) + Rear 2280 Standoff (-Z) + M.2 2280 SSD + Grooved Black Heatsink ---
	const ssdGroup = new Group()
	ssdGroup.name = 'r730-m2-ssd'
	const m2X = cardCenterX + 0.003
	const m2W = 0.022
	const m2Len = 0.08
	// J1 M.2 connector sits near the FRONT (+Z) end of the card (leaving 'NVME PRO' visible in front of it!)
	const m2FrontSocketZ = cardCenterZ + cardD / 2 - 0.013
	const m2RearScrewZ = m2FrontSocketZ - m2Len
	const m2CenterZ = (m2FrontSocketZ + m2RearScrewZ) / 2

	const m2Socket = box(m2W + 0.002, 0.0034, 0.0065, plastic('#22262e', 0.5))
	m2Socket.position.set(m2X, pcbSurfY + 0.0017, m2FrontSocketZ)
	ssdGroup.add(m2Socket)

	const brassStandoff = new Mesh(
		new CylinderGeometry(0.0022, 0.0022, 0.0022, 6),
		goldMat
	)
	brassStandoff.position.set(m2X, pcbSurfY + 0.0011, m2RearScrewZ)
	ssdGroup.add(brassStandoff)

	// Installed M.2 2280 NVMe SSD PCB (22mm × 80mm) + gold M-Key edge fingers seated into front J1 socket
	const ssdY = pcbSurfY + 0.0027
	const ssdPcb = box(m2W, 0.0011, m2Len, plastic('#102830', 0.46))
	ssdPcb.position.set(m2X, ssdY, m2CenterZ)
	ssdGroup.add(ssdPcb)

	const m2GoldEdge = box(m2W - 0.003, 0.0012, 0.0035, goldMat)
	m2GoldEdge.position.set(m2X, ssdY, m2FrontSocketZ - 0.0025)
	ssdGroup.add(m2GoldEdge)

	const tailScrew = new Mesh(
		new CylinderGeometry(0.0025, 0.0025, 0.0009, 14),
		brightScrew
	)
	tailScrew.position.set(m2X, ssdY + 0.0009, m2RearScrewZ)
	ssdGroup.add(tailScrew)

	// Included grooved matte-black extruded aluminum M.2 heatsink + 2 black retention bands (top of reference photo!)
	const hsLen = 0.064
	const hsBaseY = ssdY + 0.0011
	const hsPlate = box(m2W - 0.001, 0.0014, hsLen, heatsinkBlack)
	hsPlate.position.set(m2X, hsBaseY + 0.0007, m2CenterZ)
	ssdGroup.add(hsPlate)

	for (let r = 0; r < 6; r++) {
		const rx = m2X - 0.0085 + r * 0.0034
		const rib = box(0.0018, 0.0016, hsLen - 0.001, heatsinkBlack)
		rib.position.set(rx, hsBaseY + 0.0021, m2CenterZ)
		ssdGroup.add(rib)
	}

	for (const bz of [m2CenterZ - 0.021, m2CenterZ + 0.021]) {
		const band = box(m2W + 0.0008, 0.0034, 0.0036, clipBandMat)
		band.position.set(m2X, hsBaseY + 0.0015, bz)
		ssdGroup.add(band)
	}

	card.add(ssdGroup)
	return card
}

function psuCageFrontVentTexture(): CanvasTexture {
	const w = 512
	const h = 96
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#b9c0ca'
		ctx.fillRect(0, 0, w, h)

		// Subtle stamped galvanized sheet-metal seam & top flange crease
		ctx.fillStyle = '#8f96a2'
		ctx.fillRect(0, 8, w, 2)
		ctx.fillRect(w / 2 - 2, 0, 4, h)

		// Rectangular stamped EMI/ventilation cutouts along upper front wall of PSU cage (matching Pasted Image 1!)
		for (let r = 0; r < 2; r++) {
			const vy = 16 + r * 26
			for (let c = 0; c < 18; c++) {
				if (c === 8 || c === 9) continue
				const vx = 14 + c * 27
				ctx.fillStyle = '#12151b'
				ctx.fillRect(vx, vy, 20, 18)
				ctx.strokeStyle = '#7e8591'
				ctx.lineWidth = 1.5
				ctx.strokeRect(vx, vy, 20, 18)
			}
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 4
	return texture
}

function internalUsbShroudTopTexture(): CanvasTexture {
	const w = 128
	const h = 128
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#171a21'
		ctx.fillRect(0, 0, w, h)

		// Molded border bevel
		ctx.strokeStyle = '#282d37'
		ctx.lineWidth = 3
		ctx.strokeRect(4, 4, w - 8, h - 8)

		// Directional triangle arrow pointing -X (left in UV) towards the USB Type-A socket mouth
		ctx.fillStyle = '#0c0e13'
		ctx.beginPath()
		ctx.moveTo(16, h / 2)
		ctx.lineTo(34, h / 2 - 13)
		ctx.lineTo(34, h / 2 + 13)
		ctx.closePath()
		ctx.fill()
		ctx.strokeStyle = 'rgba(255,255,255,0.14)'
		ctx.lineWidth = 1.5
		ctx.stroke()

		// Debossed SuperSpeed 'SS' + USB trident emblem matching Dell internal USB 3.0 shroud
		ctx.strokeStyle = '#323846'
		ctx.fillStyle = '#323846'
		ctx.lineWidth = 3.2
		ctx.beginPath()
		ctx.moveTo(46, h / 2)
		ctx.lineTo(96, h / 2)
		ctx.stroke()
		ctx.beginPath()
		ctx.arc(98, h / 2, 5.5, 0, Math.PI * 2)
		ctx.fill()
		ctx.beginPath()
		ctx.moveTo(82, h / 2)
		ctx.lineTo(70, h / 2 - 15)
		ctx.lineTo(58, h / 2 - 15)
		ctx.moveTo(76, h / 2)
		ctx.lineTo(64, h / 2 + 15)
		ctx.lineTo(54, h / 2 + 15)
		ctx.stroke()

		ctx.font = 'bold 18px sans-serif'
		ctx.textAlign = 'center'
		ctx.fillStyle = '#363d4c'
		ctx.fillText('SS', 74, h - 14)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	return texture
}

function usbReceptacleTopTexture(): CanvasTexture {
	const w = 128
	const h = 128
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#b4bcc8'
		ctx.fillRect(0, 0, w, h)
		ctx.strokeStyle = '#7d8490'
		ctx.lineWidth = 3
		ctx.strokeRect(3, 3, w - 6, h - 6)

		// Stamped EMI grounding-spring fingers & dovetail seam on top of metal USB Type-A shell (Pasted Image 1 & 2!)
		for (const sy of [32, 82]) {
			ctx.fillStyle = '#181b22'
			ctx.fillRect(24, sy, 58, 14)
			ctx.fillStyle = '#9ca4b0'
			ctx.fillRect(32, sy + 2, 46, 10)
		}
		ctx.strokeStyle = '#6c737f'
		ctx.lineWidth = 2
		ctx.beginPath()
		ctx.moveTo(96, 8)
		ctx.lineTo(96, h - 8)
		ctx.stroke()
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function usbM2TailTipTexture(): CanvasTexture {
	const w = 128
	const h = 224
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Green M.2 2280 NVMe SSD PCB tip protruding past the black finned heatsink (Pasted Image 1!)
		ctx.fillStyle = '#1f6c37'
		ctx.fillRect(0, 0, w, h)

		// Bright gold-plated outer corner pads + semicircular -X mounting notch ring
		ctx.fillStyle = '#dfc158'
		ctx.fillRect(0, 0, 28, 22)
		ctx.fillRect(0, h - 22, 28, 22)
		ctx.beginPath()
		ctx.arc(6, h / 2, 28, -Math.PI / 2, Math.PI / 2)
		ctx.fill()
		ctx.fillStyle = '#0e1015'
		ctx.beginPath()
		ctx.arc(4, h / 2, 16, -Math.PI / 2, Math.PI / 2)
		ctx.fill()

		// Row of 5 gold-plated via test holes on -Z half + tiny SMD resistors on +Z half (exact match to Pasted Image 1!)
		for (let v = 0; v < 5; v++) {
			const vy = 32 + v * 11
			ctx.fillStyle = '#dfc158'
			ctx.beginPath()
			ctx.arc(38, vy, 3.8, 0, Math.PI * 2)
			ctx.fill()
			ctx.fillStyle = '#111419'
			ctx.beginPath()
			ctx.arc(38, vy, 1.7, 0, Math.PI * 2)
			ctx.fill()
		}

		for (let r = 0; r < 3; r++) {
			ctx.fillStyle = '#cfd5df'
			ctx.fillRect(30, h - 72 + r * 14, 18, 7)
			ctx.fillStyle = '#2b3038'
			ctx.fillRect(34, h - 72 + r * 14, 10, 7)
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	return texture
}

/**
 * Models the Dell R730 Internal USB 3.0 right-angle slot (`INT_USB` black `SS ▲` shroud + metal Type-A
 * receptacle), the user's plugged-in caseless USB 3.0-to-NVMe M.2 adapter with 9 exposed solder pins,
 * green 256 GB M.2 2280 SSD (`RPFTJ256PDD2MWX`), blue thermal pad, and 8-fin black aluminum heatsink
 * secured by 2 black bands, plus adjacent electrolytic capacitors & SATA/power headers (Pasted Image 1 & 2).
 */
function buildInternalUsbAndBootNvme(compBotY: number): Group {
	const zone = new Group()
	zone.name = 'r730-internal-usb-zone'

	const shroudBlack = plastic('#171a21', 0.48)
	const shroudTrim = plastic('#242832', 0.44)
	const slotBlack = plastic('#101217', 0.58)
	const usbShieldMat = steel('#b6beca', 0.3)
	const usbPlugMat = steel('#cad1dc', 0.25)
	const solderMat = steel('#e6ebf2', 0.2)
	const usb3Blue = plastic('#1f66cc', 0.44)
	const adapterPcbMat = plastic('#13161c', 0.52)
	const m2GreenMat = plastic('#1d6834', 0.46)
	const goldMat = steel('#dcc056', 0.26)
	const thermalBlueMat = plastic('#2e63d4', 0.54)
	const heatsinkMat = steel('#20242c', 0.38)
	const bandMat = plastic('#0f1116', 0.64)
	const capSleeveMat = plastic('#161920', 0.42)
	const capTopMat = steel('#dadfe8', 0.24)
	const creamHeader = plastic('#ece6d4', 0.5)
	const sataBlue = plastic('#286cc4', 0.46)

	const usbZ = -0.4052

	// --- 1. Dell Internal USB 3.0 Right-Angle Housing (`SS ▲` Shroud + Metal Type-A Socket) ---
	const usbPortGroup = new Group()
	usbPortGroup.name = 'r730-internal-usb-port'

	// Tall inner latch/pillar block (+Z half) with raised rectangular top tab
	const tallBlock = box(0.018, 0.0158, 0.0096, shroudBlack)
	tallBlock.position.set(-0.039, compBotY + 0.0079, -0.3938)
	usbPortGroup.add(tallBlock)

	const topRim = box(0.016, 0.0014, 0.0076, shroudTrim)
	topRim.position.set(-0.039, compBotY + 0.0165, -0.3938)
	usbPortGroup.add(topRim)

	const topButtonBar = box(0.0132, 0.0024, 0.0046, shroudBlack)
	topButtonBar.position.set(-0.039, compBotY + 0.0178, -0.3938)
	usbPortGroup.add(topButtonBar)

	// Stepped `SS ▲` outer shroud deck (-Z half) over the USB 3.0 receptacle
	const lowBlock = box(0.0175, 0.0108, 0.0154, shroudBlack)
	lowBlock.position.set(-0.0392, compBotY + 0.0054, -0.4063)
	usbPortGroup.add(lowBlock)

	const ssTopDecal = new Mesh(
		new PlaneGeometry(0.0158, 0.0138),
		new MeshStandardMaterial({
			map: internalUsbShroudTopTexture(),
			roughness: 0.48,
			metalness: 0.08,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		})
	)
	ssTopDecal.rotation.x = -Math.PI / 2
	ssTopDecal.position.set(-0.0392, compBotY + 0.011, -0.4063)
	usbPortGroup.add(ssTopDecal)

	// Grounded +X mounting ear + silver screw securing the USB bracket to the motherboard (Pasted Image 2!)
	const mountTab = box(0.0046, 0.0026, 0.0066, shroudBlack)
	mountTab.position.set(-0.0285, compBotY + 0.0013, -0.406)
	usbPortGroup.add(mountTab)

	const mountScrew = new Mesh(
		new CylinderGeometry(0.0021, 0.0021, 0.0014, 12),
		capTopMat
	)
	mountScrew.position.set(-0.0285, compBotY + 0.0033, -0.406)
	usbPortGroup.add(mountScrew)

	// Protruding metal USB 3.0 Type-A female shield pointing -X along the PSU cage channel
	const usbShellY = compBotY + 0.0054
	const usbShell = box(0.0108, 0.0062, 0.0134, usbShieldMat)
	usbShell.position.set(-0.0534, usbShellY, usbZ)
	usbPortGroup.add(usbShell)

	const usbShellDecal = new Mesh(
		new PlaneGeometry(0.0098, 0.0124),
		new MeshStandardMaterial({
			map: usbReceptacleTopTexture(),
			roughness: 0.32,
			metalness: 0.68,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		})
	)
	usbShellDecal.rotation.x = -Math.PI / 2
	usbShellDecal.position.set(-0.0534, usbShellY + 0.0033, usbZ)
	usbPortGroup.add(usbShellDecal)

	const usbMouth = box(0.0016, 0.0048, 0.012, slotBlack)
	usbMouth.position.set(-0.0582, usbShellY, usbZ)
	usbPortGroup.add(usbMouth)

	const blueTongue = box(0.0024, 0.0014, 0.0108, usb3Blue)
	blueTongue.position.set(-0.0578, usbShellY + 0.0011, usbZ)
	usbPortGroup.add(blueTongue)

	zone.add(usbPortGroup)

	// --- 2. Plugged-In USB 3.0-to-NVMe M.2 Adapter + 256 GB M.2 2280 SSD + 8-Fin Black Heatsink ---
	const usbNvmeGroup = new Group()
	usbNvmeGroup.name = 'r730-internal-usb-nvme'

	// Male USB-A metal plug inserted into the female USB 3.0 port (with 2 rectangular latch holes on top)
	const malePlug = box(0.0098, 0.0046, 0.0118, usbPlugMat)
	malePlug.position.set(-0.0593, compBotY + 0.0052, usbZ)
	usbNvmeGroup.add(malePlug)

	for (const lz of [-0.003, 0.003]) {
		const lockHole = box(0.0024, 0.0005, 0.0022, slotBlack)
		lockHole.position.set(-0.0612, compBotY + 0.0076, usbZ + lz)
		usbNvmeGroup.add(lockHole)
	}

	// Matte-black caseless USB-to-NVMe bridge adapter PCB + grounded underside bridge IC & support pad
	const adapterLen = 0.0955
	const adapterW = 0.023
	const adapterT = 0.0015
	const adapterCenterX = -0.11175
	const adapterCenterY = compBotY + 0.0039
	const adapterBotY = adapterCenterY - adapterT / 2
	const adapterTopY = adapterCenterY + adapterT / 2

	const adapterPcb = box(adapterLen, adapterT, adapterW, adapterPcbMat)
	adapterPcb.position.set(adapterCenterX, adapterCenterY, usbZ)
	usbNvmeGroup.add(adapterPcb)

	const bridgeChip = box(0.009, 0.0018, 0.009, shroudBlack)
	bridgeChip.position.set(-0.072, adapterBotY - 0.0009, usbZ)
	usbNvmeGroup.add(bridgeChip)

	const supportPad = box(0.018, adapterBotY - compBotY, 0.018, bandMat)
	supportPad.position.set(-0.14, (compBotY + adapterBotY) / 2, usbZ)
	usbNvmeGroup.add(supportPad)

	// 9 bright silver USB 3.0 SMD solder pins bridging from male USB-A plug onto black adapter PCB (Pasted Image 1!)
	for (let p = 0; p < 9; p++) {
		const pz = usbZ - 0.0048 + p * 0.0012
		const pin = box(0.004, 0.0008, 0.00068, solderMat)
		pin.position.set(-0.0658, adapterTopY + 0.0004, pz)
		usbNvmeGroup.add(pin)
	}

	// M.2 M-Key surface-mount socket at +X bridge end of adapter PCB
	const m2Socket = box(0.0054, 0.0032, 0.0218, shroudTrim)
	m2Socket.position.set(-0.0748, adapterTopY + 0.0016, usbZ)
	usbNvmeGroup.add(m2Socket)

	// Installed green 256 GB M.2 2280 NVMe SSD (`RPFTJ256PDD2MWX`, 22mm × 80mm)
	const ssdLen = 0.08
	const ssdW = 0.022
	const ssdT = 0.0011
	const ssdCenterX = -0.1172
	const ssdCenterY = adapterTopY + 0.0019
	const ssdTopY = ssdCenterY + ssdT / 2

	const ssdPcb = box(ssdLen, ssdT, ssdW, m2GreenMat)
	ssdPcb.position.set(ssdCenterX, ssdCenterY, usbZ)
	usbNvmeGroup.add(ssdPcb)

	const ssdGoldFingers = box(0.0032, ssdT + 0.0001, 0.019, goldMat)
	ssdGoldFingers.position.set(-0.0768, ssdCenterY, usbZ)
	usbNvmeGroup.add(ssdGoldFingers)

	// Exposed -X green M.2 PCB tail tip decal (gold corner pads, 5 gold test vias & SMD resistors — Pasted Image 1!)
	const ssdTipDecal = new Mesh(
		new PlaneGeometry(0.0115, ssdW - 0.0004),
		new MeshStandardMaterial({
			map: usbM2TailTipTexture(),
			roughness: 0.44,
			metalness: 0.24,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		})
	)
	ssdTipDecal.rotation.x = -Math.PI / 2
	ssdTipDecal.position.set(-0.1514, ssdTopY + 0.0002, usbZ)
	usbNvmeGroup.add(ssdTipDecal)

	// M.2 brass standoff + matte-black retention screw securing the semicircular -X notch
	const m2Standoff = new Mesh(
		new CylinderGeometry(0.002, 0.002, ssdCenterY - adapterTopY, 8),
		goldMat
	)
	m2Standoff.position.set(-0.1562, (adapterTopY + ssdCenterY) / 2, usbZ)
	usbNvmeGroup.add(m2Standoff)

	const m2BlackScrew = new Mesh(
		new CylinderGeometry(0.0026, 0.0026, 0.001, 14),
		bandMat
	)
	m2BlackScrew.position.set(-0.1562, ssdTopY + 0.0005, usbZ)
	usbNvmeGroup.add(m2BlackScrew)

	// Royal-blue thermal pad sandwiched between green M.2 SSD and black finned aluminum heatsink
	const padLen = 0.071
	const padT = 0.001
	const padCenterX = -0.114
	const padCenterY = ssdTopY + padT / 2
	const thermalPad = box(padLen, padT, 0.0208, thermalBlueMat)
	thermalPad.position.set(padCenterX, padCenterY, usbZ)
	usbNvmeGroup.add(thermalPad)

	// Black anodized extruded aluminum M.2 heatsink with 8 longitudinal fins along X (Pasted Image 1!)
	const hsLen = 0.0712
	const hsW = 0.022
	const hsBaseT = 0.0015
	const hsFinH = 0.0042
	const hsCenterX = -0.1137
	const hsBaseY = ssdTopY + padT + hsBaseT / 2
	const hsBaseTopY = hsBaseY + hsBaseT / 2
	const hsFinTopY = hsBaseTopY + hsFinH

	const hsBase = box(hsLen, hsBaseT, hsW, heatsinkMat)
	hsBase.position.set(hsCenterX, hsBaseY, usbZ)
	usbNvmeGroup.add(hsBase)

	for (let f = 0; f < 8; f++) {
		const fz = usbZ - 0.01015 + f * 0.0029
		const fin = box(hsLen, hsFinH, 0.00165, heatsinkMat)
		fin.position.set(hsCenterX, hsBaseTopY + hsFinH / 2, fz)
		usbNvmeGroup.add(fin)
	}

	// 2 matte-black flat retention bands wrapping around the 8-fin heatsink & adapter PCB
	const stackH = hsFinTopY - adapterBotY
	const stackMidY = (hsFinTopY + adapterBotY) / 2
	for (const bx of [-0.092, -0.135]) {
		const topStrap = box(0.0048, 0.0008, adapterW + 0.0008, bandMat)
		topStrap.position.set(bx, hsFinTopY + 0.0004, usbZ)
		usbNvmeGroup.add(topStrap)

		const botStrap = box(0.0048, 0.0007, adapterW + 0.0008, bandMat)
		botStrap.position.set(bx, adapterBotY - 0.00035, usbZ)
		usbNvmeGroup.add(botStrap)

		for (const sz of [-1, 1] as const) {
			const sideStrap = box(0.0048, stackH + 0.0012, 0.0008, bandMat)
			sideStrap.position.set(bx, stackMidY, usbZ + sz * (adapterW / 2 + 0.0003))
			usbNvmeGroup.add(sideStrap)
		}
	}

	zone.add(usbNvmeGroup)

	// --- 3. Adjacent Electrolytic Capacitor Cluster & Motherboard SATA / Power / Signal Headers ---
	for (const [cx, cz, r, h] of [
		[-0.052, -0.385, 0.003, 0.0092],
		[-0.061, -0.385, 0.0034, 0.0114],
		[-0.06, -0.375, 0.0034, 0.0114],
		[-0.071, -0.377, 0.0034, 0.0114],
	]) {
		const capBody = new Mesh(
			new CylinderGeometry(r, r, h - 0.0008, 16),
			capSleeveMat
		)
		capBody.position.set(cx, compBotY + (h - 0.0008) / 2, cz)
		zone.add(capBody)

		const capTop = new Mesh(
			new CylinderGeometry(r - 0.0003, r - 0.0003, 0.0008, 16),
			capTopMat
		)
		capTop.position.set(cx, compBotY + h - 0.0004, cz)
		zone.add(capTop)
	}

	// Small black 4-pin optical/backplane power header
	const pwr4Pin = box(0.0068, 0.0068, 0.0062, slotBlack)
	pwr4Pin.position.set(-0.1, compBotY + 0.0034, -0.383)
	zone.add(pwr4Pin)

	// Cream/white (`SATA_E`) and Dell-blue (`SATA_A-D`) vertical SATA ports
	for (const [sx, mat] of [
		[-0.119, creamHeader],
		[-0.14, sataBlue],
	] as const) {
		const sataBody = box(0.0152, 0.0068, 0.0056, mat)
		sataBody.position.set(sx, compBotY + 0.0034, -0.383)
		zone.add(sataBody)

		const sataSlot = box(0.0122, 0.0012, 0.0022, slotBlack)
		sataSlot.position.set(sx, compBotY + 0.0066, -0.383)
		zone.add(sataSlot)
	}

	// Black 8-pin (2×4) power header + 16-pin boxed signal header (`J_BP_SIG0`)
	const pwr8Pin = box(0.0114, 0.0072, 0.0072, slotBlack)
	pwr8Pin.position.set(-0.165, compBotY + 0.0036, -0.375)
	zone.add(pwr8Pin)

	const bpSigHdr = box(0.0175, 0.0072, 0.0066, slotBlack)
	bpSigHdr.position.set(-0.186, compBotY + 0.0036, -0.376)
	zone.add(bpSigHdr)

	return zone
}

function buildDriveCageAndFanWall(H: number, bodyW: number): Group {
	const frontZone = new Group()
	const pcbMat = plastic('#1c6430', 0.58)
	const dellBlue = plastic('#4d90e0', 0.44)
	const galvMetal = steel('#c0c6cf', 0.36)
	const floorTopY = -H / 2 + 0.003

	// Grounded Left 1/3 internal ODD/media metal bay housing sitting directly on the chassis floor
	const mediaH = H * 0.54
	const leftMediaTray = box(0.14, mediaH, 0.106, galvMetal)
	leftMediaTray.position.set(-bodyW / 2 + 0.074, floorTopY + mediaH / 2, -0.058)
	frontZone.add(leftMediaTray)

	// Stamped galvanized slotted SFF drive-bay floor & ceiling guide combs inside the right 2/3 bay (matching Pasted Image 1 & 2!)
	const slottedMat = new MeshStandardMaterial({
		map: slottedDriveBayPlateTexture(),
		metalness: 0.52,
		roughness: 0.4,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1,
	})
	const bayFloor = new Mesh(new PlaneGeometry(0.286, 0.104), slottedMat)
	bayFloor.rotation.x = -Math.PI / 2
	bayFloor.position.set(0.072, floorTopY + 0.0006, -0.055)
	frontZone.add(bayFloor)

	const bayCeiling = new Mesh(new PlaneGeometry(0.286, 0.1), slottedMat)
	bayCeiling.rotation.x = Math.PI / 2
	bayCeiling.position.set(0.072, H / 2 - 0.0046, -0.054)
	frontZone.add(bayCeiling)

	// Grounded center sheet-metal bay partition wall between Bays 0-7 and Bays 8-15 (Pasted Image 1 & 2!)
	const centerBayWall = box(0.003, H - 0.008, 0.106, galvMetal)
	centerBayWall.position.set(0.072, 0, -0.056)
	frontZone.add(centerBayWall)

	// Grounded 16-bay SFF SAS Backplane PCB + silver stiffener rail + 2 Dell-blue release plungers (strictly inside |x| <= 0.214!)
	const bpH = H * 0.54
	const bpZ = -0.112
	const backplane = box(0.284, bpH, 0.0045, pcbMat)
	backplane.position.set(0.071, floorTopY + bpH / 2, bpZ)
	frontZone.add(backplane)

	const bpTopBar = box(0.282, 0.004, 0.01, galvMetal)
	bpTopBar.position.set(0.071, floorTopY + bpH + 0.002, bpZ - 0.002)
	frontZone.add(bpTopBar)

	for (const px of [-0.005, 0.146]) {
		const plunger = new Mesh(
			new CylinderGeometry(0.0065, 0.0065, 0.008, 14),
			dellBlue
		)
		plunger.position.set(px, floorTopY + bpH + 0.005, bpZ - 0.002)
		frontZone.add(plunger)
	}

	// Grounded full-width 6× Hot-Swap Cooling Fan Gantry resting solidly on the chassis floor
	const fanZ = -0.166
	const fanD = 0.042
	const fanH = H - 0.009
	const fanCy = floorTopY + fanH / 2
	const fanGantry = box(bodyW - 0.012, fanH, fanD, plastic('#181a20', 0.58))
	fanGantry.position.set(0, fanCy, fanZ)
	frontZone.add(fanGantry)

	// Grounded vertical side pillars supporting the blue end-latches down to the chassis floor
	for (const sx of [-1, 1] as const) {
		const endPillar = box(0.018, fanH, fanD, plastic('#20232a', 0.55))
		endPillar.position.set(sx * (bodyW / 2 - 0.015), fanCy, fanZ)
		frontZone.add(endPillar)

		const endLatch = new Mesh(
			new RoundedBoxGeometry(0.018, 0.012, fanD + 0.001, 2, 0.002),
			dellBlue
		)
		endLatch.position.set(
			sx * (bodyW / 2 - 0.015),
			floorTopY + fanH - 0.004,
			fanZ
		)
		frontZone.add(endLatch)
	}

	const frontFanLip = box(bodyW - 0.048, 0.003, 0.004, galvMetal)
	frontFanLip.position.set(0, floorTopY + fanH - 0.001, fanZ + fanD / 2 + 0.001)
	frontZone.add(frontFanLip)

	const fanTopMat = new MeshStandardMaterial({
		map: fanTopCapTexture(),
		roughness: 0.52,
		metalness: 0.06,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1,
	})
	const impellerMat = new MeshStandardMaterial({
		map: orangeFanImpellerTexture(),
		roughness: 0.46,
		metalness: 0.08,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1,
	})

	const fanSpanW = bodyW - 0.052
	const fanPitch = fanSpanW / 6
	for (let i = 0; i < 6; i++) {
		const fx = -fanSpanW / 2 + fanPitch * (i + 0.5)
		const topPlane = new Mesh(
			new PlaneGeometry(fanPitch - 0.0025, fanD - 0.002),
			fanTopMat
		)
		topPlane.rotation.x = -Math.PI / 2
		topPlane.position.set(fx, floorTopY + fanH + 0.0004, fanZ)
		frontZone.add(topPlane)

		for (const sideZ of [1, -1] as const) {
			const facePlane = new Mesh(
				new PlaneGeometry(fanPitch - 0.002, fanH - 0.004),
				impellerMat
			)
			if (sideZ === -1) facePlane.rotation.y = Math.PI
			facePlane.position.set(fx, fanCy, fanZ + sideZ * (fanD / 2 + 0.0006))
			frontZone.add(facePlane)
		}
	}

	return frontZone
}

function buildMotherboardAndComponents(
	H: number,
	bodyW: number
): {
	boardZone: Group
	pcbTopY: number
} {
	const boardZone = new Group()
	const floorTopY = -H / 2 + 0.003
	const standoffH = 0.0022
	const pcbThick = 0.0024
	// Extends right to the chassis inner walls (1mm clearance inside ±0.221m; zero side bleed)
	const pcbW = bodyW - 0.005
	const pcbD = 0.402
	const pcbCenterZ = -0.393
	const pcbTopY = floorTopY + standoffH + pcbThick

	// 8 grounded brass/steel motherboard standoffs on the chassis floor
	const standoffMat = steel('#c8a848', 0.35)
	for (const sx of [-pcbW / 2 + 0.016, 0, pcbW / 2 - 0.016]) {
		for (const sz of [pcbCenterZ + 0.18, pcbCenterZ, pcbCenterZ - 0.18]) {
			const post = new Mesh(
				new CylinderGeometry(0.003, 0.003, standoffH, 10),
				standoffMat
			)
			post.position.set(sx, floorTopY + standoffH / 2, sz)
			boardZone.add(post)
		}
	}

	// 3D Multi-Layer Green Fiberglass System Board (`0599V5`) + non-z-fighting copper-trace top decal
	const pcbEdgeMat = plastic('#164c24', 0.58)
	const pcbSlab = box(pcbW, pcbThick - 0.0004, pcbD, pcbEdgeMat)
	pcbSlab.position.set(
		0,
		floorTopY + standoffH + (pcbThick - 0.0004) / 2,
		pcbCenterZ
	)
	boardZone.add(pcbSlab)

	const pcbTopDecal = new Mesh(
		new PlaneGeometry(pcbW - 0.0015, pcbD - 0.0015),
		new MeshStandardMaterial({
			map: motherboardPcbTexture(),
			roughness: 0.58,
			metalness: 0.08,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		})
	)
	pcbTopDecal.rotation.x = -Math.PI / 2
	pcbTopDecal.position.set(0, pcbTopY, pcbCenterZ)
	boardZone.add(pcbTopDecal)

	const compBotY = pcbTopY + 0.00035

	// Dual Grounded LGA2011-3 Socket ILM Frames + VRM Chokes/Caps + Stepped Xeon E5-2682 v4 Heatsinks
	const ilmMat = steel('#949aa4', 0.38)
	const finMat = steel('#aeb4be', 0.32)
	const capMat = steel('#cfd4dc', 0.26)
	const copperMat = steel('#c87638', 0.32)
	const chokeMat = plastic('#1f2229', 0.55)
	const capGeo = createNotchedHeatsinkCapGeometry()
	const cpuZ = -0.286

	for (const cx of [-0.101, 0.101]) {
		// Grounded LGA2011-3 socket bolster plate sitting cleanly above pcbTopDecal
		const socketIlm = box(0.08, 0.0034, 0.096, ilmMat)
		socketIlm.position.set(cx, compBotY + 0.0017, cpuZ)
		boardZone.add(socketIlm)

		const hsBaseY = compBotY + 0.0036
		const hsBase = box(0.074, 0.0035, 0.092, steel('#8d939c', 0.4))
		hsBase.position.set(cx, hsBaseY + 0.0018, cpuZ)
		boardZone.add(hsBase)

		const finBotY = hsBaseY + 0.0036
		const frontFinH = 0.0215
		const rearFinH = 0.0285
		for (let f = 0; f < 16; f++) {
			const fx = cx - 0.034 + f * 0.0045
			const finFront = box(0.0016, frontFinH, 0.044, finMat)
			finFront.position.set(fx, finBotY + frontFinH / 2, cpuZ + 0.022)
			boardZone.add(finFront)

			const finRear = box(0.0016, rearFinH, 0.044, finMat)
			finRear.position.set(fx, finBotY + rearFinH / 2, cpuZ - 0.022)
			boardZone.add(finRear)
		}

		// Notched stamped silver rear top cap resting cleanly on top of the rear fins
		const capTopY = finBotY + rearFinH + 0.0002
		const capMesh = new Mesh(capGeo, capMat)
		capMesh.rotation.x = -Math.PI / 2
		capMesh.position.set(cx, capTopY, cpuZ - 0.022)
		boardZone.add(capMesh)

		for (const [hx, hz] of [
			[-0.014, -0.032],
			[0.014, -0.032],
			[0, -0.018],
			[0, -0.008],
		]) {
			const pipeDot = new Mesh(
				new CylinderGeometry(0.0024, 0.0024, 0.0016, 10),
				copperMat
			)
			pipeDot.position.set(cx + hx, capTopY + 0.0038, cpuZ + hz)
			boardZone.add(pipeDot)
		}

		// Grounded 6-phase VRM ferrite chokes & solid polymer capacitors right behind each CPU socket
		for (let v = 0; v < 6; v++) {
			const vx = cx - 0.028 + v * 0.011
			const choke = box(0.0075, 0.0064, 0.0075, chokeMat)
			choke.position.set(vx, compBotY + 0.0032, cpuZ - 0.056)
			boardZone.add(choke)

			const vrmCap = new Mesh(
				new CylinderGeometry(0.0028, 0.0028, 0.0068, 10),
				capMat
			)
			vrmCap.position.set(vx, compBotY + 0.0034, cpuZ - 0.066)
			boardZone.add(vrmCap)
		}
	}

	// Grounded 24× 3D DDR4 DIMM Sockets + 8× Populated ECC RDIMM Modules (zero interpenetration!)
	const slotMat = plastic('#121418', 0.6)
	const dimmMat = plastic('#153d21', 0.46)
	const whiteClip = plastic('#e6eaef', 0.5)
	const greenClip = plastic('#5cc048', 0.5)
	const bankStarts = [-0.208, -0.046, 0.006, 0.174]
	const populated = new Set([
		'0:0',
		'0:2',
		'1:0',
		'1:2',
		'2:1',
		'2:3',
		'3:0',
		'3:2',
	])

	const dimmSocketH = 0.0052
	const dimmSocketD = 0.128
	bankStarts.forEach((bx, bIdx) => {
		for (let s = 0; s < 6; s++) {
			const sx = bx + s * 0.0068
			const socket = box(0.0042, dimmSocketH, dimmSocketD, slotMat)
			socket.position.set(sx, compBotY + dimmSocketH / 2, cpuZ)
			boardZone.add(socket)

			if (populated.has(`${bIdx}:${s}`)) {
				const dimmH = 0.0215
				const dimm = box(0.003, dimmH, dimmSocketD - 0.002, dimmMat)
				dimm.position.set(
					sx,
					compBotY + dimmSocketH + 0.00025 + dimmH / 2,
					cpuZ
				)
				boardZone.add(dimm)
			}

			const rearClipMat = s % 2 === 0 ? greenClip : whiteClip
			const rearClip = box(0.0042, 0.0096, 0.0042, rearClipMat)
			rearClip.position.set(
				sx,
				compBotY + 0.0048,
				cpuZ - dimmSocketD / 2 - 0.0024
			)
			boardZone.add(rearClip)

			const frontClip = box(0.0042, 0.0088, 0.0042, whiteClip)
			frontClip.position.set(
				sx,
				compBotY + 0.0044,
				cpuZ + dimmSocketD / 2 + 0.0024
			)
			boardZone.add(frontClip)
		}
	})

	// Grounded Motherboard Chipset (Intel C610 PCH), iDRAC8, CMOS Battery Holder, IDSDM, Internal USB & Power Headers
	const pchBase = box(0.032, 0.0028, 0.032, plastic('#142e1b', 0.55))
	pchBase.position.set(0.184, compBotY + 0.0014, -0.405)
	boardZone.add(pchBase)
	const pchHeatsink = box(0.028, 0.011, 0.028, steel('#2a2e36', 0.42))
	pchHeatsink.position.set(0.184, compBotY + 0.003 + 0.0055, -0.405)
	boardZone.add(pchHeatsink)

	const idracBga = box(0.022, 0.0032, 0.022, plastic('#181b22', 0.45))
	idracBga.position.set(0.188, compBotY + 0.0016, -0.495)
	boardZone.add(idracBga)

	// Grounded CMOS CR2032 socket + shiny silver coin cell
	const cmosSocket = new Mesh(
		new CylinderGeometry(0.011, 0.011, 0.0032, 18),
		slotMat
	)
	cmosSocket.position.set(-0.004, compBotY + 0.0016, -0.39)
	boardZone.add(cmosSocket)
	const coinCell = new Mesh(
		new CylinderGeometry(0.0095, 0.0095, 0.0024, 18),
		capMat
	)
	coinCell.position.set(-0.004, compBotY + 0.0032 + 0.0014, -0.39)
	boardZone.add(coinCell)

	// Grounded Internal Dual SD Module (IDSDM) + white Molex power headers
	const idsdm = box(0.018, 0.0155, 0.034, plastic('#1b2028', 0.5))
	idsdm.position.set(0.028, compBotY + 0.0078, -0.425)
	boardZone.add(idsdm)

	const creamHeader = plastic('#ece6d4', 0.5)
	for (const [hx, hz, hw, hd] of [
		[0.21, -0.225, 0.01, 0.038],
		[-0.208, -0.386, 0.011, 0.018],
		[0.058, -0.382, 0.022, 0.01],
	]) {
		const hdr = box(hw, 0.0086, hd, creamHeader)
		hdr.position.set(hx, compBotY + 0.0043, hz)
		boardZone.add(hdr)
	}

	// Grounded Dell PERC H330 Mini Monolithic RAID Controller (`0GDJ3J`: cacheless green PCB,
	// dual Dell-blue retention latch tabs, compact square silver LSI SAS3008 heatsink + spring clip, & Mini-SAS HD port)
	const percGroup = new Group()
	percGroup.name = 'r730-perc-h330'
	const percX = 0.116
	const percZ = -0.405
	const percW = 0.072
	const percD = 0.056

	const percMezz = box(0.032, 0.0086, 0.026, slotMat)
	percMezz.position.set(percX, compBotY + 0.0043, percZ)
	percGroup.add(percMezz)

	for (const [pxOff, pzOff] of [
		[-0.03, -0.022],
		[0.03, 0.022],
	]) {
		const pPost = new Mesh(
			new CylinderGeometry(0.0024, 0.0024, 0.0086, 10),
			ilmMat
		)
		pPost.position.set(percX + pxOff, compBotY + 0.0043, percZ + pzOff)
		percGroup.add(pPost)
	}

	const percTopY = pcbTopY + 0.009
	const percPcb = box(percW, 0.0022, percD, plastic('#143c20', 0.52))
	percPcb.position.set(percX, percTopY + 0.0011, percZ)
	percGroup.add(percPcb)

	const percDecal = new Mesh(
		new PlaneGeometry(percW - 0.0014, percD - 0.0014),
		new MeshStandardMaterial({
			map: percH330PcbTexture(),
			roughness: 0.52,
			metalness: 0.08,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		})
	)
	percDecal.rotation.x = -Math.PI / 2
	percDecal.position.set(percX, percTopY + 0.00245, percZ)
	percGroup.add(percDecal)

	// Compact square brushed-silver aluminum heatsink (`24×24mm`) over LSI SAS3008 ROC + diagonal spring wire clip
	const h330HsX = percX + 0.014
	const h330HsZ = percZ + 0.002
	const h330Silver = steel('#d0d6e0', 0.28)
	const hsBase = box(0.024, 0.0022, 0.024, h330Silver)
	hsBase.position.set(h330HsX, percTopY + 0.0034, h330HsZ)
	percGroup.add(hsBase)

	for (let pf = 0; pf < 6; pf++) {
		const hsFin = box(0.002, 0.0068, 0.024, h330Silver)
		hsFin.position.set(
			h330HsX - 0.01 + pf * 0.004,
			percTopY + 0.0045 + 0.0034,
			h330HsZ
		)
		percGroup.add(hsFin)
	}

	const springClip = box(0.031, 0.001, 0.0014, capMat)
	springClip.rotation.y = Math.PI / 4
	springClip.position.set(h330HsX, percTopY + 0.0118, h330HsZ)
	percGroup.add(springClip)

	// Two Dell-blue monolithic card retention latch tabs at the left & right card edges
	const dellLatchBlue = plastic('#3c88de', 0.44)
	for (const sideSign of [-1, 1] as const) {
		const latchPlunger = box(0.0055, 0.0095, 0.011, dellLatchBlue)
		latchPlunger.position.set(
			percX + sideSign * (percW / 2 - 0.0015),
			percTopY + 0.0058,
			percZ - 0.014
		)
		percGroup.add(latchPlunger)
	}

	// Monolithic dual-channel Mini-SAS HD backplane cable connector + blue pull tab
	const percSasPort = box(0.022, 0.0105, 0.024, plastic('#20242c', 0.5))
	percSasPort.position.set(percX - 0.019, percTopY + 0.0076, percZ + 0.006)
	percGroup.add(percSasPort)
	const percBlueTag = box(0.015, 0.0014, 0.018, dellLatchBlue)
	percBlueTag.position.set(percX - 0.019, percTopY + 0.0132, percZ + 0.006)
	percGroup.add(percBlueTag)

	boardZone.add(percGroup)
	boardZone.add(buildInternalUsbAndBootNvme(compBotY))

	// Floor-routed twin braided Mini-SAS HD cables running along pcbTopY + 0.004 near the +X edge
	const sasCableMat = plastic('#121419', 0.55)
	for (const czOff of [-0.004, 0.004]) {
		const sasCurve = new CatmullRomCurve3([
			new Vector3(0.155 + czOff * 2, pcbTopY + 0.016, -0.115),
			new Vector3(0.205, pcbTopY + 0.005, -0.14),
			new Vector3(0.207, pcbTopY + 0.004, -0.28),
			new Vector3(0.198, pcbTopY + 0.006, -0.382),
			new Vector3(percX - 0.02, percTopY + 0.008, percZ + czOff),
		])
		boardZone.add(
			new Mesh(new TubeGeometry(sasCurve, 20, 0.0024, 8, false), sasCableMat)
		)
	}

	return { boardZone, pcbTopY }
}

/**
 * Models the grounded Dual-PSU Cage, 4× GbE NDC, and ALL THREE PCIe Expansion Risers:
 * - Riser 1 (+X right bay, Slots 1–3 LP facing +X) with a generic PCIe x4-to-NVMe M.2 adapter + M.2 2280 SSD in the top slot
 * - Riser 2 (right next to Riser 1 & flipped so Slots 4–5 FH face -X, opposite to Riser 1!)
 * - Riser 3 (center-left beside PSU cage & flipped so Slots 6–7 FH face -X, cantilevering cards over the Dual PSUs!)
 */
function buildPsuCageAndThreeRisers(
	H: number,
	DEPTH: number,
	bodyW: number,
	pcbTopY: number
): Group {
	const rearZone = new Group()
	const galvZinc = steel('#c0c6ce', 0.36)
	const riserPcbMat = plastic('#195828', 0.55)
	const darkPlastic = plastic('#181a20', 0.52)
	const slotBlack = plastic('#0e1014', 0.6)
	const dellBlue = plastic('#448ce0', 0.44)
	const creamHeader = plastic('#ece6d4', 0.5)

	const compBotY = pcbTopY + 0.00035

	// --- 1. Grounded Dual-PSU Power Distribution Cage (-X rear, seated cleanly above pcbTopDecal!) ---
	const psuCageH = 0.0386
	const psuCageD = 0.172
	const psuCageZ = -DEPTH + 0.007 + psuCageD / 2
	const psuCageCy = compBotY + psuCageH / 2
	const psuTopY = compBotY + psuCageH

	const psuCage = box(0.202, psuCageH, psuCageD, galvZinc)
	psuCage.position.set(-0.116, psuCageCy, psuCageZ)
	rearZone.add(psuCage)

	// Stamped perforated galvanized front wall decal facing the internal USB / M.2 channel (+Z face of PSU cage)
	const psuFrontVent = new Mesh(
		new PlaneGeometry(0.198, psuCageH - 0.003),
		new MeshStandardMaterial({
			map: psuCageFrontVentTexture(),
			metalness: 0.5,
			roughness: 0.4,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		})
	)
	psuFrontVent.position.set(-0.116, psuCageCy, psuCageZ + psuCageD / 2 + 0.0004)
	rearZone.add(psuFrontVent)

	// Grounded black Mylar insulator sheet + blue rivet cleanly above PSU cage roof (matching Pasted Image 1!)
	const psuBlackSheet = box(0.186, 0.0014, 0.156, darkPlastic)
	psuBlackSheet.position.set(-0.109, psuTopY + 0.0009, psuCageZ + 0.004)
	rearZone.add(psuBlackSheet)

	const psuBluePin = new Mesh(
		new CylinderGeometry(0.0032, 0.0032, 0.0024, 10),
		dellBlue
	)
	psuBluePin.position.set(-0.032, psuTopY + 0.0014, psuCageZ - 0.024)
	rearZone.add(psuBluePin)

	// Low-profile PSU midplane trim bar + dual PSU gold-finger edge receptacles (`J_PS1` & `J_PS2` — Pasted Image 2!)
	const psuFrontFaceZ = psuCageZ + psuCageD / 2
	const psuMidTrim = box(0.146, 0.0052, 0.0034, darkPlastic)
	psuMidTrim.position.set(-0.141, compBotY + 0.0026, psuFrontFaceZ + 0.0017)
	rearZone.add(psuMidTrim)

	const psuTrimScrew = new Mesh(
		new CylinderGeometry(0.0022, 0.0022, 0.0012, 12),
		galvZinc
	)
	psuTrimScrew.position.set(-0.132, compBotY + 0.0056, psuFrontFaceZ + 0.0019)
	rearZone.add(psuTrimScrew)

	for (const psConnX of [-0.094, -0.172]) {
		const psuEdgeConn = box(0.034, 0.0064, 0.0032, slotBlack)
		psuEdgeConn.position.set(psConnX, compBotY + 0.0032, psuFrontFaceZ + 0.0016)
		rearZone.add(psuEdgeConn)
	}

	// --- 2. Grounded Dell 0C63DV / 0FM487 rNDC (2× 10GbE SFP+ cages + 2× 1GbE RJ45 + 10GbE Heatsink) ---
	const ndcGroup = new Group()
	ndcGroup.name = 'r730-ndc-sfp'
	const ndcX = 0.054
	const ndcZ = -DEPTH + 0.052
	const ndcW = 0.086
	const ndcD = 0.092
	const ndcStandH = 0.0042

	const ndcConn = box(0.038, ndcStandH, 0.018, slotBlack)
	ndcConn.position.set(ndcX, compBotY + ndcStandH / 2, ndcZ + 0.024)
	ndcGroup.add(ndcConn)

	const ndcPcbY = compBotY + ndcStandH + 0.0011
	const ndcPcb = box(ndcW, 0.0022, ndcD, riserPcbMat)
	ndcPcb.position.set(ndcX, ndcPcbY, ndcZ)
	ndcGroup.add(ndcPcb)

	const ndcTop = new Mesh(
		new PlaneGeometry(ndcW - 0.0014, ndcD - 0.0014),
		new MeshStandardMaterial({
			map: ndcSfpPcbTexture(),
			roughness: 0.52,
			metalness: 0.08,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		})
	)
	ndcTop.rotation.x = -Math.PI / 2
	ndcTop.position.set(ndcX, ndcPcbY + 0.00135, ndcZ)
	ndcGroup.add(ndcTop)

	const ndcSurfY = ndcPcbY + 0.0011
	const sfpSteel = steel('#cfd5df', 0.26)

	// 2× Long internal brushed stainless-steel 10GbE SFP+ transceiver cages on +X half (aligned w/ rear SFP+ ports!)
	for (const sfpX of [0.08, 0.061]) {
		const sfpCage = box(0.015, 0.0108, 0.048, sfpSteel)
		sfpCage.position.set(sfpX, ndcSurfY + 0.0054, -DEPTH + 0.03)
		ndcGroup.add(sfpCage)
	}

	// Dual shielded 1GbE RJ45 modular jack housing on -X rear half (aligned w/ rear RJ45 ports!)
	const rj45Block = box(0.036, 0.0112, 0.024, steel('#a6adb8', 0.36))
	rj45Block.position.set(0.032, ndcSurfY + 0.0056, -DEPTH + 0.018)
	ndcGroup.add(rj45Block)

	// Finned silver 10GbE controller heatsink (Intel X520 / BCM57800S) + black 1GbE I350 controller chip
	const tenGbeHs = box(0.025, 0.0085, 0.025, steel('#c4cbd6', 0.3))
	tenGbeHs.position.set(ndcX + 0.014, ndcSurfY + 0.0043, ndcZ + 0.018)
	ndcGroup.add(tenGbeHs)

	const oneGbeChip = box(0.014, 0.0024, 0.014, darkPlastic)
	oneGbeChip.position.set(ndcX - 0.018, ndcSurfY + 0.0012, ndcZ + 0.006)
	ndcGroup.add(oneGbeChip)

	// 2 captive Dell-blue rNDC mounting thumbscrews at the front corners
	for (const tx of [-0.036, 0.036]) {
		const post = new Mesh(
			new CylinderGeometry(0.0024, 0.0024, ndcStandH, 10),
			sfpSteel
		)
		post.position.set(ndcX + tx, compBotY + ndcStandH / 2, ndcZ + 0.038)
		ndcGroup.add(post)

		const blueScrew = new Mesh(
			new CylinderGeometry(0.0036, 0.0036, 0.0036, 12),
			dellBlue
		)
		blueScrew.position.set(ndcX + tx, ndcSurfY + 0.0018, ndcZ + 0.038)
		ndcGroup.add(blueScrew)
	}

	rearZone.add(ndcGroup)

	// Shared non-clipping vertical bounds for Risers 1, 2, and 3:
	// Riser PCBs & spines sit strictly BETWEEN moboSlotTopY and topBarBotY so zero green/silver triangles clip slots or bars!
	const moboSlotH = 0.0064
	const moboSlotCy = compBotY + moboSlotH / 2
	const moboSlotTopY = compBotY + moboSlotH
	const r1TopY = H / 2 - 0.0045
	const topBarH = 0.0042
	const riserBodyBotY = moboSlotTopY + 0.00025
	const riserBodyTopY = r1TopY - topBarH / 2 - 0.00025
	const riserBodyH = riserBodyTopY - riserBodyBotY
	const riserBodyCy = (riserBodyBotY + riserBodyTopY) / 2
	const riserPcbT = 0.0024

	// --- 3. RISER 1 (+X Edge Bay, Half-Height / Low-Profile ~68mm wide, stamped galvanized metal cage + 'NVME PRO' adapter) ---
	const r1X = 0.15
	const r1D = 0.138
	const r1Z = -DEPTH + 0.008 + r1D / 2

	const r1MoboSlot = box(0.0072, moboSlotH, r1D - 0.016, slotBlack)
	r1MoboSlot.position.set(r1X, moboSlotCy, r1Z)
	rearZone.add(r1MoboSlot)

	const r1Pcb = box(riserPcbT, riserBodyH, r1D - 0.004, riserPcbMat)
	r1Pcb.position.set(r1X, riserBodyCy, r1Z)
	rearZone.add(r1Pcb)

	const r1Spine = box(0.002, riserBodyH, r1D - 0.008, galvZinc)
	r1Spine.position.set(r1X - riserPcbT / 2 - 0.0013, riserBodyCy, r1Z)
	rearZone.add(r1Spine)

	const r1TopBar = box(0.009, topBarH, r1D - 0.018, darkPlastic)
	r1TopBar.position.set(r1X, r1TopY, r1Z + 0.007)
	rearZone.add(r1TopBar)

	// 3 horizontal Half-Height / Low-Profile black PCIe x8 slots strictly flush on +X face of r1Pcb (zero green bleed!)
	const r1TopSlotY = H / 2 - 0.0145
	const lpSlotW = 0.0068
	for (let s = 0; s < 3; s++) {
		const sy = r1TopSlotY - s * 0.013
		const pcieSlot = box(lpSlotW, 0.0054, 0.068, slotBlack)
		pcieSlot.position.set(
			r1X + riserPcbT / 2 + lpSlotW / 2 + 0.0002,
			sy,
			r1Z - 0.006
		)
		rearZone.add(pcieSlot)
	}
	const pwrW = 0.007
	const r1Pwr = box(pwrW, 0.0105, 0.013, creamHeader)
	r1Pwr.position.set(
		r1X + riserPcbT / 2 + pwrW / 2 + 0.0002,
		r1TopY - 0.013,
		r1Z + r1D / 2 - 0.011
	)
	rearZone.add(r1Pwr)

	// Full 3D stamped galvanized Riser 1 metal cage (`04922N`: non-overlapping outer wall, corner lip, & notched oval-slotted roof!)
	const r1OuterX = bodyW / 2 - 0.004
	const outerWallH = r1TopY - 0.0024 - compBotY
	const r1OuterSupport = box(0.0028, outerWallH, r1D - 0.004, galvZinc)
	r1OuterSupport.position.set(r1OuterX, compBotY + outerWallH / 2, r1Z)
	rearZone.add(r1OuterSupport)

	const r1FrontCornerLip = box(0.011, outerWallH, 0.0024, galvZinc)
	r1FrontCornerLip.position.set(
		r1OuterX - 0.007,
		compBotY + outerWallH / 2,
		r1Z + r1D / 2 - 0.0006
	)
	rearZone.add(r1FrontCornerLip)

	const roofMinX = r1X + 0.0052
	const roofMaxX = r1OuterX + 0.0012
	const roofSpanW = roofMaxX - roofMinX
	const roofD = r1D - 0.016
	const r1CageRoof = new Mesh(
		createRiser1CageRoofGeometry(roofSpanW, roofD),
		galvZinc
	)
	r1CageRoof.rotation.x = -Math.PI / 2
	r1CageRoof.position.set(
		(roofMinX + roofMaxX) / 2,
		r1TopY - 0.002,
		r1Z + 0.006
	)
	rearZone.add(r1CageRoof)

	const r1RearLatch = box(0.01, 0.012, 0.013, dellBlue)
	r1RearLatch.position.set(r1X + 0.003, r1TopY - 0.0035, -DEPTH + 0.015)
	rearZone.add(r1RearLatch)

	// User's 'NVME PRO' Half-Height PCIe x4-to-M.2 Adapter + M.2 2280 SSD + Grooved Black Heatsink in Riser 1's top slot
	rearZone.add(buildNvmePcieAdapter(r1X, r1OuterX, r1TopSlotY, DEPTH))

	// --- 4. RISER 2 (Right next to Riser 1 & FLIPPED — Full-Height ~142mm wide bay, zero slot/PCB clipping!) ---
	const r2X = 0.134
	const r2D = 0.14
	const r2Z = -DEPTH + 0.008 + r2D / 2

	const r2MoboSlot = box(0.0072, moboSlotH, r2D - 0.016, slotBlack)
	r2MoboSlot.position.set(r2X, moboSlotCy, r2Z)
	rearZone.add(r2MoboSlot)

	const r2Pcb = box(riserPcbT, riserBodyH, r2D - 0.004, riserPcbMat)
	r2Pcb.position.set(r2X, riserBodyCy, r2Z)
	rearZone.add(r2Pcb)

	const r2Spine = box(0.002, riserBodyH, r2D - 0.008, galvZinc)
	r2Spine.position.set(r2X + riserPcbT / 2 + 0.0013, riserBodyCy, r2Z)
	rearZone.add(r2Spine)

	const r2TopBar = box(0.009, topBarH, r2D - 0.018, darkPlastic)
	r2TopBar.position.set(r2X, r1TopY, r2Z + 0.007)
	rearZone.add(r2TopBar)

	const fhSlotW = 0.0072
	const fhSlotD = 0.084
	for (let s = 0; s < 2; s++) {
		const sy = H / 2 - 0.012 - s * 0.0155
		const x16Slot = box(fhSlotW, 0.0056, fhSlotD, slotBlack)
		x16Slot.position.set(
			r2X - riserPcbT / 2 - fhSlotW / 2 - 0.0002,
			sy,
			r2Z - 0.012
		)
		rearZone.add(x16Slot)

		const lockClip = box(0.0058, 0.0066, 0.0046, creamHeader)
		lockClip.position.set(
			r2X - riserPcbT / 2 - 0.0033,
			sy,
			r2Z - 0.012 + fhSlotD / 2 + 0.0028
		)
		rearZone.add(lockClip)
	}
	const r2Pwr = box(pwrW, 0.0105, 0.013, creamHeader)
	r2Pwr.position.set(
		r2X - riserPcbT / 2 - pwrW / 2 - 0.0002,
		r1TopY - 0.013,
		r2Z + r2D / 2 - 0.01
	)
	rearZone.add(r2Pwr)

	const r2RearLatch = box(0.01, 0.012, 0.013, dellBlue)
	r2RearLatch.position.set(r2X - 0.002, r1TopY - 0.0035, -DEPTH + 0.015)
	rearZone.add(r2RearLatch)

	// --- 5. RISER 3 (Beside PSU cage at -0.008 & FLIPPED — Full-Height ~138mm wide bay over Dual PSUs, zero clipping!) ---
	const r3X = -0.008
	const r3D = 0.14
	const r3Z = -DEPTH + 0.008 + r3D / 2

	const r3MoboSlot = box(0.0072, moboSlotH, r3D - 0.016, slotBlack)
	r3MoboSlot.position.set(r3X, moboSlotCy, r3Z)
	rearZone.add(r3MoboSlot)

	const r3Pcb = box(riserPcbT, riserBodyH, r3D - 0.004, riserPcbMat)
	r3Pcb.position.set(r3X, riserBodyCy, r3Z)
	rearZone.add(r3Pcb)

	const r3Spine = box(0.002, riserBodyH, r3D - 0.008, galvZinc)
	r3Spine.position.set(r3X + riserPcbT / 2 + 0.0013, riserBodyCy, r3Z)
	rearZone.add(r3Spine)

	const r3TopBar = box(0.009, topBarH, r3D - 0.018, darkPlastic)
	r3TopBar.position.set(r3X, r1TopY, r3Z + 0.007)
	rearZone.add(r3TopBar)

	const r3OverhangLip = box(0.018, 0.002, r3D - 0.02, galvZinc)
	r3OverhangLip.position.set(r3X - 0.014, r1TopY - 0.001, r3Z + 0.007)
	rearZone.add(r3OverhangLip)

	for (let s = 0; s < 2; s++) {
		const sy = H / 2 - 0.012 - s * 0.0145
		const r3Slot = box(fhSlotW, 0.0056, fhSlotD, slotBlack)
		r3Slot.position.set(
			r3X - riserPcbT / 2 - fhSlotW / 2 - 0.0002,
			sy,
			r3Z - 0.012
		)
		rearZone.add(r3Slot)

		const lockClip = box(0.0058, 0.0066, 0.0046, creamHeader)
		lockClip.position.set(
			r3X - riserPcbT / 2 - 0.0033,
			sy,
			r3Z - 0.012 + fhSlotD / 2 + 0.0028
		)
		rearZone.add(lockClip)
	}
	const r3Pwr = box(pwrW, 0.0105, 0.013, creamHeader)
	const r3PwrY = r1TopY - 0.013
	const r3PwrZ = r3Z + r3D / 2 - 0.01
	r3Pwr.position.set(r3X - riserPcbT / 2 - pwrW / 2 - 0.0002, r3PwrY, r3PwrZ)
	rearZone.add(r3Pwr)

	// Mated white 4-pin 'RISER' power plug + yellow/black wire arcs + braided sleeve over PSU cage (Pasted Image 1 & 2!)
	const r3PlugX = r3X - riserPcbT / 2 - pwrW - 0.0042
	const r3Plug = box(0.0082, 0.0096, 0.0122, creamHeader)
	r3Plug.position.set(r3PlugX, r3PwrY, r3PwrZ)
	rearZone.add(r3Plug)

	const yellowWireMat = plastic('#e0b622', 0.45)
	for (const [wyOff, wzOff, isYellow] of [
		[0.0022, -0.0025, true],
		[0.0022, 0.0025, true],
		[-0.0022, -0.0025, false],
		[-0.0022, 0.0025, false],
	] as const) {
		const leadCurve = new CatmullRomCurve3([
			new Vector3(r3PlugX - 0.0038, r3PwrY + wyOff, r3PwrZ + wzOff),
			new Vector3(
				r3PlugX - 0.011,
				r3PwrY - 0.004 + wyOff * 0.6,
				r3PwrZ + 0.012
			),
			new Vector3(-0.041, psuTopY + 0.0055, psuFrontFaceZ - 0.012),
		])
		rearZone.add(
			new Mesh(
				new TubeGeometry(leadCurve, 10, 0.00105, 6, false),
				isYellow ? yellowWireMat : darkPlastic
			)
		)
	}

	const braidedSleeveCurve = new CatmullRomCurve3([
		new Vector3(-0.04, psuTopY + 0.0052, psuFrontFaceZ - 0.012),
		new Vector3(-0.095, psuTopY + 0.0048, psuFrontFaceZ - 0.008),
		new Vector3(-0.165, psuTopY + 0.005, psuFrontFaceZ - 0.01),
		new Vector3(-0.204, psuTopY + 0.002, psuFrontFaceZ + 0.008),
		new Vector3(-0.208, compBotY + 0.0085, -0.388),
	])
	rearZone.add(
		new Mesh(
			new TubeGeometry(braidedSleeveCurve, 20, 0.0032, 8, false),
			slotBlack
		)
	)

	const r3RearLatch = box(0.01, 0.012, 0.013, dellBlue)
	r3RearLatch.position.set(r3X - 0.002, r1TopY - 0.0035, -DEPTH + 0.015)
	rearZone.add(r3RearLatch)

	return rearZone
}

/**
 * Complete, zero-floating-parts Dell PowerEdge R730 Interior:
 * Slotted galvanized SFF bay floor/ceiling combs, 6× orange-impeller hot-swap fans,
 * grounded 3D multi-layer green motherboard (`0599V5`) on standoffs w/ VRM phases,
 * dual stepped Xeon heatsinks, 24× 3D DDR4 DIMM sockets, PCH/iDRAC8/IDSDM/CR2032,
 * grounded PERC H730 Mini RAID card, galvanized Dual-PSU cage, 4× GbE NDC, and
 * all three grounded PCIe expansion risers (Riser 1, Riser 2, and Riser 3; no GPU).
 */
export function buildR730Interior(
	H: number,
	DEPTH: number,
	bodyW: number
): Group {
	const interior = new Group()
	interior.add(buildDriveCageAndFanWall(H, bodyW))
	const { boardZone, pcbTopY } = buildMotherboardAndComponents(H, bodyW)
	interior.add(boardZone)
	interior.add(buildPsuCageAndThreeRisers(H, DEPTH, bodyW, pcbTopY))
	return interior
}
