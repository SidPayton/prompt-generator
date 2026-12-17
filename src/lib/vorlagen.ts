/**
 * Eigene Vorlagen: anlegen, aus einem eingebauten Fall kopieren, prüfen.
 * Das zod-Schema gilt beim Speichern im Editor und beim Import von Dateien.
 */
import { z } from 'zod';
import { BILD_MAX, BILD_MUSTER } from './bilder';
import type { AppFall } from './katalog';
import { vorgabeVon } from './katalog';
import { jetzt, neueId } from './speicher.svelte';
import type { BausteinRoh, EigeneVorlage } from './typen';
import { kopie } from './zustand';

const text = (max: number) => z.string().max(max);
const option = z.object({
	t: text(200).min(1, 'Jede Option braucht eine Anzeige'),
	p: text(600).optional(),
	ex: text(400).optional(),
	v: text(200).optional(),
	g: text(80).optional(),
	bild: z.string().max(BILD_MAX, 'Ein Bild ist zu groß').regex(BILD_MUSTER, 'Ein Bild hat ein unbekanntes Format').optional(),
});

export const bausteinSchema = z
	.object({
		id: z.string().regex(/^[a-z0-9-]{1,40}$/, 'ID nur aus Kleinbuchstaben, Ziffern und Bindestrich'),
		l: text(80).min(1, 'Jeder Baustein braucht eine Überschrift'),
		t: z.enum(['one', 'multi', 'text', 'area']),
		satz: text(400).refine((s) => s.includes('{}'), 'Der Satz braucht {} als Platzhalter für die Auswahl'),
		o: z.array(option).max(60).optional(),
		eigen: z.boolean().optional(),
		def: z.union([z.number().int().min(0), z.array(z.number().int().min(0)), z.null()]).optional(),
		zeige: z.number().int().min(1).optional(),
		pflicht: z.boolean().optional(),
		ph: text(300).optional(),
		eph: text(300).optional(),
		farbwahl: z.boolean().optional(),
	})
	.superRefine((b, ctx) => {
		const auswahl = b.t === 'one' || b.t === 'multi';
		if (auswahl && !b.o?.length) ctx.addIssue({ code: 'custom', message: `„${b.l}“: Eine Auswahl braucht mindestens eine Option`, path: ['o'] });
		if (!auswahl && b.o?.length) ctx.addIssue({ code: 'custom', message: `„${b.l}“: Ein Textfeld hat keine Optionen`, path: ['o'] });
	});

export const vorlageSchema = z
	.object({
		id: z.string().min(1).max(40),
		name: text(120).min(1, 'Die Vorlage braucht einen Namen'),
		kat: text(80).min(1, 'Bitte eine Kategorie wählen'),
		kurz: text(200),
		start: text(2000).min(1, 'Der Starttext darf nicht leer sein'),
		ende: text(2000).optional(),
		tipp: text(1000).optional(),
		d: z.enum(['frei', 'business']),
		ohneSchalter: z.boolean().optional(),
		werkzeug: text(40),
		such: text(400).optional(),
		pruef: z.array(text(300)).max(20),
		weiter: z.array(z.tuple([text(80), text(1000)])).max(20),
		b: z.array(bausteinSchema).max(40),
		basis: text(40).optional(),
		erstellt: z.string(),
		geaendert: z.string(),
	})
	.superRefine((v, ctx) => {
		const ids = new Set<string>();
		for (const b of v.b) {
			if (ids.has(b.id)) ctx.addIssue({ code: 'custom', message: `Die ID „${b.id}“ kommt doppelt vor`, path: ['b'] });
			ids.add(b.id);
		}
	});

/** Fehlermeldungen für den Editor, ohne Doppelte. */
export function pruefen(v: EigeneVorlage): string[] {
	const r = vorlageSchema.safeParse(v);
	return r.success ? [] : [...new Set(r.error.issues.map((i) => i.message))];
}

export function neueVorlage(): EigeneVorlage {
	return {
		id: `v-${neueId()}`,
		name: '',
		kat: 'schreiben',
		kurz: '',
		start: '',
		d: 'frei',
		werkzeug: 'text',
		pruef: [],
		weiter: [],
		b: [
			{ id: 'thema', l: 'Thema', t: 'area', satz: 'Worum es geht:\n{}', pflicht: true, ph: 'Stichpunkte oder ein paar Sätze' },
			{ id: 'ton', l: 'Ton', t: 'one', satz: 'Ton: {}.', eigen: true, o: [{ t: 'freundlich' }, { t: 'sachlich' }, { t: 'locker' }] },
		],
		erstellt: jetzt(),
		geaendert: jetzt(),
	};
}

export function vorlageAusFall(f: AppFall): EigeneVorlage {
	return {
		id: `v-${neueId()}`,
		name: `${f.name} (eigene Fassung)`,
		kat: f.kat,
		kurz: f.kurz,
		start: f.start,
		ende: f.ende,
		tipp: f.tipp,
		d: f.d,
		ohneSchalter: f.ohneSchalter,
		werkzeug: vorgabeVon(f),
		such: f.such,
		pruef: [...f.pruef],
		weiter: f.weiter.map(([a, b]) => [a, b] as [string, string]),
		b: kopie(f.b) as BausteinRoh[],
		basis: f.eigen ? f.basis : f.id,
		erstellt: jetzt(),
		geaendert: jetzt(),
	};
}

/** Eine neue, eindeutige Baustein-ID aus der Überschrift. */
export function bausteinId(l: string, vorhanden: string[]) {
	const basis =
		l
			.toLowerCase()
			.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '')
			.slice(0, 30) || 'baustein';
	let id = basis;
	for (let n = 2; vorhanden.includes(id); n++) id = `${basis}-${n}`;
	return id;
}
