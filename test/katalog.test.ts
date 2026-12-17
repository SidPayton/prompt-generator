/**
 * Die App muss dieselben Prompts erzeugen wie die Webseite. web-prompts.json
 * enthält den Start-Prompt jeder gebauten Seite der Webseite (katalog-sync).
 */
import { describe, expect, it } from 'vitest';
import web from './web-prompts.json';
import { FAELLE, SCHALTER } from '../src/katalog/daten';
import { promptText, startZustand } from '../src/katalog/prompt';
import { ausJson, zuJson } from '../src/lib/zustand';

describe('Katalog', () => {
	it('enthält alle Fälle der Webseite', () => {
		expect(FAELLE.map((f) => f.id).sort()).toEqual(Object.keys(web).sort());
	});
	it.each(FAELLE.map((f) => [f.id, f] as const))('%s: gleicher Start-Prompt wie auf der Webseite', (id, f) => {
		expect(promptText(f, startZustand(f), SCHALTER)).toBe((web as Record<string, string>)[id]);
	});
	it('Zustand übersteht Speichern und Laden', () => {
		for (const f of FAELLE) {
			const z = startZustand(f);
			const zurueck = ausJson(f, JSON.parse(JSON.stringify(zuJson(z))));
			expect(promptText(f, zurueck, SCHALTER)).toBe(promptText(f, z, SCHALTER));
		}
	});
	it('ungültige gespeicherte Werte fallen weg', () => {
		const f = FAELLE.find((x) => x.id === 'mail')!;
		const z = ausJson(f, { sel: { ton: 999, extra: [0, 77], gibtsnicht: 1 }, own: { fremd: 'x' }, sw: { quatsch: true } });
		const start = startZustand(f);
		expect(z.sel.ton).toBe(start.sel.ton);
		expect([...(z.sel.extra as Set<number>)]).toEqual([0]);
		expect(z.own).not.toHaveProperty('fremd');
		expect(z.sw).not.toHaveProperty('quatsch');
	});
});
