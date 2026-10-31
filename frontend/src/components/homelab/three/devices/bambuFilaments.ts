import { Color, MeshStandardMaterial } from 'three'

export type BambuMaterialType =
	| 'PLA Basic'
	| 'PLA Matte'
	| 'PLA Silk+'
	| 'PETG HF'
	| 'PLA-CF'
	| 'PETG-CF'
	| 'ABS'
	| 'ASA'

export interface BambuFilamentSpec {
	material: BambuMaterialType
	colorName: string
	/** Official Bambu Lab hex code (from Bambu Studio / store.bblcdn tables) */
	hex: string
	/** Optional 3D shaded albedo override for pure #000000/#FFFFFF so geometry contours remain visible */
	renderHex?: string
	roughness: number
	metalness: number
	envMapIntensity?: number
}

type Finish = Pick<
	BambuFilamentSpec,
	'roughness' | 'metalness' | 'envMapIntensity'
>
type FilamentColor = [
	name: string,
	hex: string,
	overrides?: Partial<Finish> & Pick<BambuFilamentSpec, 'renderHex'>,
]

function filamentColors(
	material: BambuMaterialType,
	finish: Finish,
	colors: readonly FilamentColor[]
): BambuFilamentSpec[] {
	return colors.map(([colorName, hex, overrides]) => ({
		material,
		colorName,
		hex,
		...finish,
		...overrides,
	}))
}

const carbonFiber = { roughness: 0.68, metalness: 0.08 }

/**
 * Official AMS 2 Pro–compatible Bambu Lab filament materials & color catalog.
 * Hex codes match Bambu Lab's official hex tables and Bambu Studio definitions.
 */
export const OFFICIAL_BAMBU_FILAMENTS: readonly BambuFilamentSpec[] = [
	...filamentColors('PLA Basic', { roughness: 0.36, metalness: 0.04 }, [
		['Bambu Green', '#00AE42'],
		['Jade White', '#FFFFFF', { renderHex: '#EFF2F6', metalness: 0.03 }],
		[
			'Black',
			'#000000',
			{ renderHex: '#1C1E24', roughness: 0.38, metalness: 0.05 },
		],
		['Red', '#C12E1F'],
		['Blue', '#0A2989'],
		['Cyan', '#0086D6'],
		['Magenta', '#EC008C'],
		['Sunflower Yellow', '#FEC600'],
		['Pumpkin Orange', '#FF9016'],
		['Orange', '#FF6A13'],
		['Mistletoe Green', '#3F8E43'],
		['Bright Green', '#BECF00'],
		['Hot Pink', '#F5547C'],
		['Indigo Purple', '#482960'],
		['Gray', '#8E9089', { roughness: 0.38 }],
		['Cocoa Brown', '#6F5034', { roughness: 0.38, metalness: 0.03 }],
	]),
	...filamentColors('PLA Matte', { roughness: 0.74, metalness: 0.02 }, [
		['Ivory White', '#FFFFFF', { renderHex: '#EAE8E3' }],
		['Bone White', '#CBC6B8'],
		['Desert Tan', '#E8DBB7'],
		['Terracotta', '#B15533'],
		['Mandarin Orange', '#F99963'],
		['Lemon Yellow', '#F7D959'],
		['Scarlet Red', '#DE4343'],
		['Dark Red', '#BB3D43'],
		['Plum', '#950051'],
		['Lilac Purple', '#AE96D4'],
		['Sakura Pink', '#E8AFCF'],
		['Grass Green', '#61C680'],
		['Apple Green', '#C2E189'],
		['Marine Blue', '#0078BF'],
		['Ice Blue', '#A3D8E1'],
		['Sky Blue', '#56B7E6'],
		['Ash Gray', '#9B9EA0'],
		['Charcoal', '#000000', { renderHex: '#232428', roughness: 0.78 }],
	]),
	...filamentColors(
		'PLA Silk+',
		{ roughness: 0.24, metalness: 0.34, envMapIntensity: 0.5 },
		[
			[
				'Gold',
				'#F4A925',
				{ roughness: 0.22, metalness: 0.38, envMapIntensity: 0.55 },
			],
			[
				'Silver',
				'#C8C8C8',
				{ roughness: 0.22, metalness: 0.42, envMapIntensity: 0.55 },
			],
			['Rose Gold', '#BA9594', { metalness: 0.36, envMapIntensity: 0.52 }],
			['Champagne', '#F3CFB2'],
			['Blue', '#008BDA'],
			['Candy Red', '#D02727'],
			['Mint', '#96DCB9', { metalness: 0.32, envMapIntensity: 0.48 }],
			['Purple', '#8671CB'],
		]
	),
	...filamentColors('PETG HF', { roughness: 0.28, metalness: 0.05 }, [
		['Lake Blue', '#1F79E5'],
		['Lime Green', '#6EE53C'],
		['Yellow', '#FFD00B'],
		['Orange', '#F75403'],
		['Red', '#BC0900'],
		['Forest Green', '#39541A', { roughness: 0.3 }],
	]),
	...filamentColors('PLA-CF', carbonFiber, [
		['Burgundy Red', '#951E23'],
		['Iris Purple', '#69398E'],
		['Matcha Green', '#5C9748'],
		['Royal Blue', '#2842AD'],
	]),
	...filamentColors('PETG-CF', carbonFiber, [['Malachite Green', '#16B08E']]),
	...filamentColors('ABS', { roughness: 0.44, metalness: 0.04 }, [
		['Azure', '#489FDF'],
		['Tangerine Yellow', '#FFC72C'],
		['Olive', '#789D4A', { roughness: 0.46 }],
	]),
	...filamentColors('ASA', { roughness: 0.46, metalness: 0.04 }, [
		['Green', '#00A6A0'],
		['Aero Gray', '#8A949E'],
	]),
]

