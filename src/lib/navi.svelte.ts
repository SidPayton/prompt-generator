/**
 * Welche Ansicht gerade offen ist, mit Rückweg. Die App hat keine Adressen,
 * darum reicht ein kleiner Stapel statt eines Routers.
 */
import type { Ref, ZustandJson } from './typen';

export type Ansicht =
	| { art: 'bibliothek'; kat?: string }
	| { art: 'generator'; ref: Ref; zustand?: ZustandJson; promptId?: string }
	| { art: 'favoriten' }
	| { art: 'prompts' }
	| { art: 'vorlagen' }
	| { art: 'vorlage'; id: string }
	| { art: 'flows' }
	| { art: 'flow'; id: string }
	| { art: 'ablauf'; id: string }
	| { art: 'einstellungen' }
	| { art: 'ueber' };

export const navi = $state({ jetzt: { art: 'bibliothek' } as Ansicht, zurueck: [] as Ansicht[] });

export function gehe(a: Ansicht, ersetzen = false) {
	if (!ersetzen) navi.zurueck.push(navi.jetzt);
	if (navi.zurueck.length > 30) navi.zurueck.shift();
	navi.jetzt = a;
	document.querySelector('.inhalt')?.scrollTo({ top: 0 });
}

export function zurueck() {
	const a = navi.zurueck.pop();
	if (a) navi.jetzt = a;
}
