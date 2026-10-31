import {
	ACESFilmicToneMapping,
	CircleGeometry,
	Color,
	DirectionalLight,
	Fog,
	Group,
	HemisphereLight,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	PCFShadowMap,
	PerspectiveCamera,
	PMREMGenerator,
	Raycaster,
	Scene,
	ShadowMaterial,
	Timer,
	Vector2,
	WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { buildDevices, type DeviceHandles } from './devices'
import type { BambuFilamentSpec } from './devices/bambuFilaments'
import { buildRack, RACK_D } from './rack'

export interface HomelabScene {
	amsSpools: readonly BambuFilamentSpec[]
	benchyFilament: BambuFilamentSpec
	setSelected(id: string | undefined): void
	resetView(): void
	zoomBy(factor: number): void
	resize(): void
	setTheme(theme: HomelabSceneTheme): void
	dispose(): void
}

export interface HomelabSceneTheme {
	dark: boolean
	/** Page background colour; the canvas is transparent so fog fades into it */
	background: string
}

interface AnimState {
	r730Open: boolean
	drawerOut: number
	p2sOpen: number
	amsOpen: number
}

function lerp(from: number, to: number): number {
	return from + (to - from) * 0.12
}

/** Smoothstep-eased sub-phase of a 0..1 master timeline. */
function phase(t: number, from: number, to: number): number {
	const x = Math.min(1, Math.max(0, (t - from) / (to - from)))
	return x * x * (3 - 2 * x)
}

/**
 * Prepares a multi-mesh 3D group (such as the R730 shroud, top cover, or bezel)
 * for artifact-free solid alpha fading by adding an invisible depth-only pre-pass
 * before the translucent color pass — preventing any mid-animation `transparent` /
 * `depthWrite` state flip or X-ray bleed-through of internal hidden geometry.
 */
function prepareFadeableGroup(
	root: Group,
	baseOrder: number,
	depthPrepassMat: MeshBasicMaterial
) {
	const meshes: Mesh[] = []
	root.traverse((child) => {
		if (child instanceof Mesh && !child.userData.isDepthPrepass) {
			meshes.push(child)
		}
	})

	for (const mesh of meshes) {
		const mat = mesh.material as MeshStandardMaterial
		const isOverlayOrWindow =
			mat.userData.keepTransparent === true || mat.polygonOffset === true

		mat.transparent = true
		if (isOverlayOrWindow) {
			mat.depthWrite = false
			mesh.renderOrder = baseOrder + 2
		} else {
			mat.depthWrite = true
			mesh.renderOrder = baseOrder + 1

			if (mesh.parent) {
				const prepass = new Mesh(mesh.geometry, depthPrepassMat)
				prepass.position.copy(mesh.position)
				prepass.rotation.copy(mesh.rotation)
				prepass.scale.copy(mesh.scale)
				prepass.renderOrder = baseOrder
				prepass.castShadow = false
				prepass.receiveShadow = false
				prepass.userData.isDepthPrepass = true
				prepass.userData.skipHighlight = true
				mesh.parent.add(prepass)
			}
		}
	}
}

function applyMatOpacity(material: MeshStandardMaterial, opacity: number) {
	const base = (material.userData.baseOpacity as number | undefined) ?? 1
	material.opacity = base * opacity
}

function setOpacity(root: Group, opacity: number) {
	root.traverse((child) => {
		if (!(child instanceof Mesh)) return
		if (child.userData.isDepthPrepass) {
			child.visible = opacity > 0.005
			return
		}
		applyMatOpacity(child.material as MeshStandardMaterial, opacity)
		if (child.userData.sharedMaterial) {
			applyMatOpacity(
				child.userData.sharedMaterial as MeshStandardMaterial,
				opacity
			)
		}
		if (child.userData.highlightMaterial) {
			applyMatOpacity(
				child.userData.highlightMaterial as MeshStandardMaterial,
				opacity
			)
		}
	})
}

const HIGHLIGHT = new Color('#c4503c')

function applyHighlight(handles: DeviceHandles, id?: string) {
	const roots = [handles.group]
	for (const root of roots) {
		root.traverse((child) => {
			if (!(child instanceof Mesh) || child.userData.skipHighlight) return
			const material = child.material as MeshStandardMaterial
			if (!material?.emissive) return
			if (child.userData.baseEmissive === undefined) {
				child.userData.baseEmissive = material.emissive.getHex()
				child.userData.baseIntensity = material.emissiveIntensity
			}
			const selected = id !== undefined && child.userData.deviceId === id
			if (selected && child.userData.highlightMaterial === undefined) {
				child.userData.sharedMaterial = material
				const clone = material.clone()
				clone.emissive = HIGHLIGHT.clone()
				clone.emissiveIntensity = 0.08
				child.userData.highlightMaterial = clone
			}
			if (selected) {
				child.material = child.userData.highlightMaterial
			} else if (child.userData.sharedMaterial) {
				child.material = child.userData.sharedMaterial
			}
		})
	}
}

export function createHomelabScene(
	canvas: HTMLCanvasElement,
	onSelect: (id: string | undefined) => void
): HomelabScene | undefined {
	let renderer: WebGLRenderer
	try {
		renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
	} catch {
		return undefined
	}
	const container = canvas.parentElement as HTMLElement
	renderer.shadowMap.enabled = true
	renderer.shadowMap.type = PCFShadowMap
	renderer.toneMapping = ACESFilmicToneMapping
	renderer.toneMappingExposure = 1.05
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

	const scene = new Scene()
	renderer.setClearColor(0x000000, 0)
	const fog = new Fog('#141416', 3.2, 8)
	scene.fog = fog

	const pmrem = new PMREMGenerator(renderer)
	scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
	scene.environmentIntensity = 0.45

	const camera = new PerspectiveCamera(42, 1, 0.05, 30)
	const MID_Z = -RACK_D / 2
	const HOME_DIST = 2.26
	const HOME_ANGLE = Math.PI * 0.1
	const HOME_TARGET = { x: 0, y: 0.74, z: MID_Z }
	const HOME_POS = {
		x: HOME_DIST * Math.sin(HOME_ANGLE),
		y: 1.08,
		z: MID_Z + HOME_DIST * Math.cos(HOME_ANGLE),
	}
	camera.position.set(HOME_POS.x, HOME_POS.y, HOME_POS.z)

	const controls = new OrbitControls(camera, renderer.domElement)
	controls.target.set(HOME_TARGET.x, HOME_TARGET.y, HOME_TARGET.z)
	controls.enableDamping = true
	controls.dampingFactor = 0.08
	controls.enablePan = true
	controls.screenSpacePanning = true
	controls.minDistance = 0.6
	controls.maxDistance = 4.5
	controls.minPolarAngle = 0.15
	controls.maxPolarAngle = Math.PI * 0.53
	// Limit horizontal viewport between straight-on from the front (0°) and straight-on from the side (+90°)
	controls.minAzimuthAngle = 0
	controls.maxAzimuthAngle = Math.PI / 2
	controls.update()

	// lighting
	const hemi = new HemisphereLight('#cfd3dc', '#1a1a1e', 0.45)
	scene.add(hemi)
	const key = new DirectionalLight('#fff3e2', 2.4)
	key.position.set(1.2, 3, 2.8)
	key.castShadow = true
	key.shadow.mapSize.set(2048, 2048)
	key.shadow.camera.near = 0.5
	key.shadow.camera.far = 12
	key.shadow.camera.left = -2.5
	key.shadow.camera.right = 2.5
	key.shadow.camera.top = 3
	key.shadow.camera.bottom = -1
	key.shadow.radius = 5
	key.shadow.bias = -0.0004
	scene.add(key)
	const fill = new DirectionalLight('#aebadc', 0.6)
	fill.position.set(-2, 1.4, 1.2)
	scene.add(fill)

	// floor
	// Shadow-only floor so the themed page background shows through the canvas
	const floorMat = new ShadowMaterial({ opacity: 0.55, fog: false })
	const floor = new Mesh(new CircleGeometry(4, 48), floorMat)
	floor.rotation.x = -Math.PI / 2
	floor.position.z = MID_Z
	floor.receiveShadow = true
	scene.add(floor)

	const rack = buildRack()
	scene.add(rack)
	const devices = buildDevices()
	scene.add(devices.group)

	// Configure depth-occluded smooth fading so R730 shroud, lid, and bezel never pop mid-animation
	const fadeDepthPrepassMat = new MeshBasicMaterial({
		colorWrite: false,
		depthWrite: true,
		transparent: true,
		opacity: 1,
		polygonOffset: true,
		polygonOffsetFactor: 1,
		polygonOffsetUnits: 1,
	})
	prepareFadeableGroup(devices.r730Shroud, 10, fadeDepthPrepassMat)
	prepareFadeableGroup(devices.r730Lid, 14, fadeDepthPrepassMat)
	prepareFadeableGroup(devices.r730Bezel, 18, fadeDepthPrepassMat)

	// selection animation state
	const anim: AnimState = {
		r730Open: false,
		drawerOut: 0,
		p2sOpen: 0,
		amsOpen: 0,
	}
	const piSledPositions = devices.piSleds.map(() => 0)
	let r730T = 0
	const timer = new Timer()
	let selectedId: string | undefined
	let focusX = HOME_TARGET.x
	let focusY = HOME_TARGET.y
	let focusZ = HOME_TARGET.z
	let focusActive = false

	function onControlsStart() {
		focusActive = false
	}
	controls.addEventListener('start', onControlsStart)

	const raycaster = new Raycaster()
	const pointer = new Vector2()
	let downX = 0
	let downY = 0

	function onPointerDown(event: PointerEvent) {
		downX = event.clientX
		downY = event.clientY
	}

	function onPointerUp(event: PointerEvent) {
		if (
			Math.abs(event.clientX - downX) > 5 ||
			Math.abs(event.clientY - downY) > 5
		) {
			return
		}
		const bounds = renderer.domElement.getBoundingClientRect()
		pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
		pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1
		raycaster.setFromCamera(pointer, camera)
		const hits = raycaster.intersectObjects([devices.group, rack], true)
		const hit = hits.find((h) => h.object.userData.deviceId)
		onSelect(hit?.object.userData.deviceId)
	}

	renderer.domElement.addEventListener('pointerdown', onPointerDown)
	renderer.domElement.addEventListener('pointerup', onPointerUp)

	let disposed = false
	let frame = 0
	let drawerPos = 0
	let p2sPos = 0
	let amsPos = 0
	const p2sLedOff = new Color('#626872')
	const p2sLedOn = new Color('#ffffff')

	// R730 opening sequence (and exact reverse on close):
	// 1. Fully slide out on 3-stage telescoping ReadyRails (leaving a clean gap behind the server in front of the rack)
	// 2. Simultaneously remove the top cover and front bezel together (revealing the sculpted 3D Dell 04V47J air shroud)
	// 3. Simultaneously lift out the air shroud AND pull out the 16× 1.92TB SFF caddies (and put the shroud back as caddies start closing!)
	const R730_SEQUENCE_SECONDS = 3.8
	const R730_SLIDE_DIST = 0.68
	const R730_MID_RAIL_DIST = 0.36
	const bezelHome = devices.r730Bezel.position.clone()

	function animateR730() {
		const slideP = phase(r730T, 0, 0.38)
		const coverP = phase(r730T, 0.41, 0.68)
		const coverFade = phase(r730T, 0.44, 0.68)
		const shroudP = phase(r730T, 0.7, 0.96)
		const shroudFade = phase(r730T, 0.7, 0.96)

		devices.r730Slide.position.z = slideP * R730_SLIDE_DIST
		devices.r730MidRails.position.z = slideP * R730_MID_RAIL_DIST

		// Top cover & front bezel move together simultaneously once the server has slid out
		devices.r730Lid.position.z = coverP * -0.035
		devices.r730Lid.position.y = coverP * 0.085
		devices.r730Lid.rotation.x = Math.sin(coverP * Math.PI) * 0.12
		setOpacity(devices.r730Lid, 1 - coverFade)
		devices.r730Lid.visible = coverFade < 0.98

		devices.r730Bezel.position.z = bezelHome.z + coverP * 0.1
		devices.r730Bezel.position.y = bezelHome.y - coverP * 0.12
		devices.r730Bezel.rotation.x = coverP * 0.35
		setOpacity(devices.r730Bezel, 1 - coverFade)
		devices.r730Bezel.visible = coverFade < 0.98

		// Sculpted Dell 04V47J air shroud moves out AT THE SAME TIME as the caddies pull out (and returns as caddies start closing!)
		devices.r730Shroud.position.y = shroudP * 0.08
		devices.r730Shroud.rotation.x = Math.sin(shroudP * Math.PI) * 0.08
		setOpacity(devices.r730Shroud, 1 - shroudFade)
		devices.r730Shroud.visible = shroudFade < 0.98

		devices.r730Caddies.forEach((tray, i) => {
			const caddyP = phase(r730T, 0.7 + i * 0.004, 0.92 + i * 0.004)
			const slideDist = 0.058 + (i / 15) * 0.036
			tray.position.z = (tray.userData.baseZ as number) + caddyP * slideDist
			const handle = tray.userData.handle as Group
			handle.rotation.x = caddyP * 1.02
		})
	}

	function render() {
		if (disposed) return
		frame = requestAnimationFrame(render)
		timer.update()
		const dt = Math.min(timer.getDelta(), 0.05)
		const direction = anim.r730Open ? 1 : -1
		r730T = Math.min(
			1,
			Math.max(0, r730T + (direction * dt) / R730_SEQUENCE_SECONDS)
		)
		animateR730()
		drawerPos = lerp(drawerPos, anim.drawerOut)
		devices.drawerSlide.position.z = drawerPos * 0.32

		devices.piSleds.forEach((sled, idx) => {
			let targetZ = 0
			if (selectedId === sled.id) {
				targetZ = 0.066
			} else if (selectedId === 'pi-rack') {
				targetZ = 0.058
			}
			piSledPositions[idx] = lerp(piSledPositions[idx], targetZ)
			sled.slide.position.z = piSledPositions[idx]
		})

		p2sPos = lerp(p2sPos, anim.p2sOpen)
		devices.p2sDoorPivot.rotation.y = -p2sPos * 1.82
		devices.p2sChamberLight.intensity = p2sPos * 0.9
		devices.p2sChamberLedMat.color.lerpColors(p2sLedOff, p2sLedOn, p2sPos)

		amsPos = lerp(amsPos, anim.amsOpen)
		devices.amsLidPivot.rotation.x = -amsPos * 1.64
		if (focusActive) {
			controls.target.x += (focusX - controls.target.x) * 0.08
			controls.target.y += (focusY - controls.target.y) * 0.08
			controls.target.z += (focusZ - controls.target.z) * 0.08
			if (
				Math.hypot(
					focusX - controls.target.x,
					focusY - controls.target.y,
					focusZ - controls.target.z
				) < 0.001
			) {
				focusActive = false
			}
		}
		controls.update()

		// Keep panning within generous model bounds while preserving pure translation (no induced tilt)
		const clampedX = Math.min(0.8, Math.max(-0.8, controls.target.x))
		const clampedY = Math.min(1.65, Math.max(0.05, controls.target.y))
		const clampedZ = Math.min(0.78, Math.max(-0.95, controls.target.z))
		if (
			clampedX !== controls.target.x ||
			clampedY !== controls.target.y ||
			clampedZ !== controls.target.z
		) {
			camera.position.x += clampedX - controls.target.x
			camera.position.y += clampedY - controls.target.y
			camera.position.z += clampedZ - controls.target.z
			controls.target.set(clampedX, clampedY, clampedZ)
		}

		renderer.render(scene, camera)
	}

	function resize() {
		const width = container?.clientWidth || canvas.clientWidth || 800
		const height = container?.clientHeight || canvas.clientHeight || 600
		renderer.setSize(width, height, false)
		camera.aspect = width / height
		camera.updateProjectionMatrix()
	}

	resize()
	render()

	return {
		amsSpools: devices.amsSpools,
		benchyFilament: devices.benchyFilament,
		setSelected(id: string | undefined) {
			const wasR730 = selectedId === 'r730'
			selectedId = id
			anim.r730Open = id === 'r730'
			anim.drawerOut = id === 'lipo-drawer' ? 1 : 0
			anim.p2sOpen = id === 'bambu-p2s' ? 1 : 0
			anim.amsOpen = id === 'ams-2-pro' ? 1 : 0
			if (id === 'r730') {
				focusX = 0
				focusY = 0.34
				focusZ = 0.18
				focusActive = true
			} else if (wasR730) {
				focusX = HOME_TARGET.x
				focusY = HOME_TARGET.y
				focusZ = HOME_TARGET.z
				focusActive = true
			}
			applyHighlight(devices, selectedId)
		},
		resetView() {
			focusActive = false
			camera.position.set(HOME_POS.x, HOME_POS.y, HOME_POS.z)
			controls.target.set(HOME_TARGET.x, HOME_TARGET.y, HOME_TARGET.z)
			controls.update()
		},
		zoomBy(factor: number) {
			const direction = camera.position.clone().sub(controls.target)
			const length = Math.min(
				Math.max(direction.length() * factor, controls.minDistance),
				controls.maxDistance
			)
			camera.position
				.copy(controls.target)
				.add(direction.normalize().multiplyScalar(length))
			controls.update()
		},
		resize,
		setTheme(theme: HomelabSceneTheme) {
			fog.color.set(theme.background)
			hemi.intensity = theme.dark ? 0.45 : 0.8
			scene.environmentIntensity = theme.dark ? 0.45 : 0.75
			floorMat.opacity = theme.dark ? 0.55 : 0.2
		},
		dispose() {
			disposed = true
			cancelAnimationFrame(frame)
			controls.removeEventListener('start', onControlsStart)
			renderer.domElement.removeEventListener('pointerdown', onPointerDown)
			renderer.domElement.removeEventListener('pointerup', onPointerUp)
			controls.dispose()
			pmrem.dispose()
			renderer.dispose()
		},
	}
}
