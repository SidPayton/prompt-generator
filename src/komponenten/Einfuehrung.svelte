<script lang="ts">
	/**
	 * Einführung beim ersten Start als Führung durch die echte App. Jeder Schritt
	 * öffnet die passende Ansicht und hebt einen Bereich hervor. Alles andere
	 * liegt unscharf und abgedunkelt dahinter, damit der Blick dorthin geht.
	 *
	 * Damit man den Weg versteht, zeigt die Führung zweierlei:
	 * - Wo man ist: Der aktive Eintrag der Seitenleiste bleibt scharf und trägt
	 *   „du bist hier“. Die Karte nennt den Pfad, etwa Bibliothek › E-Mail schreiben.
	 * - Wie man hinkommt: Wechselt die Ansicht, hebt die Führung erst das Element
	 *   hervor, das dorthin führt. Man klickt es selbst, oder „Weiter“ zeigt den
	 *   Klick mit einem Zeiger vor.
	 *
	 * Die Löcher in der unscharfen Ebene sind ein clip-path mit evenodd.
	 * Erscheint, bis jemand sie beendet oder überspringt (db.einstellungen.einfuehrung).
	 * Unter Einstellungen lässt sie sich wieder starten.
	 */
	import { onMount, tick } from 'svelte';
	import { gehe, navi, type Ansicht } from '../lib/navi.svelte';
	import { istApp } from '../lib/plattform';
	import { db } from '../lib/speicher.svelte';
	import WerkflowLogo from './WerkflowLogo.svelte';

	const mac = /Mac/.test(navigator.platform);
	const suche = mac ? '⌘K' : 'Strg+K';
	/** Das eingestellte globale Kürzel lesbar, etwa „⌥⌘P“ oder „Strg+Alt+P“. */
	const global = $derived.by(() => {
		const wort: Record<string, [string, string]> = {
			CommandOrControl: ['⌘', 'Strg'],
			Alt: ['⌥', 'Alt'],
			Shift: ['⇧', 'Umschalt'],
			Space: ['Leertaste', 'Leertaste'],
		};
		const t = db.einstellungen.kuerzel.split('+').map((x) => wort[x]?.[mac ? 0 : 1] ?? x);
		if (!mac) return t.join('+');
		const taste = t.pop()!;
		return t.reverse().join('') + taste;
	});

	type Schritt = {
		/** Ansicht, die für den Schritt offen sein muss */
		ansicht: Ansicht;
		/** Bereich, der hervorgehoben wird; ohne Ziel steht die Karte in der Mitte */
		ziel?: string;
		/** alle passenden Elemente zusammen hervorheben, nicht nur das erste */
		alle?: boolean;
		/** Klicks im hervorgehobenen Bereich erlaubt */
		probieren?: boolean;
		/** Dieser Schritt ist ein Weg: „Weiter“ klickt dieses Element mit sichtbarem Zeiger */
		klick?: string;
		/** Ist diese Ansicht erreicht, geht es von selbst zum nächsten Schritt */
		angekommen?: (a: Ansicht) => boolean;
		/** Pfad zur aktuellen Stelle, für die Zeile „Du bist hier“ */
		weg?: string[];
		/** Marke „du bist hier“ an der Seitenleiste zeigen */
		hier?: boolean;
		/** Nur in der Desktop-App zeigen */
		nurApp?: boolean;
		/** Zusätzliche Skizze in der Karte */
		bild?: 'schnell';
		titel: string;
		text: string;
	};

	const BIB: Ansicht = { art: 'bibliothek' };
	const MAIL: Ansicht = { art: 'generator', ref: { art: 'fall', id: 'mail' } };
	const KARTE_MAIL = '.pg-uebersicht .group.start .cards > :first-child';
	const W_BIB = ['Bibliothek'];
	const W_MAIL = ['Bibliothek', 'Texte schreiben', 'E-Mail schreiben'];
	const VORL: Ansicht = { art: 'vorlagen' };
	const NEU: Ansicht = { art: 'vorlage', id: 'neu' };
	const EINST: Ansicht = { art: 'einstellungen' };
	const W_VORL = ['Meine Vorlagen'];
	const W_NEU = ['Meine Vorlagen', 'Neue Vorlage'];

	/** Tasten des globalen Kürzels einzeln, für die Tastenkappen in der Skizze */
	const kappen = $derived(global.split(mac ? /(?<=[⌘⌥⇧⌃])/ : '+'));

	const SCHRITTE: Schritt[] = $derived(([
		{
			ansicht: BIB,
			titel: 'Prompts zum Zusammenklicken.',
			text: 'Der Prompt-Generator schreibt mit dir gute Prompts für ChatGPT, Claude und andere KI. In einer Minute zeige ich dir, wo was ist und wie du hinkommst.',
		},
		{
			ansicht: BIB,
			ziel: '.leiste',
			weg: W_BIB,
			titel: 'Links ist dein Wegweiser.',
			text: 'Hier wechselst du zwischen der Bibliothek, deinen Favoriten und allem, was du selbst anlegst. Der gelbe Strich zeigt immer, wo du gerade bist. Jetzt ist das die Bibliothek.',
		},
		{
			ansicht: BIB,
			ziel: '.pg-uebersicht .kats',
			weg: W_BIB,
			hier: true,
			titel: 'Sortiert nach dem Ergebnis.',
			text: 'In der Bibliothek stehen rund 50 Anwendungsfälle, geordnet danach, was am Ende rauskommen soll: Texte, Präsentationen, Bilder, Tabellen und mehr.',
		},
		{
			ansicht: BIB,
			ziel: '.pg-uebersicht .group.start',
			weg: W_BIB,
			hier: true,
			titel: 'Gute Startpunkte.',
			text: 'Acht Fälle, die im Büro fast jeder braucht. Mit dem Stern auf einer Karte merkst du dir einen Fall. Du findest ihn dann links unter Favoriten.',
		},
		{
			ansicht: BIB,
			ziel: '[data-tour="suche"]',
			weg: W_BIB,
			hier: true,
			titel: 'Suchen geht von überall.',
			text: `Die Suche steht immer oben links, egal wo du bist. Oder du drückst ${suche}. Sie findet Fälle, Vorlagen und gespeicherte Prompts.`,
		},
		{
			ansicht: BIB,
			ziel: KARTE_MAIL,
			probieren: true,
			klick: `${KARTE_MAIL} .case`,
			angekommen: (a) => a.art === 'generator',
			weg: W_BIB,
			hier: true,
			titel: 'So öffnest du einen Fall.',
			text: 'Ein Klick auf eine Karte öffnet den Generator. Klick selbst auf „E-Mail schreiben“, oder ich zeige es dir.',
		},
		{
			ansicht: MAIL,
			ziel: '.pg.fall .bst',
			probieren: true,
			weg: W_MAIL,
			hier: true,
			titel: 'Bausteine wählen.',
			text: 'Du bist jetzt im Generator. Jeder Fall fragt nach den wichtigen Angaben. Probier es aus und klick eine Option an. Passt keine, schreibst du über „+ eigener Text“ selbst etwas.',
		},
		{
			ansicht: MAIL,
			ziel: '.pg.fall .out .res',
			probieren: true,
			weg: W_MAIL,
			hier: true,
			titel: 'Der Prompt entsteht live.',
			text: 'Rechts siehst du sofort, was rauskommt. Kopier ihn oder öffne ihn direkt in ChatGPT oder Claude. Mit „Speichern“ findest du ihn später links unter Meine Prompts.',
		},
		{
			ansicht: MAIL,
			ziel: '.pg.fall .out .info > div',
			weg: W_MAIL,
			hier: true,
			titel: 'Welches Werkzeug passt?',
			text: 'Weiter unten steht zu jedem Fall, welche KI sich eignet und was davon kostenlos geht.',
		},
		{
			ansicht: MAIL,
			ziel: '.pg.fall .crumb',
			probieren: true,
			klick: '.pg.fall .crumb',
			angekommen: (a) => a.art === 'bibliothek',
			weg: W_MAIL,
			hier: true,
			titel: 'Und wieder zurück.',
			text: 'Oben führt „← zurück“ einen Schritt zurück. Links über Bibliothek kommst du von überall zur Übersicht. Klick selbst, oder ich zeige es dir.',
		},
		{
			ansicht: BIB,
			ziel: '.leiste [data-tour="eigenes"]',
			alle: true,
			probieren: true,
			klick: '.leiste [data-ziel="vorlagen"]',
			angekommen: (a) => a.art === 'vorlagen',
			weg: W_BIB,
			hier: true,
			titel: 'Eigenes findest du hier.',
			text: 'Meine Vorlagen sind eigene Anwendungsfälle mit eigenen Bausteinen. Meine Prompts sind ausgefüllte Generatoren, die du gespeichert hast. Flows verketten mehrere Prompts. Klick auf Meine Vorlagen, oder ich zeige es dir.',
		},
		{
			ansicht: VORL,
			ziel: '[data-tour="vorlage-anlegen"]',
			probieren: true,
			klick: '[data-tour="neue-vorlage"]',
			angekommen: (a) => a.art === 'vorlage',
			weg: W_VORL,
			hier: true,
			titel: 'Eine eigene Vorlage anlegen.',
			text: '„+ Neue Vorlage“ beginnt mit einem leeren Formular. Oft geht es schneller mit einem fertigen Fall: Im Generator kopierst du ihn mit „Als eigene Vorlage kopieren“ und passt ihn an. Klick auf „+ Neue Vorlage“, oder ich zeige es dir.',
		},
		{
			ansicht: NEU,
			ziel: '.pg.editor .ed > .ed-block:nth-child(2)',
			probieren: true,
			weg: W_NEU,
			hier: true,
			titel: 'Bausteine sind deine Fragen.',
			text: 'Oben gibst du der Vorlage einen Namen und den ersten Satz des Prompts. Hier legst du die Bausteine an: jede Frage mit ihren Optionen. Das {} im Satz ist die Stelle, an der die Auswahl landet. Optionen können auch ein Bild bekommen.',
		},
		{
			ansicht: NEU,
			ziel: '.pg.editor .ed-vorschau',
			probieren: true,
			weg: W_NEU,
			hier: true,
			titel: 'Live sehen, dann speichern.',
			text: 'Rechts siehst du sofort, wie deine Vorlage später aussieht, und kannst sie ausprobieren. Mit „Speichern“ unten im Formular steht sie in der Bibliothek, gleich neben den eingebauten Fällen.',
		},
		{
			ansicht: EINST,
			ziel: '[data-tour="kuerzel"]',
			weg: ['Einstellungen'],
			hier: true,
			nurApp: true,
			bild: 'schnell',
			titel: 'Aus jedem Programm heraus.',
			text: `Du bist gerade in Mail, Word oder im Browser? Drück ${global}, und die Schnellsuche erscheint genau dort. Enter öffnet den Fall hier. Probier es gleich aus. Das Kürzel stellst du hier ein.`,
		},
		{
			ansicht: BIB,
			titel: 'Alles bleibt auf deinem Rechner.',
			text: 'Du brauchst kein Konto. Deine Vorlagen, Prompts und Flows speichert die App nur hier. Diese Führung findest du jederzeit wieder unter Einstellungen.',
		},
	] as Schritt[]).filter((x) => istApp || !x.nurApp));

	type Rechteck = { x: number; y: number; b: number; h: number };

	let i = $state(0);
	const s = $derived(SCHRITTE[i]);
	const erster = $derived(i === 0);
	const letzter = $derived(i === SCHRITTE.length - 1);

	/** Hervorgehobener Bereich in Fensterkoordinaten, mit etwas Luft */
	let loch: Rechteck | undefined = $state();
	/** Aktiver Eintrag der Seitenleiste, für „du bist hier“ */
	let hierLoch: Rechteck | undefined = $state();
	let fb = $state(window.innerWidth);
	let fh = $state(window.innerHeight);
	let karteB = $state(360);
	let karteH = $state(200);
	let karte: HTMLElement | undefined = $state();
	let weiter: HTMLButtonElement | undefined = $state();

	/** Zeiger, der einen Klick vormacht */
	let zeiger: { x: number; y: number; sichtbar: boolean; drueckt: boolean } = $state({ x: 0, y: 0, sichtbar: false, drueckt: false });
	let laeuft = $state(false);

	const LUFT = 8;
	const ABSTAND = 16;
	const RAND = 16;
	const RUND = 14;
	const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	/** Schritt, für den schon gescrollt wurde, damit man danach selbst scrollen kann */
	let gescrollt = -1;

	function gleich(a?: Rechteck, b?: Rechteck) {
		if (!a || !b) return a === b;
		return Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.b - b.b) < 0.5 && Math.abs(a.h - b.h) < 0.5;
	}

	function umfassen(r: DOMRect[], luft: number): Rechteck {
		const x = Math.max(4, Math.min(...r.map((q) => q.left)) - luft);
		const y = Math.max(4, Math.min(...r.map((q) => q.top)) - luft);
		const x1 = Math.min(fb - 4, Math.max(...r.map((q) => q.right)) + luft);
		const y1 = Math.min(fh - 4, Math.max(...r.map((q) => q.bottom)) + luft);
		return { x, y, b: x1 - x, h: y1 - y };
	}

	function messen() {
		if (fb !== window.innerWidth) fb = window.innerWidth;
		if (fh !== window.innerHeight) fh = window.innerHeight;
		const da = navi.jetzt.art === s.ansicht.art;

		let neu: Rechteck | undefined;
		const els = !s.ziel || !da ? [] : s.alle ? [...document.querySelectorAll<HTMLElement>(s.ziel)] : [document.querySelector<HTMLElement>(s.ziel)].filter((e) => e !== null);
		const r = els.map((e) => e.getBoundingClientRect()).filter((q) => q.width > 0 && q.height > 0);
		if (r.length) {
			if (gescrollt !== i) {
				gescrollt = i;
				// Passt der Bereich ins Fenster, kommt er in die Mitte, sonst sein Anfang nach oben
				const hoch = r[0].height + 2 * LUFT > fh - 2 * RAND;
				els[0].scrollIntoView({ block: hoch ? 'start' : 'center', behavior: ruhig() ? 'auto' : 'smooth' });
			}
			neu = umfassen(r, LUFT);
		}
		if (!gleich(neu, loch)) loch = neu;

		let hier: Rechteck | undefined;
		if (s.hier && da) {
			const q = document.querySelector<HTMLElement>('.leiste .punkt-knopf[aria-current="page"]')?.getBoundingClientRect();
			if (q && q.width > 0) hier = umfassen([q], 3);
		}
		if (!gleich(hier, hierLoch)) hierLoch = hier;
	}

	/** Rechteck mit runden Ecken als Pfad, für ein Loch in der Ebene */
	function rundRechteck({ x, y, b, h }: Rechteck, r: number) {
		r = Math.min(r, b / 2, h / 2);
		return `M${x + r} ${y}H${x + b - r}A${r} ${r} 0 0 1 ${x + b} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + b - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
	}
	const schnitt = $derived.by(() => {
		const loecher = [loch && rundRechteck(loch, RUND), hierLoch && rundRechteck(hierLoch, 10)].filter(Boolean);
		return loecher.length ? `path(evenodd, 'M0 0H${fb}V${fh}H0Z${loecher.join('')}')` : 'none';
	});

	/** Platz für die Karte: neben dem Bereich, sonst darunter oder darüber */
	const lage = $derived.by(() => {
		if (!loch) return { x: (fb - karteB) / 2, y: (fh - karteH) / 2 };
		const klemmeY = (y: number) => Math.max(RAND, Math.min(fh - karteH - RAND, y));
		const klemmeX = (x: number) => Math.max(RAND, Math.min(fb - karteB - RAND, x));
		const rechts = loch.x + loch.b + ABSTAND;
		if (rechts + karteB + RAND <= fb) return { x: rechts, y: klemmeY(loch.y) };
		const links = loch.x - ABSTAND - karteB;
		// Links nur, wenn die Karte dort „du bist hier“ nicht verdeckt
		const frei = (x: number, y: number) =>
			!hierLoch || x >= hierLoch.x + hierLoch.b + ABSTAND || y >= hierLoch.y + hierLoch.h + 8 || y + karteH <= hierLoch.y - 18;
		if (links >= RAND && frei(links, klemmeY(loch.y))) return { x: links, y: klemmeY(loch.y) };
		// Sitzt „du bist hier“ weiter unten, passt die Karte links oft darüber
		if (links >= RAND && hierLoch && hierLoch.y - 18 - karteH >= RAND) return { x: links, y: Math.min(klemmeY(loch.y), hierLoch.y - 18 - karteH) };
		const unten = loch.y + loch.h + ABSTAND;
		if (unten + karteH + RAND <= fh) return { x: klemmeX(loch.x), y: unten };
		const oben = loch.y - ABSTAND - karteH;
		if (oben >= RAND) return { x: klemmeX(loch.x), y: oben };
		if (links >= RAND) return { x: links, y: klemmeY(loch.y) };
		// Der Bereich füllt fast alles: Karte unten rechts in die Ecke
		return { x: fb - karteB - RAND, y: fh - karteH - RAND };
	});

	function hinNavigieren() {
		const a = s.ansicht;
		const j = navi.jetzt;
		const da = a.art === 'generator' ? j.art === 'generator' && j.ref.id === a.ref.id && !j.promptId : j.art === a.art;
		if (!da) gehe(a);
	}

	async function zu(n: number) {
		i = Math.max(0, Math.min(SCHRITTE.length - 1, n));
		hinNavigieren();
		await tick();
		weiter?.focus();
	}

	const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));

	/** Weiter: bei einem Weg-Schritt den Klick mit dem Zeiger vormachen, sonst einfach weiter */
	async function vor() {
		if (laeuft) return;
		const el = s.klick ? document.querySelector<HTMLElement>(s.klick) : null;
		if (!el) return zu(i + 1);
		laeuft = true;
		if (!ruhig()) {
			const start = weiter?.getBoundingClientRect();
			const ziel = el.getBoundingClientRect();
			zeiger = { x: start ? start.left + start.width / 2 : fb / 2, y: start ? start.top + start.height / 2 : fh / 2, sichtbar: true, drueckt: false };
			await warte(60);
			zeiger.x = ziel.left + Math.min(ziel.width / 2, 60);
			zeiger.y = ziel.top + Math.min(ziel.height / 2, 24);
			await warte(800);
			zeiger.drueckt = true;
			await warte(220);
		}
		el.click();
		await warte(ruhig() ? 0 : 250);
		zeiger = { ...zeiger, sichtbar: false, drueckt: false };
		laeuft = false;
	}

	// Ist man selbst (oder per Zeiger) am Ziel eines Weg-Schritts angekommen, geht es weiter.
	$effect(() => {
		const a = navi.jetzt;
		if (s.angekommen?.(a)) {
			i = i + 1;
			tick().then(() => weiter?.focus());
		}
	});

	function fertig() {
		db.einstellungen.einfuehrung = true;
		if (navi.jetzt.art !== 'bibliothek') gehe(BIB);
	}

	function taste(e: KeyboardEvent) {
		if (laeuft) return;
		if (e.key === 'Escape') {
			e.preventDefault();
			fertig();
		} else if (e.key === 'ArrowRight' && !letzter) {
			e.preventDefault();
			vor();
		} else if (e.key === 'ArrowLeft' && !erster) {
			e.preventDefault();
			zu(i - 1);
		} else if (e.key === 'Tab' && karte && !s.probieren) {
			// Fokus bleibt in der Karte, außer man darf gerade etwas ausprobieren
			const f = [...karte.querySelectorAll<HTMLElement>('button:not(:disabled)')];
			const a = f[0];
			const z = f[f.length - 1];
			if (e.shiftKey && document.activeElement === a) {
				e.preventDefault();
				z.focus();
			} else if (!e.shiftKey && document.activeElement === z) {
				e.preventDefault();
				a.focus();
			}
		}
	}

	onMount(() => {
		hinNavigieren();
		weiter?.focus();
		let rahmen = 0;
		const schleife = () => {
			messen();
			rahmen = requestAnimationFrame(schleife);
		};
		rahmen = requestAnimationFrame(schleife);
		return () => cancelAnimationFrame(rahmen);
	});
</script>

<svelte:window onkeydown={taste} />

<div class="tour" class:mitte={!loch}>
	<!-- Unscharfe Ebene mit Löchern. Im Loch geht ein Klick an die App, wenn der Schritt das erlaubt. -->
	<div class="schleier" style:clip-path={schnitt}></div>

	{#if hierLoch}
		<div class="hier-rahmen" style:left="{hierLoch.x}px" style:top="{hierLoch.y}px" style:width="{hierLoch.b}px" style:height="{hierLoch.h}px"></div>
		<span class="hier-marke" style:left="{hierLoch.x + hierLoch.b - 8}px" style:top="{hierLoch.y + 1}px">
			du bist hier
		</span>
	{/if}

	{#if loch}
		<div
			class="rahmen"
			class:sperre={!s.probieren || laeuft}
			class:weg={!!s.klick}
			style:left="{loch.x}px"
			style:top="{loch.y}px"
			style:width="{loch.b}px"
			style:height="{loch.h}px"
		></div>
	{/if}

	{#if zeiger.sichtbar}
		<svg class="zeiger" class:drueckt={zeiger.drueckt} style:left="{zeiger.x}px" style:top="{zeiger.y}px" viewBox="0 0 24 24" aria-hidden="true">
			<path d="M4 2.5 19.5 12l-6.6 1.6 3.9 7-2.8 1.5-3.9-7L5 20Z" />
		</svg>
	{/if}

	<div
		class="karte"
		bind:this={karte}
		bind:clientWidth={karteB}
		bind:clientHeight={karteH}
		style:left="{lage.x}px"
		style:top="{lage.y}px"
		role="dialog"
		aria-modal="true"
		aria-labelledby="tour-titel"
		aria-describedby="tour-text"
	>
		{#if erster}
			<WerkflowLogo hoehe={28} />
		{/if}
		<div class="kopf">
			<span class="label">[ {erster ? 'willkommen' : `${i} / ${SCHRITTE.length - 1}`} ]</span>
			{#if !erster}
				<div class="punkte" aria-hidden="true">
					{#each SCHRITTE.slice(1) as _, n (n)}<i class:an={n + 1 === i}></i>{/each}
				</div>
			{/if}
		</div>
		{#if s.weg}
			<p class="pfad">
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></svg>
				<span class="visuell-versteckt">Du bist hier:</span>
				{#each s.weg as teil, n (n)}
					{#if n > 0}<span class="trenner" aria-hidden="true">›</span>{/if}
					<span class:jetzt={n === s.weg.length - 1}>{teil}</span>
				{/each}
			</p>
		{/if}
		<h2 id="tour-titel">
			{#if erster}Prompts zum <span class="swipe">Zusammenklicken.</span>{:else}{s.titel}{/if}
		</h2>
		<p id="tour-text">{s.text}</p>
		{#if s.bild === 'schnell'}
			<div class="skizze" aria-hidden="true">
				<div class="tasten">
					{#each kappen as k, n (n)}
						{#if n > 0 && !mac}<span class="plus">+</span>{/if}<kbd>{k}</kbd>
					{/each}
				</div>
				<div class="fremd">
					<div class="fremd-kopf"><i></i><i></i><i></i><span>Mail</span></div>
					<div class="fremd-zeilen"><b></b><b></b><b class="kurz"></b><b></b></div>
					<div class="mini-suche">
						<span class="lupe">⌕</span><span class="tippen">Angebot</span>
						<span class="treffer an">Angebot nachfassen</span>
						<span class="treffer">Angebote vergleichen</span>
					</div>
				</div>
				<p class="leiste-hinweis">
					<svg viewBox="0 0 44 44"><g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="square"><path d="M15 8H9v28h6M29 8h6v28h-6" /></g><rect x="17" y="18" width="10" height="8" fill="currentColor" /></svg>
					Auch über dieses Zeichen oben in der Menüleiste.
				</p>
			</div>
		{/if}

		<div class="fuss">
			<div class="knoepfe">
				{#if !letzter}
					<button type="button" class="ueberspringen" onclick={fertig} disabled={laeuft}>Überspringen</button>
				{/if}
				{#if !erster}
					<button type="button" class="knopf zweit klein" onclick={() => zu(i - 1)} disabled={laeuft}>Zurück</button>
				{/if}
				{#if letzter}
					<button type="button" class="los" bind:this={weiter} onclick={fertig}>Los geht’s</button>
				{:else if erster}
					<button type="button" class="los" bind:this={weiter} onclick={() => zu(i + 1)}>Kurz zeigen →</button>
				{:else}
					<button type="button" class="knopf klein" bind:this={weiter} onclick={vor} disabled={laeuft}>{s.klick ? 'Zeig es mir' : 'Weiter'}</button>
				{/if}
			</div>
		</div>
	</div>
</div>

<style>
	.tour {
		position: fixed;
		inset: 0;
		z-index: 60;
		pointer-events: none;
	}
	.schleier {
		position: absolute;
		inset: 0;
		pointer-events: auto;
		/* Leicht unscharf: Man erkennt noch, wo man ist, aber nicht mehr die Einzelheiten */
		background: color-mix(in srgb, var(--block-bg) 18%, transparent);
		-webkit-backdrop-filter: blur(1.4px) saturate(0.92);
		backdrop-filter: blur(1.4px) saturate(0.92);
		animation: auf 0.35s var(--ease-human) both;
	}
	.mitte .schleier {
		background: color-mix(in srgb, var(--block-bg) 24%, transparent);
	}
	/* Gelber Rahmen um den hervorgehobenen Bereich. Ohne `probieren` fängt er die Klicks ab. */
	.rahmen {
		position: absolute;
		border-radius: 14px;
		box-shadow:
			0 0 0 2px var(--human),
			0 0 0 6px color-mix(in srgb, var(--human) 28%, transparent);
		transition:
			left 0.35s var(--ease-human),
			top 0.35s var(--ease-human),
			width 0.35s var(--ease-human),
			height 0.35s var(--ease-human);
	}
	.rahmen.sperre {
		pointer-events: auto;
	}
	/* Weg-Schritte: der Rahmen pulsiert leicht, damit man sieht, wo man klicken soll */
	.rahmen.weg {
		animation: puls 1.6s var(--ease-human) infinite;
	}
	/* „du bist hier“: der aktive Eintrag der Seitenleiste bleibt scharf */
	.hier-rahmen {
		position: absolute;
		border-radius: 10px;
		pointer-events: auto;
		box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--human) 70%, transparent);
	}
	/* Die Marke sitzt rechts im aktiven Eintrag, damit sie nichts daneben verdeckt */
	.hier-marke {
		position: absolute;
		transform: translate(-100%, -50%);
		padding: 3px 8px;
		border-radius: var(--r-pill);
		background: var(--human);
		color: var(--on-accent);
		font-family: var(--font-mono);
		font-size: 9.5px;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		white-space: nowrap;
		box-shadow: var(--elev-1);
	}
	.zeiger {
		position: absolute;
		width: 26px;
		height: 26px;
		margin: -3px 0 0 -4px;
		fill: var(--ink);
		stroke: var(--paper);
		stroke-width: 1.4;
		stroke-linejoin: round;
		filter: drop-shadow(0 2px 4px rgb(0 0 0 / 0.25));
		transition:
			left 0.8s var(--ease-human),
			top 0.8s var(--ease-human),
			transform 0.15s var(--ease-machine);
		z-index: 2;
	}
	.zeiger.drueckt {
		transform: scale(0.82);
	}
	.karte {
		position: absolute;
		width: min(360px, calc(100vw - 32px));
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
		padding: 22px 24px 18px;
		border-radius: var(--r-human);
		background: var(--card);
		box-shadow: var(--elev-3);
		pointer-events: auto;
		transition:
			left 0.35s var(--ease-human),
			top 0.35s var(--ease-human);
		animation: auf 0.3s var(--ease-human) both;
		z-index: 1;
	}
	.mitte .karte {
		width: min(440px, calc(100vw - 32px));
		padding: 28px 30px 22px;
	}
	.karte h2 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 22px;
		line-height: 1.15;
		letter-spacing: -0.02em;
	}
	.mitte .karte h2 {
		font-size: 28px;
	}
	.karte p {
		margin: 0;
		color: var(--ink-70);
		line-height: 1.55;
	}
	.karte p.pfad {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 5px;
		margin-top: 2px;
		padding: 4px 10px 4px 7px;
		border-radius: var(--r-pill);
		background: var(--paper-deep);
		color: var(--ink-70);
		font-size: 12.5px;
		line-height: 1.3;
	}
	.pfad svg {
		width: 14px;
		height: 14px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
	}
	.pfad .trenner {
		color: var(--ink-40);
	}
	.pfad .jetzt {
		color: var(--ink);
		font-weight: 600;
	}
	.visuell-versteckt {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.kopf {
		align-self: stretch;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.kopf .label {
		white-space: nowrap;
	}
	.fuss {
		align-self: stretch;
		display: flex;
		justify-content: flex-end;
		margin-top: 10px;
	}
	.punkte {
		display: flex;
		gap: 3px;
	}
	.punkte i {
		width: 8px;
		height: 4px;
		background: var(--line);
	}
	.punkte i.an {
		width: 16px;
		background: var(--human);
	}
	.knoepfe {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-left: auto;
	}
	.ueberspringen {
		margin-right: 4px;
		color: var(--ink-70);
		font-size: 13.5px;
	}
	.ueberspringen:hover {
		color: var(--ink);
	}
	button.los {
		display: inline-flex;
		align-items: center;
		min-height: 38px;
		padding: 8px 18px;
		border-radius: var(--r-pill);
		background: var(--human);
		color: var(--on-accent);
		font-weight: 600;
	}
	/* Markerstrich wie auf der Webseite (siehe generator.css .pg .swipe) */
	.swipe {
		position: relative;
		white-space: nowrap;
		z-index: 0;
		color: var(--on-accent);
	}
	.swipe::before {
		content: '';
		position: absolute;
		left: -0.16em;
		right: -0.2em;
		top: 0.1em;
		bottom: -0.02em;
		background: var(--human);
		-webkit-mask: var(--marker-maske) center / 100% 100% no-repeat;
		mask: var(--marker-maske) center / 100% 100% no-repeat;
		transform: rotate(-1.2deg);
		z-index: -1;
	}
	@keyframes auf {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes puls {
		50% {
			box-shadow:
				0 0 0 2px var(--human),
				0 0 0 11px color-mix(in srgb, var(--human) 18%, transparent);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.schleier,
		.karte,
		.rahmen,
		.zeiger {
			animation: none;
			transition: none;
		}
	}

	/* Skizze zur Schnellsuche: Kürzel als Tasten, darüber die Suche auf einem fremden Programm */
	.skizze {
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 10px;
		margin-top: 4px;
	}
	.tasten {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.tasten kbd {
		min-width: 34px;
		padding: 6px 9px;
		border: 1px solid var(--line);
		border-bottom-width: 3px;
		border-radius: var(--r-machine);
		background: var(--paper);
		font-family: var(--font-mono);
		font-size: 15px;
		text-align: center;
		color: var(--ink);
	}
	.tasten .plus {
		font-family: var(--font-mono);
		color: var(--ink-40);
	}
	.fremd {
		position: relative;
		height: 100px;
		border: 1px solid var(--line);
		border-radius: var(--r-machine);
		background: var(--paper-deep);
		overflow: hidden;
	}
	.fremd-kopf {
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 6px 8px;
		border-bottom: 1px solid var(--line);
		font-family: var(--font-mono);
		font-size: 10px;
		color: var(--ink-40);
	}
	.fremd-kopf i {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--line);
	}
	.fremd-kopf span {
		margin-left: 6px;
	}
	.fremd-zeilen {
		display: flex;
		flex-direction: column;
		gap: 7px;
		padding: 10px 12px;
	}
	.fremd-zeilen b {
		height: 5px;
		border-radius: 3px;
		background: var(--line);
	}
	.fremd-zeilen .kurz {
		width: 55%;
	}
	.mini-suche {
		position: absolute;
		left: 50%;
		top: 20px;
		width: 66%;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		gap: 3px;
		padding: 7px 8px;
		border-radius: var(--r-machine);
		background: var(--card);
		box-shadow: var(--elev-3);
		font-size: 11px;
		color: var(--ink-70);
		animation: aufpoppen 2.6s var(--ease-human) infinite;
	}
	.mini-suche .lupe {
		position: absolute;
		left: 8px;
		top: 6px;
		color: var(--ink-40);
	}
	.mini-suche .tippen {
		padding-left: 14px;
		padding-bottom: 4px;
		border-bottom: 1px solid var(--line);
		color: var(--ink);
	}
	.mini-suche .treffer {
		padding: 2px 4px;
		border-radius: 4px;
	}
	.mini-suche .treffer.an {
		box-shadow: inset 3px 0 0 var(--human);
		background: var(--paper-deep);
		color: var(--ink);
	}
	@keyframes aufpoppen {
		0%,
		12% {
			opacity: 0;
			transform: translate(-50%, 6px) scale(0.97);
		}
		24%,
		88% {
			opacity: 1;
			transform: translate(-50%, 0) scale(1);
		}
		100% {
			opacity: 0;
			transform: translate(-50%, 0) scale(1);
		}
	}
	.leiste-hinweis {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0;
		font-size: 13px;
		color: var(--ink-70);
	}
	.leiste-hinweis svg {
		flex: none;
		width: 18px;
		height: 18px;
		color: var(--ink);
	}
	@media (prefers-reduced-motion: reduce) {
		.mini-suche {
			animation: none;
		}
	}
</style>