/**
 * Picks `count` random official Bambu Lab filaments with distinct colors
 * on every invocation (each page load / scene mount).
 */
export function pickRandomBambuSpools(
	count = 4,
	rng: () => number = Math.random
): BambuFilamentSpec[] {
	const pool = [...OFFICIAL_BAMBU_FILAMENTS]
	for (let i = pool.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1))
		const tmp = pool[i]
		pool[i] = pool[j]
		pool[j] = tmp
	}

	const chosen: BambuFilamentSpec[] = []
	const usedColors = new Set<string>()
	for (const candidate of pool) {
		const key = (candidate.renderHex ?? candidate.hex).toLowerCase()
		if (usedColors.has(key)) continue
		usedColors.add(key)
		chosen.push(candidate)
		if (chosen.length >= count) break
	}
	return chosen
}

/**
 * Picks one random filament from the spools currently loaded in the AMS 2 Pro
 * so the #3DBenchy on the P2S print bed always matches one of the AMS spools.
 */
export function pickActiveBenchySpool(
	spools: readonly BambuFilamentSpec[],
	rng: () => number = Math.random
): BambuFilamentSpec {
	if (spools.length === 0) {
		return OFFICIAL_BAMBU_FILAMENTS[0]
	}
	const index = Math.min(spools.length - 1, Math.floor(rng() * spools.length))
	return spools[index]
}

/** Builds a Three.js PBR material matching the filament's official color & finish. */
export function createBambuFilamentMaterial(
	spec: BambuFilamentSpec
): MeshStandardMaterial {
	const mat = new MeshStandardMaterial({
		color: new Color(spec.renderHex ?? spec.hex),
		roughness: spec.roughness,
		metalness: spec.metalness,
	})
	mat.envMapIntensity = spec.envMapIntensity ?? 0.3
	return mat
}

/** Whether this filament ships on Bambu's dark high-temp reusable spool (ABS/ASA/PETG-CF). */
export function isHighTempBambuSpool(spec: BambuFilamentSpec): boolean {
	return (
		spec.material === 'ABS' ||
		spec.material === 'ASA' ||
		spec.material === 'PETG-CF'
	)
}
