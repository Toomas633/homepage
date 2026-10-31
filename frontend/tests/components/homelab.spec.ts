import { Box3, Color, Mesh, MeshStandardMaterial } from 'three'
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import HomelabRack from '../../src/components/homelab/HomelabRack.vue'
import HomelabView from '../../src/views/HomelabView.vue'
import { homelabComponents } from '../../src/constants/homelab'
import { buildDevices } from '../../src/components/homelab/three/devices'
import { buildAcPro } from '../../src/components/homelab/three/devices/acPro'
import { buildAms } from '../../src/components/homelab/three/devices/ams'
import {
	OFFICIAL_BAMBU_FILAMENTS,
	pickRandomBambuSpools,
} from '../../src/components/homelab/three/devices/bambuFilaments'
import { buildDrawer } from '../../src/components/homelab/three/devices/drawer'
import { buildSwitch } from '../../src/components/homelab/three/devices/networkSwitch'
import { buildPatchPanel } from '../../src/components/homelab/three/devices/patchPanel'
import {
	PI_SLED_IDS,
	buildPiRack,
} from '../../src/components/homelab/three/devices/piRack'
import { buildPowerBar } from '../../src/components/homelab/three/devices/powerBar'
import {
	P2S_H,
	STACK_POS,
	STACK_ROT_Y,
	TOP_GLASS_T,
	buildPrinter,
} from '../../src/components/homelab/three/devices/printer'
import { buildR730 } from '../../src/components/homelab/three/devices/r730'
import {
	buildShelf,
	buildShelf2U,
} from '../../src/components/homelab/three/devices/shelf'
import {
	BASE_Y,
	OPENING_W,
	PANEL_W,
	POST_T,
	RACK_D,
	RACK_UNITS,
	RAILS_H,
	TOP_Y,
	U,
	buildRack,
	slotY,
} from '../../src/components/homelab/three/rack'

describe('rack geometry', () => {
	it('should place slot 1 at the bottom of the rails', () => {
		expect(slotY(1)).toBe(BASE_Y)
	})

	it('should place the top slot one unit below the rail top', () => {
		expect(slotY(RACK_UNITS)).toBeCloseTo(BASE_Y + RAILS_H - U)
	})

	it('should span 15 units of standard rack height', () => {
		expect(RAILS_H).toBeCloseTo(15 * 0.04445)
	})

	it('should extend rack depth to fit the 0.6 m Dell R730 and its rails inside', () => {
		expect(RACK_D).toBeGreaterThanOrEqual(0.62)
		const rack = buildRack()
		expect(rack.userData.deviceId).toBe('rack')
	})
})

