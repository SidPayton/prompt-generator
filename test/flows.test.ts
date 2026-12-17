import { describe, expect, it } from 'vitest';
import { BEISPIEL_FLOWS } from '../src/beispiele/flows';
import { SCHALTER } from '../src/katalog/daten';
import { promptText } from '../src/katalog/prompt';
import { EINGEBAUT } from '../src/lib/katalog';
import { anhang, leererLauf, schrittZustand, zieleVorschlagen } from '../src/lib/flows';
import { ausJson } from '../src/lib/zustand';

const fall = (id: string) => EINGEBAUT.find((f) => f.id === id)!;

describe('Beispiel-Flows', () => {
	it.each(BEISPIEL_FLOWS.map((f) => [f.name, f] as const))('%s verweist nur auf vorhandene Fälle und Bausteine', (_, flow) => {
		for (const s of flow.schritte) {
			const f = fall(s.quelle.id);
			expect(f, s.quelle.id).toBeDefined();
			for (const k of Object.keys(s.zustand.sel)) expect(f.b.map((b) => b.id), `${f.id}.${k}`).toContain(k);
		}
		for (const feld of flow.felder)
			for (const z of feld.ziele) {
				const s = flow.schritte.find((x) => x.id === z.schritt)!;
				expect(s, z.schritt).toBeDefined();
				expect(fall(s.quelle.id).b.map((b) => b.id), `${feld.id} → ${z.baustein}`).toContain(z.baustein);
			}
	});
	it('gemeinsame Felder landen im Prompt', () => {
		const flow = BEISPIEL_FLOWS.find((f) => f.id === 'b-kunde')!;
		const lauf = { ...leererLauf(), werte: { firma: 'Stadtwerke Musterstadt', ziel: 'Rahmenvertrag für die Wartung' } };
		const f1 = fall('firma');
		const t1 = promptText(f1, ausJson(f1, schrittZustand(flow, 's1', f1, lauf)), SCHALTER);
		expect(t1).toContain('Stadtwerke Musterstadt');
		const f2 = fall('gespraech-vor');
		const t2 = promptText(f2, ausJson(f2, schrittZustand(flow, 's2', f2, lauf)), SCHALTER);
		expect(t2).toContain('Stadtwerke Musterstadt');
		expect(t2).toContain('Rahmenvertrag für die Wartung');
	});
	it('Feldwert in einer Auswahl mit eigenem Text', () => {
		const flow = BEISPIEL_FLOWS.find((f) => f.id === 'b-kunde')!;
		const f3 = fall('agenda');
		const z = schrittZustand(flow, 's3', f3, { ...leererLauf(), werte: { ziel: 'Auftrag gewinnen' } });
		expect(promptText(f3, ausJson(f3, z), SCHALTER)).toContain('Auftrag gewinnen');
	});
	it('Ergebnis des vorigen Schritts wird angehängt, sonst eine Lücke', () => {
		const flow = BEISPIEL_FLOWS.find((f) => f.id === 'b-praesi')!;
		expect(anhang(flow, 0, leererLauf())).toBe('');
		expect(anhang(flow, 1, leererLauf())).toContain('[ERGEBNIS AUS SCHRITT 1]');
		expect(anhang(flow, 1, { ...leererLauf(), ergebnisse: { s2: 'Drei Kernaussagen' } })).toContain('Drei Kernaussagen');
	});
	it('schlägt Ziele nach gleichem Namen vor', () => {
		const ziele = zieleVorschlagen({ l: 'Thema' }, [
			{ id: 'a', fall: fall('recherche') },
			{ id: 'b', fall: fall('pptx') },
			{ id: 'c', fall: fall('agenda') },
		]);
		expect(ziele).toEqual([
			{ schritt: 'a', baustein: 'thema' },
			{ schritt: 'b', baustein: 'thema' },
		]);
	});
});
