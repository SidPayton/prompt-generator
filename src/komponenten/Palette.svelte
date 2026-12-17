<script lang="ts">
	/**
	 * Suche über alles (⌘K / Strg+K): Fälle, eigene Vorlagen, gespeicherte
	 * Prompts, Flows. Ohne Eingabe zeigt sie Favoriten und zuletzt Benutztes.
	 */
	import { bestand } from '../lib/bestand.svelte';
	import { oeffneSchluessel } from '../lib/oeffnen';
	import { db } from '../lib/speicher.svelte';
	import type { Treffer } from '../lib/suche';
	import { refSchluessel } from '../lib/typen';
	import { katName } from '../lib/katalog';

	interface Props {
		onclose: () => void;
		/** Schnellfenster: eigener Rahmen, Auswahl geht ans Hauptfenster */
		schnell?: boolean;
		/** statt selbst zu öffnen; `mod` = mit ⌘ bzw. Strg gedrückt */
		onwahl?: (t: Treffer, mod: boolean) => void;
	}
	let { onclose, schnell = false, onwahl }: Props = $props();
	let q = $state('');
	let aktiv = $state(0);
	let feld: HTMLInputElement | undefined = $state();

	const mac = /Mac/.test(navigator.platform);
	const ART: Record<Treffer['art'], string> = { fall: 'Fall', vorlage: 'Vorlage', prompt: 'Prompt', flow: 'Flow' };

	/** Ohne Suche: Favoriten, gespeicherte Prompts, zuletzt Kopiertes (ohne Doppelte). */
	const vorschlag = $derived.by((): Treffer[] => {
		const raus: Treffer[] = [];
		const schon = new Set<string>();
		const dazu = (t: Treffer | undefined) => {
			if (t && !schon.has(t.schluessel)) {
				schon.add(t.schluessel);
				raus.push(t);
			}
		};
		for (const s of db.favoriten) dazu(eintrag(s));
		for (const p of db.prompts.slice(0, 5)) dazu(eintrag(`prompt:${p.id}`));
		for (const v of db.verlauf) dazu(eintrag(refSchluessel(v.quelle)));
		return raus.slice(0, 12);
	});
	function eintrag(s: string): Treffer | undefined {
		const [art, ...rest] = s.split(':');
		const id = rest.join(':');
		if (art === 'fall' || art === 'vorlage') {
			const f = bestand.fall({ art, id });
			return f && { schluessel: s, art, id, titel: f.name, kurz: f.kurz, kat: katName(f.kat) };
		}
		if (art === 'prompt') {
			const p = db.prompts.find((x) => x.id === id);
			return p && { schluessel: s, art, id, titel: p.name, kurz: bestand.name(p.quelle), kat: 'Meine Prompts' };
		}
		const f = bestand.flow(id);
		return f && { schluessel: s, art: 'flow', id, titel: f.name, kurz: f.kurz, kat: 'Flow' };
	}

	const liste = $derived(q.trim() ? bestand.suche(q).slice(0, 30) : vorschlag);
	$effect(() => {
		q;
		aktiv = 0;
	});
	$effect(() => feld?.focus());

	function waehlen(t: Treffer | undefined, mod = false) {
		if (!t) return;
		if (onwahl) return onwahl(t, mod);
		onclose();
		oeffneSchluessel(t.schluessel);
	}
	/** Von außen: Feld leeren und fokussieren (Schnellfenster wird wieder gezeigt). */
	export function neu() {
		q = '';
		aktiv = 0;
		feld?.focus();
	}
	function taste(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			aktiv = Math.min(aktiv + 1, liste.length - 1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			aktiv = Math.max(aktiv - 1, 0);
		} else if (e.key === 'Enter') {
			e.preventDefault();
			waehlen(liste[aktiv], e.metaKey || e.ctrlKey);
		} else if (e.key === 'Escape') {
			e.preventDefault();
			onclose();
		}
	}
	$effect(() => {
		document.getElementById(`pal-${aktiv}`)?.scrollIntoView({ block: 'nearest' });
	});
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="pal-grund" class:schnell onclick={onclose}>
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="pal" role="dialog" aria-modal="true" aria-label="Suchen" tabindex="-1" onclick={(e) => e.stopPropagation()}>
		<div class="pal-feld">
			<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg>
			<input
				bind:this={feld}
				bind:value={q}
				onkeydown={taste}
				placeholder="Fall, Vorlage, Prompt oder Flow suchen"
				aria-label="Suchen"
				role="combobox"
				aria-expanded="true"
				aria-controls="pal-liste"
				aria-activedescendant={liste.length ? `pal-${aktiv}` : undefined}
				autocomplete="off"
				spellcheck="false"
			/>
			<kbd>esc</kbd>
		</div>
		{#if !q.trim()}<p class="label pal-kopf">[ favoriten, gespeichert, zuletzt benutzt ]</p>{/if}
		<ul id="pal-liste" role="listbox" aria-label="Treffer">
			{#each liste as t, i (t.schluessel)}
				<li id={`pal-${i}`} role="option" aria-selected={i === aktiv}>
					<button type="button" tabindex="-1" onmouseenter={() => (aktiv = i)} onclick={() => waehlen(t)}>
						<span class="pal-art">{ART[t.art]}</span>
						<span class="pal-t"><b>{t.titel}</b><small>{t.kurz}</small></span>
						<span class="pal-kat">{t.kat}</span>
					</button>
				</li>
			{:else}
				<li class="pal-leer">
					{q.trim() ? 'Nichts gefunden. Versuch ein anderes Wort.' : 'Noch nichts benutzt. Tipp einfach los, zum Beispiel „Protokoll“.'}
				</li>
			{/each}
		</ul>
		<p class="pal-fuss">
			<kbd>↑</kbd><kbd>↓</kbd> wählen · <kbd>↵</kbd> öffnen
			{#if schnell}· <kbd>{mac ? '⌘' : 'Strg'}</kbd><kbd>↵</kbd> gespeicherten Prompt kopieren{/if}
		</p>
	</div>
</div>
