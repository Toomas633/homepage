import {
	CanvasTexture,
	Group,
	LinearMipmapLinearFilter,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	PlaneGeometry,
	SRGBColorSpace,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { brushedTexture, plastic, steel } from '../../materials'
import { OPENING_W, PANEL_W, slotY, U } from '../../rack'
import { tag, shadows, box } from '../shared'
import { buildR730Bezel } from './bezel'
import { buildR730SffCaddy, createR730CaddyResources } from './caddy'
import { buildR730ControlPanel } from './panel'
import { buildR730Interior } from './interior'
import { buildR730Rails } from './rails'
import { buildR730Rear } from './rear'
import { buildR730Shroud } from './shroud'

function bayNumbersStripTexture(
	bayAreaW: number,
	pitch: number,
	dividerW: number
): CanvasTexture {
	const w = 1024
	const h = 32
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#14161b'
		ctx.fillRect(0, 0, w, h)
		ctx.fillStyle = '#dfe4ec'
		ctx.font = 'bold 16px Arial'
		ctx.textAlign = 'center'
		ctx.textBaseline = 'middle'
		for (let i = 0; i < 16; i++) {
			const offset = i < 8 ? 0 : dividerW
			const xLocal = pitch / 2 + i * pitch + offset
			const px = (xLocal / bayAreaW) * w
			ctx.fillText(String(i), px, h / 2 + 1)
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function drawFrontTopSlots(ctx: CanvasRenderingContext2D, h: number): void {
	ctx.fillStyle = '#181a20'
	for (let row = 0; row < 2; row++) {
		const sy = h - 34 + row * 14
		for (let col = 0; col < 58; col++) {
			if (col === 19 || col === 38) continue
			ctx.fillRect(18 + col * 17, sy, 11, 8)
		}
	}
}

function drawFrontTopLeftSticker(ctx: CanvasRenderingContext2D): void {
	ctx.fillStyle = '#262930'
	ctx.fillRect(46, 36, 175, 145)
	ctx.fillStyle = '#cfd4dc'
	ctx.font = 'bold 14px Arial'
	ctx.fillText('PowerEdge R730', 58, 60)
	for (let r = 0; r < 5; r++) {
		ctx.fillRect(58, 76 + r * 18, 145, 6)
	}
}

function drawFrontTopCenterSticker(ctx: CanvasRenderingContext2D): void {
	ctx.fillStyle = '#eef1f5'
	ctx.fillRect(256, 26, 480, 166)
	ctx.strokeStyle = '#7e848e'
	ctx.lineWidth = 2
	ctx.strokeRect(256, 26, 480, 166)
	ctx.fillStyle = '#d96b27'
	ctx.fillRect(268, 36, 215, 22)
	ctx.fillRect(502, 36, 220, 22)
	ctx.fillRect(390, 108, 92, 18)
	ctx.fillRect(620, 108, 102, 18)
	ctx.fillStyle = '#5c626c'
	for (let r = 0; r < 4; r++) {
		ctx.fillRect(268, 70 + r * 26, 110, 8)
		ctx.fillRect(502, 70 + r * 26, 105, 8)
	}
}

function drawFrontTopQrlSticker(ctx: CanvasRenderingContext2D): void {
	ctx.fillStyle = '#eef1f5'
	ctx.fillRect(760, 26, 220, 166)
	ctx.strokeRect(760, 26, 220, 166)
	ctx.fillStyle = '#d96b27'
	ctx.fillRect(768, 34, 204, 14)
	ctx.fillStyle = '#181a20'
	for (let qrY = 0; qrY < 8; qrY++) {
		for (let qrX = 0; qrX < 8; qrX++) {
			if ((qrX + qrY * 3) % 2 === 0 || qrX === 0 || qrY === 0) {
				ctx.fillRect(896 + qrX * 9, 64 + qrY * 9, 7, 7)
			}
		}
	}
	ctx.font = 'bold 13px Arial'
	ctx.fillText('Quick Resource Locator', 772, 174)
}

function frontTopServiceStripTexture(): CanvasTexture {
	const w = 1024
	const h = 256
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#c2c7cf'
		ctx.fillRect(0, 0, w, h)
		drawFrontTopSlots(ctx, h)
		drawFrontTopLeftSticker(ctx)
		drawFrontTopCenterSticker(ctx)
		drawFrontTopQrlSticker(ctx)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function intelXeonBadgeTexture(): CanvasTexture {
	const w = 96
	const h = 112
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#1468b8'
		ctx.fillRect(0, 0, w, h)
		ctx.strokeStyle = '#c8d6e8'
		ctx.lineWidth = 5
		ctx.strokeRect(3, 3, w - 6, h - 6)
		ctx.fillStyle = '#ffffff'
		ctx.font = 'bold 22px Arial'
		ctx.textAlign = 'center'
		ctx.fillText('intel', w / 2, 42)
		ctx.font = 'bold 18px Arial'
		ctx.fillStyle = '#bfe0ff'
		ctx.fillText('XEON', w / 2, 74)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function buildRackEars(H: number, bodyW: number, slide: Group) {
	// Sculpted matte-charcoal Dell 13G Slam-Latch Rack Ears + lower-right Intel Xeon sticker (Pasted Image 1, 2, 8, 10!)
	const earMat = plastic('#23262c', 0.48)
	const latchMat = plastic('#2c3038', 0.44)
	const earW = (PANEL_W - bodyW) / 2 + 0.003

	for (const side of [-1, 1]) {
		const earX = side * (PANEL_W / 2 - earW / 2)
		const upperEar = new Mesh(
			new RoundedBoxGeometry(earW, H * 0.56, 0.016, 2, 0.002),
			earMat
		)
		upperEar.position.set(earX, H * 0.22, 0.006)
		slide.add(upperEar)

		const slamPaddle = new Mesh(
			new RoundedBoxGeometry(earW - 0.001, H * 0.43, 0.018, 2, 0.002),
			latchMat
		)
		slamPaddle.position.set(earX, -H * 0.285, 0.0075)
		slide.add(slamPaddle)
	}

	const intelMat = new MeshBasicMaterial({ map: intelXeonBadgeTexture() })
	intelMat.toneMapped = false
	const intelBadge = new Mesh(new PlaneGeometry(0.011, 0.013), intelMat)
	intelBadge.position.set(PANEL_W / 2 - earW / 2, -H / 2 + 0.011, 0.0168)
	slide.add(intelBadge)
}

function buildTopCovers(
	H: number,
	DEPTH: number,
	bodyW: number,
	slide: Group
): Group {
	const galvZinc = steel('#bcc2ca', 0.4)

	// Fixed front galvanized cover strip (~98mm deep, exposing the SAS backplane trench behind it when lid lifts off — Pasted Image 1–4!)
	const frontStripD = 0.098
	const frontCover = box(bodyW, 0.003, frontStripD, galvZinc)
	frontCover.position.set(0, H / 2 - 0.0015, -frontStripD / 2)
	slide.add(frontCover)

	const topStickerPlane = new Mesh(
		new PlaneGeometry(bodyW - 0.006, frontStripD - 0.004),
		new MeshStandardMaterial({
			map: frontTopServiceStripTexture(),
			metalness: 0.32,
			roughness: 0.48,
		})
	)
	topStickerPlane.rotation.x = -Math.PI / 2
	topStickerPlane.position.set(0, H / 2 + 0.0003, -frontStripD / 2)
	slide.add(topStickerPlane)

	// Removable brushed-galvanized Top Lid w/ stamped front rib & CENTERED rectangular black Dell release latch (Pasted Image 6, 8, 9, 10!)
	const lid = new Group()
	const lidD = DEPTH - frontStripD
	const lidCenterZ = -frontStripD - lidD / 2
	const lidMat = new MeshStandardMaterial({
		map: brushedTexture('#c0c6ce', '#9ea4ae'),
		metalness: 0.52,
		roughness: 0.42,
	})
	const lidPlate = box(bodyW, 0.0032, lidD, lidMat)
	lidPlate.position.set(0, H / 2 - 0.0016, lidCenterZ)
	lid.add(lidPlate)

	// Stamped transverse stiffening rib across front of removable lid (Pasted Image 8 & 10)
	const stampedRib = box(bodyW - 0.06, 0.0015, 0.012, steel('#adb3bc', 0.4))
	stampedRib.position.set(0, H / 2 + 0.0006, -frontStripD - 0.042)
	lid.add(stampedRib)

	// Centered rectangular black lift-and-rotate cover latch w/ blue lock indicator (x = 0 — Pasted Image 6, 8, 9, 10!)
	const latchRecess = box(0.036, 0.003, 0.064, plastic('#17191e', 0.5))
	latchRecess.position.set(0, H / 2 + 0.0008, -0.295)
	lid.add(latchRecess)

	const latchHandle = new Mesh(
		new RoundedBoxGeometry(0.028, 0.0035, 0.052, 2, 0.002),
		plastic('#262930', 0.45)
	)
	latchHandle.position.set(0, H / 2 + 0.0018, -0.295)
	lid.add(latchHandle)

	const latchLock = box(0.005, 0.004, 0.005, plastic('#3882d6', 0.45))
	latchLock.position.set(0, H / 2 + 0.0022, -0.276)
	lid.add(latchLock)

	slide.add(lid)
	return lid
}

export function buildR730(): {
	group: Group
	slide: Group
	midRails: Group
	lid: Group
	shroud: Group
	bezel: Group
	caddies: Group[]
} {
	const group = new Group()
	const slide = new Group()
	group.add(slide)

	const H = 2 * U - 0.003
	const DEPTH = 0.6
	const bodyW = OPENING_W - 0.006
	const galvZinc = steel('#aeb4be', 0.42)

	// Galvanized steel chassis floor & side walls (open top covered by frontCover + removable lid)
	const floor = box(bodyW, 0.003, DEPTH, steel('#9ea4ae', 0.46))
	floor.position.set(0, -H / 2 + 0.0015, -DEPTH / 2)
	slide.add(floor)

	for (const side of [-1, 1]) {
		const wall = box(0.003, H, DEPTH, galvZinc)
		wall.position.set((side * bodyW) / 2, 0, -DEPTH / 2)
		slide.add(wall)
	}

	// Galvanized rear panel (Risers 1-3, System I/O w/ teal serial + blue VGA + grab handle, Dual 1U 750W PSUs)
	slide.add(buildR730Rear(H, DEPTH, bodyW))

	// Left 1/3 Front Control / Optical / USB-SD / Square-Grille Module (cpW = 0.145m, matching Pasted Image 1 & 2!)
	const cpW = 0.145
	slide.add(buildR730ControlPanel(H, bodyW, cpW))

	// Right 2/3: 16× vertical 2.5" SFF hot-swap caddies in two 8-bay cages (0–7 | 8–15)
	const bayX0 = -bodyW / 2 + 0.003 + cpW + 0.003
	const bayAreaW = bodyW / 2 - 0.003 - bayX0
	const dividerW = 0.005
	const pitch = (bayAreaW - dividerW) / 16
	const trayW = pitch - 0.0014
	const trayH = H - 0.0105
	const trayY = -H / 2 + 0.0025 + trayH / 2

	const caddyResources = createR730CaddyResources(trayW, trayH)

	const caddies: Group[] = []
	for (let i = 0; i < 16; i++) {
		const tray = buildR730SffCaddy(i, caddyResources)
		const groupOffset = i < 8 ? 0 : dividerW
		tray.position.set(bayX0 + pitch / 2 + i * pitch + groupOffset, trayY, 0.001)
		tray.userData.baseZ = 0.001
		caddies.push(tray)
		slide.add(tray)
	}

	// Black vertical cage divider between Left Media Bay and Bay 0, and between Bay 7 and Bay 8
	const leftDivider = box(0.003, H - 0.003, 0.01, plastic('#14161b', 0.55))
	leftDivider.position.set(bayX0 - 0.0015, 0, 0.001)
	slide.add(leftDivider)

	const midDivider = box(
		dividerW,
		trayH + 0.002,
		0.01,
		plastic('#14161b', 0.55)
	)
	midDivider.position.set(bayX0 + 8 * pitch + dividerW / 2, trayY, 0.0015)
	slide.add(midDivider)

	// Crisp black bay-number bezel strip ('0 .. 7 | 8 .. 15') directly above the 16 caddies (Pasted Image 1 & 2!)
	const numStripH = 0.0055
	const numStrip = new Mesh(
		new PlaneGeometry(bayAreaW, numStripH),
		new MeshStandardMaterial({
			map: bayNumbersStripTexture(bayAreaW, pitch, dividerW),
			roughness: 0.5,
			metalness: 0.1,
		})
	)
	numStrip.position.set(
		bayX0 + bayAreaW / 2,
		trayY + trayH / 2 + numStripH / 2 + 0.0005,
		0.0048
	)
	slide.add(numStrip)

	// Slam-latch rack ears + Intel Xeon badge + full 3-stage telescoping Dell B6 ReadyRails II
	buildRackEars(H, bodyW, slide)
	const rails = buildR730Rails(DEPTH, bodyW)
	group.add(rails.outerGroup)
	group.add(rails.midGroup)
	slide.add(rails.innerGroup)

	// Grounded open interior (3D motherboard, Xeon heatsinks, 24 DIMMs, Risers 1/2/3, PERC H730, NDC, Dual PSU cage; zero floating parts)
	const interior = buildR730Interior(H, DEPTH, bodyW)
	interior.name = 'r730-interior'
	interior.traverse((obj) => {
		if ((obj as Mesh).isMesh) {
			obj.userData.skipHighlight = true
		}
	})
	slide.add(interior)

	// Grounded Dell 04V47J cooling air shroud (seated over CPUs & DIMMs, lifted off after the top cover opens!)
	const shroud = buildR730Shroud(H, bodyW)
	shroud.traverse((obj) => {
		if ((obj as Mesh).isMesh) {
			obj.userData.skipHighlight = true
		}
	})
	slide.add(shroud)

	// Front service-label top cover + removable brushed-galvanized top lid
	const lid = buildTopCovers(H, DEPTH, bodyW, slide)

	// Sculpted Dell 13G 2U Front Bezel (removed simultaneously with the top lid)
	const bezel = buildR730Bezel(H)
	slide.add(bezel)

	// Mounted at Slots 1–2 so the slam-latch ears sit proud of the front rack posts (z = 0.02)
	group.position.set(0, slotY(1) + U, 0.021)
	tag(group, 'r730')
	shadows(group)
	// Disable hard directional shadow-casting on fading removable parts so shadows never pop when they fade out
	for (const removable of [shroud, lid, bezel]) {
		removable.traverse((obj) => {
			if ((obj as Mesh).isMesh) {
				obj.castShadow = false
			}
		})
	}
	return {
		group,
		slide,
		midRails: rails.midGroup,
		lid,
		shroud,
		bezel,
		caddies,
	}
}
