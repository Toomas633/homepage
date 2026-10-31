import bambuLabLogo from '@/assets/icons/logos/bambu-lab.svg'
import bazarrLogo from '@/assets/icons/logos/bazarr.svg'
import cleanuparrLogo from '@/assets/icons/logos/cleanuparr.png'
import cloudflareLogo from '@/assets/icons/logos/cloudflare.svg'
import dellLogo from '@/assets/icons/logos/dell.svg'
import homeAssistantLogo from '@/assets/icons/logos/home-assistant.svg'
import infitronicLogo from '@/assets/icons/logos/infitronic.svg'
import k3sLogo from '@/assets/icons/logos/k3s.svg'
import linkbasicLogo from '@/assets/icons/logos/linkbasic.png'
import nfsLogo from '@/assets/icons/logos/nfs.svg'
import piHoleLogo from '@/assets/icons/logos/pi-hole.svg'
import plexLogo from '@/assets/icons/logos/plex.svg'
import qbittorrentLogo from '@/assets/icons/logos/qbittorrent.svg'
import radarrLogo from '@/assets/icons/logos/radarr.svg'
import raspberryPiLogo from '@/assets/icons/logos/raspberry-pi.svg'
import sambaLogo from '@/assets/icons/logos/samba.svg'
import sonarrLogo from '@/assets/icons/logos/sonarr.svg'
import tdarrLogo from '@/assets/icons/logos/tdarr.svg'
import truenasLogo from '@/assets/icons/logos/truenas.svg'
import ubiquitiLogo from '@/assets/icons/logos/ubiquiti.svg'
import ubuntuLogo from '@/assets/icons/logos/ubuntu.svg'
import vevorLogo from '@/assets/icons/logos/vevor.png'
import type { HomelabComponent, HomelabService } from '@/types/homelab'

function k3s(role: 'master' | 'node'): HomelabService {
	return { name: 'k3s', role, logo: k3sLogo, href: 'https://k3s.io/' }
}

function raspberryPi4(
	number: number,
	cpu: string,
	memoryGb: number,
	storageGb: number,
	services: HomelabService[]
): HomelabComponent {
	return {
		id: `pi-4-${number}`,
		name: `Raspberry Pi 4B #${number}`,
		type: 'Single-board computer (PoE)',
		icon: 'mdi-raspberry-pi',
		logo: raspberryPiLogo,
		link: {
			text: 'Raspberry Pi 4 Model B',
			href: 'https://www.raspberrypi.com/products/raspberry-pi-4-model-b/',
		},
		specs: [
			{ label: 'OS', value: 'Ubuntu Server', logo: ubuntuLogo },
			{ label: 'CPU', value: cpu },
			{ label: 'Memory', value: `${memoryGb} GB LPDDR4` },
			{ label: 'Storage', value: `${storageGb} GB microSD` },
			{
				label: 'HAT',
				value: 'Waveshare PoE HAT (D) (IEEE 802.3af, active fan)',
				href: 'https://www.waveshare.com/product/raspberry-pi/poe-hat-d.htm',
			},
		],
		services,
	}
}

function ventedShelf(
	height: 1 | 2,
	id: string,
	name: string,
	icon: string
): HomelabComponent {
	return {
		id,
		name,
		type: `${height}U vented cantilever shelf`,
		icon,
		logo: vevorLogo,
		specs: [
			{ label: 'Form factor', value: `${height}U, 19" rack mount` },
			{ label: 'Tray size', value: '440 × 400 mm (17.3" × 15.7")' },
		],
		services: [],
	}
}