describe('buildR730', () => {
	it('should build the 2U Dell PowerEdge R730 at slots 1–2 with 16 SFF caddies, ReadyRails, bezel, and removable lid', () => {
		const r730 = buildR730()

		expect(r730.group.userData.deviceId).toBe('r730')
		expect(r730.group.position.y).toBeCloseTo(slotY(1) + U)
		expect(r730.group.position.z).toBeGreaterThan(POST_T / 2)
		expect(r730.midRails.children.length).toBeGreaterThan(0)
		expect(r730.shroud.children.length).toBeGreaterThan(0)
		expect(r730.caddies).toHaveLength(16)

		// Ensure zero internal motherboard/riser/backplane/shroud parts poke through the chassis side walls
		const interior = r730.slide.getObjectByName('r730-interior')
		expect(interior).toBeTruthy()
		const interiorBounds = new Box3().setFromObject(interior!)
		const maxInteriorHalfW = (OPENING_W - 0.006) / 2 - 0.0015
		expect(interiorBounds.min.x).toBeGreaterThanOrEqual(-maxInteriorHalfW)
		expect(interiorBounds.max.x).toBeLessThanOrEqual(maxInteriorHalfW)

		const shroudBounds = new Box3().setFromObject(r730.shroud)
		expect(shroudBounds.min.x).toBeGreaterThanOrEqual(-maxInteriorHalfW)
		expect(shroudBounds.max.x).toBeLessThanOrEqual(maxInteriorHalfW)

		// Verify 3D rear PCIe slot blank covers for all 6 unused expansion slots
		const pcieCovers: unknown[] = []
		r730.slide.traverse((obj) => {
			if (obj.name === 'r730-pcie-cover') pcieCovers.push(obj)
		})
		expect(pcieCovers).toHaveLength(6)

		// Verify Half-Height (Low-Profile) NVMe-to-PCIe adapter + M.2 2280 SSD in Riser 1's top-most slot near the +X edge
		const nvmeAdapter = interior!.getObjectByName('r730-nvme-adapter')
		expect(nvmeAdapter).toBeTruthy()
		const adapterBounds = new Box3().setFromObject(nvmeAdapter!)
		expect(adapterBounds.min.x).toBeGreaterThan(0.148)
		expect(adapterBounds.max.x - adapterBounds.min.x).toBeLessThan(0.072)
		expect(adapterBounds.min.y).toBeGreaterThan(0.02)
		const m2Ssd = nvmeAdapter!.getObjectByName('r730-m2-ssd')
		expect(m2Ssd).toBeTruthy()
		const m2Bounds = new Box3().setFromObject(m2Ssd!)
		expect(m2Bounds.max.z - m2Bounds.min.z).toBeGreaterThanOrEqual(0.08)

		// Verify PERC H330 Mini Mono RAID controller and 2× 10GbE SFP+ / 2× 1GbE RJ45 rNDC
		expect(interior!.getObjectByName('r730-perc-h330')).toBeTruthy()
		expect(interior!.getObjectByName('r730-ndc-sfp')).toBeTruthy()

		// Verify internal USB 3.0 slot and plugged-in USB-to-NVMe adapter + M.2 2280 SSD in front of PSU cage
		const internalUsbPort = interior!.getObjectByName('r730-internal-usb-port')
		const internalUsbNvme = interior!.getObjectByName('r730-internal-usb-nvme')
		expect(internalUsbPort).toBeTruthy()
		expect(internalUsbNvme).toBeTruthy()
		const usbPortBounds = new Box3().setFromObject(internalUsbPort!)
		const usbNvmeBounds = new Box3().setFromObject(internalUsbNvme!)
		expect(usbPortBounds.max.x).toBeLessThan(-0.024)
		expect(usbNvmeBounds.max.x - usbNvmeBounds.min.x).toBeGreaterThanOrEqual(
			0.095
		)
		// Sits cleanly in the transverse motherboard channel between the PSU cage (-0.421) and air shroud (-0.366)
		expect(usbNvmeBounds.min.z).toBeGreaterThan(-0.421)
		expect(usbNvmeBounds.max.z).toBeLessThan(-0.366)

		// Ensure bezel fits cleanly between rack ears and sits strictly proud in +Z of all closed caddies
		const bodyW = OPENING_W - 0.006
		const earW = (PANEL_W - bodyW) / 2 + 0.003
		const earInnerHalfW = PANEL_W / 2 - earW
		const bezelBounds = new Box3().setFromObject(r730.bezel)
		expect(bezelBounds.min.x).toBeGreaterThan(-earInnerHalfW)
		expect(bezelBounds.max.x).toBeLessThan(earInnerHalfW)

		const localSlideGroupPosZ = r730.group.position.z
		for (const caddy of r730.caddies) {
			expect(caddy.userData.handle).toBeTruthy()
			expect(typeof caddy.userData.baseZ).toBe('number')
			const caddyBounds = new Box3().setFromObject(caddy)
			expect(caddyBounds.max.z - localSlideGroupPosZ).toBeLessThan(0.01)
			const ssd = caddy.getObjectByName('r730-ssd')
			expect(ssd).toBeTruthy()
			const ssdBounds = new Box3().setFromObject(ssd!)
			expect(ssdBounds.max.y - ssdBounds.min.y).toBeCloseTo(0.0668, 2)
			expect(ssdBounds.max.z - ssdBounds.min.z).toBeGreaterThanOrEqual(0.095)
		}

		r730.group.traverse((child) => {
			expect(child.userData.deviceId).toBe('r730')
			if (child instanceof Mesh) {
				expect(Array.isArray(child.material)).toBe(false)
			}
		})

		const bounds = new Box3().setFromObject(r730.group)
		expect(bounds.max.x - bounds.min.x).toBeGreaterThanOrEqual(PANEL_W - 0.004)
		expect(bounds.max.z - bounds.min.z).toBeGreaterThanOrEqual(RACK_D)

		// Verify full 0.68m slide-out clears the front rack post with a visible gap and continuous rail overlap
		r730.slide.position.z = 0.68
		r730.midRails.position.z = 0.36
		r730.group.updateMatrixWorld(true)
		const slidServerBounds = new Box3().setFromObject(r730.slide)
		const midRailBounds = new Box3().setFromObject(r730.midRails)
		expect(slidServerBounds.min.z).toBeGreaterThan(POST_T / 2 + 0.04)
		expect(midRailBounds.min.z).toBeLessThan(POST_T / 2 - 0.2)
		expect(midRailBounds.max.z).toBeGreaterThan(slidServerBounds.min.z + 0.2)
	})
})

describe('cantilever shelves', () => {
	it('should mount the 1U shelf at slot 14 and the 2U shelf at slots 3–4', () => {
		const shelf1U = buildShelf()
		const shelf2U = buildShelf2U()

		expect(shelf1U.userData.deviceId).toBe('shelf')
		expect(shelf1U.position.y).toBeCloseTo(slotY(14))
		expect(shelf1U.position.z).toBeGreaterThan(POST_T / 2)

		expect(shelf2U.userData.deviceId).toBe('shelf-2u')
		expect(shelf2U.position.y).toBeCloseTo(slotY(3))
		expect(shelf2U.position.z).toBeGreaterThan(POST_T / 2)

		const bounds1U = new Box3().setFromObject(shelf1U)
		const bounds2U = new Box3().setFromObject(shelf2U)
		expect(bounds1U.max.y - bounds1U.min.y).toBeLessThan(U + 0.002)
		expect(bounds2U.max.y - bounds2U.min.y).toBeGreaterThan(U * 1.8)
		expect(bounds2U.max.y - bounds2U.min.y).toBeLessThan(2 * U + 0.002)
		expect(bounds2U.max.z - bounds2U.min.z).toBeGreaterThanOrEqual(0.4)

		expect(homelabComponents.some((c) => c.id === 'shelf-2u')).toBe(true)
	})
})

