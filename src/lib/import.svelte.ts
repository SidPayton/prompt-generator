/**
 * Import mit Vorschau: Datei lesen, zeigen was drin ist, erst nach
 * Bestätigung übernehmen. Wird vom Menü, von Einstellungen, beim Ablegen einer
 * Datei im Fenster und beim Öffnen per Doppelklick benutzt.
 */
import { beschreibung, importieren, lesen, type Paket } from './austausch';
import { bestaetigen, hinweis } from './dialog.svelte';
import { melden } from './meldung.svelte';
import { dateiOeffnen } from './plattform';

export async function importText(text: string, quelle = 'Die Datei') {
	let p: Paket;
	try {
		p = lesen(text);
	} catch (e) {
		await hinweis('Import nicht möglich', e instanceof Error ? e.message : String(e));
		return;
	}
	const namen = [...p.vorlagen.map((v) => v.name), ...p.flows.map((f) => f.name), ...p.prompts.map((x) => x.name)];
	const liste = namen.slice(0, 6).map((n) => `„${n}“`).join(', ') + (namen.length > 6 ? ` und ${namen.length - 6} weitere` : '');
	if (!namen.length) {
		await hinweis('Nichts zu importieren', `${quelle} enthält keine Vorlagen, Flows oder Prompts.`);
		return;
	}
	const ok = await bestaetigen(
		`${beschreibung(p)} importieren?`,
		`${quelle} enthält ${liste}. Vorhandenes bleibt erhalten; gleiche Namen stehen danach doppelt da.`,
		'Importieren',
		false,
	);
	if (!ok) return;
	const n = importieren(p);
	melden(`[ importiert ] ${beschreibung({ vorlagen: Array(n.vorlagen), flows: Array(n.flows), prompts: Array(n.prompts) })}`);
}

/** Datei über den Öffnen-Dialog wählen und importieren. */
export async function importDatei() {
	const text = await dateiOeffnen();
	if (text !== undefined) await importText(text);
}
