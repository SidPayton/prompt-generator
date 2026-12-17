/**
 * Zustand eines Generators speichern und wiederherstellen. Der Katalog kann
 * sich ändern (neue Optionen, umbenannte Bausteine); beim Laden zählt darum
 * nur, was zum aktuellen Fall noch passt, der Rest fällt still weg.
 */
import { startZustand, type FallKern, type Zustand } from '../katalog/prompt';
import type { ZustandJson } from './typen';

export function zuJson(z: Zustand): ZustandJson {
	const sel: ZustandJson['sel'] = {};
	for (const [k, v] of Object.entries(z.sel)) sel[k] = v instanceof Set ? [...v] : v;
	return { sel, own: { ...z.own }, sw: { ...z.sw } };
}

export function ausJson(f: FallKern, j: ZustandJson | undefined): Zustand {
	const z = startZustand(f);
	if (!j) return z;
	for (const b of f.b) {
		if (!(b.id in j.sel)) continue;
		const v = j.sel[b.id];
		const n = b.o?.length ?? 0;
		const gueltig = (i: unknown): i is number | 'own' =>
			(i === 'own' && !!b.eigen) || (typeof i === 'number' && Number.isInteger(i) && i >= 0 && i < n);
		if (b.t === 'one') {
			if (v === null || gueltig(v)) z.sel[b.id] = v;
		} else if (b.t === 'multi') {
			if (Array.isArray(v)) z.sel[b.id] = new Set(v.filter(gueltig));
		} else if (typeof v === 'string') z.sel[b.id] = v;
	}
	for (const [k, v] of Object.entries(j.own ?? {})) if (f.b.some((b) => b.id === k)) z.own[k] = v;
	for (const [k, v] of Object.entries(j.sw ?? {})) if (k in z.sw) z.sw[k] = !!v;
	return z;
}

/** Tiefe Kopie, damit gespeicherte Stände nicht mitändern. */
export const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x));
