import {
	BoxGeometry,
	CanvasTexture,
	ExtrudeGeometry,
	Group,
	Material,
	Mesh,
	MeshStandardMaterial,
	Path,
	PlaneGeometry,
	Shape,
	SRGBColorSpace,
} from 'three'
import { labelTexture } from '../materials'

export function tag(group: Group, id: string) {
	group.userData.deviceId = id
	group.traverse((child) => {
		child.userData.deviceId = id
	})
}

export function shadows(group: Group) {
	group.traverse((child) => {
		if (child instanceof Mesh) {
			child.castShadow = true
			child.receiveShadow = true
		}
	})
}

export function box(w: number, h: number, d: number, material: Material): Mesh {
	return new Mesh(new BoxGeometry(w, h, d), material)
}

export const rackEarSlotYs = [-0.0128, 0.0128] as const

export function rackEarSlotX(width: number): number {
	return width * 0.56
}

interface RackEarProfile {
	width: number
	height: number
	cornerRadius: number
	slotHalfSpan: number
	slotRadius: number
	centerSlot?: boolean
	depth: number
	bevel: boolean
	curveSegments: number
}

export function slottedRackEar(
	side: -1 | 1,
	x: number,
	z: number,
	material: Material,
	profile: RackEarProfile
): Mesh {
	const { width, height, cornerRadius, slotHalfSpan, slotRadius } = profile
	const halfH = height / 2
	const arcX = width - cornerRadius
	const shape = new Shape()
	shape.moveTo(0, -halfH)
	shape.lineTo(arcX, -halfH)
	shape.absarc(
		arcX,
		-halfH + cornerRadius,
		cornerRadius,
		-Math.PI / 2,
		0,
		false
	)
	shape.lineTo(width, halfH - cornerRadius)
	shape.absarc(arcX, halfH - cornerRadius, cornerRadius, 0, Math.PI / 2, false)
	shape.lineTo(0, halfH)
	shape.closePath()

	const slotX = rackEarSlotX(width)
	const left = slotX - slotHalfSpan
	const right = slotX + slotHalfSpan
	const slotYs = profile.centerSlot
		? [rackEarSlotYs[0], 0, rackEarSlotYs[1]]
		: rackEarSlotYs
	for (const y of slotYs) {
		const hole = new Path()
		hole.moveTo(left, y + slotRadius)
		hole.lineTo(right, y + slotRadius)
		hole.absarc(right, y, slotRadius, Math.PI / 2, -Math.PI / 2, true)
		hole.lineTo(left, y - slotRadius)
		hole.absarc(left, y, slotRadius, -Math.PI / 2, Math.PI / 2, true)
		shape.holes.push(hole)
	}

	const geometry = new ExtrudeGeometry(shape, {
		depth: profile.depth,
		bevelEnabled: profile.bevel,
		...(profile.bevel && {
			bevelThickness: 0.00025,
			bevelSize: 0.00025,
			bevelSegments: 2,
		}),
		curveSegments: profile.curveSegments,
	})
	const mesh = new Mesh(geometry, material)
	if (side === -1) mesh.rotation.z = Math.PI
	mesh.position.set(x, 0, z)
	return mesh
}

export function bambuDiscLogoTexture(
	disc: string,
	mark: string
): CanvasTexture {
	const canvas = document.createElement('canvas')
	canvas.width = 64
	canvas.height = 64
	const ctx = canvas.getContext('2d')
	if (ctx) {
		ctx.fillStyle = disc
		ctx.beginPath()
		ctx.arc(32, 32, 31, 0, Math.PI * 2)
		ctx.fill()
		ctx.fillStyle = mark
		ctx.fillRect(21, 18, 9, 13)
		ctx.fillRect(21, 34, 9, 12)
		ctx.fillRect(34, 18, 9, 12)
		ctx.fillRect(34, 33, 9, 13)
	}
	const texture = new CanvasTexture(canvas)
	texture.colorSpace = SRGBColorSpace
	return texture
}

export function label(
	text: string,
	w: number,
	h: number,
	options: Parameters<typeof labelTexture>[1] = {}
): Mesh {
	const mesh = new Mesh(
		new PlaneGeometry(w, h),
		new MeshStandardMaterial({
			map: labelTexture(text, options),
			transparent: true,
			roughness: 0.6,
			metalness: 0,
		})
	)
	return mesh
}
