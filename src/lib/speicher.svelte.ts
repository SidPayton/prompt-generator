/**
 * Der gespeicherte Stand der App als reaktiver Svelte-Zustand. Jede Änderung
 * an `db` wird kurz gesammelt und dann in die Datei geschrieben.
 */
import { ladeDaten, speichereDaten } from './plattform';
import type { Daten, Ref, Verlaufseintrag, ZustandJson } from './typen';
import { refSchluessel } from './typen';

export const VERLAUF_MAX = 50;

export const leer = (): Daten => ({
	version: 1,
	favoriten: [],
	verlauf: [],
	prompts: [],
	vorlagen: [],
	flows: [],
	laeufe: {},
	einstellungen: { darstellung: 'geraet', kuerzel: 'CommandOrControl+Alt+P', einfuehrung: false },
});

/**
 * Macht aus gelesenen Daten einen gültigen Stand. Fehlende Teile kommen aus
 * `leer()`; unbekannte Versionen werden nicht angefasst, sondern verworfen,
 * damit eine ältere App keine neueren Daten zerstört.
 */
export function migrieren(roh: unknown): Daten {
	const basis = leer();
	if (!roh || typeof roh !== 'object') return basis;
	const r = roh as Partial<Daten> & { version?: number };
	if (r.version !== undefined && r.version > basis.version) {
		throw new Error(`Die Daten stammen aus einer neueren Version der App (${r.version}). Bitte die App aktualisieren.`);
	}
	const liste = <T>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : []);
	return {
		version: 1,
		favoriten: liste<string>(r.favoriten).filter((x) => typeof x === 'string'),
		verlauf: liste<Verlaufseintrag>(r.verlauf).slice(0, VERLAUF_MAX),
		prompts: liste(r.prompts),
		vorlagen: liste(r.vorlagen),
		flows: liste(r.flows),
		laeufe: r.laeufe && typeof r.laeufe === 'object' ? r.laeufe : {},
		einstellungen: { ...basis.einstellungen, ...(r.einstellungen ?? {}) },
	};
}

export const db: Daten = $state(leer());
export const status = $state({ bereit: false, fehler: '' });

let uhr: ReturnType<typeof setTimeout> | undefined;

export async function starten() {
	try {
		Object.assign(db, migrieren(await ladeDaten()));
	} catch (e) {
		status.fehler = e instanceof Error ? e.message : String(e);
		return;
	}
	status.bereit = true;
	$effect.root(() => {
		$effect(() => {
			const text = JSON.stringify(db);
			clearTimeout(uhr);
			uhr = setTimeout(() => speichereDaten(JSON.parse(text)).catch((e) => (status.fehler = String(e))), 300);
		});
	});
}

/* ---------- kleine Helfer ---------- */

export const jetzt = () => new Date().toISOString();
export const neueId = () => crypto.randomUUID().slice(0, 8);

export const istFavorit = (schluessel: string) => db.favoriten.includes(schluessel);
export function favoritUmschalten(schluessel: string) {
	const i = db.favoriten.indexOf(schluessel);
	if (i >= 0) db.favoriten.splice(i, 1);
	else db.favoriten.unshift(schluessel);
}

/** Ein kopierter Prompt kommt nach oben; derselbe Text steht nie doppelt. */
export function merken(quelle: Ref, name: string, zustand: ZustandJson, text: string) {
	const schluessel = refSchluessel(quelle);
	const alt = db.verlauf.findIndex((v) => refSchluessel(v.quelle) === schluessel && v.text === text);
	if (alt >= 0) db.verlauf.splice(alt, 1);
	db.verlauf.unshift({ zeit: jetzt(), quelle, name, zustand, text });
	if (db.verlauf.length > VERLAUF_MAX) db.verlauf.length = VERLAUF_MAX;
}

/** Nur lesen, ohne zu speichern: für das Schnellfenster, das die Daten des Hauptfensters zeigt. */
export async function neuLaden() {
	Object.assign(db, migrieren(await ladeDaten()));
	status.bereit = true;
}