describe('buildPiRack', () => {
	it('should build the inverted 6-bay 3D-printed Raspberry Pi 1U rack at slot 12 with 4 slide-out selectable Pi sleds and 2 empty sleds', () => {
		const { group: piRack, populatedSleds } = buildPiRack()

		expect(piRack.userData.deviceId).toBe('pi-rack')
		expect(piRack.position.y).toBeCloseTo(slotY(12) + U / 2)
		expect(piRack.position.z).toBeGreaterThan(POST_T / 2)
		expect(populatedSleds.map((s) => s.id)).toEqual([
			'pi-5',
			'pi-4-1',
			'pi-4-2',
			'pi-4-3',
		])

		let frames = 0
		let sleds = 0
		let pi5Count = 0
		let pi4Count = 0
		piRack.traverse((child) => {
			expect(
				child.userData.deviceId === 'pi-rack' ||
					PI_SLED_IDS.has(child.userData.deviceId as string)
			).toBe(true)
			if (child.name === 'pi-rack-frame') frames++
			if (child.name === 'pi-rack-sled') sleds++
			if (child.name === 'pi-node-pi5') pi5Count++
			if (child.name === 'pi-node-pi4') pi4Count++
			if (child instanceof Mesh) {
				expect(Array.isArray(child.material)).toBe(false)
			}
		})

		expect(frames).toBe(6)
		expect(sleds).toBe(6)
		expect(pi5Count).toBe(1)
		expect(pi4Count).toBe(3)

		for (const sled of populatedSleds) {
			expect(sled.slide.userData.deviceId).toBe(sled.id)
			expect(homelabComponents.some((c) => c.id === sled.id)).toBe(true)
		}

		const bounds = new Box3().setFromObject(piRack)
		expect(bounds.max.x - bounds.min.x).toBeCloseTo(PANEL_W, 3)
		expect(bounds.max.y - bounds.min.y).toBeLessThanOrEqual(U)
		expect(bounds.min.y).toBeGreaterThanOrEqual(slotY(12))
		expect(bounds.max.y).toBeLessThanOrEqual(slotY(13))
		expect(bounds.max.z).toBeLessThan(0.036)
	})
})

describe('buildDrawer', () => {
	it('should build the Linkbasic CFD60-A shelf at slot 13 with full-depth rail spacers and sliding tray', () => {
		const { group, slide } = buildDrawer()

		expect(group.userData.deviceId).toBe('lipo-drawer')
		expect(group.position.y).toBeCloseTo(slotY(13) + U / 2)
		expect(group.position.z).toBeGreaterThan(POST_T / 2)

		group.traverse((child) => {
			expect(child.userData.deviceId).toBe('lipo-drawer')
			if (child instanceof Mesh) {
				expect(Array.isArray(child.material)).toBe(false)
			}
		})

		const fullBounds = new Box3().setFromObject(group)
		const slideBounds = new Box3().setFromObject(slide)
		// Fixed rails + rear spacers span from front posts to rear posts (>= RACK_D)
		expect(fullBounds.max.z - fullBounds.min.z).toBeGreaterThanOrEqual(RACK_D)
		// Sliding CFD60-A tray is ~350 mm deep
		expect(slideBounds.max.z - slideBounds.min.z).toBeCloseTo(0.35, 1)
	})
})

describe('buildPowerBar', () => {
	it('should mount at slot 15 proud of the front rack posts with tagged meshes', () => {
		const group = buildPowerBar()

		expect(group.userData.deviceId).toBe('power-bar')
		expect(group.position.y).toBeCloseTo(slotY(15) + U / 2)
		expect(group.position.z).toBeGreaterThan(POST_T / 2)

		let meshCount = 0
		group.traverse((child) => {
			expect(child.userData.deviceId).toBe('power-bar')
			if (child instanceof Mesh) {
				meshCount++
				expect(Array.isArray(child.material)).toBe(false)
				expect(child.castShadow).toBe(true)
				expect(child.receiveShadow).toBe(true)
			}
		})
		expect(meshCount).toBeGreaterThan(0)

		const bounds = new Box3().setFromObject(group)
		expect(bounds.max.x - bounds.min.x).toBeGreaterThanOrEqual(PANEL_W)
	})
})

