<script lang="ts">
	/**
	 * Inhalt des Schnellfensters (globales Tastenkürzel): nur die Suche.
	 * Enter öffnet im Hauptfenster; ⌘/Strg+Enter kopiert einen gespeicherten
	 * Prompt direkt. Die Daten liest es jedes Mal neu, gespeichert wird nur im
	 * Hauptfenster.
	 */
	import { onMount } from 'svelte';
	import Palette from './komponenten/Palette.svelte';
	import { aufEreignis, befehl, kopieren } from './lib/plattform';
	import { db, neuLaden } from './lib/speicher.svelte';
	import type { Treffer } from './lib/suche';

	let palette: ReturnType<typeof Palette> | undefined = $state();
	const schliessen = () => befehl('schnellfenster_schliessen');

	onMount(() => {
		aufEreignis('schnell-zeigen', async () => {
			await neuLaden();
			palette?.neu();
		});
		const weg = () => schliessen();
		window.addEventListener('blur', weg);
		return () => window.removeEventListener('blur', weg);
	});

	async function wahl(t: Treffer, mod: boolean) {
		const p = t.art === 'prompt' ? db.prompts.find((x) => x.id === t.id) : undefined;
		if (mod && p) {
			await kopieren(p.text);
			await schliessen();
			return;
		}
		await befehl('im_hauptfenster_oeffnen', { schluessel: t.schluessel });
	}
</script>

<Palette bind:this={palette} schnell onclose={schliessen} onwahl={wahl} />
