/** Einen Suchtreffer, Favoriten oder Verlaufseintrag öffnen. */
import { db } from './speicher.svelte';
import { gehe } from './navi.svelte';

export function oeffneSchluessel(schluessel: string) {
	const [art, ...rest] = schluessel.split(':');
	const id = rest.join(':');
	if (art === 'fall' || art === 'vorlage') gehe({ art: 'generator', ref: { art, id } });
	else if (art === 'flow') gehe({ art: 'ablauf', id });
	else if (art === 'prompt') {
		const p = db.prompts.find((x) => x.id === id);
		if (p) gehe({ art: 'generator', ref: p.quelle, zustand: p.zustand, promptId: p.id });
	}
}