describe('buildPatchPanel', () => {
	it('should mount the 24-port keystone patch panel at slot 10 with rear cable support bar', () => {
		const group = buildPatchPanel()

		expect(group.userData.deviceId).toBe('patch-panel')
		expect(group.position.y).toBeCloseTo(slotY(10) + U / 2)
		expect(group.position.z).toBeGreaterThan(POST_T / 2)

		group.traverse((child) => {
			expect(child.userData.deviceId).toBe('patch-panel')
			if (child instanceof Mesh) {
				expect(Array.isArray(child.material)).toBe(false)
				expect(child.castShadow).toBe(true)
				expect(child.receiveShadow).toBe(true)
			}
		})

		const bounds = new Box3().setFromObject(group)
		expect(bounds.max.x - bounds.min.x).toBeGreaterThanOrEqual(PANEL_W)
		expect(-bounds.min.x).toBeCloseTo(bounds.max.x, 3)
		expect(bounds.max.z - bounds.min.z).toBeGreaterThan(0.08)
	})
})

describe('buildSwitch', () => {
	it('should mount at slot 11 proud of the front rack posts across the full 19" span', () => {
		const group = buildSwitch()

		expect(group.userData.deviceId).toBe('unifi-switch')
		expect(group.position.y).toBeCloseTo(slotY(11) + U / 2)
		expect(group.position.z).toBeGreaterThan(POST_T / 2)

		let meshCount = 0
		group.traverse((child) => {
			expect(child.userData.deviceId).toBe('unifi-switch')
			if (child instanceof Mesh) {
				meshCount++
				expect(Array.isArray(child.material)).toBe(false)
				expect(child.castShadow).toBe(true)
				expect(child.receiveShadow).toBe(true)
			}
		})
		expect(meshCount).toBeGreaterThan(0)

		const bounds = new Box3().setFromObject(group)
		expect(bounds.max.x - bounds.min.x).toBeGreaterThanOrEqual(PANEL_W)
		expect(bounds.max.z - bounds.min.z).toBeGreaterThanOrEqual(0.204)
	})
})

describe('buildAcPro', () => {
	it('should mount flush on the right pullout shelf rail where the extenders start', () => {
		const group = buildAcPro()

		expect(group.userData.deviceId).toBe('ac-pro')
		expect(group.position.y).toBeCloseTo(slotY(13) + U / 2 - 0.002)
		expect(group.position.z).toBeCloseTo(0.0206 - 0.355)
		expect(group.rotation.y).toBe(0)

		group.traverse((child) => {
			expect(child.userData.deviceId).toBe('ac-pro')
			if (child instanceof Mesh) {
				expect(Array.isArray(child.material)).toBe(false)
			}
		})

		const bounds = new Box3().setFromObject(group)
		expect(bounds.max.y - bounds.min.y).toBeCloseTo(0.1967, 3)
		expect(bounds.max.z - bounds.min.z).toBeCloseTo(0.1967, 3)
		expect(bounds.max.x).toBeLessThanOrEqual(OPENING_W / 2 + POST_T)
	})
})