export const homelabComponents: HomelabComponent[] = [
	{
		id: 'ams-2-pro',
		name: 'Bambu Lab AMS 2 Pro',
		type: 'Automatic material system',
		icon: 'mdi-printer-3d-nozzle-outline',
		logo: bambuLabLogo,
		link: {
			text: 'Bambu Lab AMS 2 Pro',
			href: 'https://us.store.bambulab.com/products/ams-2-pro',
		},
		specs: [],
		services: [],
	},
	{
		id: 'bambu-p2s',
		name: 'Bambu Lab P2S',
		type: 'CoreXY 3D printer',
		icon: 'mdi-printer-3d',
		logo: bambuLabLogo,
		link: {
			text: 'Bambu Lab P2S',
			href: 'https://us.store.bambulab.com/products/p2s',
		},
		specs: [],
		services: [],
	},
	{
		id: 'rack',
		name: 'VEVOR 15U Open Frame Server Rack',
		type: '4-post open frame network rack',
		icon: 'mdi-server-network',
		logo: vevorLogo,
		link: {
			text: 'VEVOR product page',
			href: 'https://eur.vevor.com/server-rack-c_10750/vevor-15u-open-frame-server-rack-15-40-adjustable-depth-free-standing-or-wall-mount-network-server-rack-4-post-av-rack-with-casters-holds-all-your-networking-it-equipment-av-gear-router-modem-p_010932296808',
		},
		specs: [
			{ label: 'Form factor', value: '15U, 19" 4-post open frame (HT-W6415)' },
			{ label: 'Depth', value: '23"–40" adjustable (extended for R730 rails)' },
			{ label: 'Mounting', value: 'Free standing on lockable casters' },
		],
		services: [],
	},
	{
		id: 'power-bar',
		name: 'Infitronic INSV1001',
		type: '19" power distribution strip',
		icon: 'mdi-power-socket-eu',
		logo: infitronicLogo,
		link: {
			text: 'Amazon product page',
			href: 'https://www.amazon.de/-/en/Infitronic-INSV1001-Aluminium-Distribution-Network/dp/B08MKSK5TL',
		},
		specs: [
			{ label: 'Outlets', value: '8× Schuko sockets (rear)' },
			{ label: 'Rating', value: '3680 W / 16 A, 2 m rear cable feed' },
		],
		services: [],
	},
	ventedShelf(1, 'shelf', 'Rack shelf', 'mdi-tray'),
	{
		id: 'lipo-drawer',
		name: 'LiPo charging drawer',
		type: 'Linkbasic CFD60-A 1U sliding shelf',
		icon: 'mdi-battery-charging',
		logo: linkbasicLogo,
		link: {
			text: 'Linkbasic sliding shelf',
			href: 'https://www.linkbasic.us/product/cabinet-accessories/sliding-shelf-cfd.html',
		},
		specs: [
			{ label: 'Shelf', value: 'Linkbasic CFD60-A (428 × 350 mm)' },
			{
				label: 'Charger',
				value: 'SkyRC iMAX B6 balance charger',
				href: 'https://www.skyrc.com/iMAX_B6_Charger',
			},
			{
				label: 'Batteries',
				value: '2× HRB 5000 mAh 14.8V 50C 4S LiPo',
				href: 'https://www.amazon.de/dp/B07MTCYZX2',
			},
		],
		services: [],
	},
	{
		id: 'ac-pro',
		name: 'UniFi AC Pro',
		type: '802.11ac Wi-Fi access point',
		icon: 'mdi-access-point',
		logo: ubiquitiLogo,
		link: {
			text: 'UniFi AC Pro',
			href: 'https://store.ui.com/us/en/products/uap-ac-pro',
		},
		specs: [
			{ label: 'Wi-Fi', value: '802.11ac, 3×3 MIMO' },
			{
				label: 'Throughput',
				value: ['450 Mbps (2.4 GHz)', '1300 Mbps (5 GHz)'].join('\n'),
			},
		],
		services: [],
	},
	{
		id: 'pi-rack',
		name: 'Raspberry Pi 1U rack',
		type: '3D-printed 6-bay 1U blade mount',
		icon: 'mdi-printer-3d',
		link: {
			text: 'Raspberry Pi 1U rack mount',
			href: 'https://www.thingiverse.com/thing:4125055',
		},
		specs: [],
		services: [],
	},
	{
		id: 'pi-5',
		name: 'Raspberry Pi 5',
		type: 'Single-board computer (PoE + NVMe)',
		icon: 'mdi-raspberry-pi',
		logo: raspberryPiLogo,
		link: {
			text: 'Raspberry Pi 5',
			href: 'https://www.raspberrypi.com/products/raspberry-pi-5/',
		},
		specs: [
			{ label: 'OS', value: 'Ubuntu Server', logo: ubuntuLogo },
			{
				label: 'CPU',
				value: '4× Cortex-A76 @ 3.0 GHz (OC from 2.4 GHz, +50 mV)',
			},
			{ label: 'GPU', value: 'VideoCore VII @ 1.0 GHz (OC from 910 MHz)' },
			{ label: 'Memory', value: '8 GB LPDDR4X' },
			{ label: 'Storage', value: '32 GB microSD' },
			{ label: 'PCIe', value: 'Gen 3 ×1 (forced from Gen 2)' },
			{
				label: 'HAT',
				value: 'Waveshare PoE M.2 HAT+ (IEEE 802.3af/at, active fan)',
				href: 'https://www.waveshare.com/poe-m.2-hat-plus.htm',
			},
		],
		services: [
			k3s('master'),
			{
				name: 'cloudflared',
				logo: cloudflareLogo,
				href: 'https://github.com/cloudflare/cloudflared',
			},
		],
	},
	raspberryPi4(1, '4× Cortex-A72 @ 2.0 GHz (OC from 1.5 GHz, +150 mV)', 8, 32, [
		k3s('node'),
	]),
	raspberryPi4(2, '4× Cortex-A72 @ 2.0 GHz (OC, +150 mV)', 4, 16, [
		k3s('node'),
	]),
	raspberryPi4(3, '4× Cortex-A72 @ 2.0 GHz (OC, +150 mV)', 2, 32, [
		{ name: 'Pi-hole', logo: piHoleLogo, href: 'https://pi-hole.net/' },
	]),
	{
		id: 'unifi-switch',
		name: 'UniFi US-8-150W',
		type: 'Managed PoE switch',
		icon: 'mdi-switch',
		logo: ubiquitiLogo,
		link: {
			text: 'UniFi US-8-150W',
			href: 'https://store.ui.com/us/en/products/us-8-150w',
		},
		specs: [
			{ label: 'Ports', value: '8× GbE RJ45 + 2× SFP' },
			{ label: 'PoE budget', value: '150 W (802.3af/at + 24V passive)' },
		],
		services: [],
	},
	{
		id: 'patch-panel',
		name: 'Patch panel',
		type: '1U 24-port keystone patch panel',
		icon: 'mdi-ethernet',
		specs: [
			{ label: 'Ports', value: '24× RJ45 keystone' },
			{ label: 'Category', value: 'Cat6' },
		],
		services: [],
	},
	ventedShelf(2, 'shelf-2u', '2U rack shelf', 'mdi-tray-full'),
	{
		id: 'r730',
		name: 'Dell PowerEdge R730',
		type: '2U rack server',
		icon: 'mdi-server',
		logo: dellLogo,
		link: {
			text: 'Dell PowerEdge R730',
			href: 'https://www.dell.com/en-sg/shop/ipovw/poweredge-r730',
		},
		specs: [
			{ label: 'OS', value: 'TrueNAS Scale', logo: truenasLogo },
			{
				label: 'CPU',
				value: '2× Intel Xeon E5-2682 v4 (16C/32T each, 2.5 GHz)',
			},
			{ label: 'Memory', value: '64 GB (8× 8 GB) DDR4-2133 ECC RDIMM' },
			{
				label: 'Storage',
				value: [
					'8× 2 TB-class SATA SSDs (~14.9 TB raw)',
					'Samsung PM981 256 GB NVMe (PCIe adapter)',
					'256 GB M.2 NVMe (internal USB 3.0 adapter)',
				].join('\n'),
			},
			{ label: 'Storage controller', value: 'Dell HBA330 Mini' },
			{
				label: 'Network',
				value: 'Intel X520 2× 10GbE SFP+ + I350 2× 1GbE rNDC',
			},
			{ label: 'Management', value: 'iDRAC 8 (dedicated NIC)' },
			{ label: 'Power', value: '2× 750 W hot-plug PSUs (redundant)' },
		],
		services: [
			{ name: 'Plex', logo: plexLogo, href: 'https://www.plex.tv/' },
			{ name: 'Sonarr', logo: sonarrLogo, href: 'https://sonarr.tv/' },
			{ name: 'Radarr', logo: radarrLogo, href: 'https://radarr.video/' },
			{ name: 'Bazarr', logo: bazarrLogo, href: 'https://www.bazarr.media/' },
			{
				name: 'qBittorrent',
				logo: qbittorrentLogo,
				href: 'https://www.qbittorrent.org/',
			},
			{ name: 'Tdarr', logo: tdarrLogo, href: 'https://home.tdarr.io/' },
			{
				name: 'Cleanuparr',
				logo: cleanuparrLogo,
				href: 'https://github.com/Cleanuparr/Cleanuparr',
			},
			{
				name: 'Home Assistant',
				logo: homeAssistantLogo,
				href: 'https://www.home-assistant.io/',
			},
			{
				name: 'Samba',
				role: 'SMB',
				logo: sambaLogo,
				href: 'https://www.samba.org/',
			},
			{ name: 'NFS', logo: nfsLogo },
		],
	},
]
