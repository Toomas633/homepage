<template>
	<div class="homelab-rack position-relative w-100 h-100 overflow-hidden">
		<canvas
			v-show="webglOk"
			ref="canvasEl"
			class="scene-canvas d-block w-100 h-100"
			aria-label="Interactive 3D model of the homelab rack" />
		<div
			v-if="!webglOk"
			class="webgl-fallback d-flex flex-column align-center justify-center h-100 pa-6 text-center text-medium-emphasis">
			<v-icon icon="mdi-cube-scan" size="40" class="mb-2" />
			3D preview requires WebGL, which is unavailable in this browser.
		</div>

		<v-card
			class="overlay-card position-absolute top-0 left-0 ma-2 d-flex flex-column">
			<div class="d-flex align-center pl-4 pr-1 py-1 ga-1">
				<slot name="header" />
				<v-btn
					class="ms-auto"
					variant="text"
					size="small"
					:append-icon="listOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'"
					:aria-expanded="listOpen"
					:aria-label="`${listOpen ? 'Hide' : 'Show'} components`"
					@click="listOpen = !listOpen">
					{{ homelabComponents.length }} parts
				</v-btn>
			</div>
			<v-list
				v-show="listOpen"
				class="overflow-y-auto pt-0 bg-transparent"
				density="compact"
				nav
				slim
				aria-label="Homelab components">
				<v-list-item
					v-for="device in homelabComponents"
					:key="device.id"
					:title="device.name"
					:active="selectedId === device.id"
					color="primary"
					min-height="36"
					:aria-label="`Select ${device.name}`"
					:aria-pressed="selectedId === device.id"
					@click="onListSelect(device.id)">
					<template #prepend>
						<HomelabBrandAvatar :component="device" :size="24" />
					</template>
				</v-list-item>
			</v-list>
		</v-card>

		<v-card
			v-if="webglOk"
			class="position-absolute top-0 right-0 ma-2 d-flex flex-column"
			rounded="pill"
			role="toolbar"
			aria-label="3D view controls">
			<v-btn
				icon="mdi-magnify-plus-outline"
				variant="text"
				size="small"
				aria-label="Zoom in"
				@click="sceneApi?.zoomBy(0.85)" />
			<v-btn
				icon="mdi-magnify-minus-outline"
				variant="text"
				size="small"
				aria-label="Zoom out"
				@click="sceneApi?.zoomBy(1.18)" />
			<v-btn
				icon="mdi-restore"
				variant="text"
				size="small"
				aria-label="Reset view"
				@click="sceneApi?.resetView()" />
		</v-card>

		<slot name="details" />

		<div
			v-if="webglOk && !selectedId"
			class="position-absolute bottom-0 left-0 right-0 d-flex justify-center pa-3 pointer-events-none">
			<v-chip
				prepend-icon="mdi-rotate-3d-variant"
				variant="elevated"
				size="small">
				{{ hint }}
			</v-chip>
		</div>
	</div>
</template>
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { homelabComponents } from '@/constants/homelab'
import HomelabBrandAvatar from './HomelabBrandAvatar.vue'
import {
	createHomelabScene,
	type HomelabScene,
	type HomelabSceneTheme,
} from './three/scene'

const props = defineProps<{
	selectedId: string | null
	theme?: HomelabSceneTheme
	/** Start with the component list collapsed (small screens) */
	compact?: boolean
}>()
const emit = defineEmits<{
	(e: 'select', id: string | null): void
}>()

const canvasEl = ref<HTMLCanvasElement>()
const webglOk = ref(true)
const listOpen = ref(!props.compact)
const hint = ref('Drag to orbit · Scroll to zoom · Click to inspect')

let sceneApi: HomelabScene | undefined
let resizeObserver: ResizeObserver | undefined

function onListSelect(id: string) {
	emit('select', id)
	// Free up screen space for the details popup on small screens
	if (props.compact) listOpen.value = false
}

onMounted(() => {
	if (globalThis.matchMedia?.('(pointer: coarse)').matches) {
		hint.value = 'Drag to orbit · Pinch to zoom · Tap to inspect'
	}
	if (!canvasEl.value) {
		webglOk.value = false
		return
	}
	try {
		sceneApi = createHomelabScene(canvasEl.value, (id) => {
			emit('select', id ?? null)
		})
	} catch {
		sceneApi = undefined
	}
	if (!sceneApi) {
		webglOk.value = false
		return
	}
	if (props.theme) sceneApi.setTheme(props.theme)
	sceneApi.setSelected(props.selectedId ?? undefined)
	const container = canvasEl.value.parentElement
	if (typeof ResizeObserver !== 'undefined' && container) {
		resizeObserver = new ResizeObserver(() => sceneApi?.resize())
		resizeObserver.observe(container)
	}
})

watch(
	() => props.selectedId,
	(id) => sceneApi?.setSelected(id ?? undefined)
)

watch(
	() => props.theme,
	(theme) => {
		if (theme) sceneApi?.setTheme(theme)
	}
)

watch(
	() => props.compact,
	(compact) => {
		listOpen.value = !compact
	}
)

onBeforeUnmount(() => {
	resizeObserver?.disconnect()
	sceneApi?.dispose()
	sceneApi = undefined
})
</script>
<style scoped lang="scss">
.scene-canvas {
	touch-action: none;
}

.overlay-card {
	width: min(18rem, calc(100% - 4.5rem));
	max-height: calc(100% - 1rem);
	background: var(--surface-glass);
}
</style>
