<script lang="ts">
	/** Rahmen der App: Seitenleiste, Inhalt, Suche über alles (⌘K), Meldungen. */
	import { SVG_DEFS } from './katalog/svg-defs';
	import Dialoge from './komponenten/Dialoge.svelte';
	import Palette from './komponenten/Palette.svelte';
	import Seitenleiste from './komponenten/Seitenleiste.svelte';
	import Bibliothek from './ansichten/Bibliothek.svelte';
	import Einstellungen from './ansichten/Einstellungen.svelte';
	import Favoriten from './ansichten/Favoriten.svelte';
	import FlowAblauf from './ansichten/FlowAblauf.svelte';
	import FlowEditor from './ansichten/FlowEditor.svelte';
	import Flows from './ansichten/Flows.svelte';
	import GeneratorAnsicht from './ansichten/GeneratorAnsicht.svelte';
	import MeinePrompts from './ansichten/MeinePrompts.svelte';
	import VorlageEditor from './ansichten/VorlageEditor.svelte';
	import Vorlagen from './ansichten/Vorlagen.svelte';
	import Ueber from './ansichten/Ueber.svelte';
	import Start from './komponenten/Start.svelte';
	import Einfuehrung from './komponenten/Einfuehrung.svelte';
	import { meldung } from './lib/meldung.svelte';
	import { navi, zurueck } from './lib/navi.svelte';
	import { db, status } from './lib/speicher.svelte';
	import { importText } from './lib/import.svelte';
	import { aufEreignis, aufGeoeffneteDateien, befehl, ENDUNG } from './lib/plattform';
	import { oeffneSchluessel } from './lib/oeffnen';
	import { onMount } from 'svelte';
	import { palette, sucheOeffnen, sucheSchliessen } from './lib/palette.svelte';

	let ziehtDatei = $state(false);
	let startZeigen = $state(true);

	onMount(() => {
		aufGeoeffneteDateien((inhalt) => importText(inhalt));
		// Aus dem Schnellfenster gewählt
		aufEreignis<string>('oeffnen', (s) => {
			sucheSchliessen();
			oeffneSchluessel(s);
		});
		befehl('kuerzel_setzen', { kuerzel: db.einstellungen.kuerzel }).catch(() => {});
	});

	/* Datei ins Fenster ziehen */
	const hatDatei = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files');
	function drueber(e: DragEvent) {
		if (!hatDatei(e)) return;
		e.preventDefault();
		ziehtDatei = true;
	}
	async function ablegen(e: DragEvent) {
		if (!hatDatei(e)) return;
		e.preventDefault();
		ziehtDatei = false;
		const datei = e.dataTransfer?.files[0];
		if (datei) await importText(await datei.text(), `„${datei.name}“`);
	}

	function taste(e: KeyboardEvent) {
		const mod = e.metaKey || e.ctrlKey;
		if (mod && e.key.toLowerCase() === 'k') {
			e.preventDefault();
			if (palette.modus) sucheSchliessen();
			else sucheOeffnen();
		} else if (mod && e.key === '[') {
			e.preventDefault();
			zurueck();
		}
	}
	const a = $derived(navi.jetzt);
	/** Schlüssel, damit eine Ansicht bei neuem Ziel frisch startet. */
	const schluessel = $derived(JSON.stringify(a));
</script>

<svelte:window
	onkeydown={taste}
	ondragover={drueber}
	ondragleave={(e) => !e.relatedTarget && (ziehtDatei = false)}
	ondrop={ablegen}
/>
<!-- Verläufe, Filter und Werkzeug-Logos für alle Vorschauen -->
{@html SVG_DEFS}

<div class="app">
	<Seitenleiste onsuche={() => sucheOeffnen()} />
	<main class="inhalt" id="inhalt">
		{#if status.fehler}
			<p class="fehlerzeile" role="alert">{status.fehler}</p>
		{/if}
		{#if !status.bereit && !status.fehler}
			<p class="laedt">Lädt …</p>
		{:else if status.bereit}
			{#key schluessel}
				{#if a.art === 'bibliothek'}<Bibliothek kat={a.kat} />
				{:else if a.art === 'generator'}<GeneratorAnsicht ziel={a.ref} zustand={a.zustand} promptId={a.promptId} />
				{:else if a.art === 'favoriten'}<Favoriten />
				{:else if a.art === 'prompts'}<MeinePrompts />
				{:else if a.art === 'vorlagen'}<Vorlagen />
				{:else if a.art === 'vorlage'}<VorlageEditor id={a.id} />
				{:else if a.art === 'flows'}<Flows />
				{:else if a.art === 'flow'}<FlowEditor id={a.id} />
				{:else if a.art === 'ablauf'}<FlowAblauf id={a.id} />
				{:else if a.art === 'einstellungen'}<Einstellungen />
				{:else if a.art === 'ueber'}<Ueber />
				{/if}
			{/key}
		{/if}
	</main>
</div>

{#if palette.modus}<Palette modus={palette.modus} onclose={sucheSchliessen} />{/if}
<Dialoge />
{#if startZeigen}<Start onfertig={() => (startZeigen = false)} />
{:else if status.bereit && !db.einstellungen.einfuehrung}<Einfuehrung />{/if}
{#if ziehtDatei}
	<div class="ablage" aria-hidden="true"><p>Loslassen, um die <code>.{ENDUNG}</code>-Datei zu importieren</p></div>
{/if}
<div class="pg toast-ort"><div class="toast" class:show={meldung.sichtbar} role="status" aria-live="polite">{meldung.text}</div></div>
