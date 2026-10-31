import {
	CanvasTexture,
	CylinderGeometry,
	Group,
	LinearMipmapLinearFilter,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	PlaneGeometry,
	SRGBColorSpace,
	TorusGeometry,
} from 'three'
import { led as ledMaterial, plastic, steel } from '../../materials'
import { box } from '../shared'

function topControlFasciaTexture(): CanvasTexture {
	const w = 512
	const h = 96
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#181a1f'
		ctx.fillRect(0, 0, w, h)

		// Crisp white DELL mark at top-left (Pasted Image 2 & 5)
		ctx.fillStyle = '#e4e8ef'
		ctx.font = 'bold 21px Arial'
		ctx.textAlign = 'left'
		ctx.fillText('DELL', 14, 24)

		// Tiny health / padlock / VGA monitor silkscreen icons
		ctx.fillStyle = '#aeb4be'
		ctx.font = 'bold 12px Arial'
		ctx.fillText('⏻', 24, 62)
		ctx.fillText('🔒', 66, 74)
		ctx.strokeStyle = '#aeb4be'
		ctx.lineWidth = 1.6
		ctx.strokeRect(126, 74, 18, 11)

		// '<' '✓' '>' 3-button cluster frame
		for (let b = 0; b < 3; b++) {
			const bx = 204 + b * 25
			ctx.fillStyle = '#23262e'
			ctx.fillRect(bx, 38, 21, 20)
			ctx.strokeStyle = '#4e5460'
			ctx.lineWidth = 1.2
			ctx.strokeRect(bx, 38, 21, 20)
			ctx.fillStyle = '#dcdfe6'
			ctx.font = 'bold 13px Arial'
			ctx.textAlign = 'center'
			ctx.fillText(['<', '✓', '>'][b], bx + 10.5, 53)
		}

		// 'PowerEdge R730' silkscreen above the blue LCD on upper right (Pasted Image 1, 2, 5!)
		ctx.fillStyle = '#e4e8ef'
		ctx.font = 'bold 18px Arial'
		ctx.textAlign = 'left'
		ctx.fillText('PowerEdge R730', 318, 24)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function blueDiagnosticsLcdTexture(): CanvasTexture {
	const w = 256
	const h = 64
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#0d5ce0'
		ctx.fillRect(0, 0, w, h)
		ctx.strokeStyle = '#4ea2ff'
		ctx.lineWidth = 2
		ctx.strokeRect(3, 3, w - 6, h - 6)
		ctx.fillStyle = '#eef6ff'
		ctx.font = 'bold 24px monospace'
		ctx.textAlign = 'left'
		ctx.textBaseline = 'middle'
		ctx.fillText('ST: 7Y2K3B2', 14, h / 2 + 1)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function squareIntakeGrilleTexture(): CanvasTexture {
	const w = 512
	const h = 192
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#23262c'
		ctx.fillRect(0, 0, w, h)

		// Outer recessed step border (Pasted Image 1 & 2)
		ctx.strokeStyle = '#333740'
		ctx.lineWidth = 4
		ctx.strokeRect(6, 6, w - 12, h - 12)

		// 16 columns × 6 rows of crisp square air-intake openings (Pasted Image 1, 2, 5, 8!)
		const cols = 16
		const rows = 6
		const padX = 22
		const padY = 22
		const cellW = (w - padX * 2) / cols
		const cellH = (h - padY * 2) / rows
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < cols; c++) {
				const x = padX + c * cellW + 3
				const y = padY + r * cellH + 3
				const holeW = cellW - 6
				const holeH = cellH - 6
				// Subtle shallow recessed lip on outer ring cells, deep black through-holes on inner 14×4 core (exact Pasted Image 1 & 2!)
				const isInner = r >= 1 && r <= rows - 2 && c >= 1 && c <= cols - 2
				ctx.fillStyle = isInner ? '#07080a' : '#16181d'
				ctx.fillRect(x, y, holeW, holeH)
				ctx.fillStyle = 'rgba(255,255,255,0.09)'
				ctx.fillRect(x, y + holeH - 2, holeW, 2)
			}
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

export function buildR730ControlPanel(
	H: number,
	bodyW: number,
	cpW = 0.145
): Group {
	const panel = new Group()
	const x0 = -bodyW / 2 + 0.003
	const cpX = x0 + cpW / 2
	const darkPlastic = plastic('#1b1d22', 0.54)
	const blackCavity = plastic('#08090c', 0.7)
	const portSteel = steel('#a4aab4', 0.36)

	// Solid dark backing housing for the left 1/3 control/media/grille bay
	const backing = box(cpW, H - 0.002, 0.012, darkPlastic)
	backing.position.set(cpX, 0, -0.002)
	panel.add(backing)

	// --- TIER 1: Top Control Strip (DELL, Power, Front VGA, < ✓ >, PowerEdge R730, Blue LCD, EST pull-tab) ---
	const topH = 0.0245
	const topCy = H / 2 - 0.0015 - topH / 2
	const topFascia = new Mesh(
		new PlaneGeometry(cpW - 0.002, topH),
		new MeshStandardMaterial({
			map: topControlFasciaTexture(),
			roughness: 0.48,
			metalness: 0.08,
		})
	)
	topFascia.position.set(cpX, topCy, 0.0042)
	panel.add(topFascia)

	// Recessed round power button + illuminated green power ring
	const pwrX = x0 + 0.0115
	const pwrY = topCy - 0.0022
	const powerCore = new Mesh(
		new CylinderGeometry(0.0034, 0.0034, 0.002, 16),
		plastic('#1f2228', 0.45)
	)
	powerCore.rotation.x = Math.PI / 2
	powerCore.position.set(pwrX, pwrY, 0.0046)
	panel.add(powerCore)

	const powerRing = new Mesh(
		new TorusGeometry(0.0038, 0.0008, 8, 24),
		ledMaterial('#35d44a')
	)
	powerRing.position.set(pwrX, pwrY, 0.0052)
	panel.add(powerRing)

	// Front 15-pin VGA D-sub port + twin hex jackscrews (Pasted Image 1 & 2)
	const vgaX = x0 + 0.038
	const vgaY = topCy - 0.0005
	const vgaShield = box(0.0185, 0.0088, 0.003, portSteel)
	vgaShield.position.set(vgaX, vgaY, 0.0048)
	panel.add(vgaShield)

	const vgaInsert = box(0.0115, 0.0052, 0.002, plastic('#141820', 0.55))
	vgaInsert.position.set(vgaX, vgaY, 0.0058)
	panel.add(vgaInsert)

	for (const sx of [-1, 1]) {
		const hexNut = new Mesh(
			new CylinderGeometry(0.0014, 0.0014, 0.0025, 6),
			portSteel
		)
		hexNut.rotation.x = Math.PI / 2
		hexNut.position.set(vgaX + sx * 0.0072, vgaY, 0.0058)
		panel.add(hexNut)
	}

	// 3 tactile nav micro-buttons ('<', '✓', '>')
	for (let i = 0; i < 3; i++) {
		const btn = box(0.0048, 0.0044, 0.0016, plastic('#2c3038', 0.45))
		btn.position.set(x0 + 0.061 + i * 0.007, topCy - 0.0002, 0.0048)
		panel.add(btn)
	}

	// Bright-blue backlit diagnostics LCD + recessed EST Express Service Tag pull-tab underneath (Pasted Image 1, 2, 5!)
	const lcdX = x0 + 0.111
	const lcdBezel = box(0.034, 0.009, 0.0022, plastic('#0d0f13', 0.4))
	lcdBezel.position.set(lcdX, topCy - 0.0002, 0.0046)
	panel.add(lcdBezel)

	const lcdMat = new MeshBasicMaterial({ map: blueDiagnosticsLcdTexture() })
	lcdMat.toneMapped = false
	const lcdPlane = new Mesh(new PlaneGeometry(0.031, 0.0072), lcdMat)
	lcdPlane.position.set(lcdX, topCy - 0.0002, 0.0059)
	panel.add(lcdPlane)

	const estSlot = box(0.034, 0.0042, 0.0025, blackCavity)
	estSlot.position.set(lcdX, topCy - 0.0088, 0.0046)
	panel.add(estSlot)

	const estSticker = box(0.013, 0.0028, 0.0028, plastic('#3c7ee0', 0.45))
	estSticker.position.set(lcdX, topCy - 0.0088, 0.0052)
	panel.add(estSticker)

	// --- TIER 2: Full-Width Slim Optical Drive (DVD) Bay across middle of left module (Pasted Image 1, 2, 6, 8!) ---
	const oddH = 0.0145
	const oddCy = topCy - topH / 2 - 0.0012 - oddH / 2
	const oddRecess = box(cpW - 0.002, oddH, 0.0025, blackCavity)
	oddRecess.position.set(cpX, oddCy, 0.0042)
	panel.add(oddRecess)

	const oddBezel = box(
		cpW - 0.005,
		oddH - 0.0018,
		0.0024,
		plastic('#22252b', 0.5)
	)
	oddBezel.position.set(cpX, oddCy, 0.005)
	panel.add(oddBezel)

	const oddSlot = box(cpW - 0.026, 0.0012, 0.001, blackCavity)
	oddSlot.position.set(cpX + 0.004, oddCy + 0.001, 0.0062)
	panel.add(oddSlot)

	const oddBtn = box(0.007, 0.0024, 0.0014, plastic('#32363f', 0.45))
	oddBtn.position.set(cpX - 0.014, oddCy - 0.0022, 0.0063)
	panel.add(oddBtn)

	// --- TIER 3: Lower-Left Vertical SD + 2× USB Column + Wide Square-Grid Air Intake Grille (Pasted Image 1, 2, 5, 8!) ---
	const botTopY = oddCy - oddH / 2 - 0.0012
	const botBotY = -H / 2 + 0.0015
	const botH = botTopY - botBotY
	const botCy = (botTopY + botBotY) / 2

	const ioColW = 0.028
	const ioColX = x0 + ioColW / 2
	const ioCol = box(ioColW - 0.001, botH, 0.0024, plastic('#202329', 0.52))
	ioCol.position.set(ioColX, botCy, 0.0048)
	panel.add(ioCol)

	// Vertical vFlash SD card slot on far-left of lower IO block (Pasted Image 1 & 2)
	const vflashSlot = box(0.0026, 0.022, 0.002, blackCavity)
	vflashSlot.position.set(x0 + 0.0085, botCy - 0.001, 0.0058)
	panel.add(vflashSlot)

	// 2 vertically stacked front USB 2.0 ports to the right of the SD slot (Pasted Image 1 & 2!)
	for (const uy of [botCy + 0.009, botCy - 0.0105]) {
		const usbShield = box(0.0062, 0.013, 0.0026, portSteel)
		usbShield.position.set(x0 + 0.02, uy, 0.0054)
		panel.add(usbShield)

		const usbCavity = box(0.0036, 0.0104, 0.002, blackCavity)
		usbCavity.position.set(x0 + 0.02, uy, 0.0062)
		panel.add(usbCavity)
	}

	// Wide 16×6 square-mesh front air-intake grille filling the remaining ~116mm of Tier 3 (Pasted Image 1, 2, 5, 8!)
	const grilleW = cpW - ioColW - 0.001
	const grilleX = x0 + ioColW + 0.001 + grilleW / 2
	const grillePlane = new Mesh(
		new PlaneGeometry(grilleW, botH),
		new MeshStandardMaterial({
			map: squareIntakeGrilleTexture(),
			roughness: 0.52,
			metalness: 0.14,
		})
	)
	grillePlane.position.set(grilleX, botCy, 0.0052)
	panel.add(grillePlane)

	return panel
}
