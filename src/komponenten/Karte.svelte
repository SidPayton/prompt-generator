<script lang="ts">
	/** Karte eines Anwendungsfalls. Unten die Werkzeuge mit Eignung 3, oben rechts der Stern. */
	import { PAKETE, TOOLS } from '../katalog/daten';
	import { katName, type AppFall } from '../lib/katalog';
	import { gehe } from '../lib/navi.svelte';
	import Logo from './Logo.svelte';
	import Stern from './Stern.svelte';

	let { fall: f }: { fall: AppFall } = $props();
	const paket = $derived(PAKETE.some((p) => p.id === f.kat));
	const beste = $derived(f.w.t.filter((z) => z[1] === 3).map((z) => z[0]));
	const schluessel = $derived(`${f.ref.art}:${f.id}`);
</script>

<div class="karte-rahmen">
	<button type="button" class="case" class:pak={paket} class:eigen={f.eigen} onclick={() => gehe({ art: 'generator', ref: f.ref })}>
		<span class="label">[ {f.eigen ? 'eigene vorlage' : katName(f.kat).toLowerCase()} ]</span>
		<h3>{f.name}</h3>
		{#if f.profi}<span class="profi">für Fortgeschrittene</span>{/if}
		<p>{f.kurz}</p>
		<span class="foot">
			{#each beste as id (id)}<Logo {id} />{TOOLS[id].n}{/each}
		</span>
	</button>
	<Stern {schluessel} name={f.name} />
</div>
