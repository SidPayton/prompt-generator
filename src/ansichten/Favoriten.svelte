<script lang="ts">
	/** Alles mit Stern: Fälle, Vorlagen, gespeicherte Prompts, Flows. */
	import Karte from '../komponenten/Karte.svelte';
	import Kopf from '../komponenten/Kopf.svelte';
	import Stern from '../komponenten/Stern.svelte';
	import { bestand } from '../lib/bestand.svelte';
	import { oeffneSchluessel } from '../lib/oeffnen';
	import { db } from '../lib/speicher.svelte';

	const eintraege = $derived(
		db.favoriten.map((s) => {
			const [art, ...rest] = s.split(':');
			const id = rest.join(':');
			if (art === 'fall' || art === 'vorlage') return { s, fall: bestand.fall({ art, id }) };
			if (art === 'prompt') {
				const p = db.prompts.find((x) => x.id === id);
				return { s, titel: p?.name, kurz: p && `Gespeicherter Prompt aus „${bestand.name(p.quelle)}“` };
			}
			const f = bestand.flow(id);
			return { s, titel: f?.name, kurz: f && `Flow · ${f.schritte.length} Schritte` };
		}).filter((x) => x.fall || x.titel),
	);
</script>

<div class="pg liste-ansicht">
	<div class="wrap">
		<Kopf label="favoriten" titel="Favoriten">Was du oft brauchst. Den Stern findest du an jeder Karte und im Generator.</Kopf>
		{#if eintraege.length}
			<div class="cards">
				{#each eintraege as e (e.s)}
					{#if e.fall}
						<Karte fall={e.fall} />
					{:else}
						<div class="karte-rahmen">
							<button type="button" class="case" onclick={() => oeffneSchluessel(e.s)}>
								<span class="label">[ {e.s.startsWith('flow') ? 'flow' : 'mein prompt'} ]</span>
								<h3>{e.titel}</h3>
								<p>{e.kurz}</p>
							</button>
							<Stern schluessel={e.s} name={e.titel ?? ''} />
						</div>
					{/if}
				{/each}
			</div>
		{:else}
			<p class="empty">Noch keine Favoriten. Klick auf den Stern an einer Karte, dann steht sie hier.</p>
		{/if}
	</div>
</div>
