import {
	CanvasTexture,
	Color,
	CylinderGeometry,
	DoubleSide,
	Group,
	LatheGeometry,
	LinearMipmapLinearFilter,
	Mesh,
	MeshStandardMaterial,
	PlaneGeometry,
	RingGeometry,
	SRGBColorSpace,
	TorusGeometry,
	Vector2,
} from 'three'
import { paintedSteel, plastic, steel } from '../materials'
import { slotY, U } from '../rack'
import { tag, shadows, box } from './shared'

/* ------------------------------------------------------------------ */
/* Ubiquiti UniFi AC Pro (UAP-AC-PRO), Ø196.7 × 35 mm                 */
/* Mounted flush in the middle of the right pullout shelf rail        */
/* (Slot 13) right where the rear rail extenders start.               */
/* ------------------------------------------------------------------ */

const AP_RADIUS = 0.09835
const AP_WHITE = '#f0f2f5'
const AP_BASE_WHITE = '#e4e7ec'
const UNIFI_LED_BLUE = '#1b96f5'

function ubiquitiEmblemTexture(): CanvasTexture {
	const size = 256
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.clearRect(0, 0, size, size)
		const color = '#c2c7d0'
		ctx.fillStyle = color
		ctx.strokeStyle = color

		// Solid left stem + bottom U-curve + lower-right stem
		const cx = 124
		const cy = 136
		const r = 42
		const stemW = 22

		// Left vertical stem
		ctx.fillRect(cx - r - stemW / 2, 64, stemW, 72)

		// Bottom semicircular arc
		ctx.lineWidth = stemW
		ctx.lineCap = 'butt'
		ctx.beginPath()
		ctx.arc(cx, cy, r, Math.PI, 0, true)
		ctx.stroke()

		// Lower-right solid stem section
		ctx.fillRect(cx + r - stemW / 2, 114, stemW, 22)

		// Signature Ubiquiti dispersed pixel mosaic at top-right of the 'U'
		const pixels: Array<[number, number, number]> = [
			[cx + r - 11, 98, 11],
			[cx + r, 86, 11],
			[cx + r - 11, 74, 9],
			[cx + r + 2, 68, 8],
			[cx + r - 6, 58, 6],
		]
		for (const [px, py, s] of pixels) {
			ctx.fillRect(px, py, s, s)
		}
	}

	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	texture.minFilter = LinearMipmapLinearFilter
	texture.anisotropy = 8
	return texture
}

