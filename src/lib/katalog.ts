/**
 * Eingebaute Fälle und eigene Vorlagen als eine Liste. Die Generator-Ansicht
 * kennt nur `AppFall`; woher ein Fall stammt, steht in `ref` und `eigen`.
 */
import { ALLE_KATEGORIEN, FAELLE, type Fall, type Werkzeugtabelle } from '../katalog/daten';
import type { EigeneVorlage, Ref } from './typen';

export type AppFall = Fall & { ref: Ref; eigen: boolean; basis?: string };

export const EINGEBAUT: AppFall[] = FAELLE.map((f) => ({ ...f, ref: { art: 'fall', id: f.id }, eigen: false }));
const nachId = new Map(EINGEBAUT.map((f) => [f.id, f]));

/**
 * Werkzeug-Tabellen zum Auswählen in eigenen Vorlagen. Der Katalog hält sie
 * intern; hier wird je Art ein Fall genommen, der sie benutzt.
 */
const VORGABE_QUELLE: [string, string, string][] = [
	['text', 'Text schreiben', 'mail'],
	['datei', 'Word, Excel, PowerPoint', 'word'],
	['bild', 'Bild erzeugen', 'bild'],
	['bildEdit', 'Bild bearbeiten', 'bildedit'],
	['svg', 'Icon oder SVG', 'icon'],
	['diagramm', 'Diagramm', 'diagramm'],
	['video', 'Video erzeugen', 'clip'],
	['audio', 'Audio und Transkript', 'transkript'],
	['recherche', 'Recherche', 'recherche'],
	['dokument', 'Eigene Dokumente', 'dokument'],
	['extrakt', 'Daten herausziehen', 'pdftabelle'],
	['tabelle', 'Tabellen auswerten', 'auswerten'],
	['ueben', 'Gespräch üben', 'gespraech'],
	['lernen', 'Lernen', 'lernkarten'],
	['app', 'Kleines Programm', 'rechner'],
	['skript', 'Skript', 'dateiskript'],
];
export const WERKZEUG_VORGABEN: { id: string; name: string; w: Werkzeugtabelle }[] = VORGABE_QUELLE.flatMap(
	([id, name, fall]) => {
		const f = nachId.get(fall);
		return f ? [{ id, name, w: f.w }] : [];
	},
);
const vorgabe = (id: string) => WERKZEUG_VORGABEN.find((v) => v.id === id)?.w ?? WERKZEUG_VORGABEN[0].w;
/** Welche Vorgabe ein eingebauter Fall nutzt (für „Als Vorlage kopieren“). */
export const vorgabeVon = (f: Fall) => WERKZEUG_VORGABEN.find((v) => v.w === f.w)?.id ?? 'text';

export function vorlageZuFall(v: EigeneVorlage): AppFall {
	return {
		id: v.id,
		kat: v.kat,
		name: v.name,
		kurz: v.kurz,
		ber: [],
		w: vorgabe(v.werkzeug),
		d: v.d,
		tipp: v.tipp || undefined,
		ohneSchalter: v.ohneSchalter,
		start: v.start,
		ende: v.ende || undefined,
		such: v.such ?? '',
		pruef: v.pruef,
		weiter: v.weiter,
		b: v.b.map((b) => (b.o ? { ...b, eigen: b.eigen ?? true } : { ...b, o: undefined })),
		ref: { art: 'vorlage', id: v.id },
		eigen: true,
		basis: v.basis,
	};
}

export function findeFall(ref: Ref, vorlagen: EigeneVorlage[]): AppFall | undefined {
	if (ref.art === 'fall') return nachId.get(ref.id);
	const v = vorlagen.find((x) => x.id === ref.id);
	return v && vorlageZuFall(v);
}

/** Name einer Kategorie; eigene Vorlagen dürfen einen freien Namen tragen. */
export const katName = (id: string) => ALLE_KATEGORIEN.find((k) => k.id === id)?.name ?? id;
