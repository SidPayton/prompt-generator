<script lang="ts">
	import { navi, gehe, type Ansicht } from '../lib/navi.svelte';
	import { db } from '../lib/speicher.svelte';
	import { istApp } from '../lib/plattform';

	let { onsuche }: { onsuche: () => void } = $props();
	const mac = /Mac/.test(navigator.platform);

	const PUNKTE: { art: Ansicht['art']; name: string; zahl?: () => number; zu: Ansicht['art'][] }[] = [
		{ art: 'bibliothek', name: 'Bibliothek', zu: ['bibliothek', 'generator'] },
		{ art: 'favoriten', name: 'Favoriten', zahl: () => db.favoriten.length, zu: ['favoriten'] },
		{ art: 'prompts', name: 'Meine Prompts', zahl: () => db.prompts.length, zu: ['prompts'] },
		{ art: 'vorlagen', name: 'Meine Vorlagen', zahl: () => db.vorlagen.length, zu: ['vorlagen', 'vorlage'] },
		{ art: 'flows', name: 'Flows', zu: ['flows', 'flow', 'ablauf'] },
	];
	const aktiv = (zu: Ansicht['art'][]) => zu.includes(navi.jetzt.art);
</script>

<nav class="leiste" class:app-mac={istApp && mac} aria-label="Bereiche">
	<div class="marke">
		<span class="wort">werkflow<span class="punkt">.</span>studio</span>
		<span class="label">[ prompt-generator ]</span>
	</div>
	<button type="button" class="suchknopf" onclick={onsuche}>
		<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg>
		<span>Suchen</span>
		<kbd>{mac ? '⌘' : 'Strg+'}K</kbd>
	</button>
	<ul>
		{#each PUNKTE as p (p.art)}
			<li>
				<button
					type="button"
					class="punkt-knopf"
					aria-current={aktiv(p.zu) ? 'page' : undefined}
					onclick={() => gehe({ art: p.art } as Ansicht)}
				>
					{p.name}
					{#if p.zahl && p.zahl()}<span class="n">{p.zahl()}</span>{/if}
				</button>
			</li>
		{/each}
	</ul>
	<div class="unten">
		<button
			type="button"
			class="punkt-knopf"
			aria-current={navi.jetzt.art === 'einstellungen' ? 'page' : undefined}
			onclick={() => gehe({ art: 'einstellungen' })}>Einstellungen</button
		>
	</div>
</nav>
