<script lang="ts">
	/**
	 * Alle Anwendungsfälle nach Ergebnis sortiert, wie die Übersicht der
	 * Webseite (PgUebersicht.astro): Startpunkte, Kategorien, Pakete, Filter
	 * nach Bereich, Suche. Eigene Vorlagen stehen als eigene Gruppe davor.
	 */
	import { BEREICHE, KATEGORIEN, PAKETE, STARTPUNKTE } from '../katalog/daten';
	import Karte from '../komponenten/Karte.svelte';
	import { bestand } from '../lib/bestand.svelte';
	import type { AppFall } from '../lib/katalog';
	import { gehe } from '../lib/navi.svelte';

	let { kat: start = '' }: { kat?: string } = $props();
	// svelte-ignore state_referenced_locally
	let kat = $state(start);
	let ber = $state('');
	let q = $state('');

	const EIGEN = 'eigen';
	const faelle = $derived(bestand.faelle);
	const anzahl = (id: string) => faelle.filter((f) => (id === EIGEN ? f.eigen : !f.eigen && f.kat === id)).length;
	const passt = (f: AppFall) => (!ber || f.ber.includes(ber)) && (!kat || (kat === EIGEN ? f.eigen : !f.eigen && f.kat === kat));
	const startFaelle = $derived(STARTPUNKTE.map((id) => faelle.find((f) => !f.eigen && f.id === id)!).filter(Boolean));

	const gruppen = $derived([
		...(anzahl(EIGEN) ? [{ id: EIGEN, name: 'Meine Vorlagen', kurz: 'Selbst gebaut oder aus einem Fall kopiert' }] : []),
		...KATEGORIEN,
		...PAKETE,
	]);
	const treffer = $derived.by(() => {
		if (!q.trim()) return [];
		return bestand
			.suche(q)
			.filter((t) => t.art === 'fall' || t.art === 'vorlage')
			.map((t) => faelle.find((f) => f.ref.art === t.art && f.id === t.id)!)
			.filter((f) => f && passt(f));
	});
	const inGruppe = (g: string) => faelle.filter((f) => (g === EIGEN ? f.eigen : !f.eigen && f.kat === g) && passt(f));
	const sichtbar = $derived(gruppen.reduce((n, g) => n + inGruppe(g.id).length, 0));
</script>

<div class="pg pg-uebersicht">
	<div class="wrap">
		<header class="hero kurz">
			<span class="label">[ bibliothek ]</span>
			<h1>Prompts zum <span class="swipe">Zusammenklicken.</span></h1>
			<p class="sub">Wähle, was am Ende rauskommen soll. Klick die Bausteine zusammen. Kopier den fertigen Prompt.</p>
			<div class="search" role="search">
				<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg>
				<input type="search" bind:value={q} placeholder="Suchen, zum Beispiel Beschwerde, Protokoll, Excel" aria-label="Anwendungsfall suchen" autocomplete="off" />
			</div>
		</header>

		<div class="browse">
			<nav class="kats" aria-label="Kategorien">
				<p class="label">[ was soll rauskommen? ]</p>
				<button type="button" class="kat" aria-current={kat === ''} onclick={() => (kat = '')}>Alle<span class="n">{faelle.length}</span></button>
				{#if anzahl(EIGEN)}
					<button type="button" class="kat" aria-current={kat === EIGEN} onclick={() => (kat = EIGEN)}>
						Meine Vorlagen<span class="n">{anzahl(EIGEN)}</span>
					</button>
				{/if}
				{#each KATEGORIEN as k (k.id)}
					<button type="button" class="kat" aria-current={kat === k.id} onclick={() => (kat = k.id)}>
						<span>{k.name}{#if k.profi}<span class="tag">[ profi ]</span>{/if}</span>
						<span class="n">{anzahl(k.id)}</span>
					</button>
				{/each}
				{#if PAKETE.length}<p class="label pk">[ pakete ]</p>{/if}
				{#each PAKETE as k (k.id)}
					<button type="button" class="kat" aria-current={kat === k.id} onclick={() => (kat = k.id)}>{k.name}<span class="n">{anzahl(k.id)}</span></button>
				{/each}
				<button type="button" class="kat neu" onclick={() => gehe({ art: 'vorlage', id: 'neu' })}>+ eigene Vorlage</button>
			</nav>

			<div>
				<div class="filters" role="group" aria-label="Wofür?">
					<span class="label">[ wofür? ]</span>
					{#each BEREICHE as b (b.id)}
						<button class="fchip" type="button" aria-pressed={ber === b.id} onclick={() => (ber = ber === b.id ? '' : b.id)}>{b.name}</button>
					{/each}
				</div>

				{#if q.trim()}
					{#if treffer.length}
						<section class="group">
							<p class="treffer-h" aria-live="polite">{treffer.length} {treffer.length === 1 ? 'Treffer' : 'Treffer'} für „{q.trim()}“</p>
							<div class="cards">{#each treffer as f (f.ref.art + f.id)}<Karte fall={f} />{/each}</div>
						</section>
					{:else}
						<p class="empty">Dazu gibt es noch keinen Anwendungsfall. Versuch ein anderes Wort oder nimm den Filter heraus.</p>
					{/if}
				{:else}
					{#if !kat && !ber}
						<section class="group start">
							<h2>Gute Startpunkte</h2>
							<p>Acht Fälle, die im Büro fast jeder braucht. Alles andere findest du darunter.</p>
							<div class="cards">{#each startFaelle as f (f.id)}<Karte fall={f} />{/each}</div>
						</section>
					{/if}
					{#each gruppen as g (g.id)}
						{@const liste = inGruppe(g.id)}
						{#if liste.length}
							<section class="group">
								<h2>{g.name}</h2>
								<p>{g.kurz}</p>
								<div class="cards">{#each liste as f (f.ref.art + f.id)}<Karte fall={f} />{/each}</div>
							</section>
						{/if}
					{/each}
					{#if !sichtbar}
						<p class="empty">In dieser Auswahl gibt es keinen Anwendungsfall. Nimm den Filter heraus.</p>
					{/if}
				{/if}
			</div>
		</div>
	</div>
</div>
