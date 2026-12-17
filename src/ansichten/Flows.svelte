<script lang="ts">
	/** Eigene Flows und mitgelieferte Beispiele. */
	import Kopf from '../komponenten/Kopf.svelte';
	import Stern from '../komponenten/Stern.svelte';
	import { BEISPIEL_FLOWS } from '../beispiele/flows';
	import { bestand } from '../lib/bestand.svelte';
	import { flowKopieren } from '../lib/flows-verwalten';
	import { gehe } from '../lib/navi.svelte';
	import { db } from '../lib/speicher.svelte';
	import type { Flow } from '../lib/typen';
	import { teilen } from '../lib/austausch';
	import { melden } from '../lib/meldung.svelte';
	import { importDatei } from '../lib/import.svelte';

	const schritte = (f: Flow) => f.schritte.map((s) => s.titel || bestand.name(s.quelle)).join(' → ');
</script>

{#snippet karte(f: Flow, beispiel: boolean)}
	<div class="flow-karte">
		<div class="flow-text">
			<span class="label">[ {beispiel ? 'beispiel' : 'eigener flow'} · {f.schritte.length} {f.schritte.length === 1 ? 'schritt' : 'schritte'} ]</span>
			<h3>{f.name}</h3>
			<p>{f.kurz}</p>
			<p class="flow-weg">{schritte(f)}</p>
		</div>
		<div class="flow-acts">
			<button type="button" class="knopf" onclick={() => gehe({ art: 'ablauf', id: f.id })}>Starten</button>
			{#if beispiel}
				<button type="button" class="knopf zweit" onclick={() => gehe({ art: 'flow', id: flowKopieren(f).id })}>Kopieren und anpassen</button>
			{:else}
				<button type="button" class="knopf zweit" onclick={() => gehe({ art: 'flow', id: f.id })}>Bearbeiten</button>
				<button type="button" class="knopf zweit" onclick={async () => (await teilen({ flows: [f.id] }, f.name)) && melden('[ gespeichert ] die Datei kannst du jetzt weitergeben')}>Teilen</button>
			{/if}
			<Stern schluessel={`flow:${f.id}`} name={f.name} />
		</div>
	</div>
{/snippet}

<div class="pg liste-ansicht">
	<div class="wrap">
		<Kopf label="flows" titel="Flows">
			Mehrere Prompts als Schrittfolge, zum Beispiel erst recherchieren, dann die Präsentation bauen. Werte wie das Thema gibst du einmal
			ein, sie landen in allen Schritten.
		</Kopf>
		<div class="leiste-oben">
			<button type="button" class="knopf" onclick={() => gehe({ art: 'flow', id: 'neu' })}>+ Neuer Flow</button>
			<button type="button" class="knopf zweit" onclick={importDatei}>Datei importieren</button>
		</div>
		{#if db.flows.length}
			<section class="group">
				<h2>Meine Flows</h2>
				<div class="flows">{#each db.flows as f (f.id)}{@render karte(f, false)}{/each}</div>
			</section>
		{/if}
		<section class="group">
			<h2>Beispiele</h2>
			<p>Zum Ausprobieren und als Vorlage für eigene Flows.</p>
			<div class="flows">{#each BEISPIEL_FLOWS as f (f.id)}{@render karte(f, true)}{/each}</div>
		</section>
	</div>
</div>