function ledHaloTexture(): CanvasTexture {
	const size = 256
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')
	if (ctx) {
		const grad = ctx.createRadialGradient(128, 128, 92, 128, 128, 126)
		grad.addColorStop(0, 'rgba(35, 160, 255, 0)')
		grad.addColorStop(0.32, 'rgba(30, 155, 255, 0.55)')
		grad.addColorStop(0.62, 'rgba(40, 170, 255, 0.25)')
		grad.addColorStop(1, 'rgba(40, 170, 255, 0)')
		ctx.fillStyle = grad
		ctx.fillRect(0, 0, size, size)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

function buildDomeShell(
	baseX: number,
	shellMat: MeshStandardMaterial,
	rearSkirtMat: MeshStandardMaterial
): Group {
	const shellGroup = new Group()

	// Rear tapered bevel baseplate (from backplane y=0 out to equator rim y=8.4mm)
	const basePts = [
		new Vector2(0, 0.0004),
		new Vector2(0.068, 0.0004),
		new Vector2(0.0885, 0.0008),
		new Vector2(AP_RADIUS, 0.0082),
		new Vector2(AP_RADIUS - 0.0008, 0.0087),
	]
	const baseGeo = new LatheGeometry(basePts, 64)
	const baseMesh = new Mesh(baseGeo, rearSkirtMat)
	baseMesh.rotation.z = -Math.PI / 2
	baseMesh.position.x = baseX
	shellGroup.add(baseMesh)

	// Smooth convex front saucer dome with recessed Ø78mm Status LED moat & central medallion
	const domePts = [
		new Vector2(AP_RADIUS - 0.0008, 0.0088),
		new Vector2(AP_RADIUS, 0.0093),
		new Vector2(0.0945, 0.0132),
		new Vector2(0.0885, 0.0174),
		new Vector2(0.0787, 0.0226),
		new Vector2(0.0688, 0.0266),
		new Vector2(0.059, 0.0297),
		new Vector2(0.0492, 0.032),
		new Vector2(0.0414, 0.0333),
		// Recessed circular LED moat channel
		new Vector2(0.0398, 0.0314),
		new Vector2(0.0372, 0.0314),
		// Crisp inner medallion wall rising to the flat central cap
		new Vector2(0.0368, 0.0346),
		new Vector2(0.024, 0.0349),
		new Vector2(0, 0.035),
	]
	const domeGeo = new LatheGeometry(domePts, 64)
	const domeMesh = new Mesh(domeGeo, shellMat)
	domeMesh.rotation.z = -Math.PI / 2
	domeMesh.position.x = baseX
	shellGroup.add(domeMesh)

	return shellGroup
}

function buildRearMountAndPortBay(baseX: number): Group {
	const rear = new Group()
	const bracketMat = plastic('#dfe3e8', 0.55)
	const darkBayMat = plastic('#cfd4dc', 0.6)
	const portDarkMat = plastic('#121418', 0.5)
	const shieldMat = steel('#989da6', 0.35)

	// Circular Ubiquiti ceiling/wall twist-lock mounting plate flush against the rack post
	const mountPlate = new Mesh(
		new CylinderGeometry(0.067, 0.067, 0.0022, 48),
		bracketMat
	)
	mountPlate.rotation.z = -Math.PI / 2
	mountPlate.position.x = baseX - 0.0005
	rear.add(mountPlate)

	// 4 bayonet twist-lock retention tabs around the mounting ring
	for (const angle of [0.4, 1.9, 3.5, 5]) {
		const tab = box(0.002, 0.014, 0.005, bracketMat)
		tab.rotation.x = angle
		tab.position.set(
			baseX + 0.0008,
			Math.sin(angle) * 0.068,
			Math.cos(angle) * 0.068
		)
		rear.add(tab)
	}

	// Horizontal rail-mount bracket clamping the Ubiquiti plate onto the Slot 13 shelf rail/extender
	const railClamp = box(0.0026, 0.032, 0.132, paintedSteel('#1b1d22', 0.55))
	railClamp.position.set(0.0004, 0, 0)
	rear.add(railClamp)

	for (const bz of [-0.048, 0.048]) {
		const clampBolt = new Mesh(
			new CylinderGeometry(0.0022, 0.0022, 0.005, 10),
			shieldMat
		)
		clampBolt.rotation.z = Math.PI / 2
		clampBolt.position.set(-0.0005, 0, bz)
		rear.add(clampBolt)
	}

	// Bottom 6-o'clock recessed port bay (Secondary GbE, Reset pinhole, USB 2.0, Main GbE PoE)
	const bayY = -0.066
	const bayPocket = box(0.0035, 0.022, 0.062, darkBayMat)
	bayPocket.position.set(baseX + 0.0018, bayY, 0)
	rear.add(bayPocket)

	// Left & right RJ45 Ethernet ports inside the rear port bay
	for (const sz of [-0.022, 0.022]) {
		const rjShield = box(0.0038, 0.012, 0.014, shieldMat)
		rjShield.position.set(baseX + 0.002, bayY, sz)
		rear.add(rjShield)
		const rjHole = box(0.0042, 0.009, 0.011, portDarkMat)
		rjHole.position.set(baseX + 0.0018, bayY, sz)
		rear.add(rjHole)
	}

	// Center USB 2.0 Type-A port
	const usbShell = box(0.0038, 0.0065, 0.013, shieldMat)
	usbShell.position.set(baseX + 0.002, bayY, 0)
	rear.add(usbShell)
	const usbSlot = box(0.0042, 0.0045, 0.011, portDarkMat)
	usbSlot.position.set(baseX + 0.0018, bayY, 0)
	rear.add(usbSlot)

	// Reset pinhole between secondary RJ45 and USB port
	const resetPin = new Mesh(
		new CylinderGeometry(0.0009, 0.0009, 0.0042, 10),
		portDarkMat
	)
	resetPin.rotation.z = -Math.PI / 2
	resetPin.position.set(baseX + 0.0018, bayY, 0.011)
	rear.add(resetPin)

	// Bottom cable-feed grommet notch & side locking notch on the rear bevel skirt
	const grommet = box(0.0045, 0.006, 0.012, plastic('#dde1e6', 0.55))
	grommet.position.set(baseX + 0.0045, -AP_RADIUS + 0.004, 0)
	rear.add(grommet)

	const lockNotch = box(0.0022, 0.0055, 0.002, portDarkMat)
	lockNotch.position.set(baseX + 0.0045, 0, -AP_RADIUS + 0.0045)
	rear.add(lockNotch)

	return rear
}

export function buildAcPro(): Group {
	const group = new Group()

	const baseX = 0.0022
	const shellMat = new MeshStandardMaterial({
		color: new Color(AP_WHITE),
		roughness: 0.54,
		metalness: 0.02,
		envMapIntensity: 0.35,
	})
	const rearSkirtMat = new MeshStandardMaterial({
		color: new Color(AP_BASE_WHITE),
		roughness: 0.58,
		metalness: 0.02,
		envMapIntensity: 0.3,
	})

	// Revolved 196.7 × 35 mm two-piece saucer dome + tapered backplate
	group.add(buildDomeShell(baseX, shellMat, rearSkirtMat))

	// Recessed circular UniFi blue Status LED ring inside the Ø78mm moat
	const ledRingMat = new MeshStandardMaterial({
		color: new Color(UNIFI_LED_BLUE),
		emissive: new Color('#0e7be6'),
		emissiveIntensity: 0.95,
		roughness: 0.3,
		metalness: 0,
		envMapIntensity: 0.15,
	})
	const ledRing = new Mesh(
		new TorusGeometry(0.0384, 0.00135, 16, 64),
		ledRingMat
	)
	ledRing.rotation.y = Math.PI / 2
	ledRing.position.x = baseX + 0.0322
	group.add(ledRing)

	// Soft diffused blue glow halo around the LED moat bevel
	const haloMat = new MeshStandardMaterial({
		map: ledHaloTexture(),
		emissive: new Color('#1e92f5'),
		emissiveIntensity: 0.55,
		transparent: true,
		roughness: 0.5,
		metalness: 0,
		depthWrite: false,
		side: DoubleSide,
	})
	haloMat.userData.keepTransparent = true
	const halo = new Mesh(new RingGeometry(0.0355, 0.0445, 64), haloMat)
	halo.rotation.y = Math.PI / 2
	halo.position.x = baseX + 0.0335
	group.add(halo)

	// Upright Ubiquiti 'U' pixel-mosaic emblem centered on the front medallion
	const emblemMat = new MeshStandardMaterial({
		map: ubiquitiEmblemTexture(),
		transparent: true,
		depthWrite: false,
		roughness: 0.54,
		metalness: 0.02,
		envMapIntensity: 0.35,
	})
	emblemMat.userData.keepTransparent = true
	const emblem = new Mesh(new PlaneGeometry(0.026, 0.026), emblemMat)
	emblem.rotation.y = Math.PI / 2
	emblem.position.x = baseX + 0.03505
	group.add(emblem)

	// Flush Ubiquiti ceiling/wall mount plate & detailed rear port bay
	group.add(buildRearMountAndPortBay(baseX))

	// Flush against the right Slot 13 pullout shelf rail where the rear extenders start
	const drawerRailOuterX = 0.428 / 2 + 0.0075 + 0.005
	const drawerRailY = slotY(13) + U / 2 - 0.002
	const extenderStartZ = 0.0206 - 0.355
	group.position.set(drawerRailOuterX, drawerRailY, extenderStartZ)
	tag(group, 'ac-pro')
	shadows(group)
	return group
}
