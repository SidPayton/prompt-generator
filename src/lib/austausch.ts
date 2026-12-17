/**
 * Export und Import als `.werkflow-prompt`-Datei: JSON mit Formatkennung und
 * Version. Beim Import wird jede Datei geprüft (zod); gleiche IDs werden
 * umbenannt statt überschrieben, Verweise ziehen mit.
 */
import { z } from 'zod';
import { db, jetzt, neueId } from './speicher.svelte';
import type { EigeneVorlage, Flow, GespeicherterPrompt, Ref } from './typen';
import { vorlageSchema } from './vorlagen';
import { kopie } from './zustand';

export const FORMAT = 'werkflow-prompt';
export const FORMAT_VERSION = 1;

const ref = z.object({ art: z.enum(['fall', 'vorlage']), id: z.string().min(1).max(40) });
const zustand = z.object({
	sel: z.record(z.string(), z.union([z.number(), z.literal('own'), z.null(), z.string().max(20000), z.array(z.union([z.number(), z.literal('own')]))])),
	own: z.record(z.string(), z.string().max(2000)),
	sw: z.record(z.string(), z.boolean()),
});
const promptSchema = z.object({
	id: z.string().min(1).max(40),
	name: z.string().min(1).max(120),
	quelle: ref,
	zustand,
	text: z.string().max(40000),
	erstellt: z.string(),
	geaendert: z.string(),
});
const flowSchema = z.object({
	id: z.string().min(1).max(40),
	name: z.string().min(1).max(120),
	kurz: z.string().max(200),
	felder: z.array(z.object({ id: z.string(), l: z.string().max(80), ph: z.string().max(300).optional(), ziele: z.array(z.object({ schritt: z.string(), baustein: z.string() })) })).max(20),
	schritte: z
		.array(z.object({ id: z.string(), quelle: ref, titel: z.string().max(120).optional(), notiz: z.string().max(600).optional(), zustand, ergebnisEinfuegen: z.boolean() }))
		.min(1)
		.max(20),
	erstellt: z.string(),
	geaendert: z.string(),
});
const paketSchema = z.object({
	format: z.literal(FORMAT),
	version: z.number().int().min(1),
	erstellt: z.string().optional(),
	vorlagen: z.array(vorlageSchema).max(500).default([]),
	flows: z.array(flowSchema).max(500).default([]),
	prompts: z.array(promptSchema).max(2000).default([]),
});
export type Paket = z.infer<typeof paketSchema>;

/** Paket bauen. Flows und Prompts nehmen die eigenen Vorlagen mit, die sie brauchen. */
export function paket(teile: { vorlagen?: string[]; flows?: string[]; prompts?: string[] } | 'alles'): Paket {
	const alles = teile === 'alles';
	const flows = db.flows.filter((f) => alles || teile.flows?.includes(f.id));
	const prompts = db.prompts.filter((p) => alles || teile.prompts?.includes(p.id));
	const noetig = new Set(alles ? db.vorlagen.map((v) => v.id) : (teile.vorlagen ?? []));
	for (const f of flows) for (const s of f.schritte) if (s.quelle.art === 'vorlage') noetig.add(s.quelle.id);
	for (const p of prompts) if (p.quelle.art === 'vorlage') noetig.add(p.quelle.id);
	return kopie({
		format: FORMAT,
		version: FORMAT_VERSION,
		erstellt: jetzt(),
		vorlagen: db.vorlagen.filter((v) => noetig.has(v.id)),
		flows,
		prompts,
	});
}

export const alsText = (p: Paket) => JSON.stringify(p, null, '\t');

/** Datei lesen und prüfen. Wirft einen Fehler mit verständlicher Meldung. */
export function lesen(text: string): Paket {
	let roh: unknown;
	try {
		roh = JSON.parse(text);
	} catch {
		throw new Error('Die Datei ist keine gültige Prompt-Generator-Datei.');
	}
	const f = roh as { format?: unknown; version?: unknown };
	if (f?.format !== FORMAT) throw new Error('Die Datei ist keine Prompt-Generator-Datei.');
	if (typeof f.version === 'number' && f.version > FORMAT_VERSION)
		throw new Error('Die Datei stammt aus einer neueren Version der App. Bitte die App aktualisieren.');
	const r = paketSchema.safeParse(roh);
	if (!r.success) throw new Error(`Die Datei ist beschädigt: ${r.error.issues[0]?.message ?? 'unbekannter Fehler'}`);
	return r.data as Paket;
}

/** Übernimmt ein Paket. Vorhandene IDs bekommen eine neue, Verweise werden angepasst. */
export function importieren(p: Paket) {
	const neuV = new Map<string, string>();
	const vorlagen: EigeneVorlage[] = p.vorlagen.map((v) => {
		const id = db.vorlagen.some((x) => x.id === v.id) ? `v-${neueId()}` : v.id;
		neuV.set(v.id, id);
		return { ...(v as EigeneVorlage), id };
	});
	const umbiegen = (r: Ref): Ref => (r.art === 'vorlage' && neuV.has(r.id) ? { art: 'vorlage', id: neuV.get(r.id)! } : r);
	const flows: Flow[] = p.flows.map((f) => ({
		...(f as Flow),
		id: db.flows.some((x) => x.id === f.id) || f.id.startsWith('b-') ? `f-${neueId()}` : f.id,
		schritte: f.schritte.map((s) => ({ ...s, quelle: umbiegen(s.quelle) })),
	}));
	const prompts: GespeicherterPrompt[] = p.prompts.map((x) => ({
		...(x as GespeicherterPrompt),
		id: db.prompts.some((y) => y.id === x.id) ? neueId() : x.id,
		quelle: umbiegen(x.quelle),
	}));
	db.vorlagen.unshift(...vorlagen);
	db.flows.unshift(...flows);
	db.prompts.unshift(...prompts);
	return { vorlagen: vorlagen.length, flows: flows.length, prompts: prompts.length };
}

export const beschreibung = (p: { vorlagen: unknown[]; flows: unknown[]; prompts: unknown[] }) =>
	[
		[p.vorlagen.length, 'Vorlage', 'Vorlagen'],
		[p.flows.length, 'Flow', 'Flows'],
		[p.prompts.length, 'Prompt', 'Prompts'],
	]
		.filter(([n]) => n)
		.map(([n, e, m]) => `${n} ${n === 1 ? e : m}`)
		.join(', ') || 'nichts';

/** Dateiname ohne Sonderzeichen, z. B. „angebot-stadtfest.werkflow-prompt“. */
export const dateiname = (name: string) =>
	`${
		name
			.toLowerCase()
			.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '')
			.slice(0, 50) || 'prompts'
	}.${FORMAT}`;

/** Teil als Datei speichern; true, wenn gespeichert. */
export async function teilen(teile: Parameters<typeof paket>[0], name: string): Promise<boolean> {
	const { dateiSpeichern } = await import('./plattform');
	return dateiSpeichern(dateiname(name), alsText(paket(teile)));
}
