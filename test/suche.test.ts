import { describe, expect, it } from 'vitest';
import { EINGEBAUT } from '../src/lib/katalog';
import { baueIndex } from '../src/lib/suche';

const suche = baueIndex(EINGEBAUT, [], [], new Map());
const erster = (q: string) => suche(q)[0]?.id;

describe('Suche', () => {
	it('findet Wortanfänge', () => expect(erster('protok')).toBe('protokoll'));
	it('verzeiht Tippfehler', () => {
		expect(erster('protkol')).toBe('protokoll');
		expect(erster('präsentaion')).toBe('pptx');
	});
	it('ignoriert Umlaute und Groß- und Kleinschreibung', () => expect(erster('UBERSETZEN')).toBe('uebersetzen'));
	it('findet über Suchwörter', () => expect(suche('beschwerde').length).toBeGreaterThan(0));
	it('nimmt ein passendes Wort, wenn nicht alle passen', () => expect(suche('protokoll xylophon').length).toBeGreaterThan(0));
});
