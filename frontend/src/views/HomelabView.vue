<template>
	<div class="homelab-view">
		<HomelabRack
			:selected-id="selectedId"
			:theme="sceneTheme"
			:compact="!lgAndUp"
			@select="onSelect">
			<template #header>
				<v-card-title
					tag="h1"
					class="overlay-title pa-0 font-weight-bold text-primary">
					Homelab
				</v-card-title>
			</template>

			<template #details>
				<v-fade-transition>
					<v-card
						v-if="selected"
						:key="selected.id"
						class="details-card position-absolute d-flex flex-column"
						:class="
							lgAndUp
								? 'details-side top-0 ma-2'
								: 'details-sheet bottom-0 left-0 right-0 mx-2 mt-2 mb-16'
						"
						aria-live="polite">
						<v-card-item density="compact" class="py-2">
							<template #prepend>
								<HomelabBrandAvatar :component="selected" :size="32" />
							</template>
							<v-card-title class="text-wrap text-subtitle-1 font-weight-bold">
								{{ selected.name }}
							</v-card-title>
							<v-card-subtitle class="text-wrap">
								{{ selected.type }}
							</v-card-subtitle>
							<template #append>
								<v-btn
									icon="mdi-close"
									variant="text"
									size="small"
									density="comfortable"
									aria-label="Close details"
									@click="selectedId = null" />
							</template>
						</v-card-item>

						<v-card-text
							v-if="selected.specs.length || selected.services.length"
							class="overflow-y-auto pt-0 pb-2">
							<v-table
								v-if="selected.specs.length"
								density="compact"
								class="bg-transparent text-body-2">
								<tbody>
									<tr v-for="spec in selected.specs" :key="spec.label">
										<th scope="row">{{ spec.label }}</th>
										<td>
											<div class="d-flex align-center ga-2">
												<v-img
													v-if="spec.logo"
													:src="spec.logo"
													alt=""
													width="16"
													height="16"
													class="flex-grow-0" />
												<LinkComponent
													v-if="spec.href"
													:href="spec.href"
													:text="spec.value" />
												<span v-else class="text-pre-line">{{
													spec.value
												}}</span>
											</div>
										</td>
									</tr>
								</tbody>
							</v-table>
							<section
								v-if="selected.services.length"
								class="mt-2"
								aria-label="Services">
								<div class="text-overline text-medium-emphasis">Services</div>
								<div class="services-grid d-flex flex-wrap ga-1">
									<v-card
										v-for="service in selected.services"
										:key="service.name"
										:href="service.href"
										:target="service.href ? '_blank' : undefined"
										:rel="service.href ? 'noopener' : undefined"
										variant="tonal"
										min-height="44"
										class="d-flex align-center ga-1 px-2 py-1">
										<v-img
											:src="service.logo"
											alt=""
											width="20"
											height="20"
											class="flex-grow-0 flex-shrink-0" />
										<span class="text-caption font-weight-medium">
											{{ service.name }}
										</span>
										<span
											v-if="service.role"
											class="text-caption text-medium-emphasis">
											{{ service.role }}
										</span>
									</v-card>
								</div>
							</section>
						</v-card-text>

						<v-card-actions class="py-1 px-2">
							<v-btn
								icon="mdi-chevron-left"
								size="small"
								aria-label="Previous component"
								@click="step(-1)" />
							<v-spacer />
							<v-btn
								v-if="selected.link"
								:href="selected.link.href"
								target="_blank"
								rel="noopener"
								class="details-product-link flex-shrink-1"
								variant="tonal"
								color="primary"
								size="small"
								min-width="0"
								append-icon="mdi-open-in-new">
								<span class="text-truncate">{{ selected.link.text }}</span>
							</v-btn>
							<v-spacer />
							<v-btn
								icon="mdi-chevron-right"
								size="small"
								aria-label="Next component"
								@click="step(1)" />
						</v-card-actions>
					</v-card>
				</v-fade-transition>
			</template>
		</HomelabRack>
	</div>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useDisplay, useTheme } from 'vuetify'
import LinkComponent from '@/components/LinkComponent.vue'
import HomelabRack from '@/components/homelab/HomelabRack.vue'
import HomelabBrandAvatar from '@/components/homelab/HomelabBrandAvatar.vue'
import { homelabComponents } from '@/constants/homelab'

const { lgAndUp } = useDisplay()
const theme = useTheme()

const selectedId = ref<string | null>(null)

const sceneTheme = computed(() => ({
	dark: theme.current.value.dark,
	background: String(theme.current.value.colors.background),
}))

const selectedIndex = computed(() =>
	homelabComponents.findIndex((component) => component.id === selectedId.value)
)
const selected = computed(() => homelabComponents[selectedIndex.value] ?? null)

function onSelect(id: string | null) {
	selectedId.value = selectedId.value === id ? null : id
}

function step(direction: 1 | -1) {
	const count = homelabComponents.length
	selectedId.value =
		homelabComponents[(selectedIndex.value + direction + count) % count].id
}

function onKeydown(event: KeyboardEvent) {
	if (event.key === 'Escape') selectedId.value = null
}

onMounted(() => globalThis.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => globalThis.removeEventListener('keydown', onKeydown))
</script>
<style scoped lang="scss">
.homelab-view {
	position: absolute;
	inset: 0;
	padding-left: inherit;
}

.overlay-title {
	margin: 0;
	font-size: 1.25rem;
}

.details-card {
	background: var(--surface-glass);
}

/* stylelint-disable-next-line selector-class-pattern */
.details-product-link :deep(.v-btn__content) {
	min-width: 0;
}

.details-side {
	right: 3.5rem;
	width: 20rem;
	max-height: calc(100% - 1rem);
}

.details-sheet {
	max-height: 40%;
}
</style>
