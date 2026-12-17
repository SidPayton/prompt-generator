/** Kurze Rückmeldung unten im Fenster („kopiert“, „gespeichert“). */
export const meldung = $state({ text: '', sichtbar: false });
let uhr: ReturnType<typeof setTimeout> | undefined;

export function melden(text: string) {
	meldung.text = text;
	meldung.sichtbar = true;
	clearTimeout(uhr);
	uhr = setTimeout(() => (meldung.sichtbar = false), 2400);
}
