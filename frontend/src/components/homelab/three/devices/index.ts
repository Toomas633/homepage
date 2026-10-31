import { Group, MeshBasicMaterial, PointLight } from 'three'
import { buildAcPro } from './acPro'
import { buildAms } from './ams'
import {
	type BambuFilamentSpec,
	pickActiveBenchySpool,
	pickRandomBambuSpools,
} from './bambuFilaments'
import { buildDrawer } from './drawer'
import { buildSwitch } from './networkSwitch'
import { buildPatchPanel } from './patchPanel'
import { buildPiRack, type PiSledHandle } from './piRack'
import { buildPowerBar } from './powerBar'
import { buildPrinter } from './printer'
import { buildR730 } from './r730'
import { buildShelf, buildShelf2U } from './shelf'

export interface DeviceHandles {
	group: Group
	/** Group that slides forward when the R730 is selected */
	r730Slide: Group
	/** Intermediate ball-bearing ReadyRails telescoping member (50% travel) */
	r730MidRails: Group
	/** R730 lid, lifted off simultaneously with the front bezel */
	r730Lid: Group
	/** R730 internal Dell cooling fan shroud, lifted off after the top cover is removed */
	r730Shroud: Group
	/** R730 front bezel, removed simultaneously with the top lid */
	r730Bezel: Group
	/** Drive caddies; each has userData.handle (Group) and userData.baseZ */
	r730Caddies: Group[]
	/** Group that slides forward when the drawer is selected */
	drawerSlide: Group
	/** The 4 populated Raspberry Pi sleds in Slot 12 that slide out and can be individually selected */
	piSleds: PiSledHandle[]
	/** Bambu P2S front glass door hinge pivot */
	p2sDoorPivot: Group
	/** Bambu P2S internal chamber light (off until selected) */
	p2sChamberLight: PointLight
	/** Bambu P2S internal chamber LED strip material */
	p2sChamberLedMat: MeshBasicMaterial
	/** Bambu AMS 2 Pro rear-hinged dome lid pivot */
	amsLidPivot: Group
	/** The 4 randomized official Bambu Lab spools loaded in the AMS 2 Pro */
	amsSpools: BambuFilamentSpec[]
	/** The AMS spool filament used for the #3DBenchy on the P2S print bed */
	benchyFilament: BambuFilamentSpec
}

export function buildDevices(): DeviceHandles {
	const group = new Group()

	const r730 = buildR730()
	group.add(r730.group)
	group.add(buildShelf2U())
	group.add(buildPatchPanel())
	group.add(buildSwitch())
	const piRack = buildPiRack()
	group.add(piRack.group)
	const drawer = buildDrawer()
	group.add(drawer.group)
	group.add(buildShelf())
	group.add(buildPowerBar())

	// Pick 4 random official Bambu Lab spools on every load, and print the Benchy from one of them
	const amsSpools = pickRandomBambuSpools(4)
	const benchyFilament = pickActiveBenchySpool(amsSpools)
	const printer = buildPrinter(benchyFilament)
	group.add(printer.group)
	const ams = buildAms(amsSpools)
	group.add(ams.group)
	group.add(buildAcPro())

	return {
		group,
		r730Slide: r730.slide,
		r730MidRails: r730.midRails,
		r730Lid: r730.lid,
		r730Shroud: r730.shroud,
		r730Bezel: r730.bezel,
		r730Caddies: r730.caddies,
		drawerSlide: drawer.slide,
		piSleds: piRack.populatedSleds,
		p2sDoorPivot: printer.doorPivot,
		p2sChamberLight: printer.chamberLight,
		p2sChamberLedMat: printer.chamberLedMat,
		amsLidPivot: ams.lidPivot,
		amsSpools: ams.spools,
		benchyFilament: printer.benchyFilament,
	}
}
