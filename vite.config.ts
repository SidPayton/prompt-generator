import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

/**
 * Sicherheit (CVE-2026-140097): `server.host` wird bewusst NICHT gesetzt.
 * Der Dev-Server lauscht damit nur auf localhost und ist aus dem Netz nicht
 * erreichbar. Die Tauri-Vorlage setzt hier `TAURI_DEV_HOST`; das braucht es
 * nur für Mobil-Builds, die diese App nicht hat.
 */
export default defineConfig({
	plugins: [svelte()],
	clearScreen: false,
	server: {
		port: 1420,
		strictPort: true,
		watch: { ignored: ['**/src-tauri/**'] },
	},
	preview: { port: 1421, strictPort: true },
	envPrefix: ['VITE_', 'TAURI_ENV_*'],
	build: {
		target: 'es2022',
		sourcemap: false,
	},
	test: {
		include: ['test/**/*.test.ts'],
	},
});
