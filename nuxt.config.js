import Aura from '@primeuix/themes/aura';
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
	ssr: false,
	app: {
		head: {
			title: "SaaS Admin Panel",
			script: [
				{
					innerHTML: "(function(){try{var t=localStorage.getItem('admin_theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme:dark)').matches);if(d)document.documentElement.classList.add('p-dark')}catch(e){}})()",
					type: "text/javascript",
					tagPosition: "head"
				}
			],
		},
		link: [{ rel: "icon", type: "image/x-icon", href: "/favicon.ico" }],
	},
	devtools: { enabled: false },
	css: [
		"@/assets/main.css"
	],
	modules: ["@primevue/nuxt-module", "@pinia/nuxt"],
	primevue: {
		options: {
			theme: {
				preset: Aura,
				options: {
					darkModeSelector: ".p-dark",
				}
			},
			ripple: true
		},
		autoImport: true
	},
	vite: {
		plugins: [
			tailwindcss(),
		]
	},
	compatibilityDate: "2025-02-26"
});