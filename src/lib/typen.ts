/**
 * Was die App speichert. Alles liegt in einer JSON-Datei im App-Datenordner
 * (siehe plattform.ts) und trägt eine Versionsnummer, damit spätere Fassungen
 * alte Daten umbauen können (speicher.svelte.ts → migrieren).
 */
import type { Darstellung } from './plattform';

/** Verweis auf einen Anwendungsfall: eingebaut (aus dem Katalog) oder eigene Vorlage. */
export interface Ref {
	art: 'fall' | 'vorlage';
	id: string;
}
export const refSchluessel = (r: Ref) => `${r.art}:${r.id}`;

/** Auswahl eines Generators, als JSON speicherbar (Mengen werden zu Listen). */
export interface ZustandJson {
	sel: Record<string, number | 'own' | null | string | (number | 'own')[]>;
	own: Record<string, string>;
	sw: Record<string, boolean>;
}

export interface OptionRoh {
	t: string;
	p?: string;
	ex?: string;
	/** Schlüssel eines Beispielbilds oder einer gezeichneten Vorschau, etwa „style:aqua“ */
	v?: string;
	g?: string;
	/** eigenes Bild als data-URL, 240 × 160 (siehe lib/bilder.ts) */
	bild?: string;
}
export interface BausteinRoh {
	id: string;
	l: string;
	t: 'one' | 'multi' | 'text' | 'area';
	satz: string;
	o?: OptionRoh[];
	eigen?: boolean;
	def?: number | number[] | null;
	zeige?: number;
	pflicht?: boolean;
	ph?: string;
	eph?: string;
	farbwahl?: boolean;
}

/** Eigene Vorlage: dieselbe Form wie ein eingebauter Fall, plus Verwaltung. */
export interface EigeneVorlage {
	id: string;
	name: string;
	/** Kategorie-ID aus dem Katalog oder ein eigener Name */
	kat: string;
	kurz: string;
	start: string;
	ende?: string;
	tipp?: string;
	d: 'frei' | 'business';
	ohneSchalter?: boolean;
	/** Schlüssel aus WERKZEUG_VORGABEN */
	werkzeug: string;
	such?: string;
	pruef: string[];
	weiter: [string, string][];
	b: BausteinRoh[];
	/** eingebauter Fall, aus dem die Vorlage kopiert wurde */
	basis?: string;
	erstellt: string;
	geaendert: string;
}

export interface GespeicherterPrompt {
	id: string;
	name: string;
	quelle: Ref;
	zustand: ZustandJson;
	/** Prompt-Text beim Speichern, für Suche und Vorschau */
	text: string;
	erstellt: string;
	geaendert: string;
}

export interface Verlaufseintrag {
	zeit: string;
	quelle: Ref;
	name: string;
	zustand: ZustandJson;
	text: string;
}

/** Ein Wert, den der Flow einmal abfragt und in mehrere Schritte einträgt. */
export interface FlowFeld {
	id: string;
	l: string;
	ph?: string;
	ziele: { schritt: string; baustein: string }[];
}
export interface FlowSchritt {
	id: string;
	quelle: Ref;
	titel?: string;
	/** Hinweis für diesen Schritt, z. B. „im selben Chat weiter“ */
	notiz?: string;
	zustand: ZustandJson;
	/** Ergebnis des vorigen Schritts einfügen lassen (für einen neuen Chat) */
	ergebnisEinfuegen: boolean;
}
export interface Flow {
	id: string;
	name: string;
	kurz: string;
	felder: FlowFeld[];
	schritte: FlowSchritt[];
	erstellt: string;
	geaendert: string;
}
/** Wo jemand in einem Flow gerade steht. */
export interface FlowLauf {
	werte: Record<string, string>;
	zustaende: Record<string, ZustandJson>;
	ergebnisse: Record<string, string>;
	erledigt: string[];
	aktiv: number;
}

export interface Einstellungen {
	darstellung: Darstellung;
	/** globales Tastenkürzel für das Schnellfenster */
	kuerzel: string;
	/** Einführung beim ersten Start schon gesehen */
	einfuehrung: boolean;
}

export interface Daten {
	version: 1;
	favoriten: string[];
	verlauf: Verlaufseintrag[];
	prompts: GespeicherterPrompt[];
	vorlagen: EigeneVorlage[];
	flows: Flow[];
	laeufe: Record<string, FlowLauf>;
	einstellungen: Einstellungen;
}
