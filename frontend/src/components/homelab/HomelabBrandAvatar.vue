<template>
	<v-avatar :size="size" rounded="0">
		<v-img v-if="component.logo" :src="component.logo" alt="" />
		<v-icon v-else :icon="component.icon" color="primary" />
	</v-avatar>
</template>
<script setup lang="ts">
import type { HomelabComponent } from '@/types/homelab'

withDefaults(
	defineProps<{
		component: HomelabComponent
		size?: number
	}>(),
	{ size: 28 }
)
</script>
