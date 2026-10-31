import {
	CanvasTexture,
	CatmullRomCurve3,
	CircleGeometry,
	CylinderGeometry,
	DoubleSide,
	Group,
	Mesh,
	MeshStandardMaterial,
	PlaneGeometry,
	SRGBColorSpace,
	TubeGeometry,
	Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { glass, led as ledMaterial, plastic, steel } from '../materials'
import {
	type BambuFilamentSpec,
	createBambuFilamentMaterial,
	isHighTempBambuSpool,
	pickRandomBambuSpools,
} from './bambuFilaments'
import { P2S_H, STACK_POS, STACK_ROT_Y, TOP_GLASS_T } from './printer'
import { bambuDiscLogoTexture, tag, shadows, box } from './shared'

/* ------------------------------------------------------------------ */
/* Bambu Lab AMS 2 Pro Automatic Material System, 372 × 280 × 226 mm  */
/* Seated directly on top of the P2S's smoked top glass cover.        */
/* Features a smoked showcase tub, 2 RFID fins, 4 converging floor    */
/* PTFE tracks, 4 amber-lit gear feeders, 4 randomized Bambu spools,  */
/* and an inset clear barrel-vault lid opening ~94° (per CAD spec).   */
/* ------------------------------------------------------------------ */

const AMS_W = 0.372
const AMS_D = 0.28
const AMS_Z_OFFSET = -0.035

export interface AmsBuild {
	group: Group
	lidPivot: Group
	spools: BambuFilamentSpec[]
}

function amsFrontBadgeTexture(): CanvasTexture {
	const w = 384
	const h = 64
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.clearRect(0, 0, w, h)
		ctx.fillStyle = '#e2e6ee'
		ctx.textAlign = 'left'
		ctx.font = 'bold 14px Arial'
		ctx.fillText('Bambu', 14, 24)
		ctx.fillText('Lab', 14, 42)

		ctx.font = 'bold 34px Arial'
		ctx.fillText('AMS 2', 84, 42)

		ctx.strokeStyle = '#e2e6ee'
		ctx.lineWidth = 2
		ctx.strokeRect(218, 20, 48, 22)
		ctx.font = 'bold 15px Arial'
		ctx.textAlign = 'center'
		ctx.fillText('PRO', 242, 36)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function bambuSpoolFlangeTexture(spec: BambuFilamentSpec): CanvasTexture {
	const size = 256
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')
	if (ctx) {
		const highTemp = isHighTempBambuSpool(spec)
		// Fill entire texture opaque so CylinderGeometry spool flanges render in the opaque pass (zero depth-sort flicker)
		ctx.fillStyle = highTemp ? '#2f3239' : '#43474f'
		ctx.fillRect(0, 0, size, size)

		// Concentric rings of tiny round dot perforations
		ctx.fillStyle = '#1b1d22'
		for (let ring = 0; ring < 9; ring++) {
			const r = 46 + ring * 8.2
			const dots = Math.round((2 * Math.PI * r) / 8.5)
			for (let d = 0; d < dots; d++) {
				const a = (d / dots) * Math.PI * 2
				const px = 128 + Math.cos(a) * r
				const py = 128 + Math.sin(a) * r
				// Leave solid rectangular label patch near top (as on real Bambu spools)
				if (py < 68 && Math.abs(px - 128) < 28) continue
				ctx.beginPath()
				ctx.arc(px, py, 2.1, 0, Math.PI * 2)
				ctx.fill()
			}
		}

		// Small white Bambu material sticker on top label patch
		ctx.fillStyle = '#eaedf2'
		ctx.fillRect(102, 44, 52, 18)
		ctx.fillStyle = '#1d2026'
		ctx.font = 'bold 9px Arial'
		ctx.textAlign = 'center'
		ctx.textBaseline = 'middle'
		ctx.fillText(spec.material.replace('PLA ', ''), 128, 53)

		// Inner hub ring
		ctx.fillStyle = highTemp ? '#282b32' : '#3a3e47'
		ctx.beginPath()
		ctx.arc(128, 128, 36, 0, Math.PI * 2)
		ctx.fill()
		ctx.fillStyle = '#14161b'
		ctx.beginPath()
		ctx.arc(128, 128, 24, 0, Math.PI * 2)
		ctx.fill()
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function buildLowerTub(): Group {
	const tub = new Group()
	const tubH = 0.106
	const wallT = 0.005
	const cornerW = 0.024
	const solidBaseMat = plastic('#16181e', 0.5)
	const cornerMat = plastic('#282b32', 0.46)
	const frontWindowMat = glass('#1b1f27', 0.28)
	frontWindowMat.userData.keepTransparent = true
	const sideSmokedMat = glass('#1d2028', 0.56)
	sideSmokedMat.userData.keepTransparent = true
	const innerMat = plastic('#14161b', 0.58)
	const rollerMat = plastic('#0e1014', 0.8)

	// Recessed dark solid base plinth sitting directly on the P2S top glass cover
	const basePlinth = new Mesh(
		new RoundedBoxGeometry(AMS_W - 0.022, 0.012, AMS_D - 0.018, 2, 0.004),
		solidBaseMat
	)
	basePlinth.position.set(0, 0.006, AMS_Z_OFFSET)
	tub.add(basePlinth)

	const tubFloor = box(AMS_W - 0.006, 0.006, AMS_D - 0.006, innerMat)
	tubFloor.position.set(0, 0.015, AMS_Z_OFFSET)
	tub.add(tubFloor)

	// 4 rounded matte-charcoal vertical corner pillars (framing the clear front showcase window in Pasted Image 3 & P2S-1!)
	const bodyH = tubH - 0.012
	const bodyCy = 0.012 + bodyH / 2
	for (const sx of [-1, 1]) {
		for (const sz of [-1, 1]) {
			const pillar = new Mesh(
				new RoundedBoxGeometry(cornerW, bodyH, cornerW, 3, 0.006),
				cornerMat
			)
			pillar.position.set(
				sx * (AMS_W / 2 - cornerW / 2),
				bodyCy,
				AMS_Z_OFFSET + sz * (AMS_D / 2 - cornerW / 2)
			)
			tub.add(pillar)
		}
	}

	// Lightly-smoked crystal-clear front showcase window between front corner pillars (revealing 4 feeders + amber gears!)
	const frontWin = box(AMS_W - cornerW * 2, bodyH, wallT, frontWindowMat)
	frontWin.userData.skipHighlight = true
	frontWin.renderOrder = 2
	frontWin.position.set(0, bodyCy, AMS_Z_OFFSET + AMS_D / 2 - wallT / 2)
	tub.add(frontWin)

	// Smoked rear wall between rear corner pillars
	const rearWin = box(AMS_W - cornerW * 2, bodyH, wallT, sideSmokedMat)
	rearWin.userData.skipHighlight = true
	rearWin.renderOrder = 2
	rearWin.position.set(0, bodyCy, AMS_Z_OFFSET - AMS_D / 2 + wallT / 2)
	tub.add(rearWin)

	for (const sx of [-1, 1]) {
		const xWall = box(wallT, bodyH, AMS_D - cornerW * 2, sideSmokedMat)
		xWall.userData.skipHighlight = true
		xWall.renderOrder = 2
		xWall.position.set(sx * (AMS_W / 2 - wallT / 2), bodyCy, AMS_Z_OFFSET)
		tub.add(xWall)

		// Internal vertical structural ribs visible through the smoked side walls (Pasted Image 4 & image-1796217199548)
		for (let r = -2; r <= 2; r++) {
			const sideRib = box(0.004, bodyH - 0.008, 0.004, innerMat)
			sideRib.position.set(
				sx * (AMS_W / 2 - wallT - 0.003),
				bodyCy,
				AMS_Z_OFFSET + r * 0.044
			)
			tub.add(sideRib)
		}
	}

	// Upper dark rim collar framing the top of the smoked lower tub
	for (const sz of [-1, 1]) {
		const rimZ = box(AMS_W + 0.002, 0.007, 0.009, solidBaseMat)
		rimZ.position.set(0, tubH, AMS_Z_OFFSET + sz * (AMS_D / 2 - 0.004))
		tub.add(rimZ)
	}
	for (const sx of [-1, 1]) {
		const rimX = box(0.009, 0.007, AMS_D - 0.016, solidBaseMat)
		rimX.position.set(sx * (AMS_W / 2 - 0.004), tubH, AMS_Z_OFFSET)
		tub.add(rimX)
	}

	// 2 tall rounded-top black vertical RFID coil fins between Slots 1|2 and Slots 3|4 (Pasted Image 5!)
	for (const sign of [-1, 1]) {
		const rfidX = sign * ((AMS_W - 0.036) / 4)
		const rfidFin = new Mesh(
			new RoundedBoxGeometry(0.005, 0.078, 0.145, 2, 0.002),
			innerMat
		)
		rfidFin.position.set(rfidX, 0.058, AMS_Z_OFFSET - 0.01)
		tub.add(rfidFin)
	}

	// 4 converging light-blue/white internal PTFE tracks in the curved floor -> rear 4-into-1 hub (Pasted Image 5!)
	const innerPtfeMat = plastic('#9cb8d8', 0.35)
	const innerW = AMS_W - 0.036
	const bayPitch = innerW / 4
	for (let i = 0; i < 4; i++) {
		const fx = -innerW / 2 + bayPitch * (i + 0.5)
		const trackCurve = new CatmullRomCurve3([
			new Vector3(fx, 0.026, AMS_Z_OFFSET + AMS_D / 2 - 0.042),
			new Vector3(fx * 0.52, 0.021, AMS_Z_OFFSET - 0.015),
			new Vector3(fx * 0.12, 0.024, AMS_Z_OFFSET - AMS_D / 2 + 0.036),
		])
		tub.add(
			new Mesh(new TubeGeometry(trackCurve, 12, 0.0018, 8, false), innerPtfeMat)
		)
	}

	// Molded circular black 4-into-1 internal collector hub on the rear tub floor (image-1796218490834.png)
	const hubCollector = new Mesh(
		new CylinderGeometry(0.024, 0.026, 0.008, 20),
		plastic('#101216', 0.5)
	)
	hubCollector.position.set(0, 0.022, AMS_Z_OFFSET - AMS_D / 2 + 0.042)
	tub.add(hubCollector)

	// Front & rear black rubberized drive/idler rollers + front-corner lid lock slider tabs (Pasted Image 5 & 6)
	for (const rz of [-0.068, 0.046]) {
		const roller = new Mesh(
			new CylinderGeometry(0.006, 0.006, AMS_W - 0.032, 14),
			rollerMat
		)
		roller.rotation.z = Math.PI / 2
		roller.position.set(0, 0.028, AMS_Z_OFFSET + rz)
		tub.add(roller)
	}

	for (const sx of [-1, 1]) {
		const cornerLock = box(0.016, 0.005, 0.009, plastic('#30343d', 0.45))
		cornerLock.position.set(
			sx * (AMS_W / 2 - 0.018),
			tubH + 0.004,
			AMS_Z_OFFSET + AMS_D / 2 - 0.012
		)
		tub.add(cornerLock)
	}

	// Round hygrometer / sensor lens centered between Feeder 2 & Feeder 3 (Pasted Image 3)
	const hygrometer = new Mesh(
		new CylinderGeometry(0.0085, 0.0085, 0.008, 16),
		solidBaseMat
	)
	hygrometer.rotation.x = Math.PI / 2
	hygrometer.position.set(0, 0.072, AMS_Z_OFFSET + AMS_D / 2 - 0.034)
	tub.add(hygrometer)

	// Upper-right 'Bambu Lab  AMS 2 [PRO]' wordmark on the smoked front showcase panel
	const badgeMat = new MeshStandardMaterial({
		map: amsFrontBadgeTexture(),
		transparent: true,
		depthWrite: false,
		roughness: 0.4,
		metalness: 0.1,
	})
	badgeMat.userData.keepTransparent = true
	const badge = new Mesh(new PlaneGeometry(0.112, 0.018), badgeMat)
	badge.renderOrder = 4
	badge.position.set(
		AMS_W / 2 - 0.078,
		tubH - 0.019,
		AMS_Z_OFFSET + AMS_D / 2 + 0.0008
	)
	tub.add(badge)

	// Center-rear black rubber PTFE outlet grommet + recessed DC/6-pin Bambu Bus pocket (Pasted Image 4!)
	const rearFaceZ = AMS_Z_OFFSET - AMS_D / 2
	const ptfeGrommet = new Mesh(
		new RoundedBoxGeometry(0.016, 0.024, 0.008, 2, 0.004),
		plastic('#111317', 0.7)
	)
	ptfeGrommet.position.set(0, 0.056, rearFaceZ - 0.002)
	tub.add(ptfeGrommet)

	const busPocket = box(0.054, 0.022, 0.006, solidBaseMat)
	busPocket.position.set(0, 0.026, rearFaceZ - 0.001)
	tub.add(busPocket)

	return tub
}

function buildSpoolsAndFeeders(spools: readonly BambuFilamentSpec[]): Group {
	const bayGroup = new Group()
	const hubMat = plastic('#eceff4', 0.65)
	const feederBarrelMat = plastic('#50545d', 0.44)
	const feederHoodMat = glass('#4c5464', 0.36)
	feederHoodMat.envMapIntensity = 1.15
	feederHoodMat.userData.keepTransparent = true
	const amberGearMat = ledMaterial('#eb7d16')
	const ceramicMat = plastic('#e4e8f0', 0.28)

	const innerW = AMS_W - 0.036
	const bayPitch = innerW / 4
	const spoolCenterY = 0.122
	const spoolCenterZ = AMS_Z_OFFSET - 0.016

	for (let i = 0; i < 4; i++) {
		const bx = -innerW / 2 + bayPitch * (i + 0.5)
		const spec = spools[i] ?? pickRandomBambuSpools(1)[0]
		const filMat = createBambuFilamentMaterial(spec)
		const flangeMat = new MeshStandardMaterial({
			map: bambuSpoolFlangeTexture(spec),
			roughness: 0.52,
			metalness: 0.08,
		})

		// Randomized full-size Ø196mm Bambu spool fill radius (84%..95% full)
		const fillRadius = 0.082 + Math.random() * 0.011
		const spoolW = 0.058

		const spool = new Group()
		spool.name = `ams-spool-${i + 1}`
		spool.userData.filament = spec
		spool.position.set(bx, spoolCenterY, spoolCenterZ)

		const winding = new Mesh(
			new CylinderGeometry(fillRadius, fillRadius, spoolW - 0.004, 32),
			filMat
		)
		winding.rotation.z = Math.PI / 2
		spool.add(winding)

		// White inner RFID cardboard ring visible along inner perimeter of grey flange (Pasted Image 1 & 2)
		const rfidCore = new Mesh(
			new CylinderGeometry(0.058, 0.058, spoolW + 0.0006, 28),
			hubMat
		)
		rfidCore.rotation.z = Math.PI / 2
		spool.add(rfidCore)

		// Dot-perforated grey Bambu reusable spool flanges (both sides)
		for (const side of [-1, 1]) {
			const disc = new Mesh(
				new CylinderGeometry(0.097, 0.097, 0.0022, 36),
				flangeMat
			)
			disc.rotation.z = Math.PI / 2
			disc.position.x = side * (spoolW / 2)
			spool.add(disc)
		}
		bayGroup.add(spool)

		// Iconic AMS 2 Pro front feeder: matte lower barrel + smoked transparent gear hood + warm AMBER lit gears (P2S-3 & P2S-4!)
		const feederZ = AMS_Z_OFFSET + AMS_D / 2 - 0.024
		const barrel = new Mesh(
			new CylinderGeometry(0.017, 0.018, 0.044, 20),
			feederBarrelMat
		)
		barrel.rotation.x = 0.14
		barrel.position.set(bx, 0.042, feederZ)
		bayGroup.add(barrel)

		const gearHood = new Mesh(
			new RoundedBoxGeometry(0.033, 0.032, 0.028, 2, 0.005),
			feederHoodMat
		)
		gearHood.name = `ams-feeder-hood-${i + 1}`
		gearHood.userData.skipHighlight = true
		gearHood.renderOrder = 1
		gearHood.position.set(bx, 0.076, feederZ - 0.002)
		bayGroup.add(gearHood)

		// Warm amber-orange illuminated internal drive gears visible inside each feeder hood!
		for (const [gx, gy, gr] of [
			[-0.005, 0.071, 0.0068],
			[0.006, 0.075, 0.0078],
		]) {
			const gear = new Mesh(
				new CylinderGeometry(gr, gr, 0.005, 14),
				amberGearMat
			)
			gear.rotation.z = Math.PI / 2
			gear.position.set(bx + gx, gy, feederZ + 0.002)
			bayGroup.add(gear)
		}

		// White round ceramic inlet funnel cup (image-1796218490834) + vertical dark pill release tab (P2S-3.png!)
		const ceramicCup = new Mesh(
			new CylinderGeometry(0.0068, 0.005, 0.005, 16),
			ceramicMat
		)
		ceramicCup.position.set(bx, 0.094, feederZ + 0.002)
		bayGroup.add(ceramicCup)

		const releaseTab = new Mesh(
			new RoundedBoxGeometry(0.011, 0.0065, 0.003, 2, 0.002),
			plastic('#2c3038', 0.45)
		)
		releaseTab.position.set(bx, 0.097, feederZ - 0.006)
		bayGroup.add(releaseTab)

		// 1.75mm filament strand curving from the spool winding into the feeder inlet
		const strandCurve = new CatmullRomCurve3([
			new Vector3(
				bx,
				spoolCenterY + fillRadius * 0.55,
				spoolCenterZ + fillRadius * 0.78
			),
			new Vector3(bx + 0.004, 0.115, feederZ - 0.015),
			new Vector3(bx + 0.007, 0.094, feederZ - 0.008),
		])
		const strand = new Mesh(
			new TubeGeometry(strandCurve, 14, 0.0011, 8, false),
			filMat
		)
		bayGroup.add(strand)
	}

	return bayGroup
}

function buildHingedCurvedLid(): Group {
	const tubTopY = 0.106
	const hingeZ = AMS_Z_OFFSET - AMS_D / 2 + 0.014

	// Pivot along the rear top edge of the lower tub (rotation.x = -angle lifts barrel dome upward)
	const lidPivot = new Group()
	lidPivot.position.set(0, tubTopY, hingeZ)

	// Inset crystal-clear smoked barrel-vault lid (single smooth curved surface with centered origin -> zero facet banding or sort flips!)
	const lidW = AMS_W - 0.022
	const lidSpanD = AMS_D - 0.022
	const barrelR = lidSpanD / 2

	const lidGlassMat = glass('#262b34', 0.24)
	lidGlassMat.side = DoubleSide
	lidGlassMat.userData.keepTransparent = true

	const shellGeo = new CylinderGeometry(
		barrelR,
		barrelR,
		lidW,
		64,
		1,
		true,
		0,
		Math.PI
	)
	const archMesh = new Mesh(shellGeo, lidGlassMat)
	archMesh.name = 'ams-dome-arch'
	archMesh.userData.skipHighlight = true
	archMesh.renderOrder = 3
	archMesh.rotation.z = Math.PI / 2
	archMesh.position.set(0, 0, barrelR)
	lidPivot.add(archMesh)

	// Smooth semicircular smoked side end-cheeks
	const cheekGeo = new CircleGeometry(barrelR, 64, 0, Math.PI)
	for (const sx of [-1, 1]) {
		const cheek = new Mesh(cheekGeo, lidGlassMat)
		cheek.userData.skipHighlight = true
		cheek.renderOrder = 3
		cheek.rotation.y = Math.PI / 2
		cheek.position.set(sx * (lidW / 2), 0, barrelR)
		lidPivot.add(cheek)
	}

	// Dark perimeter sealing gasket, round silver-grey front-center finger lift disc (Pasted Image 1, 2, 3, 6!), & rear hinges
	const gasketMat = plastic('#17191f', 0.65)
	const frontGasket = box(lidW + 0.002, 0.0045, 0.0055, gasketMat)
	frontGasket.position.set(0, 0.002, lidSpanD - 0.002)
	lidPivot.add(frontGasket)

	const liftDisc = new Mesh(
		new CylinderGeometry(0.0115, 0.0115, 0.005, 20),
		steel('#b6bcc6', 0.32)
	)
	liftDisc.position.set(0, 0.0045, lidSpanD - 0.002)
	lidPivot.add(liftDisc)

	const liftLogo = new Mesh(
		new CylinderGeometry(0.011, 0.011, 0.0006, 20),
		new MeshStandardMaterial({
			map: bambuDiscLogoTexture('#c2c7d0', '#262930'),
			roughness: 0.34,
			metalness: 0.25,
		})
	)
	liftLogo.position.set(0, 0.0072, lidSpanD - 0.002)
	lidPivot.add(liftLogo)

	for (const hx of [-0.115, 0.115]) {
		const hinge = new Mesh(
			new CylinderGeometry(0.005, 0.005, 0.022, 12),
			gasketMat
		)
		hinge.rotation.z = Math.PI / 2
		hinge.position.set(hx, 0, 0)
		lidPivot.add(hinge)
	}

	return lidPivot
}

export function buildAms(
	initialSpools: readonly BambuFilamentSpec[] = pickRandomBambuSpools(4)
): AmsBuild {
	const spools = initialSpools.slice(0, 4)
	while (spools.length < 4) {
		spools.push(...pickRandomBambuSpools(4 - spools.length))
	}

	const group = new Group()

	group.add(buildLowerTub())
	group.add(buildSpoolsAndFeeders(spools))

	const lidPivot = buildHingedCurvedLid()
	group.add(lidPivot)

	// Seated directly on top of the P2S's smoked top glass cover (no riser)
	group.position.set(
		STACK_POS.x,
		STACK_POS.y + P2S_H + TOP_GLASS_T,
		STACK_POS.z
	)
	group.rotation.y = STACK_ROT_Y
	tag(group, 'ams-2-pro')
	shadows(group)
	group.traverse((child) => {
		if (
			child instanceof Mesh &&
			(child.material as MeshStandardMaterial).transparent
		) {
			child.castShadow = false
		}
	})

	return { group, lidPivot, spools }
}
