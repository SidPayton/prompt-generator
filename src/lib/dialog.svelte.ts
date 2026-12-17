/**
 * Kleine Rückfragen im Fenster: einen Namen eingeben, etwas bestätigen.
 * Dialoge.svelte zeigt sie an; hier wartet der Aufrufer auf die Antwort.
 */
interface Frage {
	art: 'name' | 'ja' | 'info';
	titel: string;
	text?: string;
	wert: string;
	knopf: string;
	gefahr?: boolean;
	fertig: (antwort: string | boolean | undefined) => void;
}
export const dialog = $state({ frage: undefined as Frage | undefined });

export const nachName = (titel: string, wert = '', knopf = 'Speichern') =>
	new Promise<string | undefined>((fertig) => {
		dialog.frage = { art: 'name', titel, wert, knopf, fertig: (a) => fertig(typeof a === 'string' ? a.trim() || undefined : undefined) };
	});

export const bestaetigen = (titel: string, text: string, knopf = 'Löschen', gefahr = true) =>
	new Promise<boolean>((fertig) => {
		dialog.frage = { art: 'ja', titel, text, wert: '', knopf, gefahr, fertig: (a) => fertig(a === true) };
	});

export const hinweis = (titel: string, text: string) =>
	new Promise<void>((fertig) => {
		dialog.frage = { art: 'info', titel, text, wert: '', knopf: 'OK', fertig: () => fertig() };
	});
