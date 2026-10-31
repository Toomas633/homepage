export interface HomelabSpec {
	label: string
	value: string
	href?: string
	/** Logo shown before the value, e.g. the operating system brand */
	logo?: string
}

export interface HomelabService {
	name: string
	logo: string
	href?: string
	/** Role of this host within the service, e.g. a k3s "master" node */
	role?: string
}

export interface HomelabComponent {
	id: string
	name: string
	type: string
	/** Material Design Icon name shown in the device dock and details panel */
	icon: string
	/** Official brand logo asset URL, shown instead of the icon when present */
	logo?: string
	link?: {
		text: string
		href: string
	}
	specs: HomelabSpec[]
	services: HomelabService[]
}
