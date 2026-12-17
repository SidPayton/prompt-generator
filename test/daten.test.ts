import { beforeEach, describe, expect, it } from 'vitest';
import { alsText, dateiname, importieren, lesen, paket } from '../src/lib/austausch';
import { BEISPIEL_FLOWS } from '../src/beispiele/flows';
import { db, leer, migrieren } from '../src/lib/speicher.svelte';
import { EINGEBAUT } from '../src/lib/katalog';
import { vorlageAusFall } from '../src/lib/vorlagen';
import { kopie } from '../src/lib/zustand';

beforeEach(() => Object.assign(db, leer()));

describe('Speicher', () => {
	it('füllt fehlende Teile auf und kürzt den Verlauf', () => {
		const d = migrieren({ version: 1, favoriten: ['fall:mail', 3], verlauf: Array(80).fill({}) });
		expect(d.favoriten).toEqual(['fall:mail']);
		expect(d.verlauf).toHaveLength(50);
		expect(d.einstellungen.darstellung).toBe('geraet');
		expect(migrieren(null)).toEqual(leer());
	});
	it('lehnt Daten einer neueren App ab', () => {
		expect(() => migrieren({ version: 2 })).toThrow(/neueren Version/);
	});
});

describe('Export und Import', () => {
	it('hin und zurück, mit neuen IDs und mitgezogenen Verweisen', () => {
		const v = vorlageAusFall(EINGEBAUT.find((f) => f.id === 'mail')!);
		db.vorlagen.push(v);
		const flow = { ...kopie(BEISPIEL_FLOWS[0]), id: 'f-eins' };
		flow.schritte[0].quelle = { art: 'vorlage' as const, id: v.id };
		db.flows.push(flow);
		db.prompts.push({ id: 'p1', name: 'Meine Mail', quelle: { art: 'vorlage', id: v.id }, zustand: { sel: {}, own: {}, sw: {} }, text: 'x', erstellt: '', geaendert: '' });

		// Nur den Flow exportieren: die Vorlage kommt automatisch mit.
		const p = lesen(alsText(paket({ flows: ['f-eins'] })));
		expect(p.vorlagen.map((x) => x.id)).toEqual([v.id]);
		expect(p.prompts).toHaveLength(0);

		const n = importieren(lesen(alsText(paket('alles'))));
		expect(n).toEqual({ vorlagen: 1, flows: 1, prompts: 1 });
		expect(db.vorlagen).toHaveLength(2);
		const neueV = db.vorlagen[0].id;
		expect(neueV).not.toBe(v.id);
		expect(db.flows[0].id).not.toBe('f-eins');
		expect(db.flows[0].schritte[0].quelle).toEqual({ art: 'vorlage', id: neueV });
		expect(db.prompts[0].quelle).toEqual({ art: 'vorlage', id: neueV });
	});
	it('meldet fremde und kaputte Dateien verständlich', () => {
		expect(() => lesen('kein json')).toThrow(/keine gültige/);
		expect(() => lesen('{"format":"anderes"}')).toThrow(/keine Prompt-Generator-Datei/);
		expect(() => lesen('{"format":"werkflow-prompt","version":9}')).toThrow(/neueren Version/);
		expect(() => lesen('{"format":"werkflow-prompt","version":1,"vorlagen":[{"id":"x"}]}')).toThrow(/beschädigt/);
	});
	it('baut saubere Dateinamen', () => {
		expect(dateiname('Angebot für Wartungsverträge!')).toBe('angebot-fuer-wartungsvertraege.werkflow-prompt');
	});
});
