/**
 * Logik der Flows: gemeinsame Felder in die Schritte eintragen, Ergebnis des
 * vorigen Schritts anhängen, Zuordnungen vorschlagen.
 */
import type { AppFall } from './katalog';
import type { Flow, FlowFeld, FlowLauf, ZustandJson } from './typen';
import { kopie } from './zustand';
import { normal } from './suche';

export const leererLauf = (): FlowLauf => ({ werte: {}, zustaende: {}, ergebnisse: {}, erledigt: [], aktiv: 0 });

/**
 * Startzustand eines Schritts: Vorbelegung aus dem Flow, darüber was im Lauf
 * schon geklickt wurde, darüber die Werte der gemeinsamen Felder.
 */
export function schrittZustand(flow: Flow, schrittId: string, fall: AppFall, lauf: FlowLauf): ZustandJson {
	const s = flow.schritte.find((x) => x.id === schrittId)!;
	const z = kopie(lauf.zustaende[schrittId] ?? s.zustand);
	for (const feld of flow.felder) {
		const wert = lauf.werte[feld.id]?.trim();
		if (!wert) continue;
		for (const ziel of feld.ziele) {
			if (ziel.schritt !== schrittId) continue;
			const b = fall.b.find((x) => x.id === ziel.baustein);
			if (!b) continue;
			if (b.t === 'text' || b.t === 'area') z.sel[b.id] = wert;
			else if (b.eigen) {
				z.sel[b.id] = b.t === 'one' ? 'own' : [...new Set([...((z.sel[b.id] as (number | 'own')[]) ?? []), 'own' as const])];
				z.own[b.id] = wert;
			}
		}
	}
	return z;
}

/** Text, der bei „Ergebnis einfügen“ an den Prompt angehängt wird. */
export function anhang(flow: Flow, index: number, lauf: FlowLauf): string {
	const s = flow.schritte[index];
	if (!s?.ergebnisEinfuegen || index === 0) return '';
	const e = lauf.ergebnisse[s.id]?.trim();
	return `Grundlage ist dieses Ergebnis aus dem vorigen Schritt:\n${e || `[ERGEBNIS AUS SCHRITT ${index}]`}`;
}

/** Bausteine, in die ein Feld passt: Textfelder und Auswahlen mit eigenem Text. */
export const passendeBausteine = (fall: AppFall) => fall.b.filter((b) => b.t === 'text' || b.t === 'area' || b.eigen);

/** Schlägt Ziele vor: jeder Schritt mit einem Baustein gleichen Namens. */
export function zieleVorschlagen(feld: Pick<FlowFeld, 'l'>, schritte: { id: string; fall?: AppFall }[]) {
	const name = normal(feld.l);
	return schritte.flatMap(({ id, fall }) => {
		const b = fall && passendeBausteine(fall).find((x) => normal(x.l) === name);
		return b ? [{ schritt: id, baustein: b.id }] : [];
	});
}
