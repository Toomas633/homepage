import {
	CanvasTexture,
	CatmullRomCurve3,
	CylinderGeometry,
	Group,
	LinearMipmapLinearFilter,
	Mesh,
	MeshStandardMaterial,
	PlaneGeometry,
	SRGBColorSpace,
	TubeGeometry,
	Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { led as ledMaterial, plastic, steel } from '../../materials'
import { box } from '../shared'

function pcieSlotBlankTexture(): CanvasTexture {
	const w = 256
	const h = 48
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#aeb4be'
		ctx.fillRect(0, 0, w, h)
		ctx.strokeStyle = '#7e848e'
		ctx.lineWidth = 3
		ctx.strokeRect(4, 4, w - 8, h - 8)
		// Row of square EMI airflow slots along the PCIe bracket blank (Pasted Image 2 & 9)
		ctx.fillStyle = '#101216'
		for (let i = 0; i < 11; i++) {
			ctx.fillRect(18 + i * 20, 14, 12, 20)
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function nvmeAdapterBracketTexture(): CanvasTexture {
	const w = 256
	const h = 48
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Solid matte-black painted Low-Profile steel bracket matching the user's NVME PRO adapter
		ctx.fillStyle = '#181a20'
		ctx.fillRect(0, 0, w, h)
		ctx.strokeStyle = '#2a2e36'
		ctx.lineWidth = 3
		ctx.strokeRect(3, 3, w - 6, h - 6)
		ctx.fillStyle = '#0c0d11'
		ctx.fillRect(24, 21, w - 48, 6)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function rearSquareVentTexture(): CanvasTexture {
	const w = 128
	const h = 96
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = '#b4bac4'
		ctx.fillRect(0, 0, w, h)
		ctx.fillStyle = '#111318'
		for (let r = 0; r < 6; r++) {
			for (let c = 0; c < 9; c++) {
				ctx.fillRect(8 + c * 13, 8 + r * 14, 9, 10)
			}
		}
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	return texture
}

/**
 * Builds a 3D stamped galvanized steel Dell PCIe slot blank filler cover for an unused rear expansion slot,
 * visible from BOTH outside (-Z) and inside (+Z) the open server, complete with recessed slot pocket,
 * double-sided EMI airflow perforations, horizontal stiffening ribs, and 90° L-bend retention tail tab.
 */
function buildUnusedPcieSlotCover(
	width: number,
	height: number,
	cx: number,
	cy: number,
	bulkheadZ: number,
	tabSide: -1 | 1,
	materials: {
		coverSteel: MeshStandardMaterial
		darkSlotFrame: MeshStandardMaterial
		blankDecal: MeshStandardMaterial
	}
): Group {
	const cover = new Group()
	cover.name = 'r730-pcie-cover'

	// Dark slot-bay cutout frame bordering the 3D galvanized filler bracket
	const slotFrame = box(
		width + 0.0024,
		height + 0.0018,
		0.0044,
		materials.darkSlotFrame
	)
	slotFrame.position.set(cx, cy, bulkheadZ)
	cover.add(slotFrame)

	// 3D galvanized filler bracket body spanning through the rear bulkhead into the interior
	const body = box(width - 0.001, height - 0.0008, 0.0054, materials.coverSteel)
	body.position.set(cx, cy, bulkheadZ + 0.0006)
	cover.add(body)

	// Exterior (-Z) and Interior (+Z) EMI square-vented slot blank decals (polygonOffset eliminates z-fighting!)
	const extFace = new Mesh(
		new PlaneGeometry(width - 0.002, height - 0.0014),
		materials.blankDecal
	)
	extFace.rotation.y = Math.PI
	extFace.position.set(cx, cy, bulkheadZ - 0.0023)
	cover.add(extFace)

	const intFace = new Mesh(
		new PlaneGeometry(width - 0.002, height - 0.0014),
		materials.blankDecal
	)
	intFace.position.set(cx, cy, bulkheadZ + 0.0035)
	cover.add(intFace)

	// Top & bottom inward (+Z) stamped stiffening flanges visible inside the open R730
	for (const fy of [-1, 1] as const) {
		const flange = box(width - 0.004, 0.0012, 0.0042, materials.coverSteel)
		flange.position.set(cx, cy + fy * (height / 2 - 0.0008), bulkheadZ + 0.0052)
		cover.add(flange)
	}

	// 90° L-bend tool-less retention tail tab clamping onto the riser bracket ledge inside the chassis
	const lTab = box(0.0055, height - 0.0016, 0.0085, materials.coverSteel)
	lTab.position.set(cx + tabSide * (width / 2 + 0.0015), cy, bulkheadZ + 0.0062)
	cover.add(lTab)

	return cover
}

/**
 * Authentic Dell PowerEdge R730 Rear Panel (matching Pasted Image 2 & 9):
 * Galvanized steel rear bulkhead; viewing from behind (-Z -> +Z), +X is viewer-left
 * (Riser 1 Slots 1-3, Blue ID LED, iDRAC, Teal Serial, Blue VGA, 2× USB, 4× GbE + black grab handle, Riser 2 Slots 4-5)
 * and -X is viewer-right (Riser 3 Slots 6-7 + square exhaust vent above Dual 750W Hot-Plug PSUs with orange latches).
 */
export function buildR730Rear(H: number, DEPTH: number, bodyW: number): Group {
	const rear = new Group()
	const z = -DEPTH + 0.0025
	const galvSteel = steel('#b6bcc6', 0.42)
	const coverSteel = steel('#c4cad4', 0.36)
	const darkCavity = plastic('#0b0d11', 0.7)
	const portShield = steel('#9ea4ae', 0.36)
	const dellBlue = plastic('#2f76c8', 0.45)

	// Galvanized steel rear chassis bulkhead plate
	const plate = box(bodyW, H - 0.003, 0.004, galvSteel)
	plate.position.set(0, 0, z)
	rear.add(plate)

	// --- UPPER HALF: 3D PCIe Slot Blank Covers for all 6 unused slots + occupied NVMe slot + retention clamps ---
	const blankMat = new MeshStandardMaterial({
		map: pcieSlotBlankTexture(),
		metalness: 0.5,
		roughness: 0.42,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1,
	})

	const nvmeBracketMat = new MeshStandardMaterial({
		map: nvmeAdapterBracketTexture(),
		metalness: 0.48,
		roughness: 0.4,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1,
	})

	const coverMaterials = {
		coverSteel,
		darkSlotFrame: darkCavity,
		blankDecal: blankMat,
	}

	// Riser 1 (+X edge, Half-Height ~62mm): top slot (s=0) occupied by matte-black NVMe adapter; slots 2 & 3 have 3D blank covers!
	for (let s = 0; s < 3; s++) {
		const sy = H / 2 - 0.0145 - s * 0.013
		if (s === 0) {
			const occupiedSlotFrame = box(0.064, 0.0115, 0.0044, darkCavity)
			occupiedSlotFrame.position.set(0.184, sy, z)
			rear.add(occupiedSlotFrame)

			const lpPlate = new Mesh(new PlaneGeometry(0.062, 0.0102), nvmeBracketMat)
			lpPlate.rotation.y = Math.PI
			lpPlate.position.set(0.184, sy, z - 0.0024)
			rear.add(lpPlate)
		} else {
			rear.add(
				buildUnusedPcieSlotCover(0.062, 0.0105, 0.184, sy, z, 1, coverMaterials)
			)
		}
	}

	// Riser 2 (wide Full-Height center bay): 2× 3D Full-Height (~118mm) unused PCIe slot covers (Slots 4, 5)
	for (let s = 0; s < 2; s++) {
		const sy = H / 2 - 0.012 - s * 0.0155
		rear.add(
			buildUnusedPcieSlotCover(0.118, 0.012, 0.066, sy, z, -1, coverMaterials)
		)
	}

	// Riser 3 (wide Full-Height bay over Dual PSUs): 2× 3D Full-Height (~118mm) unused PCIe slot covers (Slots 6, 7)
	for (let s = 0; s < 2; s++) {
		const sy = H / 2 - 0.012 - s * 0.0145
		rear.add(
			buildUnusedPcieSlotCover(0.118, 0.012, -0.077, sy, z, -1, coverMaterials)
		)
	}

	// Silver riser retention columns + blue release tabs aligned with Riser 1/2 (+0.142), Riser 3 (-0.008), and outer Riser 3 (-0.146)
	for (const rx of [0.142, -0.008, -0.146]) {
		const bracket = box(0.016, 0.036, 0.008, steel('#cfd4dc', 0.35))
		bracket.position.set(rx, H / 2 - 0.02, z - 0.004)
		rear.add(bracket)

		const blueTab = box(0.006, 0.01, 0.009, dellBlue)
		blueTab.position.set(rx - 0.005, H / 2 - 0.032, z - 0.005)
		rear.add(blueTab)
	}

	// Square-perforated rear exhaust grille above PSU 2 at far -X (Pasted Image 2 & 9!)
	const rearVent = new Mesh(
		new PlaneGeometry(0.056, 0.034),
		new MeshStandardMaterial({
			map: rearSquareVentTexture(),
			metalness: 0.45,
			roughness: 0.45,
		})
	)
	rearVent.rotation.y = Math.PI
	rearVent.position.set(-0.19, H / 2 - 0.02, z - 0.0024)
	rear.add(rearVent)

	// --- LOWER +X & CENTER: System I/O Ports (Blue ID, iDRAC, Teal Serial, Blue VGA, 2× USB, 4× GbE + Black Handle) ---
	const portY = -H / 2 + 0.014

	// Glowing blue System ID LED button at +X bottom corner (Pasted Image 2 & 9)
	const idBtn = new Mesh(
		new CylinderGeometry(0.0038, 0.0038, 0.003, 14),
		ledMaterial('#388bff')
	)
	idBtn.rotation.x = Math.PI / 2
	idBtn.position.set(0.208, portY, z - 0.0035)
	rear.add(idBtn)

	// Dedicated iDRAC Enterprise RJ45 port
	const idracShell = box(0.016, 0.0135, 0.005, portShield)
	idracShell.position.set(0.186, portY, z - 0.0035)
	rear.add(idracShell)
	const idracCavity = box(0.012, 0.0095, 0.003, darkCavity)
	idracCavity.position.set(0.186, portY, z - 0.005)
	rear.add(idracCavity)

	// Color-coded Teal DB9 Serial port bezel (#5ec2c6 — Pasted Image 2 & 9!)
	const serialBezel = box(0.026, 0.014, 0.004, plastic('#58bfc4', 0.45))
	serialBezel.position.set(0.158, portY, z - 0.003)
	rear.add(serialBezel)
	const serialInsert = box(0.014, 0.0075, 0.004, plastic('#207e88', 0.45))
	serialInsert.position.set(0.158, portY, z - 0.0045)
	rear.add(serialInsert)

	// Color-coded Blue DB15 VGA port bezel (#2368b8 — Pasted Image 2 & 9!)
	const vgaBezel = box(0.026, 0.014, 0.004, plastic('#2264b8', 0.45))
	vgaBezel.position.set(0.128, portY, z - 0.003)
	rear.add(vgaBezel)
	const vgaInsert = box(0.014, 0.0075, 0.004, plastic('#103878', 0.45))
	vgaInsert.position.set(0.128, portY, z - 0.0045)
	rear.add(vgaInsert)

	// 2× Vertically stacked rear USB ports
	for (const uy of [portY + 0.0038, portY - 0.0038]) {
		const usbShell = box(0.013, 0.0058, 0.005, portShield)
		usbShell.position.set(0.104, uy, z - 0.0035)
		rear.add(usbShell)
		const usbSlot = box(0.0102, 0.0034, 0.003, darkCavity)
		usbSlot.position.set(0.104, uy, z - 0.005)
		rear.add(usbSlot)
	}

	// Network Daughter Card (Dell 0C63DV / 0FM487): 2× 10GbE SFP+ cages (+X pair) + 2× 1GbE RJ45 ports (-X pair)!
	const ndcShield = box(0.08, 0.0155, 0.005, portShield)
	ndcShield.position.set(0.052, portY, z - 0.0035)
	rear.add(ndcShield)

	const sfpCageMat = steel('#c8ced8', 0.26)
	const goldContactMat = steel('#d4af37', 0.28)

	// Ports 1 & 2 (+X pair, viewer-left from rear): 2× 10GbE SFP+ optical/DAC transceiver cages
	for (let s = 0; s < 2; s++) {
		const sx = 0.08 - s * 0.019
		const sfpCollar = box(0.0152, 0.0116, 0.0056, sfpCageMat)
		sfpCollar.position.set(sx, portY - 0.0004, z - 0.0046)
		rear.add(sfpCollar)

		const sfpBore = box(0.0126, 0.0088, 0.0042, darkCavity)
		sfpBore.position.set(sx, portY - 0.0004, z - 0.0056)
		rear.add(sfpBore)

		// Internal bottom SFP+ latch rail inside cage mouth
		const sfpLatchRail = box(0.0085, 0.0012, 0.0035, sfpCageMat)
		sfpLatchRail.position.set(sx, portY - 0.0042, z - 0.0058)
		rear.add(sfpLatchRail)

		// 10GbE SFP+ green link LED indicator above each cage
		const sfpLed = new Mesh(
			new CylinderGeometry(0.0009, 0.0009, 0.0015, 6),
			ledMaterial('#35d84a')
		)
		sfpLed.rotation.x = Math.PI / 2
		sfpLed.position.set(sx, portY + 0.006, z - 0.0058)
		rear.add(sfpLed)
	}

	// Ports 3 & 4 (-X pair, viewer-right from rear): 2× 1GbE RJ45 Ethernet ports + gold pins + link LEDs
	for (let r = 0; r < 2; r++) {
		const rx = 0.0415 - r * 0.0185
		const rj45 = box(0.013, 0.01, 0.0036, darkCavity)
		rj45.position.set(rx, portY - 0.0005, z - 0.005)
		rear.add(rj45)

		const rjTab = box(0.0045, 0.0022, 0.0036, darkCavity)
		rjTab.position.set(rx, portY + 0.0048, z - 0.005)
		rear.add(rjTab)

		const rjPins = box(0.0085, 0.0012, 0.002, goldContactMat)
		rjPins.position.set(rx, portY - 0.0038, z - 0.0058)
		rear.add(rjPins)

		const linkLed = new Mesh(
			new CylinderGeometry(0.0009, 0.0009, 0.0015, 6),
			ledMaterial(r === 0 ? '#35d84a' : '#1c221d')
		)
		linkLed.rotation.x = Math.PI / 2
		linkLed.position.set(rx + 0.0045, portY + 0.0054, z - 0.0056)
		rear.add(linkLed)
	}

	// Curved black tubular steel rear grab handle arching over USB + 4× GbE NICs (Pasted Image 2, 4, 9!)
	const handleCurve = new CatmullRomCurve3([
		new Vector3(0.112, -0.005, z - 0.002),
		new Vector3(0.108, -0.005, z - 0.026),
		new Vector3(0.056, -0.005, z - 0.028),
		new Vector3(0.004, -0.005, z - 0.026),
		new Vector3(0, -0.005, z - 0.002),
	])
	rear.add(
		new Mesh(
			new TubeGeometry(handleCurve, 20, 0.0032, 10, false),
			plastic('#15171c', 0.42)
		)
	)

	// --- LOWER -X: Dual 1U Hot-Plug 750W PSUs side-by-side (orange latch, black C14 inlet, 40mm fan & strap handle — Pasted Image 2 & 9!) ---
	const psuW = 0.098
	const psuH = 0.038
	const psuY = -H / 2 + 0.003 + psuH / 2
	for (let p = 0; p < 2; p++) {
		const px = -0.064 - p * 0.104
		const psuFace = box(psuW, psuH, 0.006, steel('#9ea4ae', 0.4))
		psuFace.position.set(px, psuY, z - 0.003)
		rear.add(psuFace)

		// Recessed black IEC C14 AC receptacle + bright ORANGE release latch on +X side (Pasted Image 2 & 9!)
		const c14Body = new Mesh(
			new RoundedBoxGeometry(0.026, 0.024, 0.005, 2, 0.002),
			darkCavity
		)
		c14Body.position.set(px + 0.022, psuY - 0.001, z - 0.0055)
		rear.add(c14Body)

		const orangeLatch = new Mesh(
			new RoundedBoxGeometry(0.0065, 0.018, 0.012, 2, 0.002),
			plastic('#f08c18', 0.42)
		)
		orangeLatch.position.set(px + 0.041, psuY - 0.001, z - 0.009)
		rear.add(orangeLatch)

		// Illuminated green AC-OK status light bar / handle post
		const acLed = box(0.004, 0.008, 0.004, ledMaterial('#35d84a'))
		acLed.position.set(px + 0.004, psuY + 0.012, z - 0.006)
		rear.add(acLed)

		// Protruding translucent/black PSU pull handle + Velcro strap loop (Pasted Image 9!)
		const psuPull = box(0.007, 0.024, 0.022, plastic('#22252b', 0.45))
		psuPull.position.set(px + 0.004, psuY - 0.002, z - 0.015)
		rear.add(psuPull)

		// 40mm black PSU exhaust fan + diagonal finger guard bar on -X side (Pasted Image 2 & 9!)
		const fanBore = new Mesh(
			new CylinderGeometry(0.0155, 0.0155, 0.003, 20),
			darkCavity
		)
		fanBore.rotation.x = Math.PI / 2
		fanBore.position.set(px - 0.024, psuY, z - 0.0055)
		rear.add(fanBore)

		const fanHub = new Mesh(
			new CylinderGeometry(0.0065, 0.0065, 0.0035, 14),
			plastic('#2d7c74', 0.45)
		)
		fanHub.rotation.x = Math.PI / 2
		fanHub.position.set(px - 0.024, psuY, z - 0.006)
		rear.add(fanHub)

		const fanGuard = box(0.034, 0.003, 0.002, plastic('#181a20', 0.5))
		fanGuard.rotation.z = -0.78
		fanGuard.position.set(px - 0.024, psuY, z - 0.0072)
		rear.add(fanGuard)
	}

	return rear
}
