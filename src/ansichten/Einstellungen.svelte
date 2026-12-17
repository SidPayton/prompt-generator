<script lang="ts">
	/** Darstellung, Sichern und Teilen, Infos zur App. */
	import Kopf from '../komponenten/Kopf.svelte';
	import { alsText, beschreibung, dateiname, paket } from '../lib/austausch';
	import { importDatei } from '../lib/import.svelte';
	import { melden } from '../lib/meldung.svelte';
	import { befehl, darstellungSetzen, dateiSpeichern, istApp, oeffnen, type Darstellung } from '../lib/plattform';
	import { db } from '../lib/speicher.svelte';
	import { STAND } from '../katalog/daten';
	import { gehe } from '../lib/navi.svelte';

	const DARSTELLUNG: [Darstellung, string][] = [
		['hell', 'Hell'],
		['dunkel', 'Dunkel'],
		['geraet', 'Wie das Gerät'],
	];
	function setzen(d: Darstellung) {
		db.einstellungen.darstellung = d;
		darstellungSetzen(d);
	}

	/* Globales Tastenkürzel für die Schnellsuche (nur in der App) */
	const mac = /Mac/.test(navigator.platform);
	const KUERZEL: [string, string][] = [
		['CommandOrControl+Alt+P', mac ? '⌥⌘P' : 'Strg+Alt+P'],
		['CommandOrControl+Shift+Space', mac ? '⇧⌘Leertaste' : 'Strg+Umschalt+Leertaste'],
		['Alt+Space', mac ? '⌥Leertaste' : 'Alt+Leertaste'],
		['CommandOrControl+Alt+Space', mac ? '⌥⌘Leertaste' : 'Strg+Alt+Leertaste'],
	];
	let kuerzelFehler = $state('');
	async function kuerzel(k: string) {
		kuerzelFehler = '';
		try {
			await befehl('kuerzel_setzen', { kuerzel: k });
			db.einstellungen.kuerzel = k;
			melden('[ gespeichert ]');
		} catch (e) {
			kuerzelFehler = String(e);
		}
	}

	const umfang = $derived(beschreibung(paket('alles')));
	async function sichern() {
		const heute = new Date().toISOString().slice(0, 10);
		if (await dateiSpeichern(dateiname(`prompt-generator-${heute}`), alsText(paket('alles')))) melden('[ gesichert ]');
	}
	const version = import.meta.env.VITE_APP_VERSION ?? '0.1.0';
</script>

<div class="pg liste-ansicht">
	<div class="wrap schmal">
		<Kopf label="einstellungen" titel="Einstellungen" />

		<section class="einst">
			<h2>Darstellung</h2>
			<div class="segment" role="radiogroup" aria-label="Darstellung">
				{#each DARSTELLUNG as [d, n] (d)}
					<button type="button" role="radio" aria-checked={db.einstellungen.darstellung === d} onclick={() => setzen(d)}>{n}</button>
				{/each}
			</div>
		</section>

		{#if istApp}
			<section class="einst" data-tour="kuerzel">
				<h2>Schnellsuche</h2>
				<p>Mit diesem Tastenkürzel öffnest du die Suche über allen Programmen, auch wenn das Fenster versteckt ist.</p>
				<div class="segment" role="radiogroup" aria-label="Tastenkürzel">
					{#each KUERZEL as [k, n] (k)}
						<button type="button" role="radio" aria-checked={db.einstellungen.kuerzel === k} onclick={() => kuerzel(k)}>{n}</button>
					{/each}
				</div>
				{#if kuerzelFehler}<p class="fehlerzeile-klein" role="alert">{kuerzelFehler}</p>{/if}
			</section>
		{/if}

		<section class="einst">
			<h2>Sichern und teilen</h2>
			<p>
				Deine Vorlagen, Flows und Prompts liegen nur auf diesem Rechner. Als Datei kannst du sie sichern oder an Kolleginnen und
				Kollegen weitergeben. Eine Datei mit der Endung <code>.werkflow-prompt</code> kannst du auch einfach ins Fenster ziehen.
			</p>
			<div class="leiste-oben">
				<button type="button" class="knopf" disabled={umfang === 'nichts'} onclick={sichern}>Alles als Datei sichern</button>
				<button type="button" class="knopf zweit" onclick={importDatei}>Datei importieren</button>
			</div>
			<p class="klein">Enthalten wären: {umfang}. Favoriten und Verlauf bleiben auf dem Rechner.</p>
		</section>

		<section class="einst">
			<h2>Einführung</h2>
			<p>Die kurze Führung durch die App vom ersten Start: wie du Fälle findest, Prompts zusammenklickst und Eigenes anlegst.</p>
			<button type="button" class="knopf zweit" onclick={() => (db.einstellungen.einfuehrung = false)}>Einführung noch einmal ansehen</button>
		</section>

		<section class="einst">
			<h2>Über die App</h2>
			<dl class="fakten">
				<dt>Version</dt><dd>{version}{istApp ? '' : ' (Vorschau im Browser)'}</dd>
				<dt>Katalog</dt><dd>{STAND}</dd>
				<dt>Daten</dt><dd>Kein Konto, keine Statistik. Die App fragt nur nach Updates.</dd>
			</dl>
			<button type="button" class="reset" onclick={() => gehe({ art: 'ueber' })}>[ gebaut von werkflow studio → ]</button>
		</section>
	</div>
</div>
