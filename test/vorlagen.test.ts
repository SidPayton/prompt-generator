import { describe, expect, it } from 'vitest';
import { FAELLE, SCHALTER } from '../src/katalog/daten';
import { promptText, startZustand } from '../src/katalog/prompt';
import { EINGEBAUT, vorlageZuFall } from '../src/lib/katalog';
import { bausteinId, neueVorlage, pruefen, vorlageAusFall } from '../src/lib/vorlagen';
import { BEISPIELBILDER, optionVorschau } from '../src/lib/bilder';

describe('Eigene Vorlagen', () => {
	it('eine Kopie jedes eingebauten Falls ist gültig und erzeugt denselben Prompt', () => {
		for (const f of EINGEBAUT) {
			const v = vorlageAusFall(f);
			expect(pruefen(v), f.id).toEqual([]);
			const g = vorlageZuFall(v);
			expect(promptText(g, startZustand(g), SCHALTER), f.id).toBe(promptText(f, startZustand(f), SCHALTER));
			expect(g.w, f.id).toBe(FAELLE.find((x) => x.id === f.id)!.w);
		}
	});
	it('meldet fehlenden Namen, Satz ohne {} und doppelte IDs', () => {
		const v = neueVorlage();
		v.start = 'Schreibe etwas.';
		v.b.push({ ...v.b[0] });
		v.b[1].satz = 'Ton ohne Platzhalter';
		const f = pruefen(v);
		expect(f).toContain('Die Vorlage braucht einen Namen');
		expect(f).toContain('Der Satz braucht {} als Platzhalter für die Auswahl');
		expect(f.some((x) => x.includes('doppelt'))).toBe(true);
	});
	it('Auswahl ohne Optionen ist ungültig', () => {
		const v = { ...neueVorlage(), name: 'Test', start: 'Los.' };
		v.b[1].o = [];
		expect(pruefen(v).some((x) => x.includes('mindestens eine Option'))).toBe(true);
	});
	it('baut eindeutige IDs aus Überschriften', () => {
		expect(bausteinId('Größe & Maße', [])).toBe('groesse-masse');
		expect(bausteinId('Ton', ['ton', 'ton-2'])).toBe('ton-3');
		expect(bausteinId('!!!', [])).toBe('baustein');
	});
});

describe('Bilder an Optionen', () => {
	const mitBild = (bild: string) => {
		const v = neueVorlage();
		v.name = 'Test';
		v.start = 'Schreibe etwas.';
		v.b[1].o![0].bild = bild;
		return v;
	};
	it('nimmt ein eigenes Bild als data-URL an', () => {
		expect(pruefen(mitBild('data:image/jpeg;base64,/9j/4AAQSkZJRg=='))).toEqual([]);
	});
	it('lehnt andere Adressen und zu große Bilder ab', () => {
		expect(pruefen(mitBild('javascript:alert(1)'))).toContain('Ein Bild hat ein unbekanntes Format');
		expect(pruefen(mitBild('https://example.com/a.jpg'))).toContain('Ein Bild hat ein unbekanntes Format');
		expect(pruefen(mitBild('data:image/jpeg;base64,' + 'A'.repeat(100_001)))).toContain('Ein Bild ist zu groß');
	});
	it('kennt alle Beispielbilder des Katalogs', () => {
		expect(BEISPIELBILDER).toHaveLength(54);
		for (const b of BEISPIELBILDER) expect(optionVorschau({ v: b.v })?.bild).toBeTruthy();
		expect(optionVorschau({ v: 'gibt:esnicht' })).toBeUndefined();
	});
});
