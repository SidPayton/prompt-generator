<script lang="ts">
	/**
	 * Flow bauen: Schritte aus Fällen und eigenen Vorlagen, je Schritt eine
	 * Vorbelegung, dazu gemeinsame Felder, die in mehrere Schritte wandern.
	 */
	import { ALLE_KATEGORIEN } from '../katalog/daten';
	import Generator from '../komponenten/Generator.svelte';
	import { bestand } from '../lib/bestand.svelte';
	import { bestaetigen } from '../lib/dialog.svelte';
	import { passendeBausteine, zieleVorschlagen } from '../lib/flows';
	import { neuerFlow } from '../lib/flows-verwalten';
	import { melden } from '../lib/meldung.svelte';
	import { gehe } from '../lib/navi.svelte';
	import { db, jetzt, neueId } from '../lib/speicher.svelte';
	import type { Flow, FlowFeld, Ref } from '../lib/typen';
	import { refSchluessel } from '../lib/typen';
	import { kopie } from '../lib/zustand';

	let { id }: { id: string } = $props();
	// svelte-ignore state_referenced_locally
	const vorhanden = db.flows.find((f) => f.id === id);
	let f: Flow = $state(vorhanden ? kopie(vorhanden) : neuerFlow());
	// svelte-ignore state_referenced_locally
	let stand = $state(vorhanden ? JSON.stringify(vorhanden) : '');
	const geaendert = $derived(JSON.stringify(f) !== stand);
	let fehler: string[] = $state([]);
	let offen: string | undefined = $state();

	const gruppen = $derived([
		{ name: 'Meine Vorlagen', faelle: bestand.eigene },
		...ALLE_KATEGORIEN.map((k) => ({ name: k.name, faelle: bestand.faelle.filter((x) => !x.eigen && x.kat === k.id) })),
	].filter((g) => g.faelle.length));

	const fallVon = (r: Ref) => bestand.fall(r);

	function schrittDazu() {
		const sid = `s${neueId().slice(0, 4)}`;
		f.schritte.push({ id: sid, quelle: { art: 'fall', id: 'recherche' }, zustand: { sel: {}, own: {}, sw: {} }, ergebnisEinfuegen: false });
		offen = sid;
	}
	function quelleWechseln(i: number, schluessel: string) {
		const [art, ...rest] = schluessel.split(':');
		const s = f.schritte[i];
		s.quelle = { art: art as Ref['art'], id: rest.join(':') };
		s.zustand = { sel: {}, own: {}, sw: {} };
		// Ziele, die es im neuen Fall nicht gibt, fallen weg.
		const fall = fallVon(s.quelle);
		for (const feld of f.felder) feld.ziele = feld.ziele.filter((z) => z.schritt !== s.id || fall?.b.some((b) => b.id === z.baustein));
	}
	function schrittWeg(i: number) {
		const sid = f.schritte[i].id;
		f.schritte.splice(i, 1);
		for (const feld of f.felder) feld.ziele = feld.ziele.filter((z) => z.schritt !== sid);
	}
	function verschieben(i: number, nach: number) {
		if (nach < 0 || nach >= f.schritte.length) return;
		const [x] = f.schritte.splice(i, 1);
		f.schritte.splice(nach, 0, x);
	}

	function feldDazu() {
		f.felder.push({ id: `feld-${neueId().slice(0, 4)}`, l: '', ziele: [] });
	}
	function feldName(feld: FlowFeld, l: string) {
		const vorher = feld.l;
		feld.l = l;
		// Solange noch nichts von Hand zugeordnet ist, Ziele nach Namen vorschlagen.
		const auto = zieleVorschlagen({ l: vorher }, f.schritte.map((s) => ({ id: s.id, fall: fallVon(s.quelle) })));
		if (JSON.stringify(feld.ziele) === JSON.stringify(auto))
			feld.ziele = zieleVorschlagen(feld, f.schritte.map((s) => ({ id: s.id, fall: fallVon(s.quelle) })));
	}
	const ziel = (feld: FlowFeld, sid: string) => feld.ziele.find((z) => z.schritt === sid)?.baustein ?? '';
	function zielSetzen(feld: FlowFeld, sid: string, baustein: string) {
		feld.ziele = feld.ziele.filter((z) => z.schritt !== sid);
		if (baustein) feld.ziele.push({ schritt: sid, baustein });
	}

	function speichern() {
		fehler = [];
		if (!f.name.trim()) fehler.push('Der Flow braucht einen Namen.');
		if (!f.schritte.length) fehler.push('Der Flow braucht mindestens einen Schritt.');
		if (f.felder.some((x) => !x.l.trim())) fehler.push('Jedes gemeinsame Feld braucht einen Namen.');
		if (f.schritte.some((s) => !fallVon(s.quelle))) fehler.push('Ein Schritt verweist auf eine gelöschte Vorlage.');
		if (fehler.length) return;
		f.geaendert = jetzt();
		const i = db.flows.findIndex((x) => x.id === f.id);
		if (i >= 0) db.flows[i] = kopie(f);
		else db.flows.unshift(kopie(f));
		stand = JSON.stringify(f);
		melden('[ gespeichert ]');
		if (!vorhanden) gehe({ art: 'flow', id: f.id }, true);
	}
	async function loeschen() {
		if (!(await bestaetigen('Flow löschen?', `„${f.name || 'Ohne Namen'}“ wird gelöscht.`))) return;
		db.flows = db.flows.filter((x) => x.id !== f.id);
		delete db.laeufe[f.id];
		db.favoriten = db.favoriten.filter((x) => x !== `flow:${f.id}`);
		gehe({ art: 'flows' }, true);
	}
