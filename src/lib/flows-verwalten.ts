/** Flows anlegen und kopieren (braucht die Daten, darum getrennt von flows.ts). */
import { db, jetzt, neueId } from './speicher.svelte';
import type { Flow } from './typen';
import { kopie } from './zustand';

export function flowKopieren(f: Flow): Flow {
	const neu: Flow = { ...kopie(f), id: `f-${neueId()}`, name: `${f.name} (eigene Fassung)`, erstellt: jetzt(), geaendert: jetzt() };
	db.flows.unshift(neu);
	return neu;
}

export const neuerFlow = (): Flow => ({
	id: `f-${neueId()}`,
	name: '',
	kurz: '',
	felder: [],
	schritte: [],
	erstellt: jetzt(),
	geaendert: jetzt(),
});
