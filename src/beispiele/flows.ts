/**
 * Mitgelieferte Beispiel-Flows. Sie lassen sich direkt starten; zum Ändern
 * legt die App eine eigene Kopie an. Die Bausteine beziehen sich auf die IDs im
 * Katalog; test/flows.test.ts prüft, dass es sie noch gibt.
 */
import type { Flow, ZustandJson } from '../lib/typen';

const Z = (sel: ZustandJson['sel'] = {}, own: Record<string, string> = {}): ZustandJson => ({ sel, own, sw: {} });
const STAND = '2026-12-17T00:00:00.000Z';

export const BEISPIEL_FLOWS: Flow[] = [
	{
		id: 'b-kunde',
		name: 'Kundenbesuch vorbereiten',
		kurz: 'Unternehmen recherchieren, Gespräch vorbereiten, Agenda schicken',
		felder: [
			{ id: 'firma', l: 'Unternehmen', ph: 'zum Beispiel Stadtwerke Musterstadt', ziele: [{ schritt: 's1', baustein: 'firma' }, { schritt: 's2', baustein: 'mit' }] },
			{ id: 'ziel', l: 'Ziel des Termins', ph: 'zum Beispiel Auftrag für das Sommerfest gewinnen', ziele: [{ schritt: 's2', baustein: 'ziel' }, { schritt: 's3', baustein: 'anlass' }] },
		],
		schritte: [
			{ id: 's1', quelle: { art: 'fall', id: 'firma' }, titel: 'Unternehmen recherchieren', zustand: Z({ anlass: 0, inhalt: [0, 1, 2, 4] }), ergebnisEinfuegen: false },
			{ id: 's2', quelle: { art: 'fall', id: 'gespraech-vor' }, titel: 'Gespräch vorbereiten', notiz: 'Im selben Chat weiter, dann kennt die KI die Recherche schon.', zustand: Z({ art: 0, teile: [0, 1, 2] }), ergebnisEinfuegen: false },
			{ id: 's3', quelle: { art: 'fall', id: 'agenda' }, titel: 'Agenda für den Termin', notiz: 'Auch im selben Chat. Die Agenda kannst du vorab an den Kunden schicken.', zustand: Z({ dauer: 1, ziel: 0, form: 0 }), ergebnisEinfuegen: false },
		],
		erstellt: STAND,
		geaendert: STAND,
	},
	{
		id: 'b-praesi',
		name: 'Präsentation von Null',
		kurz: 'Erst recherchieren, dann die Folien bauen lassen',
		felder: [{ id: 'thema', l: 'Thema', ph: 'zum Beispiel Besucherlenkung auf Stadtfesten', ziele: [{ schritt: 's1', baustein: 'thema' }, { schritt: 's2', baustein: 'thema' }] }],
		schritte: [
			{ id: 's1', quelle: { art: 'fall', id: 'recherche' }, titel: 'Thema recherchieren', notiz: 'Am besten mit tiefer Recherche in ChatGPT oder Gemini.', zustand: Z({ tiefe: 1, form: 1 }), ergebnisEinfuegen: false },
			{ id: 's2', quelle: { art: 'fall', id: 'pptx' }, titel: 'Folien erstellen', notiz: 'Neuer Chat in Claude, das baut die PowerPoint-Datei. Füge die Recherche unten ein.', zustand: Z({ anzahl: 2, extra: [0, 1] }), ergebnisEinfuegen: true },
		],
		erstellt: STAND,
		geaendert: STAND,
	},
	{
		id: 'b-nachbereiten',
		name: 'Besprechung nachbereiten',
		kurz: 'Protokoll schreiben und an alle schicken',
		felder: [],
		schritte: [
			{ id: 's1', quelle: { art: 'fall', id: 'protokoll' }, titel: 'Protokoll', zustand: Z({ teile: [0, 1, 2, 3, 4], form: 0 }), ergebnisEinfuegen: false },
			{
				id: 's2',
				quelle: { art: 'fall', id: 'mail' },
				titel: 'Protokoll verschicken',
				notiz: 'Im selben Chat weiter.',
				zustand: Z(
					{ anlass: 'own', an: 3, inhalt: 'Das Protokoll von eben. Dank für die Teilnahme, Hinweis auf die Aufgaben mit Frist.', extra: [0] },
					{ anlass: 'Protokoll an alle Teilnehmenden schicken' },
				),
				ergebnisEinfuegen: false,
			},
		],
		erstellt: STAND,
		geaendert: STAND,
	},
	{
		id: 'b-post',
		name: 'Social-Media-Post mit Bild',
		kurz: 'Text für LinkedIn und das passende Bild',
		felder: [
			{ id: 'thema', l: 'Worum es geht', ph: 'zum Beispiel Stadtfest mit 40.000 Gästen sicher begleitet', ziele: [{ schritt: 's1', baustein: 'thema' }] },
			{ id: 'motiv', l: 'Bildmotiv', ph: 'zum Beispiel Team in Warnwesten vor der Bühne, abends', ziele: [{ schritt: 's2', baustein: 'motiv' }] },
		],
		schritte: [
			{ id: 's1', quelle: { art: 'fall', id: 'social' }, titel: 'Post schreiben', zustand: Z({ plattform: 0, ziel: 0, extra: [0, 2] }), ergebnisEinfuegen: false },
			{ id: 's2', quelle: { art: 'fall', id: 'bild' }, titel: 'Bild erzeugen', notiz: 'Für Bilder ChatGPT oder Gemini nehmen. Claude erzeugt keine Bilder.', zustand: Z({ wofuer: 1, format: 1, ohne: [0, 1, 3] }), ergebnisEinfuegen: false },
		],
		erstellt: STAND,
		geaendert: STAND,
	},
	{
		id: 'b-sicherheit',
		name: 'Sicherheitskonzept-Abschnitt',
		kurz: 'Gliederung ableiten, Gefährdungen prüfen, Rückfragen an Behörden',
		felder: [{ id: 'veranst', l: 'Veranstaltung', ph: 'zum Beispiel Stadtfest Musterstadt, 3 Tage, 40.000 Gäste', ziele: [{ schritt: 's2', baustein: 'veranst' }] }],
		schritte: [
			{ id: 's1', quelle: { art: 'fall', id: 'sk-gliederung' }, titel: 'Gliederung und Textbausteine', notiz: 'Nur im Business-Konto mit Auftragsverarbeitungsvertrag, oder Namen vorher durch Platzhalter ersetzen.', zustand: Z(), ergebnisEinfuegen: false },
			{ id: 's2', quelle: { art: 'fall', id: 'sk-sparring' }, titel: 'Gefährdungen durchsprechen', zustand: Z({ fokus: [0, 1, 3] }), ergebnisEinfuegen: false },
			{ id: 's3', quelle: { art: 'fall', id: 'sk-mail' }, titel: 'Rückfragen an die Behörde', notiz: 'Im selben Chat weiter, dann greift die KI die offenen Punkte auf.', zustand: Z({ an: 0, punkt: 'Die offenen Punkte aus dem Gefährdungs-Sparring, die wir mit der Behörde klären müssen.' }), ergebnisEinfuegen: false },
		],
		erstellt: STAND,
		geaendert: STAND,
	},
];
