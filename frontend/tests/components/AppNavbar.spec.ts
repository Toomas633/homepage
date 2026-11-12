import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { createVuetify } from 'vuetify'
import { VApp } from 'vuetify/components'
import App from '@/App.vue'
import AppNavbar from '@/components/AppNavbar.vue'

vi.mock('@/services/backendService', () => ({
	getBackendVersion: vi.fn().mockResolvedValue('test'),
}))

function mountNavbar() {
	return mount(VApp, {
		slots: { default: () => h(AppNavbar) },
		global: {
			components: { PayPalBtn: { render: () => null } },
			plugins: [createVuetify()],
		},
	})
}

function dispatchTouch(type: string, clientX: number, clientY: number) {
	const event = new Event(type, { bubbles: true, cancelable: true })
	Object.defineProperty(event, 'changedTouches', {
		value: [{ identifier: 0, clientX, clientY }],
	})
	window.dispatchEvent(event)
	return event
}

describe('AppNavbar', () => {
	afterEach(() => {
		vi.useRealTimers()
	})

	it('widens on hover and returns to a compact rail on mouse leave', async () => {
		vi.useFakeTimers()
		const wrapper = mountNavbar()

		try {
			const drawer = wrapper.get<HTMLElement>('[data-primary-drawer]')
			const railWidth = drawer.element.style.width

			await drawer.trigger('mouseenter')
			await vi.advanceTimersByTimeAsync(200)
			const expandedWidth = drawer.element.style.width
			expect(expandedWidth).toBe('16rem')
			expect(drawer.find('.nav-stack').exists()).toBe(true)
			expect(drawer.find('.nav-legal').exists()).toBe(true)
			expect(drawer.find('.nav-social').exists()).toBe(true)

			await drawer.trigger('mouseleave')
			expect(drawer.element.style.width).toBe(railWidth)
			expect(drawer.find('.nav-stack').exists()).toBe(false)
			expect(drawer.find('.nav-legal').exists()).toBe(false)
			expect(drawer.find('.nav-social').exists()).toBe(false)
		} finally {
			wrapper.unmount()
		}
	})

	it('opens cookie preferences from both the rail and the expanded sidebar', async () => {
		vi.useFakeTimers()
		const CookieConsent = defineComponent({
			props: { dialogVisible: Boolean },
			emits: ['update:dialogVisible'],
			render: () => null,
		})
		const empty = { render: () => null }
		const wrapper = mount(App, {
			global: {
				components: {
					AppNavbar,
					CookieConsent,
					MessagePopup: empty,
					PayPalBtn: empty,
					RouterView: empty,
				},
				plugins: [createVuetify()],
			},
		})

		try {
			const drawer = wrapper.get('[data-primary-drawer]')
			const button = drawer.get('button[aria-haspopup="dialog"]')
			const consent = wrapper.getComponent(CookieConsent)
			expect(consent.props('dialogVisible')).toBe(false)

			await button.trigger('click')
			expect(consent.props('dialogVisible')).toBe(true)

			consent.vm.$emit('update:dialogVisible', false)
			await nextTick()
			expect(consent.props('dialogVisible')).toBe(false)

			await drawer.trigger('mouseenter')
			await vi.advanceTimersByTimeAsync(200)
			await button.trigger('click')
			expect(consent.props('dialogVisible')).toBe(true)
		} finally {
			wrapper.unmount()
		}
	})

	it('does not drag the permanent navbar during repeated touch gestures', async () => {
		const wrapper = mountNavbar()

		try {
			const drawer = wrapper.get<HTMLElement>('[data-primary-drawer]')
			const transform = drawer.element.style.transform

			for (const direction of [-1, 1, -1]) {
				dispatchTouch('touchstart', 52, 100)
				const move = dispatchTouch('touchmove', 52 + direction * 12, 102)
				await nextTick()

				expect(move.defaultPrevented).toBe(false)
				expect(drawer.element.style.transform).toBe(transform)

				dispatchTouch('touchend', 52 + direction * 12, 102)
				await nextTick()
			}
		} finally {
			wrapper.unmount()
		}
	})
})
