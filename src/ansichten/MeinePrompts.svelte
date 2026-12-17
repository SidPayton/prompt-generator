<script lang="ts">
	/** Gespeicherte Prompts und die zuletzt kopierten. */
	import Kopf from '../komponenten/Kopf.svelte';
	import Stern from '../komponenten/Stern.svelte';
	import { bestand } from '../lib/bestand.svelte';
	import { bestaetigen, nachName } from '../lib/dialog.svelte';
	import { melden } from '../lib/meldung.svelte';
	import { gehe } from '../lib/navi.svelte';
	import { kopieren } from '../lib/plattform';
	import { db, jetzt, neueId } from '../lib/speicher.svelte';
	import { normal } from '../lib/suche';
	import type { GespeicherterPrompt } from '../lib/typen';
	import { kopie } from '../lib/zustand';
	import { teilen } from '../lib/austausch';
	import { sucheOeffnen } from '../lib/palette.svelte';

	let filter = $state('');
	const liste = $derived(
		filter.trim()
			? db.prompts.filter((p) => normal(`${p.name} ${bestand.name(p.quelle)} ${p.text}`).includes(normal(filter.trim())))
			: db.prompts,
	);
	const datum = (iso: string) =>
		new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
	const zeit = (iso: string) => {
		const d = new Date(iso);
		const heute = new Date().toDateString() === d.toDateString();
		return heute ? `heute, ${d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr` : datum(iso);
	};

	async function umbenennen(p: GespeicherterPrompt) {
		const n = await nachName('Prompt umbenennen', p.name, 'Umbenennen');
		if (n) Object.assign(p, { name: n, geaendert: jetzt() });
	}
	function duplizieren(p: GespeicherterPrompt) {
		db.prompts.unshift({ ...kopie(p), id: neueId(), name: `${p.name} (Kopie)`, erstellt: jetzt(), geaendert: jetzt() });
	}
	async function loeschen(p: GespeicherterPrompt) {
		if (!(await bestaetigen('Prompt löschen?', `„${p.name}“ wird gelöscht.`))) return;
		db.prompts = db.prompts.filter((x) => x.id !== p.id);
		db.favoriten = db.favoriten.filter((f) => f !== `prompt:${p.id}`);
	}
	async function nochmal(text: string) {
		melden((await kopieren(text)) ? '[ kopiert ] jetzt im KI-Werkzeug einfügen' : '[ fehler ] bitte von Hand markieren');
	}
</script>

<div class="pg liste-ansicht">
	<div class="wrap">
		<Kopf label="meine prompts" titel="Meine Prompts">Ausgefüllte Generatoren, die du gespeichert hast. Ein Klick öffnet sie mit genau dieser Auswahl. Darunter die zuletzt kopierten Prompts.</Kopf>
		<div class="leiste-oben">
			<button type="button" class="knopf" onclick={() => sucheOeffnen('neu')}>+ Neuer Prompt</button>
		</div>

		<section class="group">
			<div class="zeilen-kopf">
				<h2>Gespeichert</h2>
				{#if db.prompts.length > 4}
					<input class="field filter" type="search" bind:value={filter} placeholder="Gespeicherte durchsuchen" aria-label="Gespeicherte Prompts durchsuchen" />
				{/if}
			</div>
			{#if liste.length}
				<ul class="zeilen">
					{#each liste as p (p.id)}
						<li class="zeile">
							<button type="button" class="zeile-haupt" onclick={() => gehe({ art: 'generator', ref: p.quelle, zustand: p.zustand, promptId: p.id })}>
								<b>{p.name}</b>
								<small>{bestand.name(p.quelle)} · geändert {datum(p.geaendert)}</small>
								<span class="zeile-text">{p.text.split('\n').slice(0, 2).join(' ')}</span>
							</button>
							<div class="zeile-acts">
								<Stern schluessel={`prompt:${p.id}`} name={p.name} />
								<button type="button" class="mini" onclick={() => nochmal(p.text)} title="Kopieren" aria-label={`${p.name} kopieren`}>⧉</button>
								<button type="button" class="mini" onclick={() => umbenennen(p)} title="Umbenennen" aria-label={`${p.name} umbenennen`}>✎</button>
								<button type="button" class="mini" onclick={() => duplizieren(p)} title="Duplizieren" aria-label={`${p.name} duplizieren`}>⊕</button>
								<button
									type="button"
									class="mini"
									onclick={async () => (await teilen({ prompts: [p.id] }, p.name)) && melden('[ gespeichert ] die Datei kannst du jetzt weitergeben')}
									title="Als Datei teilen"
									aria-label={`${p.name} als Datei teilen`}>↗</button
								>
								<button type="button" class="mini weg" onclick={() => loeschen(p)} title="Löschen" aria-label={`${p.name} löschen`}>✕</button>
							</div>
						</li>
					{/each}
				</ul>
			{:else if filter.trim()}
				<p class="empty">Kein gespeicherter Prompt passt zu „{filter.trim()}“.</p>
			{:else}
				<p class="empty">Noch nichts gespeichert. Leg mit „+ Neuer Prompt“ los, oder nutz im Generator den Knopf „Speichern“.</p>
			{/if}
		</section>

		<section class="group">
			<div class="zeilen-kopf">
				<h2>Zuletzt kopiert</h2>
				{#if db.verlauf.length}
					<button
						type="button"
						class="reset"
						onclick={async () => (await bestaetigen('Verlauf leeren?', 'Die Liste der zuletzt kopierten Prompts wird geleert.', 'Leeren')) && (db.verlauf = [])}
						>[ verlauf leeren ]</button
					>
				{/if}
			</div>
			{#if db.verlauf.length}
				<ul class="zeilen">
					{#each db.verlauf as v, i (v.zeit + i)}
						<li class="zeile">
							<button type="button" class="zeile-haupt" onclick={() => gehe({ art: 'generator', ref: v.quelle, zustand: v.zustand })}>
								<b>{v.name}</b>
								<small>{zeit(v.zeit)}</small>
								<span class="zeile-text">{v.text.split('\n').slice(0, 2).join(' ')}</span>
							</button>
							<div class="zeile-acts">
								<button type="button" class="mini" onclick={() => nochmal(v.text)} title="Nochmal kopieren" aria-label="Nochmal kopieren">⧉</button>
							</div>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="empty">Noch nichts kopiert.</p>
			{/if}
		</section>
	</div>
</div>
