<script lang="ts">
	/**
	 * Einen Flow durchgehen: gemeinsame Felder einmal ausfüllen, dann Schritt
	 * für Schritt Prompt kopieren, Ergebnis holen, abhaken. Der Stand bleibt
	 * gespeichert, man kann den Flow später fortsetzen.
	 */
	import Generator from '../komponenten/Generator.svelte';
	import Stern from '../komponenten/Stern.svelte';
	import { bestand } from '../lib/bestand.svelte';
	import { bestaetigen } from '../lib/dialog.svelte';
	import { anhang, leererLauf, schrittZustand } from '../lib/flows';
	import { flowKopieren } from '../lib/flows-verwalten';
	import { melden } from '../lib/meldung.svelte';
	import { gehe } from '../lib/navi.svelte';
	import { kopieren, oeffnen } from '../lib/plattform';
	import { db, merken } from '../lib/speicher.svelte';
	import type { ZustandJson } from '../lib/typen';

	let { id }: { id: string } = $props();
	// svelte-ignore state_referenced_locally
	if (!db.laeufe[id]) db.laeufe[id] = leererLauf();

	const flow = $derived(bestand.flow(id));
	const lauf = $derived(db.laeufe[id] ?? leererLauf());
	const beispiel = $derived(bestand.istBeispiel(id));
	const aktiv = $derived(Math.min(lauf.aktiv, (flow?.schritte.length ?? 1) - 1));
	const schritt = $derived(flow?.schritte[aktiv]);
	const fall = $derived(schritt && bestand.fall(schritt.quelle));
	const titel = (i: number) => {
		const s = flow!.schritte[i];
		return s.titel || bestand.name(s.quelle);
	};
	const fertig = $derived(!!flow && flow.schritte.every((s) => lauf.erledigt.includes(s.id)));
	/** Neu aufbauen, wenn sich Schritt oder gemeinsame Werte ändern. */
	const schluessel = $derived(`${schritt?.id}|${JSON.stringify(lauf.werte)}`);

	function zu(i: number) {
		lauf.aktiv = i;
		document.querySelector('.inhalt')?.scrollTo({ top: 0, behavior: 'smooth' });
	}
	function erledigt() {
		if (!schritt || !flow) return;
		if (!lauf.erledigt.includes(schritt.id)) lauf.erledigt.push(schritt.id);
		if (aktiv < flow.schritte.length - 1) zu(aktiv + 1);
	}
	async function neuStarten() {
		if (!(await bestaetigen('Flow neu starten?', 'Eingaben, Ergebnisse und Haken dieses Durchlaufs werden geleert.', 'Neu starten', false))) return;
		db.laeufe[id] = leererLauf();
	}
	async function inWerkzeug(url: string, text: string, z: ZustandJson) {
		await kopieren(text);
		if (flow && schritt) merken(schritt.quelle, `${flow.name} · ${titel(aktiv)}`, z, text);
		await oeffnen(url + encodeURIComponent(text));
		melden('[ geöffnet ] der Prompt liegt auch in der Zwischenablage');
	}
</script>

