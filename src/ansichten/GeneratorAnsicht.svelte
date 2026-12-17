<script lang="ts">
	/**
	 * Ein Fall oder eine eigene Vorlage im Generator, mit Kopf und den
	 * App-Aktionen: Favorit, Speichern, in ChatGPT oder Claude öffnen,
	 * als Vorlage kopieren bzw. Vorlage bearbeiten.
	 */
	import Generator from '../komponenten/Generator.svelte';
	import Stern from '../komponenten/Stern.svelte';
	import { bestand } from '../lib/bestand.svelte';
	import { nachName } from '../lib/dialog.svelte';
	import { katName } from '../lib/katalog';
	import { melden } from '../lib/meldung.svelte';
	import { gehe, navi, zurueck } from '../lib/navi.svelte';
	import { kopieren, oeffnen } from '../lib/plattform';
	import { db, jetzt, merken, neueId } from '../lib/speicher.svelte';
	import type { Ref, ZustandJson } from '../lib/typen';
	import { refSchluessel } from '../lib/typen';
	import { vorlageAusFall } from '../lib/vorlagen';

	let { ziel, zustand, promptId }: { ziel: Ref; zustand?: ZustandJson; promptId?: string } = $props();
	const fall = $derived(bestand.fall(ziel));
	const gespeichert = $derived(promptId ? db.prompts.find((p) => p.id === promptId) : undefined);

	async function speichern(text: string, z: ZustandJson, alsNeu = false) {
		if (!fall) return;
		if (gespeichert && !alsNeu) {
			Object.assign(gespeichert, { zustand: z, text, geaendert: jetzt() });
			melden('[ gespeichert ]');
			return;
		}
		const name = await nachName('Prompt speichern', gespeichert ? `${gespeichert.name} (Kopie)` : fall.name);
		if (!name) return;
		const id = neueId();
		db.prompts.unshift({ id, name, quelle: ziel, zustand: z, text, erstellt: jetzt(), geaendert: jetzt() });
		melden('[ gespeichert ] unter „Meine Prompts“');
		gehe({ art: 'generator', ref: ziel, zustand: z, promptId: id }, true);
	}

	/** Öffnet das Werkzeug mit dem Prompt; kopiert ihn zur Sicherheit auch. */
	async function inWerkzeug(url: string, text: string, z: ZustandJson) {
		await kopieren(text);
		if (fall) merken(ziel, fall.name, z, text);
		await oeffnen(url + encodeURIComponent(text));
		melden('[ geöffnet ] der Prompt liegt auch in der Zwischenablage');
	}

	function alsVorlage() {
		if (!fall) return;
		const v = vorlageAusFall(fall);
		db.vorlagen.unshift(v);
		gehe({ art: 'vorlage', id: v.id });
	}
</script>

{#if !fall}
	<div class="pg fall">
		<div class="wrap">
			<p class="empty">Diese Vorlage gibt es nicht mehr.</p>
			<button type="button" class="crumb" onclick={() => gehe({ art: 'bibliothek' })}>← zur Bibliothek</button>
		</div>
	</div>
{:else}
	<div class="pg fall">
		<div class="wrap">
			<button type="button" class="crumb" onclick={() => (navi.zurueck.length ? zurueck() : gehe({ art: 'bibliothek', kat: fall.kat }))}>
				← zurück · {fall.eigen ? 'Meine Vorlagen' : katName(fall.kat)}
			</button>
			<header class="gen-head">
				<span class="label">[ {gespeichert ? 'gespeicherter prompt' : fall.eigen ? 'eigene vorlage' : katName(fall.kat).toLowerCase()} ]</span>
				{#if fall.profi}<span class="profi">für Fortgeschrittene</span>{/if}
				<div class="titelzeile">
					<h1>{gespeichert?.name ?? fall.name}</h1>
					<Stern schluessel={gespeichert ? `prompt:${gespeichert.id}` : refSchluessel(ziel)} name={gespeichert?.name ?? fall.name} />
				</div>
				<p>{gespeichert ? `Aus „${fall.name}“` : fall.kurz}</p>
				{#if fall.profi}
					<p class="hinweis-profi">
						Hier entsteht ein kleines Programm. Du brauchst keine Programmierkenntnisse, solltest das Ergebnis aber in Ruhe
						ausprobieren, bevor andere damit arbeiten.
					</p>
				{/if}
			</header>

			<Generator {fall} start={zustand} onkopiert={(text, z) => merken(ziel, fall.name, z, text)}>
				{#snippet aktionen({ text, zustand: z })}
					<div class="app-acts">
						<button type="button" class="knopf zweit" onclick={() => inWerkzeug('https://chatgpt.com/?q=', text, z())}>In ChatGPT öffnen</button>
						<button type="button" class="knopf zweit" onclick={() => inWerkzeug('https://claude.ai/new?q=', text, z())}>In Claude öffnen</button>
						<button type="button" class="knopf zweit" onclick={() => speichern(text, z())}>{gespeichert ? 'Änderungen speichern' : 'Speichern'}</button>
						{#if gespeichert}
							<button type="button" class="knopf zweit" onclick={() => speichern(text, z(), true)}>Als neuen speichern</button>
						{/if}
						{#if fall.eigen}
							<button type="button" class="knopf zweit" onclick={() => gehe({ art: 'vorlage', id: fall.id })}>Vorlage bearbeiten</button>
						{:else}
							<button type="button" class="knopf zweit" onclick={alsVorlage}>Als eigene Vorlage kopieren</button>
						{/if}
					</div>
				{/snippet}
			</Generator>
		</div>
	</div>
{/if}
