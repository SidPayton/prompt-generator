<script lang="ts">
	/**
	 * Ein Anwendungsfall zum Zusammenklicken: links die Bausteine, rechts der
	 * fertige Prompt. Gleicher Aufbau und dieselben Klassen wie PgFall.astro auf
	 * der Webseite, damit generator.css unverändert greift.
	 *
	 * Wird auch in Flows (ein Schritt) und als Live-Vorschau im Vorlagen-Editor
	 * benutzt; `kompakt` blendet dann Kopf und Infospalte aus.
	 */
	import type { Snippet } from 'svelte';
	import { DATEN, SCHALTER, STAND, TOOLS } from '../katalog/daten';
	import { offen as offenListe, promptHTML, promptText, wert, type Zustand } from '../katalog/prompt';
	import { FREI } from '../katalog/vorschau';
	import { hatBild, optionVorschau } from '../lib/bilder';
	import { katName, type AppFall } from '../lib/katalog';
	import { kopieren } from '../lib/plattform';
	import { melden } from '../lib/meldung.svelte';
	import { ausJson, zuJson } from '../lib/zustand';
	import type { ZustandJson } from '../lib/typen';
	import Logo from './Logo.svelte';

	interface Props {
		fall: AppFall;
		start?: ZustandJson;
		kompakt?: boolean;
		/** wird an den Prompt angehängt (Flows: Ergebnis des vorigen Schritts) */
		anhang?: string;
		onzustand?: (z: ZustandJson) => void;
		onkopiert?: (text: string, z: ZustandJson) => void;
		/** weitere Knöpfe unter „Prompt kopieren“ */
		aktionen?: Snippet<[{ text: string; zustand: () => ZustandJson; neu: () => void }]>;
		/** zusätzlicher Inhalt über den Bausteinen (Flows: Ergebnisfeld) */
		oben?: Snippet;
	}
	let { fall, start, kompakt = false, anhang = '', onzustand, onkopiert, aktionen, oben }: Props = $props();

	// svelte-ignore state_referenced_locally
	let z: Zustand = $state(ausJson(fall, start));
	let mehrOffen: Record<string, boolean> = $state({});

	const text = $derived(promptText(fall, z, SCHALTER) + (anhang ? `\n\n${anhang}` : ''));
	const fehlt = $derived(offenListe(fall, z));
	const zeilen = $derived(fall.w.t.slice().sort((a, b) => b[1] - a[1]));

	$effect(() => {
		onzustand?.(zuJson(z));
	});

	type B = AppFall['b'][number];
	const an = (b: B, i: number | 'own') => {
		const s = z.sel[b.id];
		return b.t === 'one' ? s === i : b.t === 'multi' ? (s as Set<number | 'own'>).has(i) : false;
	};
	const hinweis = (b: B) => (b.t === 'multi' ? 'mehrere möglich' : b.t === 'one' && !b.pflicht ? 'optional' : '');
	const sichtbar = (b: B) => !!b.o?.some(hatBild);
	/** Optionen hinter „+ n weitere“: gewählte bleiben immer sichtbar. */
	const versteckt = (b: B, i: number) => !!b.zeige && !mehrOffen[b.id] && i >= b.zeige && !an(b, i);
	const versteckte = (b: B) => (b.zeige && b.o && b.o.length > b.zeige ? b.o.filter((_, i) => versteckt(b, i)).length : 0);
	const beispiel = (b: B) => {
		const s = z.sel[b.id];
		return b.t === 'one' && typeof s === 'number' ? b.o?.[s]?.ex : undefined;
	};
	/** Zwischenüberschrift vor Option i, wenn die Gruppe wechselt. */
	const kopf = (b: B, i: number) => {
		const g = b.o?.[i]?.g;
		return g && g !== b.o?.[i - 1]?.g ? g : undefined;
	};

	function waehlen(b: B, i: number | 'own') {
		if (b.t === 'one') z.sel[b.id] = z.sel[b.id] === i && !b.pflicht ? null : i;
		else {
			const s = new Set(z.sel[b.id] as Set<number | 'own'>);
			if (s.has(i)) s.delete(i);
			else s.add(i);
			z.sel[b.id] = s;
		}
		if (i === 'own') queueMicrotask(() => document.getElementById(`own-${b.id}`)?.focus());
	}

	function farbe(b: B, e: Event) {
		const hex = (e.target as HTMLInputElement).value.toUpperCase();
		const bisher = (z.own[b.id] ?? '').trim().replace(/[,\s]+$/, '');
		z.own[b.id] = (bisher ? `${bisher}, ` : '') + hex;
	}

	async function prompt() {
		const ok = await kopieren(text);
		melden(ok ? '[ kopiert ] jetzt im KI-Werkzeug einfügen' : '[ fehler ] bitte von Hand markieren');
		if (ok) onkopiert?.(text, zuJson(z));
	}
	async function weiter(p: string) {
		const ok = await kopieren(p);
		melden(ok ? '[ kopiert ] als nächste Nachricht in denselben Chat' : '[ fehler ] bitte von Hand markieren');
	}
	function neu() {
		z = ausJson(fall, undefined);
		mehrOffen = {};
	}
	let geprueft: Record<number, boolean> = $state({});
