/**
 * Abgeleitete Listen für alle Ansichten: eingebaute Fälle plus eigene
 * Vorlagen, Namen zum Nachschlagen und der Suchindex. Rechnet nur neu, wenn
 * sich Vorlagen, Prompts oder Flows ändern.
 */
import { BEISPIEL_FLOWS } from '../beispiele/flows';
import { EINGEBAUT, vorlageZuFall, type AppFall } from './katalog';
import { db } from './speicher.svelte';
import { baueIndex } from './suche';
import type { Flow, Ref } from './typen';
import { refSchluessel } from './typen';

const faelle = $derived<AppFall[]>([...EINGEBAUT, ...db.vorlagen.map(vorlageZuFall)]);
const namen = $derived(new Map(faelle.map((f) => [refSchluessel(f.ref), f.name])));
const flows = $derived<Flow[]>([...db.flows, ...BEISPIEL_FLOWS]);
const suche = $derived(baueIndex(faelle, db.prompts, flows, namen));

export const bestand = {
	get faelle() {
		return faelle;
	},
	get eigene() {
		return faelle.filter((f) => f.eigen);
	},
	get flows() {
		return flows;
	},
	get suche() {
		return suche;
	},
	name: (r: Ref) => namen.get(refSchluessel(r)) ?? 'Gelöschte Vorlage',
	fall: (r: Ref) => faelle.find((f) => f.ref.art === r.art && f.id === r.id),
	flow: (id: string) => flows.find((f) => f.id === id),
	istBeispiel: (id: string) => BEISPIEL_FLOWS.some((f) => f.id === id),
};
