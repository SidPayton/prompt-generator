<script lang="ts">
	/**
	 * Eigene Vorlage bauen: links das Formular, rechts der fertige Generator als
	 * Live-Vorschau. Gearbeitet wird an einem Entwurf; erst „Speichern“ prüft
	 * ihn (zod) und übernimmt ihn in die Daten.
	 */
	import { KATEGORIEN, PAKETE } from '../katalog/daten';
	import Generator from '../komponenten/Generator.svelte';
	import { bestaetigen } from '../lib/dialog.svelte';
	import { vorlageZuFall, WERKZEUG_VORGABEN } from '../lib/katalog';
	import { melden } from '../lib/meldung.svelte';
	import { gehe } from '../lib/navi.svelte';
	import { db, jetzt } from '../lib/speicher.svelte';
	import type { BausteinRoh, EigeneVorlage, OptionRoh } from '../lib/typen';
	import { BEISPIELBILDER, bildVerkleinern, optionVorschau } from '../lib/bilder';
	import { bausteinId, neueVorlage, pruefen } from '../lib/vorlagen';
	import { kopie } from '../lib/zustand';

	let { id }: { id: string } = $props();
	// svelte-ignore state_referenced_locally
	const vorhanden = db.vorlagen.find((v) => v.id === id);
	let e: EigeneVorlage = $state(vorhanden ? kopie(vorhanden) : neueVorlage());
	let fehler: string[] = $state([]);
	// svelte-ignore state_referenced_locally
	let stand = $state(vorhanden ? JSON.stringify(vorhanden) : '');
	const geaendert = $derived(JSON.stringify(e) !== stand);

	const KATS = [...KATEGORIEN, ...PAKETE];
	let eigeneKat = $state(!KATS.some((k) => k.id === e.kat));
	const ARTEN: [BausteinRoh['t'], string][] = [
		['one', 'eine Wahl'],
		['multi', 'mehrere Wahlen'],
		['text', 'kurzer Text'],
		['area', 'langer Text'],
	];

	const vorschau = $derived(vorlageZuFall(e));
	const vorschauSchluessel = $derived(JSON.stringify(e.b) + e.start + e.ende + e.ohneSchalter + e.werkzeug + e.d);

	function speichern() {
		e.geaendert = jetzt();
		fehler = pruefen(e);
		if (fehler.length) return;
		const i = db.vorlagen.findIndex((v) => v.id === e.id);
		if (i >= 0) db.vorlagen[i] = kopie(e);
		else db.vorlagen.unshift(kopie(e));
		stand = JSON.stringify(e);
		melden('[ gespeichert ] die Vorlage steht in der Bibliothek');
		if (!vorhanden) gehe({ art: 'vorlage', id: e.id }, true);
	}
	async function loeschen() {
		if (!(await bestaetigen('Vorlage löschen?', `„${e.name || 'Ohne Namen'}“ wird gelöscht. Gespeicherte Prompts daraus lassen sich danach nicht mehr öffnen.`))) return;
		db.vorlagen = db.vorlagen.filter((v) => v.id !== e.id);
		db.favoriten = db.favoriten.filter((f) => f !== `vorlage:${e.id}`);
		gehe({ art: 'vorlagen' }, true);
	}

	/* ---------- Bilder an Optionen ---------- */
	let bildFuer: OptionRoh | undefined = $state();
	let bildFehler = $state('');
	let beispieleOffen = $state(false);
	function bildPanel(o: OptionRoh) {
		bildFehler = '';
		beispieleOffen = false;
		bildFuer = bildFuer === o ? undefined : o;
	}
	async function bildHochladen(o: OptionRoh, ev: Event) {
		const feld = ev.target as HTMLInputElement;
		const datei = feld.files?.[0];
		feld.value = '';
		if (!datei) return;
		bildFehler = '';
		try {
			o.bild = await bildVerkleinern(datei);
			delete o.v;
			bildFuer = undefined;
		} catch (err) {
			bildFehler = err instanceof Error ? err.message : String(err);
		}
	}
	function beispielWaehlen(o: OptionRoh, v: string) {
		o.v = v;
		delete o.bild;
		bildFuer = undefined;
	}
	function bildWeg(o: OptionRoh) {
		delete o.v;
		delete o.bild;
		bildFuer = undefined;
	}

	/* ---------- Bausteine ---------- */
	function bausteinDazu() {
		const l = 'Neuer Baustein';
		e.b.push({ id: bausteinId(l, e.b.map((b) => b.id)), l, t: 'one', satz: `${l}: {}.`, eigen: true, o: [{ t: 'Option 1' }, { t: 'Option 2' }] });
	}
	function artWechseln(b: BausteinRoh, t: BausteinRoh['t']) {
		const auswahl = t === 'one' || t === 'multi';
		b.t = t;
		if (auswahl && !b.o?.length) b.o = [{ t: 'Option 1' }, { t: 'Option 2' }];
		if (!auswahl) {
			delete b.o;
			delete b.def;
			delete b.zeige;
			delete b.eigen;
		} else delete b.def;
	}
	function verschieben<T>(liste: T[], i: number, nach: number) {
		if (nach < 0 || nach >= liste.length) return;
		const [x] = liste.splice(i, 1);
		liste.splice(nach, 0, x);
	}
	/** Überschrift ändern: ID und Satz ziehen mit, solange sie noch Standard sind. */
	function ueberschrift(b: BausteinRoh, neu: string) {
		const alteId = bausteinId(b.l, []);
		if (b.satz === `${b.l}: {}.`) b.satz = `${neu}: {}.`;
		if (b.id === alteId || b.id.startsWith('neuer-baustein')) b.id = bausteinId(neu, e.b.filter((x) => x !== b).map((x) => x.id));
		b.l = neu;
	}

	/* ---------- Ziehen und Ablegen ---------- */
	let ziehe: number | undefined = $state();
	let ueber: number | undefined = $state();
	function ablegen(i: number) {
		if (ziehe !== undefined && ziehe !== i) verschieben(e.b, ziehe, i);
		ziehe = ueber = undefined;
	}

	const zeilen = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