describe('Bambu Lab P2S + AMS 2 Pro stack', () => {
	it('should place the P2S in the front-right rack corner facing left with closed door and off chamber light', () => {
		const printer = buildPrinter()

		expect(printer.group.userData.deviceId).toBe('bambu-p2s')
		expect(printer.group.position.x).toBeGreaterThan(0)
		expect(printer.group.position.y).toBeGreaterThanOrEqual(TOP_Y)
		expect(printer.group.position.z).toBeGreaterThan(-RACK_D / 2)
		expect(printer.group.rotation.y).toBeCloseTo(Math.PI / 2)
		expect(printer.doorPivot.rotation.y).toBe(0)
		expect(printer.chamberLight.intensity).toBe(0)

		let tubeCount = 0
		printer.group.traverse((child) => {
			expect(child.userData.deviceId).toBe('bambu-p2s')
			if (child instanceof Mesh) {
				expect(Array.isArray(child.material)).toBe(false)
				if (child.geometry.type === 'TubeGeometry') {
					tubeCount++
				}
			}
		})
		// Internal toolhead Bowden + 3 rear/side PTFE tubes + Bambu Bus cable
		expect(tubeCount).toBeGreaterThanOrEqual(4)

		const bounds = new Box3().setFromObject(printer.group)
		const rackRightEdge = OPENING_W / 2 + POST_T
		const rackFrontEdge = POST_T / 2
		expect(bounds.max.x).toBeLessThan(rackRightEdge)
		expect(bounds.max.z).toBeLessThan(rackFrontEdge)
	})

	it('should place the AMS 2 Pro directly on the P2S top glass with a closed hinged lid and 4 loaded spools', () => {
		const ams = buildAms()

		expect(ams.group.userData.deviceId).toBe('ams-2-pro')
		expect(ams.group.position.x).toBeCloseTo(STACK_POS.x)
		expect(ams.group.position.y).toBeCloseTo(STACK_POS.y + P2S_H + TOP_GLASS_T)
		expect(ams.group.position.z).toBeCloseTo(STACK_POS.z)
		expect(ams.group.rotation.y).toBeCloseTo(STACK_ROT_Y)
		expect(ams.lidPivot.rotation.x).toBe(0)

		let strandTubes = 0
		ams.group.traverse((child) => {
			expect(child.userData.deviceId).toBe('ams-2-pro')
			if (child instanceof Mesh) {
				expect(Array.isArray(child.material)).toBe(false)
				if (child.geometry.type === 'TubeGeometry') {
					strandTubes++
				}
			}
		})
		// 4 spool-to-feeder strands + 4 internal floor PTFE tracks
		expect(strandTubes).toBe(8)
		expect(ams.spools).toHaveLength(4)
	})

	it('should keep AMS spool flanges opaque and disable depthWrite on layered glass to prevent rotation flicker', () => {
		const ams = buildAms()

		for (let i = 1; i <= 4; i++) {
			const spool = ams.group.getObjectByName(`ams-spool-${i}`)
			expect(spool).toBeTruthy()
			spool?.traverse((obj) => {
				if (obj instanceof Mesh) {
					const mat = obj.material as MeshStandardMaterial
					expect(mat.transparent).toBe(false)
					expect(mat.depthWrite).toBe(true)
				}
			})

			const hood = ams.group.getObjectByName(`ams-feeder-hood-${i}`) as
				Mesh | undefined
			expect(hood).toBeDefined()
			expect(hood!.renderOrder).toBe(1)
			expect((hood!.material as MeshStandardMaterial).depthWrite).toBe(false)
		}

		const dome = ams.group.getObjectByName('ams-dome-arch') as Mesh | undefined
		expect(dome).toBeDefined()
		expect(dome!.renderOrder).toBeGreaterThan(1)

		ams.group.traverse((obj) => {
			if (obj instanceof Mesh) {
				const mat = obj.material as MeshStandardMaterial
				if (mat.transparent) {
					expect(mat.depthWrite).toBe(false)
				}
			}
		})
	})

	it('should pick 4 distinct official Bambu Lab spools on each load and color the Benchy to match one of them', () => {
		expect(OFFICIAL_BAMBU_FILAMENTS.length).toBeGreaterThanOrEqual(40)
		for (const entry of OFFICIAL_BAMBU_FILAMENTS) {
			expect(entry.material).toBeTruthy()
			expect(entry.colorName).toBeTruthy()
			expect(entry.hex).toMatch(/^#[0-9A-Fa-f]{6}$/)
		}

		// Verify 4 distinct spool colors per draw and variation across draws
		let s = 1
		const seededA = pickRandomBambuSpools(4, () => {
			s = (s * 16807) % 2147483647
			return (s - 1) / 2147483646
		})
		const seededB = pickRandomBambuSpools(4, () => {
			s = (s * 16807) % 2147483647
			return (s - 1) / 2147483646
		})
		expect(seededA).toHaveLength(4)
		expect(
			new Set(seededA.map((f) => (f.renderHex ?? f.hex).toLowerCase())).size
		).toBe(4)
		expect(seededA.every((f) => OFFICIAL_BAMBU_FILAMENTS.includes(f))).toBe(
			true
		)
		expect(seededA.map((f) => `${f.material}:${f.colorName}`)).not.toEqual(
			seededB.map((f) => `${f.material}:${f.colorName}`)
		)

		// Verify buildDevices() matches the P2S #3DBenchy color to one of the 4 loaded AMS spools
		const handles = buildDevices()
		expect(handles.amsSpools).toHaveLength(4)
		expect(handles.amsSpools).toContainEqual(handles.benchyFilament)

		const benchyGroup = handles.group.getObjectByName('benchy')
		expect(benchyGroup).toBeTruthy()
		expect(benchyGroup?.userData.filament).toEqual(handles.benchyFilament)

		let benchyHullMesh: Mesh | undefined
		benchyGroup?.traverse((obj) => {
			if (!benchyHullMesh && obj instanceof Mesh) {
				benchyHullMesh = obj
			}
		})
		expect(benchyHullMesh).toBeDefined()
		const mat = benchyHullMesh!.material as MeshStandardMaterial
		const expectedColor = new Color(
			handles.benchyFilament.renderHex ?? handles.benchyFilament.hex
		)
		expect(mat.color.getHexString()).toBe(expectedColor.getHexString())
	})
})

describe('homelab constants', () => {
	it('should have unique component ids', () => {
		const ids = homelabComponents.map((component) => component.id)
		expect(new Set(ids).size).toBe(ids.length)
	})

	it('should have a name, type, specs and services for every component', () => {
		for (const component of homelabComponents) {
			expect(component.name).toBeTruthy()
			expect(component.type).toBeTruthy()
			expect(Array.isArray(component.specs)).toBe(true)
			expect(Array.isArray(component.services)).toBe(true)
		}
	})

	it('should list components top-down, then left-to-right, as seen in the rack', () => {
		expect(homelabComponents.map((component) => component.id)).toEqual([
			'ams-2-pro',
			'bambu-p2s',
			'rack',
			'power-bar',
			'shelf',
			'lipo-drawer',
			'ac-pro',
			'pi-rack',
			'pi-5',
			'pi-4-1',
			'pi-4-2',
			'pi-4-3',
			'unifi-switch',
			'patch-panel',
			'shelf-2u',
			'r730',
		])
	})

	it('should use https product and specification links when present', () => {
		for (const component of homelabComponents) {
			if (component.link) {
				expect(component.link.href).toMatch(/^https:\/\//)
				expect(component.link.text).toBeTruthy()
			}
			for (const spec of component.specs) {
				if (spec.href) expect(spec.href).toMatch(/^https:\/\//)
			}
		}
	})
})

describe('HomelabView.vue details', () => {
	const passThrough = { template: '<div><slot /></div>' }
	const rackStub = {
		name: 'HomelabRack',
		emits: ['select'],
		template: '<div><slot name="details" /></div>',
	}
	const buttonStub = {
		inheritAttrs: false,
		props: ['href'],
		template:
			'<a v-if="href" :href="href" v-bind="$attrs"><slot /></a><button v-else v-bind="$attrs"><slot /></button>',
	}

	function mountView() {
		return mount(HomelabView, {
			global: {
				plugins: [createVuetify()],
				stubs: {
					HomelabRack: rackStub,
					HomelabBrandAvatar: true,
					'v-fade-transition': passThrough,
					'v-card': passThrough,
					'v-card-item': passThrough,
					'v-card-title': passThrough,
					'v-card-subtitle': passThrough,
					'v-card-text': passThrough,
					'v-card-actions': {
						template: '<div class="v-card-actions"><slot /></div>',
					},
					'v-table': { template: '<table><slot /></table>' },
					'v-btn': buttonStub,
					'v-spacer': true,
				},
			},
		})
	}

	it.each([
		[
			'ams-2-pro',
			'Bambu Lab AMS 2 Pro',
			'https://us.store.bambulab.com/products/ams-2-pro',
		],
		[
			'bambu-p2s',
			'Bambu Lab P2S',
			'https://us.store.bambulab.com/products/p2s',
		],
	])(
		'shows %s product link between arrows without a table',
		async (id, text, href) => {
			const wrapper = mountView()
			wrapper.getComponent(rackStub).vm.$emit('select', id)
			await wrapper.vm.$nextTick()

			expect(wrapper.find('table').exists()).toBe(false)
			const actions = wrapper.get('.v-card-actions')
			expect(
				actions
					.findAll('button, a')
					.map((item) => item.attributes('aria-label') ?? item.text())
			).toEqual(['Previous component', text, 'Next component'])
			expect(actions.get('a').attributes('href')).toBe(href)
			expect(actions.get('a').attributes('target')).toBe('_blank')
			wrapper.unmount()
		}
	)

	it('shows AC Pro Wi-Fi details and keeps its product link between the arrows', async () => {
		const wrapper = mountView()
		wrapper.getComponent(rackStub).vm.$emit('select', 'ac-pro')
		await wrapper.vm.$nextTick()

		expect(
			wrapper.findAll('tbody tr').map((row) => ({
				label: row.get('th').text(),
				value: row.get('td').text(),
			}))
		).toEqual([
			{ label: 'Wi-Fi', value: '802.11ac, 3×3 MIMO' },
			{ label: 'Throughput', value: '450 Mbps (2.4 GHz)\n1300 Mbps (5 GHz)' },
		])
		const actions = wrapper.get('.v-card-actions')
		expect(
			actions
				.findAll('button, a')
				.map((item) => item.attributes('aria-label') ?? item.text())
		).toEqual(['Previous component', 'UniFi AC Pro', 'Next component'])
		expect(actions.get('a').attributes('href')).toBe(
			'https://store.ui.com/us/en/products/uap-ac-pro'
		)
		wrapper.unmount()
	})

	it('links the shelf in the footer and charger and batteries in their table rows', async () => {
		const wrapper = mountView()
		wrapper.getComponent(rackStub).vm.$emit('select', 'lipo-drawer')
		await wrapper.vm.$nextTick()

		const rows = wrapper.findAll('tbody tr')
		expect(rows.map((row) => row.get('th').text())).toEqual([
			'Shelf',
			'Charger',
			'Batteries',
		])
		const charger = rows[1].get('td a')
		expect(charger.text()).toBe('SkyRC iMAX B6 balance charger')
		expect(charger.attributes('href')).toBe(
			'https://www.skyrc.com/iMAX_B6_Charger'
		)
		const batteries = rows[2].get('td a')
		expect(batteries.text()).toBe('2× HRB 5000 mAh 14.8V 50C 4S LiPo')
		expect(batteries.attributes('href')).toBe(
			'https://www.amazon.de/dp/B07MTCYZX2'
		)
		expect(charger.attributes('target')).toBe('_blank')
		expect(batteries.attributes('rel')).toContain('noopener')
		expect(rows[0].find('a').exists()).toBe(false)
		const footer = wrapper.get('.v-card-actions')
		expect(footer.findAll('a')).toHaveLength(1)
		expect(
			footer
				.findAll('button, a')
				.map((item) => item.attributes('aria-label') ?? item.text())
		).toEqual([
			'Previous component',
			'Linkbasic sliding shelf',
			'Next component',
		])
		expect(footer.get('a').attributes('href')).toBe(
			'https://www.linkbasic.us/product/cabinet-accessories/sliding-shelf-cfd.html'
		)
		wrapper.unmount()
	})

	it('keeps only ports and PoE rows and shows the switch product link', async () => {
		const wrapper = mountView()
		wrapper.getComponent(rackStub).vm.$emit('select', 'unifi-switch')
		await wrapper.vm.$nextTick()

		expect(wrapper.findAll('tbody th').map((item) => item.text())).toEqual([
			'Ports',
			'PoE budget',
		])
		expect(wrapper.get('.v-card-actions a').attributes('href')).toBe(
			'https://store.ui.com/us/en/products/us-8-150w'
		)
		wrapper.unmount()
	})

	it('links the Pi rack mount download between the navigation arrows', async () => {
		const wrapper = mountView()
		wrapper.getComponent(rackStub).vm.$emit('select', 'pi-rack')
		await wrapper.vm.$nextTick()

		const actions = wrapper.get('.v-card-actions')
		expect(actions.get('a').attributes('href')).toBe(
			'https://www.thingiverse.com/thing:4125055'
		)
		expect(
			actions
				.findAll('button, a')
				.map((item) => item.attributes('aria-label') ?? item.text())
		).toEqual([
			'Previous component',
			'Raspberry Pi 1U rack mount',
			'Next component',
		])
		wrapper.unmount()
	})

	it.each([
		[
			'pi-5',
			'Raspberry Pi 5',
			'https://www.raspberrypi.com/products/raspberry-pi-5/',
			'https://www.waveshare.com/poe-m.2-hat-plus.htm',
		],
		[
			'pi-4-1',
			'Raspberry Pi 4 Model B',
			'https://www.raspberrypi.com/products/raspberry-pi-4-model-b/',
			'https://www.waveshare.com/product/raspberry-pi/poe-hat-d.htm',
		],
		[
			'pi-4-2',
			'Raspberry Pi 4 Model B',
			'https://www.raspberrypi.com/products/raspberry-pi-4-model-b/',
			'https://www.waveshare.com/product/raspberry-pi/poe-hat-d.htm',
		],
		[
			'pi-4-3',
			'Raspberry Pi 4 Model B',
			'https://www.raspberrypi.com/products/raspberry-pi-4-model-b/',
			'https://www.waveshare.com/product/raspberry-pi/poe-hat-d.htm',
		],
	])(
		'links the %s board in the footer and its HAT in the table',
		async (id, text, boardUrl, hatUrl) => {
			const wrapper = mountView()
			wrapper.getComponent(rackStub).vm.$emit('select', id)
			await wrapper.vm.$nextTick()

			const actions = wrapper.get('.v-card-actions')
			expect(actions.get('a').text()).toBe(text)
			expect(actions.get('a').attributes('href')).toBe(boardUrl)
			expect(actions.findAll('a')).toHaveLength(1)
			const rows = wrapper.findAll('tbody tr')
			const hat = rows.find((row) => row.get('th').text() === 'HAT')
			expect(hat?.get('td a').text()).toContain('Waveshare')
			expect(hat?.get('td a').attributes('href')).toBe(hatUrl)
			wrapper.unmount()
		}
	)

	it('shows the Pi 5 OS with its logo and lists its services', async () => {
		const wrapper = mountView()
		wrapper.getComponent(rackStub).vm.$emit('select', 'pi-5')
		await wrapper.vm.$nextTick()

		const os = wrapper
			.findAll('tbody tr')
			.find((row) => row.get('th').text() === 'OS')
		expect(os?.get('td').text()).toBe('Ubuntu Server')
		expect(os?.find('td .v-img').exists()).toBe(true)

		const services = wrapper.get('[aria-label="Services"]')
		const tiles = services.findAll('.services-grid > *')
		expect(
			tiles.map((tile) => tile.findAll('span').map((span) => span.text()))
		).toEqual([['k3s', 'master'], ['cloudflared']])
		expect(tiles.map((tile) => tile.attributes('href'))).toEqual([
			'https://k3s.io/',
			'https://github.com/cloudflare/cloudflared',
		])
		expect(tiles.every((tile) => tile.find('.v-img').exists())).toBe(true)
		wrapper.unmount()
	})

	it('shows Pi 4B #3 specs and its Pi-hole service', async () => {
		const wrapper = mountView()
		wrapper.getComponent(rackStub).vm.$emit('select', 'pi-4-3')
		await wrapper.vm.$nextTick()

		const rows = wrapper.findAll('tbody tr')
		expect(rows.slice(0, 4).map((row) => row.get('td').text())).toEqual([
			'Ubuntu Server',
			'4× Cortex-A72 @ 2.0 GHz (OC, +150 mV)',
			'2 GB LPDDR4',
			'32 GB microSD',
		])
		expect(rows[0].find('td .v-img').exists()).toBe(true)
		const service = wrapper.get('[aria-label="Services"] .services-grid > *')
		expect(service.text()).toBe('Pi-hole')
		expect(service.attributes('href')).toBe('https://pi-hole.net/')
		expect(service.find('.v-img').exists()).toBe(true)
		wrapper.unmount()
	})

	it('links the R730 product in the footer and lists its TrueNAS specs and apps', async () => {
		const wrapper = mountView()
		wrapper.getComponent(rackStub).vm.$emit('select', 'r730')
		await wrapper.vm.$nextTick()

		expect(wrapper.get('.v-card-actions a').attributes('href')).toBe(
			'https://www.dell.com/en-sg/shop/ipovw/poweredge-r730'
		)
		const rows = wrapper.findAll('tbody tr')
		expect(rows).toHaveLength(8)
		const storage = rows.find((r) => r.find('th').text() === 'Storage')
		expect(storage?.find('td span').text()).toBe(
			'8× 2 TB-class SATA SSDs (~14.9 TB raw)\n' +
				'Samsung PM981 256 GB NVMe (PCIe adapter)\n' +
				'256 GB M.2 NVMe (internal USB 3.0 adapter)'
		)
		const controller = rows.find(
			(r) => r.find('th').text() === 'Storage controller'
		)
		expect(controller?.find('td span').text()).toBe('Dell HBA330 Mini')
		expect(rows[0].get('td').text()).toBe('TrueNAS Scale')
		expect(rows[0].find('td .v-img').exists()).toBe(true)
		const services = wrapper.findAll(
			'[aria-label="Services"] .services-grid > *'
		)
		expect(services.map((s) => s.find('span').text())).toEqual([
			'Plex',
			'Sonarr',
			'Radarr',
			'Bazarr',
			'qBittorrent',
			'Tdarr',
			'Cleanuparr',
			'Home Assistant',
			'Samba',
			'NFS',
		])
		expect(services.every((s) => s.find('.v-img').exists())).toBe(true)
		wrapper.unmount()
	})
})

describe('HomelabRack.vue', () => {
	// Pass-through stubs so overlay content and attributes render without Vuetify
	const passThrough = { template: '<div v-bind="$attrs"><slot /></div>' }
	const listItem = { template: '<button v-bind="$attrs" />' }

	function mountRack(selectedId: string | null = null, compact = false) {
		return mount(HomelabRack, {
			props: { selectedId, compact },
			global: {
				stubs: {
					'v-card': passThrough,
					'v-list': passThrough,
					'v-list-item': listItem,
					'v-chip': passThrough,
				},
			},
		})
	}

	it('should render a selectable button for every hardware component', () => {
		const wrapper = mountRack()

		for (const component of homelabComponents) {
			const button = wrapper.find(`[aria-label="Select ${component.name}"]`)
			expect(button.exists()).toBe(true)
		}
	})

	it('should emit select when a device button is clicked', async () => {
		const wrapper = mountRack()

		await wrapper
			.find('[aria-label="Select Dell PowerEdge R730"]')
			.trigger('click')

		expect(wrapper.emitted('select')?.at(-1)).toEqual(['r730'])
	})

	it('should emit select for the printer stack components', async () => {
		const wrapper = mountRack()

		await wrapper
			.find('[aria-label="Select Bambu Lab AMS 2 Pro"]')
			.trigger('click')

		expect(wrapper.emitted('select')?.at(-1)).toEqual(['ams-2-pro'])
	})

	it('should mark the selected device button as pressed', () => {
		const wrapper = mountRack('r730')

		const button = wrapper.find('[aria-label="Select Dell PowerEdge R730"]')
		expect(button.attributes('aria-pressed')).toBe('true')
	})

	it('should fall back gracefully when WebGL is unavailable', async () => {
		const wrapper = mountRack()
		await wrapper.vm.$nextTick()

		expect(wrapper.find('.webgl-fallback').exists()).toBe(true)
	})

	it('should hide 3D view controls when WebGL is unavailable', async () => {
		const wrapper = mountRack()
		await wrapper.vm.$nextTick()

		expect(wrapper.find('[aria-label="Zoom in"]').exists()).toBe(false)
		expect(wrapper.find('[aria-label="Reset view"]').exists()).toBe(false)
	})

	it('should collapse the component list after selecting in compact mode', async () => {
		const wrapper = mountRack(null, true)
		const toggle = wrapper.find('[aria-expanded]')
		expect(toggle.attributes('aria-expanded')).toBe('false')

		await toggle.trigger('click')
		expect(toggle.attributes('aria-expanded')).toBe('true')

		await wrapper
			.find('[aria-label="Select Dell PowerEdge R730"]')
			.trigger('click')
		expect(wrapper.emitted('select')?.at(-1)).toEqual(['r730'])
		expect(toggle.attributes('aria-expanded')).toBe('false')
	})
})
