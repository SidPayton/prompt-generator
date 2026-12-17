/* ACHTUNG: automatisch kopiert aus werkflow-studio-website/src/lib/prompt-generator/prompt.ts
   Nicht hier ändern, sondern dort, dann `pnpm katalog`. */
/**
 * Prompt-Logik des Generators, ohne DOM und ohne Daten-Import: läuft beim
 * Build (erster Prompt steht schon im HTML) und im Browser (bei jedem Klick).
 * Darum nur `import type`, damit das Skript nicht alle Anwendungsfälle mitlädt.
 */
import type { Fall, Schalter } from './daten';

export type Baustein = Fall['b'][number];
/** Gewählte Option: Index, eigener Text oder nichts */
export type Wahl = number | 'own' | null;

export interface Zustand {
	/** one → Wahl · multi → Menge der Wahlen · text/area → Eingabe */
	sel: Record<string, Wahl | Set<number | 'own'> | string>;
	own: Record<string, string>;
	sw: Record<string, boolean>;
}

/** Was der Fall braucht, um im Browser Prompts zu bauen. */
export type FallKern = Pick<Fall, 'start' | 'ende' | 'ohneSchalter' | 'b' | 'd'>;

export function startZustand(f: FallKern): Zustand {
	const sel: Zustand['sel'] = {};
	for (const b of f.b) {
		if (b.t === 'one') sel[b.id] = b.def === undefined ? 0 : (b.def as number | null);
		else if (b.t === 'multi') sel[b.id] = new Set((b.def as number[] | undefined) ?? []);
		else sel[b.id] = '';
	}
	return {
		sel,
		own: {},
		sw: { rueck: !f.ohneSchalter, quelle: false, platz: f.d === 'business' && !f.ohneSchalter },
	};
}

const optText = (b: Baustein, i: number) => {
	const o = b.o?.[i];
	return o ? (o.p ?? o.t) : '';
};

/** Der Wert eines Bausteins, so wie er in den Prompt kommt. */
export function wert(b: Baustein, z: Zustand): string {
	const s = z.sel[b.id];
	const eigen = (z.own[b.id] ?? '').trim();
	if (b.t === 'text' || b.t === 'area') return String(s ?? '').trim();
	if (b.t === 'one') return s === 'own' ? eigen : typeof s === 'number' ? optText(b, s) : '';
	return [...(s as Set<number | 'own'>)]
		.sort((x, y) => Number(x === 'own') - Number(y === 'own') || (x as number) - (y as number))
		.map((i) => (i === 'own' ? eigen : optText(b, i)))
		.filter(Boolean)
		.join(', ');
}

export function promptText(f: FallKern, z: Zustand, schalter: Schalter[]): string {
	const zeilen = [f.start];
	for (const b of f.b) {
		let v = wert(b, z);
		if (!v) {
			if (!b.pflicht) continue;
			v = `[${b.l.toUpperCase()}]`;
		}
		zeilen.push(b.satz.replace('{}', v));
	}
	if (f.ende) zeilen.push(f.ende);
	if (!f.ohneSchalter) for (const s of schalter) if (z.sw[s.id]) zeilen.push(s.p);
	return zeilen.join('\n').replace(/­/g, '');
}

const esc = (s: string) =>
	s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

/** Prompt als HTML: Platzhalter in eckigen Klammern werden markiert. */
export function promptHTML(text: string): string {
	return esc(text).replace(/\[[^\]\n]{1,40}\]/g, (m) => `<span class="ph">${m}</span>`);
}

/** Pflicht-Bausteine, die noch leer sind. */
export function offen(f: FallKern, z: Zustand): string[] {
	return f.b.filter((b) => b.pflicht && !wert(b, z)).map((b) => b.l);
}