</script>

<div class="gen" class:kompakt>
	<div class="bs">
		{@render oben?.()}
		{#each fall.b as b (b.id)}
			{@const vis = sichtbar(b)}
			{@const ex = beispiel(b)}
			{@const leer = !!b.pflicht && !wert(b, z)}
			<section class="bst">
				<div class="bst-h">
					<h2><span class="label">[ {b.l.toLowerCase()} ]</span></h2>
					{#if leer}<span class="req">noch ausfüllen</span>{:else}<span class="opt-n">{hinweis(b)}</span>{/if}
				</div>
				{#if b.t === 'text'}
					<input class="field" aria-label={b.l} placeholder={b.ph} bind:value={() => z.sel[b.id] as string, (v) => (z.sel[b.id] = v)} />
				{:else if b.t === 'area'}
					<textarea class="field" aria-label={b.l} placeholder={b.ph} bind:value={() => z.sel[b.id] as string, (v) => (z.sel[b.id] = v)}></textarea>
				{/if}
				{#if b.o}
					<div class="opts" class:vis role="group" aria-label={b.l}>
						{#each b.o as o, i (i)}
							{@const k = kopf(b, i)}
							{#if k && !versteckt(b, i)}<span class="og">{k}</span>{/if}
							{#if !versteckt(b, i)}
								<button
									type="button"
									class="opt"
									class:v={vis}
									aria-pressed={an(b, i)}
									title={o.p && o.p !== o.t ? o.p.replace(/­/g, '') : undefined}
									onclick={() => waehlen(b, i)}
								>
									{#if vis}
										{@const pv = optionVorschau(o)}
										<span class="pv">
											{#if pv?.bild}
												<img src={pv.bild} alt="" width="240" height="160" loading="lazy" class:ganz={pv.ganz} />
											{:else}
												{@html pv?.html ?? ''}
											{/if}
										</span>
										<span class="t">{o.t}</span>
									{:else}
										{o.t}
									{/if}
								</button>
							{/if}
						{/each}
						{#if b.zeige && b.o.length > b.zeige}
							{@const n = versteckte(b)}
							{#if n > 0 || mehrOffen[b.id]}
								<button
									type="button"
									class="opt more"
									class:v={vis}
									aria-expanded={!!mehrOffen[b.id]}
									onclick={() => (mehrOffen[b.id] = !mehrOffen[b.id])}
								>
									{mehrOffen[b.id] ? '– weniger' : `+ ${n} weitere`}
								</button>
							{/if}
						{/if}
						{#if b.eigen}
							<button type="button" class="opt own" aria-pressed={an(b, 'own')} onclick={() => waehlen(b, 'own')}>
								+ eigener Text
							</button>
						{/if}
					</div>
				{/if}
				{#if b.eigen && an(b, 'own')}
					<input
						id={`own-${b.id}`}
						class="field ownin"
						aria-label={`${b.l}: eigener Text`}
						placeholder={b.eph ?? 'Eigene Angabe'}
						bind:value={z.own[b.id]}
					/>
					{#if b.farbwahl}
						<label class="cpick">
							<input type="color" value="#35688C" onchange={(e) => farbe(b, e)} />
							Farbe auswählen, sie wird als Farbcode eingetragen
						</label>
					{/if}
				{/if}
				{#if ex}
					<p class="ex"><b>So klingt das</b><span>{ex}</span></p>
				{/if}
			</section>
		{/each}
		{#if !fall.ohneSchalter}
			<section class="bst">
				<div class="bst-h"><h2><span class="label">[ für bessere ergebnisse ]</span></h2></div>
				<div class="sws">
					{#each SCHALTER as s (s.id)}
						<button type="button" class="sw" role="switch" aria-checked={!!z.sw[s.id]} onclick={() => (z.sw[s.id] = !z.sw[s.id])}>
							<span class="box"></span>
							<span><b>{s.t}</b><small>{s.p}</small></span>
						</button>
					{/each}
				</div>
			</section>
		{/if}
	</div>

	<aside class="out" aria-label="Dein Prompt">
		<div class="res">
			<span class="label">[ dein prompt ]</span>
			<pre>{@html promptHTML(text)}</pre>
			{#if fehlt.length}
				<p class="hint">
					Noch offen: {fehlt.join(', ')}. Du kannst auch so kopieren und die
					<span class="ph">[markierten Stellen]</span> im Chat ausfüllen.
				</p>
			{/if}
			<div class="acts">
				<button type="button" class="copy" onclick={prompt}>
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"
						><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path></svg
					>Prompt kopieren
				</button>
				<button type="button" class="reset" onclick={neu}>[ neu beginnen ]</button>
			</div>
			{@render aktionen?.({ text, zustand: () => zuJson(z), neu })}
		</div>

		{#if !kompakt}
			<div class="next">
				{#if fall.weiter.length}
					<div>
						<h2 class="label">[ danach weiter ]</h2>
						<p class="sub">Kopieren und als nächste Nachricht in denselben Chat einfügen.</p>
						<div class="weiter">
							{#each fall.weiter as [t, p], i (i)}
								<button type="button" class="wb" onclick={() => weiter(p)}>
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"
										><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg
									>
									<span><b>{t}</b><small>{p}</small></span>
								</button>
							{/each}
						</div>
					</div>
				{/if}
				{#if fall.pruef.length}
					<div>
						<h2 class="label">[ vor dem weitergeben prüfen ]</h2>
						<ul class="pruef">
							{#each fall.pruef as t, i (i)}
								<li>
									<button type="button" class="pb" aria-pressed={!!geprueft[i]} onclick={() => (geprueft[i] = !geprueft[i])}>
										<span class="bx">
											<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
												><path d="M5 12.5l4.5 4.5L19 7.5" /></svg
											>
										</span>
										<span>{t}</span>
									</button>
								</li>
							{/each}
						</ul>
					</div>
				{/if}
			</div>

			<div class="info">
				<div>
					<h2 class="label">[ welches werkzeug? ]</h2>
					<table class="tt">
						<thead><tr><th>Werkzeug</th><th>Eignung</th><th>Kostenlos?</th></tr></thead>
						<tbody>
							{#each zeilen as [id, eignung, frei, notiz] (id)}
								<tr class:nope={!eignung}>
									<td><span class="tool"><Logo {id} />{TOOLS[id].n}</span></td>
									<td>
										{#if eignung}
											<span class="dots" role="img" aria-label={`Eignung ${eignung} von 3`}>
												{#each [1, 2, 3] as i (i)}<i class:on={i <= eignung}></i>{/each}
											</span>
										{:else}
											<span class="kann">kann es nicht</span>
										{/if}
									</td>
									<td>
										{#if eignung}
											<span class={`frei f${frei}`}>
												<svg viewBox="0 0 18 18" role="img" aria-label={`kostenlos: ${FREI[frei][0]}`}>{@html FREI[frei][1]}</svg>
												{notiz || FREI[frei][0]}
											</span>
										{:else}
											<small>{notiz}</small>
										{/if}
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				{#if fall.tipp}
					<div class="tipp"><h2 class="label">[ so holst du mehr raus ]</h2><p>{fall.tipp}</p></div>
				{/if}
				{#if fall.w.hinweis}
					<div><h2 class="label">[ gut zu wissen ]</h2><p>{fall.w.hinweis}</p></div>
				{/if}
				<div class="daten {fall.d}"><h2 class="label">[ deine daten ]</h2><p>{DATEN[fall.d].t}</p></div>
				<p class="stand">{fall.eigen ? `Eigene Vorlage · Kategorie ${katName(fall.kat)}` : STAND}</p>
			</div>
		{/if}
	</aside>
</div>
