/**
 * Suche über alles, was die App kennt: eingebaute Fälle, eigene Vorlagen,
 * gespeicherte Prompts und Flows. Verzeiht Tippfehler und findet Wortanfänge.
 * Titel zählen am meisten, dann Kurztext und Suchwörter, dann der Rest.
 */
import MiniSearch from 'minisearch';
import type { AppFall } from './katalog';
import { katName } from './katalog';
import type { Flow, GespeicherterPrompt } from './typen';

export interface Treffer {
	schluessel: string;
	art: 'fall' | 'vorlage' | 'prompt' | 'flow';
	id: string;
	titel: string;
	kurz: string;
	kat: string;
}
interface Eintrag extends Treffer {
	/** Suchwörter, die nicht angezeigt werden */
	such: string;
	text: string;
}

/** Kleinschreibung, ohne Trennhilfen und Akzente: „Übersetzen“ findet auch „ubersetzen“. */
export const normal = (s: string) =>
	s.replace(/­/g, '').toLowerCase().replace(/ß/g, 'ss').normalize('NFKD').replace(/[̀-ͯ]/g, '');

export function baueIndex(faelle: AppFall[], prompts: GespeicherterPrompt[], flows: Flow[], namen: Map<string, string>) {
	const ms = new MiniSearch<Eintrag>({
		idField: 'schluessel',
		fields: ['titel', 'kurz', 'such', 'text'],
		storeFields: ['schluessel', 'art', 'id', 'titel', 'kurz', 'kat'],
		processTerm: (t) => normal(t),
		// Wortanfänge zählen, dazu Tippfehler: ab 4 Zeichen einer, ab 7 Zeichen zwei.
		searchOptions: {
			boost: { titel: 5, kurz: 3, such: 3 },
			prefix: (t) => t.length >= 2,
			fuzzy: (t) => (t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0),
			combineWith: 'AND',
		},
	});
	const eintraege: Eintrag[] = [
		...faelle.map((f) => ({
			schluessel: `${f.ref.art}:${f.id}`,
			art: f.ref.art,
			id: f.id,
			titel: f.name,
			kurz: f.kurz,
			such: f.such,
			kat: katName(f.kat),
			text: `${f.id} ${f.start} ${katName(f.kat)} ${f.b.map((b) => `${b.l} ${(b.o ?? []).map((o) => `${o.t} ${o.p ?? ''}`).join(' ')}`).join(' ')}`,
		})),
		...prompts.map((p) => ({
			schluessel: `prompt:${p.id}`,
			art: 'prompt' as const,
			id: p.id,
			titel: p.name,
			kurz: namen.get(`${p.quelle.art}:${p.quelle.id}`) ?? '',
			kat: 'Meine Prompts',
			such: '',
			text: p.text,
		})),
		...flows.map((f) => ({
			schluessel: `flow:${f.id}`,
			art: 'flow' as const,
			id: f.id,
			titel: f.name,
			kurz: f.kurz,
			kat: 'Flow',
			such: '',
			text: f.schritte.map((s) => s.titel ?? '').join(' '),
		})),
	];
	ms.addAll(eintraege);
	const titel = eintraege.map((e) => [normal(e.titel), e] as const);
	/**
	 * Zuerst Titel, die jedes Wort enthalten, auch mitten im Wort: „protokoll“
	 * findet „Besprechungsprotokoll“. Danach die Treffer des Index; gibt der mit
	 * allen Wörtern nichts, reicht eines.
	 */
	return (q: string): Treffer[] => {
		const woerter = normal(q).split(/\s+/).filter((w) => w.length >= 3);
		if (!q.trim()) return [];
		const vorn = woerter.length ? titel.filter(([t]) => woerter.every((w) => t.includes(w))).map(([, e]) => e) : [];
		const alle = ms.search(q);
		const rest = (alle.length ? alle : ms.search(q, { combineWith: 'OR' })) as unknown as Treffer[];
		const schon = new Set(vorn.map((e) => e.schluessel));
		return [...vorn.map(({ text: _t, such: _s, ...t }) => t), ...rest.filter((t) => !schon.has(t.schluessel))];
	};
}