</script>

<div class="pg editor">
	<div class="wrap">
		<button type="button" class="crumb" onclick={() => gehe({ art: 'flows' })}>← Flows</button>
		<header class="gen-head">
			<span class="label">[ {vorhanden ? 'flow bearbeiten' : 'neuer flow'} ]</span>
			<h1>{f.name || 'Neuer Flow'}</h1>
		</header>

		<form class="ed flow-ed" onsubmit={(ev) => (ev.preventDefault(), speichern())}>
			<section class="ed-block">
				<h2 class="label">[ grunddaten ]</h2>
				<label class="ed-feld"><span>Name</span><input class="field" bind:value={f.name} placeholder="zum Beispiel Angebot von der Anfrage bis zur Mail" /></label>
				<label class="ed-feld"><span>Kurzbeschreibung</span><input class="field" bind:value={f.kurz} placeholder="Eine Zeile, steht in der Liste" /></label>
			</section>

			<section class="ed-block">
				<div class="ed-kopf">
					<h2 class="label">[ schritte ]</h2>
					<span class="ed-hilfe">Jeder Schritt ist ein Prompt. Unter „Vorbelegen“ klickst du vor, was immer gleich ist.</span>
				</div>
				{#each f.schritte as s, i (s.id)}
					{@const fall = fallVon(s.quelle)}
					<div class="ed-baustein">
						<div class="ed-bkopf">
							<span class="schritt-nr">{i + 1}</span>
							<select class="field ed-titel" value={refSchluessel(s.quelle)} onchange={(ev) => quelleWechseln(i, (ev.target as HTMLSelectElement).value)} aria-label={`Schritt ${i + 1}: Fall`}>
								{#if !fall}<option value={refSchluessel(s.quelle)}>Gelöschte Vorlage</option>{/if}
								{#each gruppen as g (g.name)}
									<optgroup label={g.name}>
										{#each g.faelle as x (x.ref.art + x.id)}<option value={refSchluessel(x.ref)}>{x.name}</option>{/each}
									</optgroup>
								{/each}
							</select>
							<button type="button" class="mini" disabled={i === 0} onclick={() => verschieben(i, i - 1)} aria-label="Nach oben">↑</button>
							<button type="button" class="mini" disabled={i === f.schritte.length - 1} onclick={() => verschieben(i, i + 1)} aria-label="Nach unten">↓</button>
							<button type="button" class="mini weg" onclick={() => schrittWeg(i)} aria-label={`Schritt ${i + 1} entfernen`}>✕</button>
						</div>
						<div class="ed-zwei">
							<label class="ed-feld"><span>Titel im Ablauf</span><input class="field" bind:value={() => s.titel ?? '', (v) => (s.titel = v || undefined)} placeholder={fall?.name} /></label>
							<label class="ed-feld"><span>Hinweis</span><input class="field" bind:value={() => s.notiz ?? '', (v) => (s.notiz = v || undefined)} placeholder="zum Beispiel: im selben Chat weiter" /></label>
						</div>
						{#if i > 0}
							<label class="ed-haken einzeln">
								<input type="checkbox" bind:checked={s.ergebnisEinfuegen} />
								Ergebnis des vorigen Schritts einfügen lassen (für einen neuen Chat oder ein anderes Werkzeug)
							</label>
						{/if}
						{#if fall}
							<details class="vorbelegen" open={offen === s.id}>
								<summary>Vorbelegen</summary>
								<Generator {fall} start={s.zustand} kompakt onzustand={(z) => (s.zustand = z)} />
							</details>
						{/if}
					</div>
				{/each}
				<button type="button" class="knopf zweit" onclick={schrittDazu}>+ Schritt</button>
			</section>

			<section class="ed-block">
				<div class="ed-kopf">
					<h2 class="label">[ gemeinsame felder ]</h2>
					<span class="ed-hilfe">Einmal eingeben, in mehreren Schritten benutzen. Gleichnamige Bausteine werden vorgeschlagen.</span>
				</div>
				{#each f.felder as feld, k (feld.id)}
					<div class="ed-baustein">
						<div class="ed-bkopf">
							<input class="field ed-titel" value={feld.l} oninput={(ev) => feldName(feld, (ev.target as HTMLInputElement).value)} placeholder="Name, zum Beispiel Thema" aria-label="Name des Feldes" />
							<button type="button" class="mini weg" onclick={() => f.felder.splice(k, 1)} aria-label="Feld entfernen">✕</button>
						</div>
						<label class="ed-feld"><span>Hilfetext im leeren Feld</span><input class="field" bind:value={() => feld.ph ?? '', (v) => (feld.ph = v || undefined)} /></label>
						<div class="ziele">
							{#each f.schritte as s, i (s.id)}
								{@const fall = fallVon(s.quelle)}
								{#if fall}
									<label class="ed-feld ziel">
										<span>Schritt {i + 1}: {s.titel || fall.name}</span>
										<select class="field" value={ziel(feld, s.id)} onchange={(ev) => zielSetzen(feld, s.id, (ev.target as HTMLSelectElement).value)}>
											<option value="">nicht benutzen</option>
											{#each passendeBausteine(fall) as b (b.id)}<option value={b.id}>{b.l}</option>{/each}
										</select>
									</label>
								{/if}
							{/each}
						</div>
					</div>
				{/each}
				<button type="button" class="knopf zweit" onclick={feldDazu}>+ Gemeinsames Feld</button>
			</section>

			{#if fehler.length}
				<div class="ed-fehler" role="alert"><b>Noch nicht speicherbar:</b><ul>{#each fehler as x (x)}<li>{x}</li>{/each}</ul></div>
			{/if}
			<div class="ed-leiste">
				<button type="submit" class="knopf">{geaendert ? 'Speichern' : 'Gespeichert'}</button>
				{#if vorhanden}
					<button type="button" class="knopf zweit" disabled={geaendert} onclick={() => gehe({ art: 'ablauf', id: f.id })}>Starten</button>
					<button type="button" class="knopf zweit gefahr" onclick={loeschen}>Löschen</button>
				{/if}
			</div>
		</form>
	</div>
</div>
