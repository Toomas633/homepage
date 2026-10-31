import {
	CanvasTexture,
	CylinderGeometry,
	Group,
	LinearMipmapLinearFilter,
	Mesh,
	MeshStandardMaterial,
	PlaneGeometry,
	SRGBColorSpace,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { plastic, steel } from '../../materials'
import { OPENING_W, RACK_D } from '../../rack'
import { box } from '../shared'

function railSlottedWebTexture(): CanvasTexture {
	const w = 1024
	const h = 96
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		// Brushed galvanized cold-rolled steel ReadyRail outer web
		ctx.fillStyle = '#bcc2cb'
		ctx.fillRect(0, 0, w, h)
		for (let i = 0; i < 60; i++) {
			const y = (i * 7) % h
			ctx.fillStyle =
				i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(30,34,42,0.05)'
			ctx.fillRect(0, y, w, 1)
		}

		// Stamped elongated weight-relief slots & embossed guide ribs along the ReadyRail web
		ctx.fillStyle = '#181b20'
		for (let s = 0; s < 14; s++) {
			const sx = 46 + s * 68
			ctx.beginPath()
			ctx.roundRect(sx, 30, 44, 36, 10)
			ctx.fill()
		}

		// Stamped 'DELL ReadyRails II' marking near front
		ctx.fillStyle = '#4e545e'
		ctx.font = 'bold 16px Arial'
		ctx.fillText('DELL  ReadyRails II', 48, 20)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

export interface R730RailsBuild {
	/** Fixed outer ReadyRail assemblies mounted between front & rear rack posts */
	outerGroup: Group
	/** Intermediate ball-bearing telescoping members (translate 50% of slide travel) */
	midGroup: Group
	/** Inner J-slot chassis rail members & T-studs attached directly to the R730 side walls */
	innerGroup: Group
}

/**
 * Models the complete 3-stage telescoping Dell 2U B6 Sliding ReadyRails II assembly:
 * 1. Fixed outer C-channel rail w/ top & bottom rolled flanges, stamped oval web slots,
 *    front & rear tool-less slam-fit post brackets, square cage-hole locator pins, and Dell-blue latches.
 * 2. Intermediate ball-bearing slide rail w/ black ball-retainer cage strip (travels 50% of server slide-out).
 * 3. Inner chassis rail bolted onto 4 side-wall mushroom T-studs per side w/ blue release trigger tab.
 */
export function buildR730Rails(DEPTH: number, bodyW: number): R730RailsBuild {
	const outerGroup = new Group()
	const midGroup = new Group()
	const innerGroup = new Group()

	const outerZinc = steel('#b6bcc6', 0.36)
	const midZinc = steel('#c8ced8', 0.3)
	const innerZinc = steel('#d4dae2', 0.28)
	const darkSteel = steel('#4e545e', 0.44)
	const dellBlue = plastic('#2f78cc', 0.44)
	const blackPlastic = plastic('#17191f', 0.55)

	const slottedWebMat = new MeshStandardMaterial({
		map: railSlottedWebTexture(),
		metalness: 0.62,
		roughness: 0.34,
	})

	// Total span from front rack post face (z ≈ 0 in r730 group coords) to rear rack post (-RACK_D - 0.038)
	const outerLen = RACK_D + 0.034
	const outerCenterZ = -outerLen / 2 - 0.002
	const outerH = 0.034

	for (const side of [-1, 1] as const) {
		const outerX = side * (bodyW / 2 + 0.0085)

		// --- STAGE 1: Fixed Outer ReadyRail C-Channel + Tool-Less Front & Rear Rack Brackets ---
		const outerWeb = box(0.003, outerH, outerLen, outerZinc)
		outerWeb.position.set(outerX, 0, outerCenterZ)
		outerGroup.add(outerWeb)

		// Outward-facing slotted web detail plane
		const webDetail = new Mesh(
			new PlaneGeometry(outerLen - 0.04, outerH - 0.006),
			slottedWebMat
		)
		webDetail.rotation.y = (side * Math.PI) / 2
		webDetail.position.set(outerX + side * 0.0017, 0, outerCenterZ)
		outerGroup.add(webDetail)

		// Top & bottom rolled C-channel flanges turning inward toward the server
		for (const fy of [-1, 1] as const) {
			const flange = box(0.0085, 0.003, outerLen, outerZinc)
			flange.position.set(
				outerX - side * 0.0028,
				fy * (outerH / 2 - 0.0015),
				outerCenterZ
			)
			outerGroup.add(flange)
		}

		// Rear telescoping tail sleeve (heavier gauge sleeve over rear 180mm of outer rail)
		const rearSleeveLen = 0.18
		const rearSleeve = box(
			0.005,
			outerH + 0.004,
			rearSleeveLen,
			steel('#a6acb6', 0.4)
		)
		rearSleeve.position.set(
			outerX + side * 0.0005,
			0,
			-RACK_D - 0.036 + rearSleeveLen / 2
		)
		outerGroup.add(rearSleeve)

		// Front & Rear Tool-Less ReadyRail Slam-Fit Post Clamps + Square Pins + Blue Release Levers
		for (const [clampZ, pinDir] of [
			[-0.008, 1],
			[-RACK_D - 0.032, -1],
		] as const) {
			const earPlate = new Mesh(
				new RoundedBoxGeometry(0.022, 0.056, 0.012, 2, 0.002),
				outerZinc
			)
			earPlate.position.set(side * (OPENING_W / 2 + 0.009), 0, clampZ)
			outerGroup.add(earPlate)

			// 2 square tool-less cage-hole alignment pins engaging the VEVOR post holes
			for (const py of [-0.016, 0.016]) {
				const sqPin = box(0.0065, 0.0065, 0.01, darkSteel)
				sqPin.position.set(
					side * (OPENING_W / 2 + 0.012),
					py,
					clampZ + pinDir * 0.006
				)
				outerGroup.add(sqPin)
			}

			// Sculpted Dell-blue ReadyRail tool-less latch tab
			const blueLatch = new Mesh(
				new RoundedBoxGeometry(0.009, 0.026, 0.018, 2, 0.002),
				dellBlue
			)
			blueLatch.position.set(outerX + side * 0.0035, 0, clampZ - pinDir * 0.014)
			outerGroup.add(blueLatch)
		}

		// --- STAGE 2: Intermediate Ball-Bearing Telescoping Slide Channel ---
		const midX = side * (bodyW / 2 + 0.0055)
		const midLen = RACK_D
		const midCenterZ = -midLen / 2 - 0.015
		const midH = 0.023
		const midWeb = box(0.0026, midH, midLen, midZinc)
		midWeb.position.set(midX, 0, midCenterZ)
		midGroup.add(midWeb)

		for (const fy of [-1, 1] as const) {
			const midFlange = box(0.0055, 0.0024, midLen, midZinc)
			midFlange.position.set(
				midX - side * 0.0015,
				fy * (midH / 2 - 0.0012),
				midCenterZ
			)
			midGroup.add(midFlange)
		}

		// Black ball-bearing retainer strip visible inside the intermediate channel
		const bearingCage = box(0.002, 0.005, midLen - 0.06, blackPlastic)
		bearingCage.position.set(midX + side * 0.0012, 0, midCenterZ)
		midGroup.add(bearingCage)

		// --- STAGE 3: Inner J-Slot Chassis Rail + 4 Side-Wall Mushroom T-Studs + Blue Disconnect Trigger ---
		const innerX = side * (bodyW / 2 + 0.003)
		const innerLen = DEPTH - 0.03
		const innerH = 0.015
		const innerBar = box(0.0025, innerH, innerLen, innerZinc)
		innerBar.position.set(innerX, 0, -DEPTH / 2 - 0.01)
		innerGroup.add(innerBar)

		// 4 steel mushroom T-studs riveted to the R730 chassis side wall locking into the J-slots (Pasted Image 2!)
		for (const studZ of [-0.085, -0.225, -0.375, -0.515]) {
			const studStem = new Mesh(
				new CylinderGeometry(0.0024, 0.0024, 0.0045, 12),
				darkSteel
			)
			studStem.rotation.z = Math.PI / 2
			studStem.position.set(innerX, 0, studZ)
			innerGroup.add(studStem)

			const studHead = new Mesh(
				new CylinderGeometry(0.0042, 0.0042, 0.0014, 14),
				innerZinc
			)
			studHead.rotation.z = Math.PI / 2
			studHead.position.set(innerX + side * 0.0018, 0, studZ)
			innerGroup.add(studHead)
		}

		// Blue spring-loaded chassis disconnect trigger tab near front-center of inner rail
		const triggerTab = new Mesh(
			new RoundedBoxGeometry(0.0035, 0.012, 0.028, 2, 0.002),
			dellBlue
		)
		triggerTab.position.set(innerX + side * 0.0012, 0, -0.175)
		innerGroup.add(triggerTab)
	}

	return { outerGroup, midGroup, innerGroup }
}