</script>

<div class="pg editor">
	<div class="wrap breit">
		<button type="button" class="crumb" onclick={() => gehe({ art: 'vorlagen' })}>← Meine Vorlagen</button>
		<header class="gen-head">
			<span class="label">[ {vorhanden ? 'vorlage bearbeiten' : 'neue vorlage'} ]</span>
			<h1>{e.name || 'Neue Vorlage'}</h1>
			{#if e.basis}<p>Kopiert aus einem eingebauten Fall. Das Original bleibt unverändert.</p>{/if}
		</header>

		<div class="ed-raster">
			<form class="ed" onsubmit={(ev) => (ev.preventDefault(), speichern())}>
				<section class="ed-block">
					<h2 class="label">[ grunddaten ]</h2>
					<label class="ed-feld"><span>Name</span><input class="field" bind:value={e.name} placeholder="zum Beispiel Angebot für Wartungsverträge" required /></label>
					<label class="ed-feld"><span>Kurzbeschreibung</span><input class="field" bind:value={e.kurz} placeholder="Eine Zeile, steht auf der Karte" /></label>
					<div class="ed-zwei">
						<label class="ed-feld">
							<span>Kategorie</span>
							<select
								class="field"
								value={eigeneKat ? '__eigen' : e.kat}
								onchange={(ev) => {
									const v = (ev.target as HTMLSelectElement).value;
									eigeneKat = v === '__eigen';
									e.kat = eigeneKat ? '' : v;
								}}
							>
								{#each KATS as k (k.id)}<option value={k.id}>{k.name}</option>{/each}
								<option value="__eigen">Eigene Kategorie …</option>
							</select>
						</label>
						{#if eigeneKat}
							<label class="ed-feld"><span>Name der Kategorie</span><input class="field" bind:value={e.kat} placeholder="zum Beispiel Kundenservice" /></label>
						{/if}
					</div>
					<label class="ed-feld">
						<span>Starttext</span>
						<textarea class="field" bind:value={e.start} rows="2" placeholder="Der erste Satz des Prompts, zum Beispiel: Schreibe ein Angebot."></textarea>
					</label>
				</section>

				<section class="ed-block">
					<div class="ed-kopf">
						<h2 class="label">[ bausteine ]</h2>
						<span class="ed-hilfe">Ziehen zum Sortieren. Im Satz steht <code>{'{}'}</code> für die Auswahl.</span>
					</div>
					{#each e.b as b, i (b)}
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<div
							class="ed-baustein"
							class:ueber={ueber === i && ziehe !== i}
							ondragover={(ev) => (ev.preventDefault(), (ueber = i))}
							ondrop={(ev) => (ev.preventDefault(), ablegen(i))}
						>
							<div class="ed-bkopf">
								<span
									class="griff"
									draggable="true"
									role="button"
									tabindex="-1"
									aria-label="Ziehen zum Verschieben"
									ondragstart={() => (ziehe = i)}
									ondragend={() => (ziehe = ueber = undefined)}>⋮⋮</span
								>
								<input class="field ed-titel" value={b.l} oninput={(ev) => ueberschrift(b, (ev.target as HTMLInputElement).value)} aria-label="Überschrift" />
								<button type="button" class="mini" disabled={i === 0} onclick={() => verschieben(e.b, i, i - 1)} aria-label="Nach oben">↑</button>
								<button type="button" class="mini" disabled={i === e.b.length - 1} onclick={() => verschieben(e.b, i, i + 1)} aria-label="Nach unten">↓</button>
								<button type="button" class="mini weg" onclick={() => e.b.splice(i, 1)} aria-label={`Baustein ${b.l} entfernen`}>✕</button>
							</div>
							<div class="ed-reihe">
								<label class="ed-feld">
									<span>Art</span>
									<select class="field" value={b.t} onchange={(ev) => artWechseln(b, (ev.target as HTMLSelectElement).value as BausteinRoh['t'])}>
										{#each ARTEN as [t, n] (t)}<option value={t}>{n}</option>{/each}
									</select>
								</label>
								<label class="ed-feld"><span>Satz im Prompt</span><input class="field mono" bind:value={b.satz} /></label>
							</div>
							<div class="ed-haken">
								<label><input type="checkbox" bind:checked={() => !!b.pflicht, (v) => (b.pflicht = v || undefined)} /> muss ausgefüllt werden</label>
								{#if b.o}
									<label><input type="checkbox" bind:checked={() => b.eigen !== false, (v) => (b.eigen = v)} /> eigener Text erlaubt</label>
									{#if b.t === 'one'}
										<label><input type="checkbox" bind:checked={() => b.def === null, (v) => (b.def = v ? null : undefined)} /> nichts vorwählen</label>
									{/if}
								{/if}
							</div>
							{#if b.o}
								<div class="ed-optionen">
									{#each b.o as o, j (o)}
										{@const pv = optionVorschau(o)}
										<div class="ed-option">
											<button
												type="button"
												class="ed-bild"
												class:leer={!pv}
												aria-expanded={bildFuer === o}
												aria-label={pv ? `Bild von Option ${o.t} ändern` : `Bild zu Option ${o.t} hinzufügen`}
												title={pv ? 'Bild ändern' : 'Bild hinzufügen'}
												onclick={() => bildPanel(o)}
											>
												{#if pv?.bild}<img src={pv.bild} alt="" />
												{:else if pv?.html}<span class="pv">{@html pv.html}</span>
												{:else}<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><circle cx="9" cy="10" r="1.6"></circle><path d="m4 18 5-5 4 4 3-3 4 4"></path></svg>{/if}
											</button>
											<input class="field" bind:value={o.t} placeholder="Anzeige" aria-label={`Option ${j + 1}`} />
											<input class="field" bind:value={() => o.p ?? '', (v) => (o.p = v || undefined)} placeholder="Text im Prompt, wenn anders" aria-label={`Option ${j + 1}: Text im Prompt`} />
											<button type="button" class="mini" disabled={j === 0} onclick={() => verschieben(b.o!, j, j - 1)} aria-label="Nach oben">↑</button>
											<button type="button" class="mini weg" disabled={b.o.length < 2} onclick={() => b.o!.splice(j, 1)} aria-label={`Option ${o.t} entfernen`}>✕</button>
										</div>
										{#if bildFuer === o}
											<div class="ed-bildwahl">
												<div class="ed-bildwahl-kopf">
													<label class="knopf klein">
														Eigenes Bild wählen …
														<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onchange={(ev) => bildHochladen(o, ev)} />
													</label>
													<button type="button" class="knopf zweit klein" aria-expanded={beispieleOffen} onclick={() => (beispieleOffen = !beispieleOffen)}>
														{beispieleOffen ? 'Beispielbilder ausblenden' : 'Aus den Beispielbildern'}
													</button>
													{#if pv}<button type="button" class="knopf zweit klein gefahr" onclick={() => bildWeg(o)}>Bild entfernen</button>{/if}
												</div>
												<p class="klein">Das Bild wird auf 240 × 160 Pixel verkleinert und in der Vorlage gespeichert. Es reist beim Teilen als Datei mit.</p>
												{#if bildFehler}<p class="fehlerzeile-klein" role="alert">{bildFehler}</p>{/if}
												{#if beispieleOffen}
													<div class="ed-beispiele" role="group" aria-label="Beispielbilder">
														{#each BEISPIELBILDER as bb (bb.v)}
															<button type="button" aria-pressed={o.v === bb.v} aria-label={`Beispielbild ${bb.v}`} onclick={() => beispielWaehlen(o, bb.v)}>
																<img src={bb.url} alt="" loading="lazy" />
															</button>
														{/each}
													</div>
												{/if}
											</div>
										{/if}
									{/each}
									<button type="button" class="knopf zweit klein" onclick={() => b.o!.push({ t: `Option ${b.o!.length + 1}` })}>+ Option</button>
								</div>
							{:else}
								<label class="ed-feld"><span>Hilfetext im leeren Feld</span><input class="field" bind:value={() => b.ph ?? '', (v) => (b.ph = v || undefined)} /></label>
							{/if}
						</div>
					{/each}
					<button type="button" class="knopf zweit" onclick={bausteinDazu}>+ Baustein</button>
				</section>

				<section class="ed-block">
					<h2 class="label">[ abschluss ]</h2>
					<label class="ed-feld">
						<span>Endtext (optional)</span>
						<textarea class="field" bind:value={() => e.ende ?? '', (v) => (e.ende = v || undefined)} rows="2" placeholder="Steht am Ende jedes Prompts"></textarea>
					</label>
					<label class="ed-haken einzeln">
						<input type="checkbox" bind:checked={() => !e.ohneSchalter, (v) => (e.ohneSchalter = v ? undefined : true)} />
						Schalter „Erst Rückfragen“, „Nur aus meinen Unterlagen“, „Platzhalter lassen“ anbieten
					</label>
				</section>

				<section class="ed-block">
					<h2 class="label">[ hinweise ]</h2>
					<div class="ed-zwei">
						<label class="ed-feld">
							<span>Welches Werkzeug passt</span>
							<select class="field" bind:value={e.werkzeug}>
								{#each WERKZEUG_VORGABEN as w (w.id)}<option value={w.id}>{w.name}</option>{/each}
							</select>
						</label>
						<label class="ed-feld">
							<span>Daten</span>
							<select class="field" bind:value={e.d}>
								<option value="frei">ohne vertrauliche Inhalte</option>
								<option value="business">mit Kunden- oder Projektdaten</option>
							</select>
						</label>
					</div>
					<label class="ed-feld"><span>Tipp (optional)</span><textarea class="field" bind:value={() => e.tipp ?? '', (v) => (e.tipp = v || undefined)} rows="2"></textarea></label>
					<label class="ed-feld">
						<span>Vor dem Weitergeben prüfen, ein Punkt je Zeile</span>
						<textarea class="field" value={e.pruef.join('\n')} oninput={(ev) => (e.pruef = zeilen((ev.target as HTMLTextAreaElement).value))} rows="3"></textarea>
					</label>
					<div class="ed-feld">
						<span>Danach weiter: Folge-Prompts</span>
						{#each e.weiter as w, j (w)}
							<div class="ed-option">
								<input class="field" bind:value={w[0]} placeholder="Titel, zum Beispiel Kürzer" aria-label={`Folge-Prompt ${j + 1}: Titel`} />
								<input class="field" bind:value={w[1]} placeholder="Text, zum Beispiel Kürz das auf die Hälfte." aria-label={`Folge-Prompt ${j + 1}: Text`} />
								<button type="button" class="mini weg" onclick={() => e.weiter.splice(j, 1)} aria-label="Folge-Prompt entfernen">✕</button>
							</div>
						{/each}
						<button type="button" class="knopf zweit klein" onclick={() => e.weiter.push(['', ''])}>+ Folge-Prompt</button>
					</div>
					<label class="ed-feld"><span>Suchwörter (optional)</span><input class="field" bind:value={() => e.such ?? '', (v) => (e.such = v || undefined)} placeholder="Wörter, unter denen man die Vorlage finden soll" /></label>
				</section>

				{#if fehler.length}
					<div class="ed-fehler" role="alert">
						<b>Noch nicht speicherbar:</b>
						<ul>{#each fehler as f (f)}<li>{f}</li>{/each}</ul>
					</div>
				{/if}
				<div class="ed-leiste">
					<button type="submit" class="knopf">{geaendert ? 'Speichern' : 'Gespeichert'}</button>
					{#if vorhanden}
						<button type="button" class="knopf zweit" onclick={() => gehe({ art: 'generator', ref: { art: 'vorlage', id: e.id } })}>Benutzen</button>
						<button type="button" class="knopf zweit gefahr" onclick={loeschen}>Löschen</button>
					{/if}
				</div>
			</form>

			<aside class="ed-vorschau" aria-label="Vorschau">
				<p class="label">[ so sieht es aus ]</p>
				{#key vorschauSchluessel}
					<Generator fall={vorschau} kompakt />
				{/key}
			</aside>
		</div>
	</div>
</div>
