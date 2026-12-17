/**
 * Alles, was die App vom Betriebssystem braucht: Zwischenablage, Links,
 * Speicher, Dateien. In der Desktop-App über die Tauri-Plugins, im normalen
 * Browser (`pnpm dev`) über Browser-Mittel, damit sich die Oberfläche auch
 * ohne Tauri entwickeln und testen lässt.
 */
export const istApp = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

export async function kopieren(text: string): Promise<boolean> {
	try {
		if (istApp) {
			const { writeText } = await import('@tauri-apps/plugin-clipboard-manager');
			await writeText(text);
		} else await navigator.clipboard.writeText(text);
		return true;
	} catch {
		return false;
	}
}

/** Öffnet eine Adresse im Standardbrowser. */
export async function oeffnen(url: string): Promise<void> {
	if (istApp) {
		const { openUrl } = await import('@tauri-apps/plugin-opener');
		await openUrl(url);
	} else window.open(url, '_blank', 'noopener');
}

/* ---------- Speicher: eine JSON-Datei im App-Datenordner ---------- */

const DATEI = 'daten.json';
const SCHLUESSEL = 'werkflow-prompt-generator';

type Store = Awaited<ReturnType<typeof import('@tauri-apps/plugin-store').load>>;
let store: Promise<Store> | undefined;
const holeStore = () =>
	(store ??= import('@tauri-apps/plugin-store').then(({ load }) => load(DATEI, { autoSave: false, defaults: {} })));

export async function ladeDaten(): Promise<unknown> {
	if (istApp) return (await holeStore()).get(SCHLUESSEL);
	const roh = localStorage.getItem(SCHLUESSEL);
	return roh ? JSON.parse(roh) : undefined;
}

export async function speichereDaten(daten: unknown): Promise<void> {
	if (istApp) {
		const s = await holeStore();
		await s.set(SCHLUESSEL, daten);
		await s.save();
	} else localStorage.setItem(SCHLUESSEL, JSON.stringify(daten));
}

/* ---------- Dateien für Export und Import ---------- */

export const ENDUNG = 'werkflow-prompt';

export async function dateiSpeichern(name: string, inhalt: string): Promise<boolean> {
	if (istApp) {
		const { save } = await import('@tauri-apps/plugin-dialog');
		const pfad = await save({ defaultPath: name, filters: [{ name: 'werkflow-Prompts', extensions: [ENDUNG] }] });
		if (!pfad) return false;
		const { writeTextFile } = await import('@tauri-apps/plugin-fs');
		await writeTextFile(pfad, inhalt);
		return true;
	}
	const a = document.createElement('a');
	a.href = URL.createObjectURL(new Blob([inhalt], { type: 'application/json' }));
	a.download = name;
	a.click();
	URL.revokeObjectURL(a.href);
	return true;
}

/** Fragt nach einer Datei und liefert ihren Text, oder nichts bei Abbruch. */
export async function dateiOeffnen(): Promise<string | undefined> {
	if (istApp) {
		const { open } = await import('@tauri-apps/plugin-dialog');
		const pfad = await open({ multiple: false, filters: [{ name: 'werkflow-Prompts', extensions: [ENDUNG, 'json'] }] });
		if (!pfad || Array.isArray(pfad)) return undefined;
		return dateiLesen(pfad);
	}
	return new Promise((fertig) => {
		const input = document.createElement('input');
		input.type = 'file';
		input.accept = `.${ENDUNG},.json`;
		input.onchange = async () => fertig(await input.files?.[0]?.text());
		input.oncancel = () => fertig(undefined);
		input.click();
	});
}

export async function dateiLesen(pfad: string): Promise<string> {
	const { readTextFile } = await import('@tauri-apps/plugin-fs');
	return readTextFile(pfad);
}

/** Darstellung: Hell, Dunkel oder wie das Gerät (DESIGN-RULES §15.4). */
export type Darstellung = 'hell' | 'dunkel' | 'geraet';
const dunkelGeraet = () => matchMedia('(prefers-color-scheme: dark)').matches;
export function darstellungSetzen(d: Darstellung) {
	const dunkel = d === 'dunkel' || (d === 'geraet' && dunkelGeraet());
	document.documentElement.dataset.mode = dunkel ? 'dark' : 'light';
	localStorage.setItem('darstellung', d);
}

/**
 * Dateien, mit denen die App geöffnet wurde (Doppelklick auf eine
 * .werkflow-prompt-Datei). Rust liest sie und liefert den Inhalt: beim Start
 * über `offene_dateien`, später über das Ereignis `datei-geoeffnet`.
 */
export async function aufGeoeffneteDateien(cb: (inhalt: string) => void) {
	if (!istApp) return;
	await aufEreignis<string>('datei-geoeffnet', cb);
	for (const inhalt of (await befehl<string[]>('offene_dateien')) ?? []) cb(inhalt);
}

/** Befehl in der Rust-Hülle aufrufen (nur in der App). */
export async function befehl<T = void>(name: string, args?: Record<string, unknown>): Promise<T | undefined> {
	if (!istApp) return undefined;
	const { invoke } = await import('@tauri-apps/api/core');
	return invoke<T>(name, args);
}

/** Auf ein Ereignis der Rust-Hülle hören (nur in der App). */
export async function aufEreignis<T>(name: string, cb: (payload: T) => void) {
	if (!istApp) return;
	const { listen } = await import('@tauri-apps/api/event');
	await listen<T>(name, (e) => cb(e.payload));
}