{#if !flow}
	<div class="pg fall">
		<div class="wrap">
			<p class="empty">Diesen Flow gibt es nicht mehr.</p>
			<button type="button" class="crumb" onclick={() => gehe({ art: 'flows' })}>← Flows</button>
		</div>
	</div>
{:else}
	<div class="pg fall ablauf">
		<div class="wrap">
			<button type="button" class="crumb" onclick={() => gehe({ art: 'flows' })}>← Flows</button>
			<header class="gen-head">
				<span class="label">[ flow · {flow.schritte.length} schritte ]</span>
				<div class="titelzeile">
					<h1>{flow.name}</h1>
					<Stern schluessel={`flow:${flow.id}`} name={flow.name} />
				</div>
				<p>{flow.kurz}</p>
				<div class="kopf-acts">
					<button type="button" class="reset" onclick={neuStarten}>[ neu starten ]</button>
					{#if beispiel}
						<button type="button" class="reset" onclick={() => gehe({ art: 'flow', id: flowKopieren(flow).id })}>[ kopieren und anpassen ]</button>
					{:else}
						<button type="button" class="reset" onclick={() => gehe({ art: 'flow', id: flow.id })}>[ bearbeiten ]</button>
					{/if}
				</div>
			</header>

			{#if flow.felder.length}
				<section class="flow-felder" aria-label="Gemeinsame Angaben">
					<p class="label">[ einmal eingeben, gilt für alle schritte ]</p>
					<div class="ff-raster">
						{#each flow.felder as feld (feld.id)}
							<label class="ed-feld">
								<span>{feld.l}</span>
								<input class="field" placeholder={feld.ph} bind:value={() => lauf.werte[feld.id] ?? '', (v) => (lauf.werte[feld.id] = v)} />
							</label>
						{/each}
					</div>
				</section>
			{/if}

			<ol class="stepper" aria-label="Schritte">
				{#each flow.schritte as s, i (s.id)}
					<li>
						<button type="button" aria-current={i === aktiv ? 'step' : undefined} class:ok={lauf.erledigt.includes(s.id)} onclick={() => zu(i)}>
							<span class="nr">
								{#if lauf.erledigt.includes(s.id)}
									<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
								{:else}{i + 1}{/if}
							</span>
							<span class="st">{titel(i)}</span>
						</button>
					</li>
				{/each}
			</ol>

			{#if schritt && fall}
				<div class="schritt-kopf">
					<h2>Schritt {aktiv + 1}: {titel(aktiv)}</h2>
					{#if schritt.notiz}<p class="notiz">{schritt.notiz}</p>{/if}
				</div>
				{#key schluessel}
					<Generator
						{fall}
						start={schrittZustand(flow, schritt.id, fall, lauf)}
						anhang={anhang(flow, aktiv, lauf)}
						onzustand={(z) => (lauf.zustaende[schritt.id] = z)}
						onkopiert={(text, z) => merken(schritt.quelle, `${flow.name} · ${titel(aktiv)}`, z, text)}
					>
						{#snippet oben()}
							{#if schritt.ergebnisEinfuegen && aktiv > 0}
								<section class="bst">
									<div class="bst-h">
										<h2><span class="label">[ ergebnis aus schritt {aktiv} ]</span></h2>
										<span class="opt-n">optional</span>
									</div>
									<textarea
										class="field ergebnis"
										placeholder="Antwort der KI aus dem vorigen Schritt hier einfügen. Leer lassen, dann steht eine Lücke im Prompt."
										bind:value={() => lauf.ergebnisse[schritt.id] ?? '', (v) => (lauf.ergebnisse[schritt.id] = v)}
									></textarea>
								</section>
							{/if}
						{/snippet}
						{#snippet aktionen({ text, zustand: z })}
							<div class="app-acts">
								<button type="button" class="knopf zweit" onclick={() => inWerkzeug('https://chatgpt.com/?q=', text, z())}>In ChatGPT öffnen</button>
								<button type="button" class="knopf zweit" onclick={() => inWerkzeug('https://claude.ai/new?q=', text, z())}>In Claude öffnen</button>
							</div>
							<div class="schritt-weiter">
								<button type="button" class="knopf" onclick={erledigt}>
									{aktiv < flow.schritte.length - 1 ? `Erledigt, weiter zu Schritt ${aktiv + 2}` : 'Erledigt'}
								</button>
							</div>
						{/snippet}
					</Generator>
				{/key}
			{:else if schritt}
				<p class="empty">Die Vorlage dieses Schritts gibt es nicht mehr. Bearbeite den Flow und wähle eine andere.</p>
			{/if}

			{#if fertig}
				<p class="fertig" role="status">Alle Schritte erledigt. Starte den Flow neu, wenn du ihn wieder brauchst.</p>
			{/if}
		</div>
	</div>
{/if}
