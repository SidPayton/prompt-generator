<script lang="ts">
	import { navi, gehe, type Ansicht } from '../lib/navi.svelte';
	import { db } from '../lib/speicher.svelte';
	import { istApp } from '../lib/plattform';
	import WerkflowLogo from './WerkflowLogo.svelte';

	let { onsuche }: { onsuche: () => void } = $props();
	const mac = /Mac/.test(navigator.platform);

	type Punkt = { art: Ansicht['art']; name: string; zahl?: () => number; zu: Ansicht['art'][] };
	/** Oben das Finden, darunter alles, was jemand selbst angelegt hat. */
	const GRUPPEN: { label?: string; punkte: Punkt[] }[] = [
		{
			punkte: [
				{ art: 'bibliothek', name: 'Bibliothek', zu: ['bibliothek', 'generator'] },
				{ art: 'favoriten', name: 'Favoriten', zahl: () => db.favoriten.length, zu: ['favoriten'] },
			],
		},
		{
			label: 'eigenes',
			punkte: [
				{ art: 'vorlagen', name: 'Meine Vorlagen', zahl: () => db.vorlagen.length, zu: ['vorlagen', 'vorlage'] },
				{ art: 'prompts', name: 'Meine Prompts', zahl: () => db.prompts.length, zu: ['prompts'] },
				{ art: 'flows', name: 'Flows', zahl: () => db.flows.length, zu: ['flows', 'flow', 'ablauf'] },
			],
		},
	];
	const aktiv = (zu: Ansicht['art'][]) => zu.includes(navi.jetzt.art);
</script>

<nav class="leiste" class:app-mac={istApp && mac} aria-label="Bereiche">
	<button type="button" class="marke" onclick={() => gehe({ art: 'bibliothek' })} aria-label="werkflow studio Prompt-Generator, zur Bibliothek">
		<WerkflowLogo hoehe={30} />
		<span class="label">[ prompt-generator ]</span>
	</button>
	<button type="button" class="suchknopf" data-tour="suche" onclick={onsuche}>
		<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg>
		<span>Suchen</span>
		<kbd>{mac ? '⌘' : 'Strg+'}K</kbd>
	</button>
	{#each GRUPPEN as g, gi (gi)}
	{#if g.label}<span class="label gruppe" data-tour={g.label}>[ {g.label} ]</span>{/if}
	<ul data-tour={g.label}>
		{#each g.punkte as p (p.art)}
			<li>
				<button
					type="button"
					class="punkt-knopf"
					data-ziel={p.art}
					aria-current={aktiv(p.zu) ? 'page' : undefined}
					onclick={() => gehe({ art: p.art } as Ansicht)}
				>
					{p.name}
					{#if p.zahl && p.zahl()}<span class="n">{p.zahl()}</span>{/if}
				</button>
			</li>
		{/each}
	</ul>
	{/each}
	<div class="unten">
		<button
			type="button"
			class="punkt-knopf"
			aria-current={navi.jetzt.art === 'einstellungen' ? 'page' : undefined}
			onclick={() => gehe({ art: 'einstellungen' })}>Einstellungen</button
		>
		<button
			type="button"
			class="punkt-knopf"
			aria-current={navi.jetzt.art === 'ueber' ? 'page' : undefined}
			onclick={() => gehe({ art: 'ueber' })}>Über werkflow studio</button
		>
	</div>
</nav>
