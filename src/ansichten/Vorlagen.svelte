<script lang="ts">
	/** Eigene Vorlagen: neu anlegen, bearbeiten, benutzen. */
	import Karte from '../komponenten/Karte.svelte';
	import { bestand } from '../lib/bestand.svelte';
	import { gehe } from '../lib/navi.svelte';
	import Kopf from '../komponenten/Kopf.svelte';
	import { teilen } from '../lib/austausch';
	import { melden } from '../lib/meldung.svelte';
	import { importDatei } from '../lib/import.svelte';
</script>

<div class="pg liste-ansicht">
	<div class="wrap">
		<Kopf label="meine vorlagen" titel="Eigene Vorlagen">
			Eigene Anwendungsfälle mit eigenen Bausteinen und Optionen, so wie die eingebauten. Sie stehen danach in der Bibliothek. Am schnellsten geht es über „Als eigene Vorlage kopieren“
			in einem vorhandenen Fall.
		</Kopf>
		<div class="leiste-oben" data-tour="vorlage-anlegen">
			<button type="button" class="knopf" data-tour="neue-vorlage" onclick={() => gehe({ art: 'vorlage', id: 'neu' })}>+ Neue Vorlage</button>
			<button type="button" class="knopf zweit" onclick={() => gehe({ art: 'bibliothek' })}>Fall zum Kopieren suchen</button>
			<button type="button" class="knopf zweit" onclick={importDatei}>Datei importieren</button>
		</div>
		{#if bestand.eigene.length}
			<div class="cards">
				{#each bestand.eigene as f (f.id)}
					<div class="mit-aktion">
						<Karte fall={f} />
						<div class="karte-acts">
							<button type="button" class="knopf zweit klein" onclick={() => gehe({ art: 'vorlage', id: f.id })}>Bearbeiten</button>
							<button type="button" class="knopf zweit klein" onclick={async () => (await teilen({ vorlagen: [f.id] }, f.name)) && melden('[ gespeichert ] die Datei kannst du jetzt weitergeben')}>Als Datei teilen</button>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<p class="empty">Noch keine eigene Vorlage. Leg eine neue an oder kopiere einen Fall aus der Bibliothek.</p>
		{/if}
	</div>
</div>
