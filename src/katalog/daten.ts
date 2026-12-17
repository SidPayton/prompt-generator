/* ACHTUNG: automatisch kopiert aus werkflow-studio-website/src/lib/prompt-generator/daten.ts
   Nicht hier ändern, sondern dort, dann `pnpm katalog`. */
/**
 * Daten des Prompt-Generators (/werkzeuge/prompt-generator).
 *
 * Alles, was sich ändert, steht hier: Kategorien, Anwendungsfälle, Bausteine,
 * Werkzeug-Hinweise, Prüfpunkte und Folge-Prompts. Seiten und Skript lesen
 * nur diese Daten; ein neuer Anwendungsfall in `ROH` bekommt beim nächsten
 * Build automatisch seine eigene Seite.
 *
 * Baustein-Typen:  one = eine Wahl · multi = mehrere · text = kurze Eingabe · area = langer Text
 * Option:          "Text" oder { t: Anzeige, p: Text im Prompt, v: Vorschau, ex: Beispielsatz, g: Gruppe }
 * satz:            wie der Baustein im Prompt erscheint, {} wird ersetzt
 * Vorschau `v`:    „art:schlüssel“. Für style, persp, light, bg und logo liegt das Bild unter
 *                  src/assets/prompt-generator/art-schlüssel.webp (erzeugt mit ChatGPT, Dezember 2026),
 *                  alles andere zeichnet vorschau.ts.
 *
 * Herkunft: Prototyp aus der Schulung für Samson (Dezember 2026).
 */

export type Option = string | { t: string; p?: string; v?: string; ex?: string; g?: string };
export interface Baustein {
	id: string;
	/** Überschrift des Bausteins */
	l: string;
	t: 'one' | 'multi' | 'text' | 'area';
	satz: string;
	o?: Option[];
	/** „+ eigener Text“ anbieten (Standard bei Auswahl-Bausteinen: ja) */
	eigen?: boolean;
	/** Vorauswahl: Index (one), Liste (multi) oder null für leer. Ohne Angabe: erste Option (one) */
	def?: number | number[] | null;
	/** nur so viele Optionen zeigen, der Rest hinter „+ n weitere“ */
	zeige?: number;
	pflicht?: boolean;
	ph?: string;
	/** Platzhalter für den eigenen Text */
	eph?: string;
	farbwahl?: boolean;
}
export interface Kategorie { id: string; name: string; kurz: string; profi?: boolean }
export interface Werkzeug { n: string; lg?: string; txt?: string }
/** [Werkzeug, Eignung 0–3, kostenlos 0 nein / 1 begrenzt / 2 ja, Notiz] */
export type Werkzeugzeile = [string, 0 | 1 | 2 | 3, 0 | 1 | 2, string];
export interface Werkzeugtabelle { t: Werkzeugzeile[]; hinweis?: string }
interface RohFall {
	id: string;
	kat: string;
	name: string;
	kurz: string;
	ber: string[];
	w: Werkzeugtabelle;
	d: 'frei' | 'business';
	tipp?: string;
	ohneSchalter?: boolean;
	profi?: boolean;
	start: string;
	b: Baustein[];
	ende?: string;
}
interface Zusatz { such: string; pruef: string[]; weiter: [string, string][] }
export type OptionObj = Exclude<Option, string>;
export interface Fall extends Omit<RohFall, 'b'>, Zusatz {
	b: (Omit<Baustein, 'o'> & { o?: OptionObj[] })[];
}
export interface Schalter { id: string; t: string; p: string }

export const STAND = 'Werkzeug-Angaben Stand Dezember 2026 · vor jedem Einsatz kurz prüfen';

export const KATEGORIEN: Kategorie[] = [
  { id: 'schreiben', name: 'Texte schreiben', kurz: 'Mails, Posts, Anzeigen, Angebote' },
  { id: 'ueberarbeiten', name: 'Texte überarbeiten', kurz: 'Ton, Länge, Sprache, Protokolle, Gegenlesen' },
  { id: 'dateien', name: 'Dateien erstellen', kurz: 'Word, PowerPoint, Checklisten' },
  { id: 'bilder', name: 'Bilder & Grafik', kurz: 'Bilder, Icons, Logos, Diagramme' },
  { id: 'video', name: 'Video & Audio', kurz: 'Clips, Skripte, Transkripte' },
  { id: 'recherche', name: 'Recherchieren', kurz: 'Themen, Optionen, Unternehmen' },
  { id: 'unterlagen', name: 'Unterlagen auswerten', kurz: 'Fragen an Dokumente, Angebote, Fristen, Rückmeldungen' },
  { id: 'tabellen', name: 'Tabellen & Zahlen', kurz: 'Excel, bereinigen, auswerten' },
  { id: 'planen', name: 'Planen & Entscheiden', kurz: 'Ideen, Projekte, Meetings, Entscheidungen, Risiken' },
  { id: 'lernen', name: 'Lernen & Üben', kurz: 'Erklären lassen, Gespräche vorbereiten und üben' },
  { id: 'helfer', name: 'Kleine Helfer bauen', kurz: 'Rechner, Formulare, Skripte · für Fortgeschrittene', profi: true },
];
export const STARTPUNKTE = ['mail', 'pptx', 'protokoll', 'angebote', 'dokument', 'auswerten', 'bild', 'gespraech-vor'];
export const PAKETE: Kategorie[] = [
  { id: 'sicherheit', name: 'Sicherheitskonzepte', kurz: 'Für Konzepte zu Großveranstaltungen' },
];
export const BEREICHE: { id: string; name: string }[] = [
  { id: 'marketing', name: 'Marketing' }, { id: 'vertrieb', name: 'Vertrieb' }, { id: 'personal', name: 'Personal' },
  { id: 'verwaltung', name: 'Verwaltung' }, { id: 'fachlich', name: 'Fachlich' },
];

/* Werkzeug-Hinweise, mehrfach verwendet */
export const TOOLS: Record<string, Werkzeug> = {
  claude: { n: 'Claude', lg: 'claude' }, chatgpt: { n: 'ChatGPT', lg: 'openai' }, gemini: { n: 'Gemini', lg: 'gemini' },
  copilot: { n: 'Copilot', lg: 'microsoft' }, notebooklm: { n: 'NotebookLM', lg: 'google' },
  perplexity: { n: 'Perplexity', txt: 'P' }, kling: { n: 'Kling', txt: 'K' } };
// Werkzeug-Tabelle je Art: [Werkzeug, Eignung 0-3, kostenlos 0 nein / 1 begrenzt / 2 ja, Notiz]
const W = {
  text: { t: [['claude', 3, 2, 'mit Tageslimit'], ['chatgpt', 3, 2, 'mit Tageslimit'], ['gemini', 2, 2, 'mit Tageslimit']] },
  datei: { t: [['claude', 3, 2, 'Word, Excel, PowerPoint'], ['chatgpt', 2, 2, 'mit Tageslimit'], ['copilot', 2, 0, 'nur mit Microsoft 365']],
    hinweis: 'Die Add-ins direkt in Word, Excel und PowerPoint brauchen ein bezahltes Konto.' },
  bild: { t: [['chatgpt', 3, 1, 'nur wenige Bilder am Tag'], ['gemini', 2, 2, 'rund 20 am Tag, mit Wasserzeichen'], ['claude', 0, 0, 'erzeugt keine Bilder']] },
  bildEdit: { t: [['gemini', 3, 2, 'am großzügigsten'], ['chatgpt', 3, 1, 'nur wenige am Tag'], ['claude', 0, 0, 'bearbeitet keine Bilder']],
    hinweis: 'Fotos von Personen nur mit deren Einverständnis hochladen.' },
  svg: { t: [['claude', 3, 2, 'schreibt den SVG-Code'], ['chatgpt', 2, 2, ''], ['gemini', 1, 2, '']],
    hinweis: 'Das Ergebnis ist Code. In eine Datei mit der Endung .svg speichern oder in Figma oder PowerPoint einfügen.' },
  diagramm: { t: [['claude', 3, 2, 'als Code oder Folie'], ['chatgpt', 2, 2, 'auch als Bild'], ['gemini', 2, 2, '']] },
  video: { t: [['gemini', 3, 0, 'Veo meist nur im Google-Abo'], ['kling', 2, 1, 'kleines Kontingent, nur privat'], ['chatgpt', 0, 0, 'Sora 2026 eingestellt']] },
  audio: { t: [['gemini', 3, 2, 'nimmt Audio und Video an'], ['chatgpt', 2, 2, '']] },
  recherche: { t: [['chatgpt', 3, 1, 'wenige tiefe Recherchen im Monat'], ['gemini', 3, 1, 'wenige tiefe Recherchen im Monat'], ['perplexity', 2, 1, 'wenige tiefe Recherchen']] },
  dokument: { t: [['claude', 3, 2, ''], ['notebooklm', 3, 2, 'antwortet nur aus euren Quellen'], ['chatgpt', 2, 2, '']] },
  ueben: { t: [['chatgpt', 3, 2, 'Sprachmodus'], ['gemini', 3, 2, 'Sprachmodus'], ['claude', 2, 2, '']] },
  tabelle: { t: [['claude', 3, 2, 'rechnet mit Code, liefert Excel'], ['chatgpt', 3, 1, 'Datei-Uploads begrenzt'], ['gemini', 2, 2, ''], ['copilot', 2, 0, 'in Excel nur mit Microsoft 365']],
    hinweis: 'Gute Werkzeuge rechnen mit Code statt im Kopf. Lass dir zeigen, wie gerechnet wurde.' },
  extrakt: { t: [['claude', 3, 2, 'auch als Excel-Datei'], ['chatgpt', 3, 1, 'Datei-Uploads begrenzt'], ['gemini', 3, 2, '']] },
  lernen: { t: [['notebooklm', 3, 2, 'macht Lernkarten und Quiz aus euren Quellen'], ['claude', 3, 2, ''], ['chatgpt', 3, 2, '']] },
  app: { t: [['claude', 3, 2, 'zeigt den Entwurf gleich als Vorschau'], ['chatgpt', 2, 2, 'mit Canvas'], ['gemini', 2, 2, 'mit Canvas']],
    hinweis: 'Das Ergebnis ist eine HTML-Datei. Ein Doppelklick öffnet sie im Browser, ohne Installation.' },
  skript: { t: [['claude', 3, 2, ''], ['chatgpt', 3, 2, ''], ['gemini', 2, 2, '']],
    hinweis: 'Skripte laufen auf deinem Rechner. In vielen Firmen braucht das die Freigabe der IT.' },
} satisfies Record<string, Werkzeugtabelle>;

/* gemeinsame Bausteine */
const TON: Baustein = { id: 'ton', l: 'Ton', t: 'one', eigen: true, satz: 'Ton: {}.', o: [
  { t: 'freundlich', ex: '„Vielen Dank für Ihre Nachricht, ich melde mich gern dazu.“' },
  { t: 'sachlich', ex: '„Bezugnehmend auf Ihre Anfrage teilen wir Folgendes mit.“' },
  { t: 'verbindlich', ex: '„Wir sichern Ihnen zu, die Unterlagen bis Freitag zu liefern.“' },
  { t: 'locker', ex: '„Hey, danke dir! Klingt gut, lass uns das so machen.“' },
  { t: 'begeisternd', ex: '„Wir freuen uns riesig, euch das heute zu zeigen!“' },
] };
const LAENGE: Baustein = { id: 'laenge', l: 'Länge', t: 'one', satz: 'Länge: {}.', o: [
  { t: 'kurz', p: 'kurz, höchstens 80 Wörter' }, { t: 'mittel', p: 'mittel, etwa 150 Wörter' }, { t: 'ausführlich', p: 'ausführlich, bis 300 Wörter' } ] };
const ANREDE: Baustein = { id: 'anrede', l: 'Anrede', t: 'one', satz: 'Anrede: {}.', o: [{ t: 'Sie' }, { t: 'du' }, { t: 'ihr', p: 'ihr (Gruppe)' }] };
const GENDER: Baustein = { id: 'gender', l: 'Gendern', t: 'one', satz: 'Geschlechtergerechte Sprache: {}.', o: [
  { t: 'neutral', p: 'neutrale Begriffe wie „Mitarbeitende“' }, { t: 'Doppelpunkt', p: 'mit Doppelpunkt wie „Kund:innen“' }, { t: 'beide Formen', p: 'beide Formen ausschreiben' }, { t: 'nicht gendern', p: 'keine' } ] };

/* Vorschau-Typen: r = Seitenverhältnis · persp = Perspektive · light = Licht · pal = Farben · bg = Hintergrund ·
   style = Bildstil · ico = Icon-Stil · stroke = Strichstärke · corner = Ecken · dia = Diagramm · cam = Kamera · slide = Folie
   zeige: so viele Optionen sofort, der Rest hinter „+ weitere“ · g: Zwischenüberschrift · def: null = nichts vorgewählt */
const FORMAT_BILD: Baustein = { id: 'format', l: 'Format', t: 'one', satz: 'Format: {}.', zeige: 6, eph: 'zum Beispiel 1200 × 628 Pixel für ein Website-Banner', o: [
  { t: 'Quadrat 1:1', p: 'quadratisch 1:1', v: 'r:1/1' }, { t: 'Post 4:5', p: 'hochkant 4:5 für Instagram und LinkedIn', v: 'r:4/5' },
  { t: 'Story 9:16', p: 'hochformat 9:16 für Stories und Reels', v: 'r:9/16' }, { t: 'Quer 16:9', p: 'querformat 16:9 für Präsentation und Website', v: 'r:16/9' },
  { t: 'Foto 3:2', p: 'querformat 3:2 wie ein klassisches Foto', v: 'r:3/2' }, { t: 'A4 hoch', p: 'A4 hochkant für Flyer und Aushang', v: 'r:21/29.7' },
  { t: 'Foto 2:3', p: 'hochformat 2:3', v: 'r:2/3' }, { t: 'A4 quer', p: 'A4 quer', v: 'r:29.7/21' },
  { t: 'Banner 21:9', p: 'breites Banner 21:9', v: 'r:21/9' }, { t: 'LinkedIn-Titel 4:1', p: 'sehr breites Titelbild 4:1 für LinkedIn', v: 'r:4/1' } ] };
const STIL_BILD: { g: string; t: string; p: string; v: string }[] = [
  { g: 'Foto & 3D', t: 'Foto', p: 'fotorealistisch, wie mit einer Profikamera aufgenommen', v: 'style:foto' },
  { g: 'Foto & 3D', t: 'Analog\u00ADfilm', p: 'wie ein analoges Foto aus den 80ern, leichtes Filmkorn, warme Farben', v: 'style:analog' },
  { g: 'Foto & 3D', t: '3D', p: '3D-Rendering mit weichen Schatten', v: 'style:3d' },
  { g: 'Foto & 3D', t: 'Low Poly', p: 'Low-Poly-3D aus wenigen kantigen Flächen', v: 'style:lowpoly' },
  { g: 'Foto & 3D', t: 'Knete', p: 'Knetfiguren-Look wie aus einem Stop-Motion-Film', v: 'style:knete' },
  { g: 'Foto & 3D', t: 'Papier\u00ADschnitt', p: 'Papierschnitt aus mehreren farbigen Papierlagen mit leichten Schatten', v: 'style:papier' },
  { g: 'Gemalt & gezeichnet', t: 'Illustration', p: 'farbige Illustration mit klaren Konturen', v: 'style:illu' },
  { g: 'Gemalt & gezeichnet', t: 'Aquarell', p: 'Aquarell, weiche Farbverläufe', v: 'style:aqua' },
  { g: 'Gemalt & gezeichnet', t: 'Öl\u00ADgemälde', p: 'Ölgemälde mit sichtbarem Pinselstrich', v: 'style:oel' },
  { g: 'Gemalt & gezeichnet', t: 'Comic', p: 'Comic mit kräftigen schwarzen Konturen und Rasterpunkten', v: 'style:comic' },
  { g: 'Gemalt & gezeichnet', t: 'Skizze', p: 'Bleistiftskizze in Grautönen', v: 'style:skizze' },
  { g: 'Gemalt & gezeichnet', t: 'Line Art', p: 'Line Art, nur feine schwarze Linien auf Weiß', v: 'style:line' },
  { g: 'Grafisch', t: 'Flat Design', p: 'Flat Design, flache Farbflächen ohne Schatten', v: 'style:flat' },
  { g: 'Grafisch', t: 'Iso\u00ADmetrisch', p: 'isometrische Illustration von schräg oben, wie ein kleines Diorama', v: 'style:iso' },
  { g: 'Grafisch', t: 'Pop Art', p: 'Pop Art mit knalligen Farben und Rasterpunkten', v: 'style:pop' },
  { g: 'Grafisch', t: 'Linol\u00ADdruck', p: 'Linoldruck mit groben Schnittkanten in zwei Farben', v: 'style:lino' },
  { g: 'Grafisch', t: 'Blaupause', p: 'technische Zeichnung wie eine Blaupause, weiße Linien auf Blau', v: 'style:blau' },
  { g: 'Grafisch', t: 'Pixel Art', p: 'Pixel Art wie in einem alten Videospiel', v: 'style:pixel' } ];
const FARBEN_BILD: Baustein = { id: 'farben', l: 'Farben', t: 'one', def: null, satz: 'Farben: {}.', farbwahl: true, eph: 'zum Beispiel unsere Firmenfarben Dunkelblau #1A3A5C und Orange #F28C28', o: [
  { t: 'warm', p: 'warme Farben', v: 'pal:#E8603C,#FFCC03,#F1ECE2' }, { t: 'kühl', p: 'kühle Blautöne', v: 'pal:#35688C,#8FB4D4,#E2ECF3' },
  { t: 'bunt', p: 'kräftig und bunt', v: 'pal:#E8603C,#FFCC03,#4CAF50,#35688C' }, { t: 'gedeckt', p: 'gedeckte, natürliche Farben', v: 'pal:#8C7B6B,#B7A78F,#D9D1C3' },
  { t: 'Pastell', p: 'helle Pastellfarben', v: 'pal:#F7C6C7,#C9E4DE,#C6DEF1,#FAEDCB' }, { t: 'Erdtöne', p: 'Erdtöne wie Ocker, Olive und Terrakotta', v: 'pal:#B5651D,#8A9A5B,#C2A878,#6B4F3A' },
  { t: 'Neon', p: 'leuchtende Neonfarben auf dunklem Grund', v: 'pal:#14142B,#FF2E88,#00E5FF,#B6FF00' }, { t: 'eine Farbe', p: 'nur Abstufungen einer Farbe', v: 'pal:#1E3A5F,#35688C,#8FB4D4,#DCE8F2' },
  { t: 'Schwarz-Weiß', p: 'schwarz-weiß', v: 'pal:#1F2125,#8A8A8A,#FFFFFF' }, { t: 'mit Akzent', p: 'überwiegend schwarz-weiß mit einer einzigen Akzentfarbe', v: 'pal:#1F2125,#BDBDBD,#FFFFFF,#FFCC03' } ] };

const ROH: RohFall[] = [
/* ---------------- TEXTE SCHREIBEN ---------------- */
{ id: 'mail', kat: 'schreiben', name: 'E-Mail schreiben', kurz: 'Anfrage beantworten, nachfassen, absagen', ber: ['vertrieb', 'verwaltung', 'personal'], w: W.text, d: 'business',
  tipp: 'Gib eine ältere Mail von dir als Beispiel mit, dann trifft die KI deinen Ton. Und lies vor dem Senden jede Zahl und jeden Namen selbst nach.',
  start: 'Schreibe eine E-Mail.', b: [
  { id: 'anlass', l: 'Anlass', t: 'one', eigen: true, satz: 'Anlass: {}.', o: ['Anfrage beantworten', 'Angebot nachfassen', 'Termin vereinbaren', 'Rückfrage stellen', 'Absage', 'Beschwerde beantworten', 'Erinnerung an eine Frist', 'Einladung', 'Dank nach einem Projekt', 'Newsletter an Kunden'] },
  { id: 'an', l: 'An wen', t: 'one', eigen: true, satz: 'Empfänger: {}.', o: ['Kunde', 'Behörde', 'Veranstalter', 'Kollegin', 'Geschäftsführung', 'Lieferant', 'Bewerberin'] },
  { id: 'inhalt', l: 'Was rein soll', t: 'area', satz: 'Diese Punkte sollen rein:\n{}', ph: 'Stichpunkte, zum Beispiel: Termin am 12.3. passt nicht, Vorschlag 14.3., Unterlagen folgen', pflicht: true },
  TON, ANREDE, LAENGE,
  { id: 'extra', l: 'Extras', t: 'multi', satz: 'Außerdem: {}.', o: [{ t: 'Betreff vorschlagen', p: 'schlage eine Betreffzeile vor' }, { t: 'zwei Varianten', p: 'liefere zwei Varianten' }, { t: 'mit Grußformel', p: 'mit passender Grußformel' }] },
] },
{ id: 'social', kat: 'schreiben', name: 'Social-Media-Post', kurz: 'LinkedIn, Instagram, Facebook', ber: ['marketing', 'personal'], w: W.text, d: 'frei',
  tipp: 'Lass dir drei Varianten geben und misch die besten Sätze. Das passende Bild baust du dir unter „Bild generieren“.',
  start: 'Schreibe einen Social-Media-Post.', b: [
  { id: 'plattform', l: 'Plattform', t: 'one', satz: 'Plattform: {}.', o: ['LinkedIn', 'Instagram', 'Instagram-Story', 'Facebook', 'WhatsApp-Kanal'] },
  { id: 'ziel', l: 'Ziel', t: 'one', eigen: true, satz: 'Ziel: {}.', o: ['über ein Projekt berichten', 'eine Veranstaltung ankündigen', 'Einblick hinter die Kulissen', 'eine Stelle bewerben', 'einen Tipp teilen'] },
  { id: 'thema', l: 'Thema', t: 'area', satz: 'Worum es geht:\n{}', ph: 'Zum Beispiel: Wir haben das Stadtfest mit 40.000 Gästen sicher begleitet. Dank an das Team.', pflicht: true },
  TON, LAENGE,
  { id: 'extra', l: 'Extras', t: 'multi', satz: 'Außerdem: {}.', o: [{ t: 'Hashtags', p: '3 bis 5 passende Hashtags' }, { t: 'Emojis', p: 'sparsam Emojis' }, { t: 'Aufruf am Ende', p: 'ein klarer Aufruf am Ende' }, { t: 'drei Varianten', p: 'liefere drei Varianten' }, { t: 'Bildidee', p: 'schlage ein passendes Bildmotiv vor' }] },
] },
{ id: 'stelle', kat: 'schreiben', name: 'Stellenanzeige', kurz: 'Aufgaben, Profil, Angebot', ber: ['personal'], w: W.text, d: 'frei',
  start: 'Schreibe eine Stellenanzeige.', b: [
  { id: 'stelle', l: 'Stelle', t: 'text', satz: 'Stelle: {}.', ph: 'zum Beispiel Projektleitung Veranstaltungssicherheit, Vollzeit, Berlin', pflicht: true },
  { id: 'wer', l: 'Wen wir suchen', t: 'one', eigen: true, satz: 'Zielgruppe: {}.', o: ['Berufseinsteiger', 'erfahrene Fachkräfte', 'Quereinsteiger', 'Studierende, Werkstudium'] },
  { id: 'kanal', l: 'Wo sie erscheint', t: 'one', def: null, satz: 'Erscheint auf: {}.', o: ['eigene Website', 'Jobbörse', 'LinkedIn-Post', 'Aushang'] },
  { id: 'teile', l: 'Abschnitte', t: 'multi', satz: 'Abschnitte: {}.', def: [0, 1, 2, 3], o: ['Über uns', 'Aufgaben', 'Profil', 'Was wir bieten', 'So bewirbst du dich'] },
  { id: 'bieten', l: 'Was ihr bietet', t: 'area', satz: 'Das bieten wir:\n{}', ph: 'zum Beispiel 30 Tage Urlaub, Weiterbildung, Dienstwagen, kleines Team' },
  TON, ANREDE, GENDER,
] },
{ id: 'angebot', kat: 'schreiben', name: 'Angebot oder Leistungsbeschreibung', kurz: 'Leistung verständlich beschreiben', ber: ['vertrieb', 'marketing'], w: W.text, d: 'business',
  tipp: 'Preise und Fristen trägst du selbst ein. Die KI formuliert, rechnet aber nicht verlässlich.',
  start: 'Schreibe eine Leistungsbeschreibung für ein Angebot.', b: [
  { id: 'leistung', l: 'Leistung', t: 'area', satz: 'Die Leistung:\n{}', ph: 'Was genau wird geliefert, Umfang, Termine', pflicht: true },
  { id: 'kunde', l: 'Für wen', t: 'one', eigen: true, satz: 'Leserin: {}.', o: ['Geschäftsführung', 'Fachabteilung', 'öffentliche Verwaltung', 'Privatperson'] },
  { id: 'aufbau', l: 'Aufbau', t: 'multi', satz: 'Aufbau: {}.', def: [0, 1, 2], o: ['Ausgangslage', 'Leistungsumfang', 'Ablauf und Termine', 'Was nicht enthalten ist', 'Nutzen für den Kunden'] },
  TON, LAENGE,
] },

{ id: 'webtext', kat: 'schreiben', name: 'Website-Text', kurz: 'Startseite, Leistung, Über uns', ber: ['marketing', 'vertrieb'], w: W.text, d: 'frei',
  tipp: 'Gib der KI zwei, drei Texte von Websites mit, die dir gefallen. Dann orientiert sie sich an Ton und Länge.',
  start: 'Schreibe einen Text für unsere Website.', b: [
  { id: 'seite', l: 'Seite', t: 'one', satz: 'Seite: {}.', o: ['Startseite', 'Leistungsseite', 'Über uns', 'Referenz oder Fallbeispiel', 'Häufige Fragen'] },
  { id: 'inhalt', l: 'Was rein soll', t: 'area', satz: 'Inhalte:\n{}', ph: 'Was bietet ihr, für wen, was macht euch besonders?', pflicht: true },
  { id: 'leser', l: 'Wer liest', t: 'one', satz: 'Zielgruppe: {}.', o: ['Veranstalter', 'Kommunen und Behörden', 'Unternehmen', 'Privatleute', 'Bewerberinnen'] },
  TON, ANREDE,
  { id: 'extra', l: 'Extras', t: 'multi', satz: 'Außerdem: {}.', def: [0], o: [{ t: 'Zwischenüberschriften', p: 'mit Zwischenüberschriften' }, { t: 'Suchbegriffe', p: 'baue diese Suchbegriffe natürlich ein: [SUCHBEGRIFFE]' }, { t: 'Seitentitel und Beschreibung', p: 'schlage Seitentitel und Meta-Beschreibung für Google vor' }, { t: 'Aufruf am Ende', p: 'ein klarer Aufruf am Ende, etwa zur Kontaktaufnahme' }] },
] },

/* ---------------- TEXTE ÜBERARBEITEN ---------------- */
{ id: 'tonfall', kat: 'ueberarbeiten', name: 'Tonfall ändern', kurz: 'freundlicher, sachlicher, verbindlicher', ber: ['vertrieb', 'verwaltung', 'personal'], w: W.text, d: 'business',
  start: 'Überarbeite den folgenden Text im Tonfall.', b: [
  { ...TON, l: 'Neuer Ton', satz: 'Neuer Ton: {}.' },
  { id: 'behalten', l: 'Beibehalten', t: 'multi', satz: 'Beibehalten: {}.', def: [0, 1], o: ['alle Fakten', 'Fachbegriffe', 'ungefähre Länge', 'Gliederung'] },
  { id: 'text', l: 'Dein Text', t: 'area', satz: 'Text:\n"""\n{}\n"""', ph: 'Text hier einfügen', pflicht: true },
] },
{ id: 'kuerzen', kat: 'ueberarbeiten', name: 'Kürzen und zusammenfassen', kurz: 'Kernaussagen, Kurzfassung', ber: ['verwaltung', 'fachlich'], w: W.text, d: 'business',
  start: 'Fasse den folgenden Text zusammen.', b: [
  { id: 'form', l: 'Ergebnis', t: 'one', satz: 'Form: {}.', o: [{ t: 'Kurzfassung', p: 'eine Kurzfassung in Fließtext' }, { t: 'Kernaussagen', p: 'die wichtigsten Kernaussagen als Stichpunkte' }, { t: 'Ein Satz', p: 'ein einziger Satz' }, { t: 'Entscheidungsbedarf', p: 'nur, was entschieden werden muss' }, { t: 'Tabelle', p: 'eine Tabelle mit Thema, Kernaussage, offener Frage' }] },
  { id: 'umfang', l: 'Umfang', t: 'one', satz: 'Umfang: {}.', o: ['3 Sätze', '5 Stichpunkte', 'eine halbe Seite'] },
  { id: 'fuer', l: 'Für wen', t: 'one', eigen: true, satz: 'Für: {}.', o: ['Chefin, die wenig Zeit hat', 'Kunden', 'das Team', 'Laien'] },
  { id: 'text', l: 'Dein Text', t: 'area', satz: 'Text:\n"""\n{}\n"""', ph: 'Text hier einfügen oder Datei hochladen', pflicht: false },
] },
{ id: 'einfach', kat: 'ueberarbeiten', name: 'Einfache Sprache', kurz: 'Fachtext für Laien verständlich', ber: ['verwaltung', 'marketing'], w: W.text, d: 'frei',
  start: 'Formuliere den folgenden Text verständlicher.', b: [
  { id: 'stufe', l: 'Stufe', t: 'one', satz: 'Stufe: {}.', o: [
    { t: 'Allgemein verständlich', p: 'allgemein verständlich, für Laien ohne Fachwissen', ex: '„Der Notausgang muss immer frei bleiben, damit alle schnell rauskommen.“' },
    { t: 'Einfache Sprache', p: 'Einfache Sprache: kurze Sätze, bekannte Wörter', ex: '„Der Notausgang muss immer frei sein. So kommen alle schnell raus.“' },
    { t: 'Leichte Sprache', p: 'Leichte Sprache nach den Regeln des Netzwerks Leichte Sprache', ex: '„Der Not·ausgang muss frei sein. Dann können alle schnell raus·gehen.“' } ] },
  { id: 'fach', l: 'Fachbegriffe', t: 'one', satz: 'Fachbegriffe: {}.', o: [{ t: 'erklären', p: 'beim ersten Vorkommen kurz erklären' }, { t: 'ersetzen', p: 'durch Alltagswörter ersetzen' }] },
  { id: 'text', l: 'Dein Text', t: 'area', satz: 'Text:\n"""\n{}\n"""', ph: 'Text hier einfügen', pflicht: true },
] },
{ id: 'uebersetzen', kat: 'ueberarbeiten', name: 'Übersetzen', kurz: 'natürlich klingend, mit Fachbegriffen', ber: ['marketing', 'vertrieb', 'verwaltung'], w: W.text, d: 'business',
  start: 'Übersetze den folgenden Text.', b: [
  { id: 'sprache', l: 'Zielsprache', t: 'one', eigen: true, satz: 'Zielsprache: {}.', o: ['Englisch', 'Französisch', 'Polnisch', 'Türkisch', 'Ukrainisch', 'Arabisch'] },
  { id: 'stil', l: 'Art', t: 'one', satz: 'Art: {}.', o: [{ t: 'natürlich', p: 'natürlich und flüssig, wie von Muttersprachlern geschrieben' }, { t: 'nah am Original', p: 'möglichst nah am Original' }, { t: 'für das Land angepasst', p: 'an Gepflogenheiten des Landes angepasst' }] },
  { id: 'extra', l: 'Extras', t: 'multi', satz: 'Außerdem: {}.', def: [0], o: [{ t: 'Fachbegriffe-Liste', p: 'liste die übersetzten Fachbegriffe am Ende auf' }, { t: 'Unsicheres markieren', p: 'markiere Stellen, bei denen du unsicher bist' }] },
  { id: 'text', l: 'Dein Text', t: 'area', satz: 'Text:\n"""\n{}\n"""', ph: 'Text hier einfügen', pflicht: true },
] },
{ id: 'protokoll', kat: 'ueberarbeiten', name: 'Besprechungsprotokoll', kurz: 'aus Notizen, Transkript oder Aufnahme, mit Aufgaben', ber: ['verwaltung', 'fachlich'], w: W.text, d: 'business',
  tipp: 'Aufnahmen nur mit Zustimmung aller Beteiligten. Gemini und ChatGPT nehmen Audiodateien direkt an, bei Claude fügst du ein Transkript ein.',
  start: 'Mach aus der folgenden Grundlage ein Protokoll.', b: [
  { id: 'quelle', l: 'Grundlage', t: 'one', satz: 'Grundlage: {}.', o: ['meine Notizen', 'ein Transkript', { t: 'eine Aufnahme', p: 'die hochgeladene Aufnahme' }] },
  { id: 'art', l: 'Art', t: 'one', eigen: true, satz: 'Art: {}.', o: ['Besprechung', 'Ortsbegehung', 'Telefonat', 'Abstimmung mit Behörden'] },
  { id: 'teile', l: 'Abschnitte', t: 'multi', satz: 'Abschnitte: {}.', def: [0, 1, 2], o: ['Teilnehmende', 'Ergebnisse', 'Aufgaben mit Zuständigen und Frist', 'offene Punkte', 'nächster Termin'] },
  { id: 'form', l: 'Form', t: 'one', satz: 'Form: {}.', o: ['Stichpunkte', 'Fließtext', 'Tabelle'] },
  { id: 'text', l: 'Notizen oder Transkript', t: 'area', satz: 'Grundlage:\n"""\n{}\n"""', ph: 'Notizen oder Transkript hier einfügen. Eine Aufnahme lädst du im Chat hoch.' },
], ende: 'Erfinde nichts dazu. Was in den Notizen unklar ist, markiere mit [unklar].' },

/* ---------------- DATEIEN ERSTELLEN ---------------- */
{ id: 'word', kat: 'dateien', name: 'Word-Dokument', kurz: 'Bericht, Konzept, Anleitung als .docx', ber: ['verwaltung', 'fachlich', 'vertrieb'], w: W.datei, d: 'business',
  tipp: 'Lade ein älteres Dokument als Vorlage hoch und schreib dazu: „Übernimm Aufbau und Stil.“ Das spart viel Nacharbeit.',
  start: 'Erstelle ein Word-Dokument.', b: [
  { id: 'typ', l: 'Dokument', t: 'one', eigen: true, satz: 'Art: {}.', o: ['Bericht', 'Konzept', 'Anleitung', 'Brief', 'Vorlage zum Wiederverwenden'] },
  { id: 'thema', l: 'Thema', t: 'area', satz: 'Inhalt:\n{}', ph: 'Worum geht es, was muss rein?', pflicht: true },
  { id: 'fuer', l: 'Für wen', t: 'one', eigen: true, satz: 'Leserin: {}.', o: ['Kunde', 'Behörde', 'Team intern', 'Geschäftsführung'] },
  { id: 'umfang', l: 'Umfang', t: 'one', satz: 'Umfang: {}.', o: ['1 Seite', 'etwa 3 Seiten', 'etwa 10 Seiten'] },
  { ...TON, def: null },
  { id: 'form', l: 'Formatierung', t: 'multi', satz: 'Formatierung: {}.', def: [0], o: ['Überschriften', 'Inhaltsverzeichnis', 'Tabellen', 'Platzhalter in eckigen Klammern', 'Kopf- und Fußzeile'] },
], ende: 'Gib das Ergebnis als Word-Datei (.docx) zum Herunterladen aus.' },
{ id: 'pptx', kat: 'dateien', name: 'PowerPoint-Präsentation', kurz: 'Folien mit Gliederung und Notizen', ber: ['vertrieb', 'marketing', 'fachlich'], w: W.datei, d: 'business',
  tipp: 'Mit eurer PowerPoint-Vorlage im Anhang hält sich die KI an Schrift, Farben und Logo. Ohne Vorlage wird es eher Standard.',
  start: 'Erstelle eine PowerPoint-Präsentation.', b: [
  { id: 'thema', l: 'Thema', t: 'area', satz: 'Thema und Inhalte:\n{}', ph: 'Worum geht es, welche Punkte sollen vorkommen?', pflicht: true },
  { id: 'anlass', l: 'Anlass', t: 'one', eigen: true, satz: 'Anlass: {}.', o: ['Kundentermin', 'interne Besprechung', 'Schulung', 'Vortrag'] },
  { id: 'anzahl', l: 'Folien', t: 'one', satz: 'Anzahl Folien: {}.', o: ['3', '5', '10', '15'], def: 1 },
  { id: 'stil', l: 'Gestaltung', t: 'one', satz: 'Gestaltung: {}.', farbwahl: true, eph: 'zum Beispiel Firmenfarben Dunkelblau #1A3A5C und Orange #F28C28', o: [
    { t: 'schlicht', p: 'schlicht, hell, viel Weißraum', v: 'slide:schlicht' }, { t: 'dunkel', p: 'dunkler Hintergrund mit einer Akzentfarbe', v: 'slide:dunkel' },
    { t: 'bildstark', p: 'bildstark, große Bilder mit wenig Text', v: 'slide:bild' }, { t: 'Firmen\u00ADfarben', p: 'in unseren Firmenfarben: [FARBEN]', v: 'slide:firma' },
    { t: 'zahlen\u00ADstark', p: 'mit Diagrammen und großen Kennzahlen', v: 'slide:daten' }, { t: 'verspielt', p: 'locker und farbig mit runden Formen', v: 'slide:verspielt' } ] },
  { id: 'format', l: 'Format', t: 'one', satz: 'Format: {}.', o: [{ t: '16:9', p: 'Breitbild 16:9', v: 'r:16/9' }, { t: '4:3', p: '4:3', v: 'r:4/3' }] },
  { id: 'extra', l: 'Extras', t: 'multi', satz: 'Außerdem: {}.', def: [0], o: ['Sprechernotizen', 'Agenda-Folie', 'Zusammenfassung am Ende'] },
], ende: 'Gib das Ergebnis als PowerPoint-Datei (.pptx) zum Herunterladen aus. Höchstens ein Gedanke pro Folie.' },
{ id: 'excel', kat: 'tabellen', name: 'Excel-Tabelle oder Formel', kurz: 'neue Tabelle, Formel, Auswertung', ber: ['verwaltung', 'vertrieb', 'fachlich'], w: W.datei, d: 'business',
  tipp: 'Lade die Tabelle hoch statt sie abzutippen. Prüfe danach zwei, drei Ergebnisse von Hand.',
  start: 'Hilf mir mit Excel.', b: [
  { id: 'aufgabe', l: 'Aufgabe', t: 'one', satz: 'Aufgabe: {}.', o: [{ t: 'neue Tabelle', p: 'erstelle eine neue Tabelle' }, { t: 'Formel', p: 'baue eine Formel' }, { t: 'Auswertung', p: 'werte meine Daten aus' }, { t: 'Diagramm', p: 'erstelle ein Diagramm' }] },
  { id: 'was', l: 'Beschreibung', t: 'area', satz: 'Beschreibung:\n{}', ph: 'Welche Spalten gibt es, was soll berechnet werden?', pflicht: true },
  { id: 'extra', l: 'Extras', t: 'multi', satz: 'Außerdem: {}.', def: [3], o: ['Summenzeile', 'Filter', 'Farben für Auffälliges', 'jede Formel kurz erklären'] },
  { id: 'aus', l: 'Ausgabe', t: 'one', satz: 'Ausgabe: {}.', o: [{ t: 'Excel-Datei', p: 'als Excel-Datei (.xlsx) zum Herunterladen' }, { t: 'nur Formel', p: 'nur die Formel mit Erklärung' }] },
], ende: 'Rechne nicht selbst im Kopf. Arbeite mit Formeln, damit ich das Ergebnis in Excel nachprüfen kann.' },
{ id: 'checkliste', kat: 'dateien', name: 'Checkliste oder Formular', kurz: 'zum Abhaken oder Ausfüllen', ber: ['verwaltung', 'fachlich', 'personal'], w: W.datei, d: 'frei',
  start: 'Erstelle eine Checkliste.', b: [
  { id: 'zweck', l: 'Wofür', t: 'text', satz: 'Zweck: {}.', ph: 'zum Beispiel Aufbau am Veranstaltungstag', pflicht: true },
  { id: 'form', l: 'Form', t: 'one', satz: 'Form: {}.', o: ['Abhakliste', 'Formular zum Ausfüllen', 'Tabelle mit Spalten'] },
  { id: 'nach', l: 'Sortiert nach', t: 'one', satz: 'Sortiert nach: {}.', o: ['zeitlichem Ablauf', 'Zuständigkeit', 'Bereich oder Ort'] },
  { id: 'aus', l: 'Ausgabe', t: 'one', satz: 'Ausgabe: {}.', o: [{ t: 'im Chat', p: 'direkt hier im Chat' }, { t: 'Word-Datei', p: 'als Word-Datei (.docx)' }, { t: 'PDF', p: 'als PDF zum Drucken' }] },
] },

/* ---------------- BILDER & GRAFIK ---------------- */
{ id: 'bild', kat: 'bilder', name: 'Bild generieren', kurz: 'Foto, Illustration, 3D, Comic und mehr', ber: ['marketing', 'personal'], w: W.bild, d: 'frei', ohneSchalter: true,
  tipp: 'Nicht alles auswählen, was geht: Motiv, Stil und Format reichen oft. Danach in kleinen Schritten nachbessern, etwa „Gleiches Bild, aber Abendlicht“. Die KI ändert sonst gern mehr als gewünscht.',
  start: 'Erstelle ein Bild.', b: [
  { id: 'motiv', l: 'Motiv', t: 'area', satz: 'Motiv: {}.', ph: 'Was ist zu sehen? Wer, was, wo? Zum Beispiel: Eine Ordnerin in Warnweste steht am Einlass eines Stadtfests und lächelt.', pflicht: true },
  { id: 'wofuer', l: 'Wofür', t: 'one', def: null, satz: 'Verwendung: {}.', o: ['Website', 'Social-Media-Post', 'Präsentation', 'Flyer oder Plakat', 'Newsletter', 'Stellenanzeige'] },
  { id: 'stil', l: 'Stil', t: 'one', satz: 'Stil: {}.', eph: 'zum Beispiel Kinderbuch-Illustration mit Buntstift', o: STIL_BILD },
  { id: 'persp', l: 'Perspektive', t: 'one', def: null, satz: 'Perspektive: {}.', zeige: 6, eph: 'zum Beispiel durch das Absperrgitter hindurch', o: [
    { t: 'Nah\u00ADaufnahme', p: 'Nahaufnahme, Gesicht füllt das Bild', v: 'persp:nah' }, { t: 'Halbnah', p: 'halbnah, Oberkörper', v: 'persp:halb' }, { t: 'Augen\u00ADhöhe', p: 'auf Augenhöhe', v: 'persp:auge' },
    { t: 'Totale', p: 'Totale, ganze Szene mit Umgebung', v: 'persp:total' }, { t: 'Vogel\u00ADperspektive', p: 'Vogelperspektive von schräg oben', v: 'persp:vogel' }, { t: 'Frosch\u00ADperspektive', p: 'Froschperspektive von unten', v: 'persp:frosch' },
    { t: 'Detail', p: 'Detailaufnahme, nur ein kleiner Ausschnitt ganz nah', v: 'persp:detail' }, { t: 'Draufsicht', p: 'Draufsicht senkrecht von oben', v: 'persp:drauf' }, { t: 'Luftbild', p: 'Luftbild aus großer Höhe wie von einer Drohne', v: 'persp:drohne' },
    { t: 'Über die Schulter', p: 'über die Schulter einer Person hinweg', v: 'persp:schulter' }, { t: 'Seiten\u00ADansicht', p: 'Seitenansicht im Profil', v: 'persp:seite' }, { t: 'Weit\u00ADwinkel', p: 'Weitwinkel aus kurzer Entfernung, leicht verzerrt', v: 'persp:weit' } ] },
  { id: 'licht', l: 'Licht', t: 'one', def: null, satz: 'Licht: {}.', zeige: 6, eph: 'zum Beispiel Licht durch bunte Kirchenfenster', o: [
    { t: 'Tages\u00ADlicht', p: 'natürliches Tageslicht', v: 'light:tag' }, { t: 'Studio', p: 'weiches Studiolicht', v: 'light:studio' }, { t: 'Abend\u00ADsonne', p: 'warmes Licht der Abendsonne', v: 'light:gold' },
    { t: 'Nacht', p: 'Nacht mit Scheinwerfern', v: 'light:nacht' }, { t: 'Bedeckt', p: 'bedeckter Himmel, gleichmäßiges Licht', v: 'light:grau' }, { t: 'Gegen\u00ADlicht', p: 'Gegenlicht mit leuchtenden Konturen', v: 'light:gegen' },
    { t: 'Blaue Stunde', p: 'blaue Stunde kurz nach Sonnenuntergang, erste Lichter an', v: 'light:blau' }, { t: 'Neon', p: 'buntes Neonlicht', v: 'light:neon' }, { t: 'Drama\u00ADtisch', p: 'dramatisches Hell-Dunkel mit harten Schatten', v: 'light:drama' },
    { t: 'Nebel', p: 'Nebel und Dunst, weiches gestreutes Licht', v: 'light:nebel' }, { t: 'Lampions', p: 'warmes Licht von Lichterketten und Lampions', v: 'light:innen' }, { t: 'Mittags\u00ADsonne', p: 'grelle Mittagssonne mit kurzen, harten Schatten', v: 'light:mittag' } ] },
  { id: 'stimmung', l: 'Stimmung', t: 'one', def: null, satz: 'Stimmung: {}.', o: ['freundlich', 'ruhig', 'professionell', 'dynamisch', 'feierlich', 'gemütlich', 'spannend', 'nachdenklich'] },
  FARBEN_BILD,
  { id: 'hg', l: 'Hintergrund', t: 'one', def: null, satz: 'Hintergrund: {}.', eph: 'zum Beispiel unser Büro mit großen Fenstern', o: [
    { t: 'Um\u00ADgebung', p: 'echte Umgebung passend zum Motiv', v: 'bg:umgebung' }, { t: 'Unscharf', p: 'Umgebung stark unscharf, Motiv gestochen scharf', v: 'bg:unscharf' },
    { t: 'Einfarbig', p: 'einfarbiger Hintergrund', v: 'bg:einfarbig' }, { t: 'Weiß', p: 'reinweißer Hintergrund, Motiv freigestellt', v: 'bg:weiss' },
    { t: 'Verlauf', p: 'weicher Farbverlauf', v: 'bg:verlauf' }, { t: 'Freiraum für Text', p: 'mit ruhiger freier Fläche auf einer Seite für Text', v: 'bg:frei' } ] },
  FORMAT_BILD,
  { id: 'text', l: 'Text im Bild', t: 'text', satz: 'Schreib genau diesen Text gut lesbar ins Bild: „{}“.', ph: 'nur wenn gewünscht, zum Beispiel: Sicher feiern!' },
  { id: 'ohne', l: 'Weglassen', t: 'multi', satz: 'Bitte ohne: {}.', o: ['Schrift und Text', 'Logos', 'erkennbare Gesichter', 'Wasserzeichen', 'Rahmen'] },
] },
{ id: 'plakat', kat: 'bilder', name: 'Plakat oder Flyer', kurz: 'mit Überschrift, Datum und Ort', ber: ['marketing'], w: W.bild, d: 'frei', ohneSchalter: true,
  tipp: 'Lange Texte gelingen im Bild selten fehlerfrei. Überschrift und zwei, drei Angaben gehen gut. Den Rest setzt du besser in Word oder Canva darunter.',
  start: 'Gestalte ein Plakat.', b: [
  { id: 'anlass', l: 'Anlass', t: 'one', satz: 'Anlass: {}.', o: ['Veranstaltung', 'Stellenangebot', 'Hinweis oder Regel', 'Tag der offenen Tür', 'Angebot oder Aktion'] },
  { id: 'titel', l: 'Überschrift', t: 'text', satz: 'Überschrift, groß und gut lesbar: „{}“.', ph: 'zum Beispiel Sommerfest am Hafen', pflicht: true },
  { id: 'infos', l: 'Weitere Angaben', t: 'area', satz: 'Diese Angaben sollen klein darunter stehen:\n{}', ph: 'Datum, Uhrzeit, Ort, Webseite' },
  { id: 'bild', l: 'Bildidee', t: 'text', satz: 'Bildidee: {}.', ph: 'zum Beispiel Lichterketten über einem Platz am Wasser' },
  { id: 'stil', l: 'Stil', t: 'one', def: 5, satz: 'Stil: {}.', o: STIL_BILD.filter(o => ['style:foto', 'style:illu', 'style:flat', 'style:pop', 'style:papier', 'style:3d', 'style:lino', 'style:aqua'].includes(o.v)).map(({ g, ...o }) => o) },
  FARBEN_BILD,
  { ...FORMAT_BILD, def: 5 },
], ende: 'Prüf am Ende jeden Buchstaben: Alle Wörter müssen richtig geschrieben sein.' },
{ id: 'icon', kat: 'bilder', name: 'Icon als SVG', kurz: 'Vektor-Symbol als Code', ber: ['marketing', 'fachlich'], w: W.svg, d: 'frei', ohneSchalter: true,
  tipp: 'Für ein einheitliches Set alle Motive in einem Prompt anfragen. Den Code kannst du in PowerPoint, Word oder Figma einfügen und beliebig vergrößern.',
  start: 'Zeichne ein Icon als SVG-Code.', b: [
  { id: 'motiv', l: 'Motiv', t: 'text', satz: 'Motiv: {}.', ph: 'zum Beispiel Notausgang, Funkgerät, Absperrgitter', pflicht: true },
  { id: 'anzahl', l: 'Umfang', t: 'one', satz: '{}', o: [{ t: 'ein Icon', p: 'Ein einzelnes Icon.' }, { t: 'ganzes Set', p: 'Ein Set: ein Icon je Motiv, alle in exakt gleicher Optik.' }] },
  { id: 'stil', l: 'Stil', t: 'one', satz: 'Stil: {}.', o: [{ t: 'Linie', p: 'nur Konturlinien (Outline)', v: 'ico:outline' }, { t: 'Gefüllt', p: 'gefüllte Flächen', v: 'ico:filled' }, { t: 'Zweifarbig', p: 'Duotone: Kontur plus helle Füllfarbe', v: 'ico:duo' }] },
  { id: 'strich', l: 'Strichstärke', t: 'one', satz: 'Strichstärke: {}.', o: [{ t: 'fein', p: '1,5 px', v: 'stroke:1.5' }, { t: 'mittel', p: '2 px', v: 'stroke:2.5' }, { t: 'kräftig', p: '3 px', v: 'stroke:4' }] },
  { id: 'ecken', l: 'Ecken', t: 'one', satz: 'Ecken und Linienenden: {}.', o: [{ t: 'rund', p: 'abgerundet', v: 'corner:rund' }, { t: 'eckig', p: 'eckig', v: 'corner:eckig' }] },
  { id: 'farbe', l: 'Farbe', t: 'one', satz: 'Farbe: {}.', farbwahl: true, eph: 'zum Beispiel Dunkelblau #1A3A5C', o: [
    { t: 'anpassbar', p: 'eine Farbe über currentColor, damit sie sich anpassen lässt', v: 'pal:#1F2125,#8A8A8A' }, { t: 'Schwarz und Gelb', p: 'Schwarz und Gelb #FFCC03', v: 'pal:#1F2125,#FFCC03' },
    { t: 'Blau', p: 'Dunkelblau #1E3A5F', v: 'pal:#1E3A5F' }, { t: 'Signalrot', p: 'Signalrot #D7263D wie Sicherheitszeichen', v: 'pal:#D7263D,#FFFFFF' }, { t: 'Grün', p: 'Rettungsgrün #009A44 wie Rettungszeichen', v: 'pal:#009A44,#FFFFFF' } ] },
  { id: 'groesse', l: 'Größe', t: 'one', satz: 'Raster: {}.', o: [{ t: '24', p: 'viewBox 0 0 24 24' }, { t: '48', p: 'viewBox 0 0 48 48' }, { t: '64', p: 'viewBox 0 0 64 64' }] },
], ende: 'Gib nur den SVG-Code aus, ohne Erklärung. Keine eingebetteten Bilder, keine Schriften, so wenige Pfade wie möglich.' },
{ id: 'logo', kat: 'bilder', name: 'Logo-Ideen', kurz: 'Entwürfe als Startpunkt', ber: ['marketing'], w: W.bild, d: 'frei', ohneSchalter: true,
  tipp: 'Die Entwürfe sind ein Startpunkt für die Richtung. Für den echten Einsatz eine Gestalterin die Richtung sauber als Vektor zeichnen lassen und die Markenrechte prüfen.',
  start: 'Entwirf Ideen für ein Logo.', b: [
  { id: 'name', l: 'Name', t: 'text', satz: 'Name: {}.', ph: 'Name der Firma oder des Projekts', pflicht: true },
  { id: 'branche', l: 'Branche', t: 'text', satz: 'Branche: {}.', ph: 'zum Beispiel Veranstaltungssicherheit' },
  { id: 'art', l: 'Art', t: 'one', satz: 'Art: {}.', o: [
    { t: 'Schriftzug', p: 'nur Schriftzug (Wortmarke)', v: 'logo:wort' }, { t: 'Symbol', p: 'nur Symbol (Bildmarke)', v: 'logo:bild' }, { t: 'Symbol und Schrift', p: 'Symbol mit Schriftzug', v: 'logo:kombi' },
    { t: 'Emblem', p: 'Emblem, Schrift in einer Form wie einem Siegel', v: 'logo:emblem' }, { t: 'Buchstabe', p: 'Monogramm aus den Anfangsbuchstaben', v: 'logo:buchst' }, { t: 'Figur', p: 'freundliche Figur als Maskottchen', v: 'logo:maskott' } ] },
  { id: 'wirkung', l: 'Wirkung', t: 'multi', satz: 'Wirkung: {}.', def: [0], o: ['seriös', 'modern', 'freundlich', 'handwerklich', 'verspielt', 'hochwertig', 'technisch'] },
  { id: 'formsp', l: 'Formsprache', t: 'one', def: null, satz: 'Formsprache: {}.', o: ['geometrisch', 'rund und weich', 'handgezeichnet', 'minimalistisch', 'retro'] },
  { ...FARBEN_BILD, def: null },
], ende: 'Zeige vier unterschiedliche Richtungen nebeneinander auf weißem Hintergrund. Das Logo muss auch klein und in Schwarz-Weiß funktionieren.' },
{ id: 'diagramm', kat: 'bilder', name: 'Diagramm oder Infografik', kurz: 'Ablauf, Zeitstrahl, Organigramm', ber: ['fachlich', 'marketing', 'verwaltung'], w: W.diagramm, d: 'business',
  tipp: 'Als SVG oder PowerPoint lässt sich das Diagramm später noch ändern. Ein Bild musst du für jede Korrektur neu erzeugen.',
  start: 'Erstelle ein Diagramm.', b: [
  { id: 'art', l: 'Art', t: 'one', satz: 'Art: {}.', o: [
    { t: 'Ablauf', p: 'Ablauf in Schritten', v: 'dia:ablauf' }, { t: 'Zeitstrahl', v: 'dia:zeit' }, { t: 'Vergleich', p: 'Vergleich in Spalten', v: 'dia:vergleich' }, { t: 'Organi\u00ADgramm', v: 'dia:org' },
    { t: 'Balken', p: 'Balkendiagramm', v: 'dia:balken' }, { t: 'Kreis', p: 'Kreisdiagramm', v: 'dia:torte' }, { t: 'Mindmap', v: 'dia:mindmap' }, { t: 'Matrix 2 × 2', p: 'Vier-Felder-Matrix', v: 'dia:matrix' } ] },
  { id: 'inhalt', l: 'Inhalt', t: 'area', satz: 'Inhalt:\n{}', ph: 'Die Schritte, Daten oder Rollen, die gezeigt werden sollen', pflicht: true },
  { id: 'stil', l: 'Stil', t: 'one', satz: 'Stil: {}.', farbwahl: true, eph: 'zum Beispiel Dunkelblau #1A3A5C mit Orange als Akzent', o: [
    { t: 'schlicht', p: 'schlicht, schwarz-weiß', v: 'pal:#1F2125,#8A8A8A,#FFFFFF' }, { t: 'mit Akzent', p: 'schwarz-weiß mit einer Akzentfarbe', v: 'pal:#1F2125,#FFFFFF,#FFCC03' },
    { t: 'farbig', p: 'farbig mit wenigen klaren Farben', v: 'pal:#35688C,#8FB4D4,#FFCC03,#E8603C' }, { t: 'Firmen\u00ADfarben', p: 'in unseren Firmenfarben: [FARBEN]', v: 'pal:#1A3A5C,#F28C28,#F1ECE2' } ] },
  { id: 'format', l: 'Format', t: 'one', def: null, satz: 'Format: {}.', o: [{ t: 'Folie 16:9', p: 'quer 16:9 für eine Folie', v: 'r:16/9' }, { t: 'A4 hoch', p: 'A4 hochkant', v: 'r:21/29.7' }, { t: 'A4 quer', p: 'A4 quer', v: 'r:29.7/21' }, { t: 'Quadrat', p: 'quadratisch für Social Media', v: 'r:1/1' }] },
  { id: 'aus', l: 'Ausgabe als', t: 'one', satz: 'Ausgabe: {}.', o: [{ t: 'SVG', p: 'als SVG-Code' }, { t: 'PowerPoint-Folie', p: 'als PowerPoint-Datei mit einer Folie' }, { t: 'Excel-Diagramm', p: 'als Excel-Datei mit Daten und Diagramm' }, { t: 'Bild', p: 'als Bild' }] },
] },
{ id: 'bildedit', kat: 'bilder', name: 'Bild bearbeiten', kurz: 'Hintergrund, erweitern, entfernen', ber: ['marketing'], w: W.bildEdit, d: 'frei', ohneSchalter: true,
  tipp: 'Immer nur eine Änderung pro Prompt. Und sag ausdrücklich, was gleich bleiben soll, sonst zeichnet die KI das ganze Bild neu.',
  start: 'Bearbeite das hochgeladene Bild.', b: [
  { id: 'aufgabe', l: 'Aufgabe', t: 'one', satz: 'Aufgabe: {}.', o: ['Hintergrund entfernen', 'Hintergrund ersetzen', 'Bild nach außen erweitern', 'störendes Objekt entfernen', 'Objekt hinzufügen', 'Licht und Farben verbessern', 'in einen anderen Stil umwandeln', 'Text im Bild ändern'] },
  { id: 'details', l: 'Details', t: 'text', satz: 'Details: {}.', ph: 'zum Beispiel neuer Hintergrund: heller Konferenzraum' },
  { id: 'stil', l: 'Neuer Stil', t: 'one', def: null, satz: 'Neuer Stil, falls umgewandelt wird: {}.', zeige: 6, o: STIL_BILD.map(({ g, ...o }) => o) },
  { id: 'behalten', l: 'Unverändert lassen', t: 'multi', satz: 'Unverändert lassen: {}.', def: [0, 1], o: ['Personen und Gesichter', 'Bildausschnitt', 'Farben', 'Text und Logos'] },
  { ...FORMAT_BILD, def: null },
] },

/* ---------------- VIDEO & AUDIO ---------------- */
{ id: 'clip', kat: 'video', name: 'Kurzvideo generieren', kurz: 'kurze Szene für Social Media', ber: ['marketing'], w: W.video, d: 'frei', ohneSchalter: true,
  tipp: 'Eine Szene, eine Kamerabewegung: Mehr schaffen die Werkzeuge in wenigen Sekunden nicht sauber. Für einen längeren Film mehrere Clips erzeugen und schneiden.',
  start: 'Erstelle ein kurzes Video.', b: [
  { id: 'szene', l: 'Szene', t: 'area', satz: 'Szene: {}.', ph: 'Was passiert? Zum Beispiel: Ein Festivalgelände füllt sich bei Sonnenuntergang, Menschen strömen durch den Einlass.', pflicht: true },
  { id: 'kamera', l: 'Kamera', t: 'one', satz: 'Kamera: {}.', o: [
    { t: 'steht still', p: 'Kamera steht still auf einem Stativ', v: 'cam:still' }, { t: 'Zoom hinein', p: 'langsame Fahrt nach vorn auf das Motiv zu', v: 'cam:zoom' },
    { t: 'Drohnen\u00ADflug', p: 'Drohnenflug von oben über die Szene', v: 'cam:drohne' }, { t: 'Schwenk', p: 'ruhiger Schwenk von links nach rechts', v: 'cam:schwenk' },
    { t: 'Seitliche Fahrt', p: 'seitliche Kamerafahrt neben dem Motiv her', v: 'cam:fahrt' }, { t: 'Kreis\u00ADfahrt', p: 'Kamera kreist langsam um das Motiv', v: 'cam:orbit' },
    { t: 'Hand\u00ADkamera', p: 'leicht wackelnde Handkamera wie bei einer Reportage', v: 'cam:hand' }, { t: 'Zeitlupe', p: 'Zeitlupe', v: 'cam:zeitlupe' } ] },
  { id: 'stil', l: 'Stil', t: 'one', satz: 'Stil: {}.', zeige: 6, o: STIL_BILD.filter(o => ['style:foto', 'style:analog', 'style:illu', 'style:3d', 'style:aqua', 'style:knete', 'style:papier', 'style:flat', 'style:comic'].includes(o.v)).map(({ g, ...o }) => o) },
  { id: 'licht', l: 'Licht', t: 'one', def: null, satz: 'Licht: {}.', o: [{ t: 'Tages\u00ADlicht', v: 'light:tag' }, { t: 'Abend\u00ADsonne', v: 'light:gold' }, { t: 'Blaue Stunde', v: 'light:blau' }, { t: 'Nacht', p: 'Nacht mit Scheinwerfern', v: 'light:nacht' }, { t: 'Nebel', v: 'light:nebel' }, { t: 'Neon', v: 'light:neon' }] },
  { id: 'dauer', l: 'Dauer', t: 'one', satz: 'Dauer: {}.', o: ['5 Sekunden', '8 Sekunden', '10 Sekunden'] },
  { id: 'format', l: 'Format', t: 'one', satz: 'Format: {}.', o: [{ t: 'Hoch 9:16', p: '9:16 hochkant für Reels und Stories', v: 'r:9/16' }, { t: 'Quer 16:9', p: '16:9 quer', v: 'r:16/9' }, { t: 'Quadrat', p: '1:1', v: 'r:1/1' }] },
  { id: 'ton', l: 'Ton', t: 'one', satz: 'Ton: {}.', o: ['Umgebungsgeräusche', 'ruhige Musik', 'mitreißende Musik', 'ohne Ton'] },
] },
{ id: 'skript', kat: 'video', name: 'Skript für ein Erklärvideo', kurz: 'Sprechertext mit Bildideen', ber: ['marketing', 'personal'], w: W.text, d: 'frei',
  start: 'Schreibe ein Skript für ein Erklärvideo.', b: [
  { id: 'thema', l: 'Thema', t: 'text', satz: 'Thema: {}.', ph: 'zum Beispiel So läuft ein Sicherheitskonzept bei uns ab', pflicht: true },
  { id: 'laenge', l: 'Länge', t: 'one', satz: 'Länge: {}.', o: ['30 Sekunden', '60 Sekunden', '3 Minuten'] },
  { id: 'fuer', l: 'Für wen', t: 'one', eigen: true, satz: 'Zielgruppe: {}.', o: ['Kunden', 'neue Mitarbeitende', 'Öffentlichkeit'] },
  { id: 'aufbau', l: 'Aufbau', t: 'multi', satz: 'Aufbau: {}.', def: [0, 1, 2, 3], o: ['Einstieg, der neugierig macht', 'Problem', 'Lösung', 'Aufruf am Ende'] },
  { ...TON, def: null },
  { id: 'form', l: 'Form', t: 'one', satz: 'Form: {}.', o: [{ t: 'nur Sprechertext' }, { t: 'Tabelle Bild und Ton', p: 'Tabelle mit Spalten Bild, Sprechertext, Dauer' }] },
] },
{ id: 'transkript', kat: 'video', name: 'Transkript und Untertitel', kurz: 'aus Audio oder Video', ber: ['verwaltung', 'marketing'], w: W.audio, d: 'business',
  start: 'Bearbeite die hochgeladene Audio- oder Videodatei.', b: [
  { id: 'aufgabe', l: 'Aufgabe', t: 'one', satz: 'Aufgabe: {}.', o: [{ t: 'Transkript', p: 'erstelle ein wörtliches Transkript' }, { t: 'Untertitel', p: 'erstelle Untertitel im SRT-Format' }, { t: 'Zusammenfassung', p: 'fasse den Inhalt zusammen' }, { t: 'Zitate', p: 'zieh die besten Zitate mit Zeitstempel heraus' }] },
  { id: 'extra', l: 'Extras', t: 'multi', satz: 'Außerdem: {}.', def: [0], o: ['Sprecher kennzeichnen', 'Zeitstempel', 'Füllwörter weglassen'] },
  { id: 'sprache', l: 'Sprache', t: 'one', eigen: true, satz: 'Sprache: {}.', o: ['Deutsch', 'Englisch'] },
] },

/* ---------------- RECHERCHIEREN ---------------- */
{ id: 'recherche', kat: 'recherche', name: 'Thema recherchieren', kurz: 'mit Quellen und Links', ber: ['fachlich', 'marketing', 'vertrieb'], w: W.recherche, d: 'frei',
  tipp: 'Öffne zwei, drei der genannten Quellen selbst. KI-Recherchen verwechseln manchmal Jahreszahlen oder Bundesländer.',
  start: 'Recherchiere im Internet zu folgendem Thema.', b: [
  { id: 'thema', l: 'Thema', t: 'area', satz: 'Thema: {}.', ph: 'zum Beispiel Neue Vorgaben für Großveranstaltungen in Berlin seit 2025', pflicht: true },
  { id: 'tiefe', l: 'Tiefe', t: 'one', satz: 'Tiefe: {}.', o: [{ t: 'Überblick', p: 'ein kurzer Überblick' }, { t: 'gründlich', p: 'gründlich, nutze die tiefe Recherche' }] },
  { id: 'quellen', l: 'Quellen', t: 'multi', satz: 'Bevorzugte Quellen: {}.', def: [0], o: ['offizielle Stellen und Behörden', 'Fachverbände', 'aktuelle Nachrichten', 'Studien'] },
  { id: 'zeit', l: 'Zeitraum', t: 'one', satz: 'Zeitraum: {}.', o: ['letzte 12 Monate', 'letzte 3 Jahre', 'egal'] },
  { id: 'form', l: 'Ergebnis', t: 'one', satz: 'Form: {}.', o: ['Bericht', 'Stichpunkte', 'Tabelle', 'Zeitstrahl'] },
  { id: 'region', l: 'Region', t: 'one', def: null, satz: 'Region: {}.', o: ['Deutschland', 'mein Bundesland', 'Europa', 'weltweit'] },
], ende: 'Nenne zu jeder Aussage die Quelle mit Link und Datum. Trenne gesicherte Fakten von Einschätzungen.' },
{ id: 'dokument', kat: 'unterlagen', name: 'Dokument befragen', kurz: 'Antworten aus PDFs, mit Fundstelle', ber: ['fachlich', 'verwaltung'], w: W.dokument, d: 'business',
  start: 'Beantworte meine Frage zum hochgeladenen Dokument.', b: [
  { id: 'art', l: 'Dokument', t: 'one', eigen: true, satz: 'Dokument: {}.', o: ['Verordnung oder Norm', 'Vertrag', 'Bescheid', 'Bericht', 'Handbuch'] },
  { id: 'frage', l: 'Deine Frage', t: 'area', satz: 'Frage: {}', ph: 'zum Beispiel Welche Mindestbreite gilt für Rettungswege?', pflicht: true },
  { id: 'form', l: 'Antwort', t: 'one', satz: 'Antwort: {}.', o: ['kurz in zwei Sätzen', 'ausführlich', 'als Tabelle'] },
], ende: 'Antworte nur auf Basis des Dokuments und nenne die Fundstelle (Seite, Abschnitt). Steht etwas nicht drin, schreib „nicht enthalten“.' },
{ id: 'vergleich', kat: 'recherche', name: 'Optionen vergleichen', kurz: 'Anbieter, Produkte, Wege', ber: ['verwaltung', 'vertrieb', 'fachlich'], w: W.recherche, d: 'frei',
  start: 'Vergleiche die folgenden Optionen.', b: [
  { id: 'was', l: 'Optionen', t: 'area', satz: 'Optionen: {}.', ph: 'zum Beispiel drei Anbieter für Funkgeräte: …', pflicht: true },
  { id: 'krit', l: 'Kriterien', t: 'multi', eigen: true, satz: 'Kriterien: {}.', def: [0, 1], o: ['Preis', 'Qualität', 'Aufwand', 'Risiko', 'Datenschutz'] },
  { id: 'form', l: 'Ergebnis', t: 'one', satz: 'Form: {}.', o: ['Tabelle', 'Pro und Contra je Option'] },
  { id: 'empf', l: 'Empfehlung', t: 'one', satz: 'Empfehlung: {}.', o: [{ t: 'mit Empfehlung', p: 'gib am Ende eine begründete Empfehlung' }, { t: 'ohne', p: 'keine, nur der Vergleich' }] },
] },

{ id: 'firma', kat: 'recherche', name: 'Unternehmen vor dem Termin', kurz: 'Profil, aktuelle Themen, Anknüpfungspunkte', ber: ['vertrieb'], w: W.recherche, d: 'frei',
  tipp: 'Gib die Website des Unternehmens mit an. Dann sucht die KI nicht beim falschen Namensvetter.',
  start: 'Recherchiere das folgende Unternehmen zur Vorbereitung auf einen Termin.', b: [
  { id: 'firma', l: 'Unternehmen', t: 'text', satz: 'Unternehmen: {}.', ph: 'Name und Website, zum Beispiel Stadtwerke Musterstadt, www.stadtwerke-musterstadt.de', pflicht: true },
  { id: 'anlass', l: 'Anlass', t: 'one', satz: 'Anlass: {}.', o: ['Erstgespräch', 'Angebotspräsentation', 'Verhandlung', 'Gespräch auf einer Messe'] },
  { id: 'inhalt', l: 'Was rein soll', t: 'multi', satz: 'Inhalt: {}.', def: [0, 1, 2], o: ['Geschäft und Größe', 'aktuelle Nachrichten und Projekte', 'mögliche Anknüpfungspunkte für uns', 'Ansprechpersonen mit öffentlicher Rolle', 'drei gute Fragen für das Gespräch'] },
  { id: 'form', l: 'Ergebnis', t: 'one', satz: 'Form: {}.', o: ['eine Seite zum Ausdrucken', 'Stichpunkte', 'Tabelle'] },
], ende: 'Nenne zu jeder Angabe die Quelle mit Datum. Was du nicht sicher findest, lässt du weg.' },

/* ---------------- früher PRÜFEN: gegenlesen → überarbeiten, vertrag → unterlagen ---------------- */
{ id: 'gegenlesen', kat: 'ueberarbeiten', name: 'Gegenlesen', kurz: 'Fehler, Verständlichkeit, Logik', ber: ['verwaltung', 'marketing', 'fachlich'], w: W.text, d: 'business',
  start: 'Lies den folgenden Text gegen.', b: [
  { id: 'auf', l: 'Prüfen auf', t: 'multi', satz: 'Prüfe auf: {}.', def: [0, 1], o: ['Rechtschreibung und Grammatik', 'Verständlichkeit', 'Logik und Widersprüche', 'Ton', 'einheitliche Begriffe'] },
  { id: 'aus', l: 'Ergebnis', t: 'one', satz: 'Ergebnis: {}.', o: [{ t: 'Liste der Änderungen', p: 'eine Liste der Änderungen mit Begründung' }, { t: 'korrigierte Fassung', p: 'die korrigierte Fassung' }, { t: 'beides' }] },
  { id: 'text', l: 'Dein Text', t: 'area', satz: 'Text:\n"""\n{}\n"""', ph: 'Text einfügen oder Datei hochladen' },
], ende: 'Ändere den Inhalt nicht, nur die Form.' },
{ id: 'vertrag', kat: 'unterlagen', name: 'Vertrag durchsehen', kurz: 'wichtige Klauseln finden', ber: ['verwaltung', 'vertrieb'], w: W.dokument, d: 'business',
  start: 'Geh den hochgeladenen Vertrag durch.', b: [
  { id: 'art', l: 'Vertrag', t: 'one', eigen: true, satz: 'Art: {}.', o: ['Dienstleistungsvertrag', 'Rahmenvertrag', 'Mietvertrag', 'Geheimhaltung (NDA)'] },
  { id: 'fokus', l: 'Worauf achten', t: 'multi', satz: 'Achte auf: {}.', def: [0, 1, 2], o: ['Kündigung und Laufzeit', 'Haftung', 'Zahlungen', 'Fristen', 'Datenschutz und Weitergabe an Dritte'] },
  { id: 'form', l: 'Ergebnis', t: 'one', satz: 'Form: {}.', o: ['Tabelle mit Klausel, Fundstelle, Bewertung', 'kurze Zusammenfassung'] },
], ende: 'Nenne zu jedem Punkt die Fundstelle. Das ist eine erste Durchsicht, keine Rechtsberatung.' },

/* ---------------- UNTERLAGEN AUSWERTEN (dazu: dokument, vertrag) ---------------- */
{ id: 'angebote', kat: 'unterlagen', name: 'Angebote vergleichen', kurz: 'Leistungen, Preise, Ausschlüsse nebeneinander', ber: ['verwaltung', 'vertrieb'], w: W.dokument, d: 'business',
  tipp: 'Lade alle Angebote in einem Chat hoch und benenne die Dateien vorher eindeutig, etwa „Angebot A Muster GmbH“.',
  start: 'Vergleiche die hochgeladenen Angebote.', b: [
  { id: 'was', l: 'Worum es geht', t: 'text', satz: 'Es geht um: {}.', ph: 'zum Beispiel Funkgeräte für 40 Ordner, Miete für drei Tage', pflicht: true },
  { id: 'krit', l: 'Vergleichen', t: 'multi', satz: 'Vergleiche: {}.', def: [0, 1, 2, 3], o: ['Leistungsumfang', 'Preis gesamt und je Einheit', 'was nicht enthalten ist', 'Fristen und Termine', 'Zahlungsbedingungen', 'Haftung und Storno'] },
  { id: 'form', l: 'Ergebnis', t: 'one', satz: 'Form: {}.', o: [{ t: 'Tabelle', p: 'Tabelle mit einer Spalte je Angebot' }, { t: 'Tabelle und Fazit', p: 'Tabelle mit einer Spalte je Angebot und ein kurzes Fazit' }] },
  { id: 'extra', l: 'Extras', t: 'multi', satz: 'Außerdem: {}.', def: [0], o: [{ t: 'Rückfragen sammeln', p: 'liste am Ende auf, was ich bei jedem Anbieter noch nachfragen sollte' }, { t: 'Empfehlung', p: 'gib eine begründete Empfehlung' }] },
], ende: 'Nenne zu jeder Angabe die Fundstelle im Angebot. Fehlt eine Angabe, schreib „nicht angegeben“. Rechne Preise nicht im Kopf um.' },
{ id: 'versionen', kat: 'unterlagen', name: 'Zwei Fassungen vergleichen', kurz: 'Was hat sich geändert, und was heißt das für uns?', ber: ['fachlich', 'verwaltung', 'vertrieb'], w: W.dokument, d: 'business',
  tipp: 'Benenne die Dateien eindeutig, etwa „alt“ und „neu“. Lange Dokumente lieber Kapitel für Kapitel vergleichen lassen.',
  start: 'Vergleiche die zwei hochgeladenen Fassungen eines Dokuments.', b: [
  { id: 'art', l: 'Dokument', t: 'one', satz: 'Dokument: {}.', o: ['Vertrag', 'Konzept', 'Bescheid', 'Angebot', 'Richtlinie'] },
  { id: 'fokus', l: 'Zeigen', t: 'one', satz: 'Zeige: {}.', o: [{ t: 'alle Änderungen', p: 'alle inhaltlichen Änderungen' }, { t: 'nur Wichtiges', p: 'nur Änderungen, die Folgen für uns haben' }] },
  { id: 'form', l: 'Ergebnis', t: 'one', satz: 'Form: {}.', o: [{ t: 'Tabelle', p: 'Tabelle mit Stelle, alt, neu, Bedeutung für uns' }, 'Stichpunkte'] },
], ende: 'Nenne zu jeder Änderung Seite oder Abschnitt in beiden Fassungen. Reine Formatierung und Tippfehler lässt du weg. Deine Einschätzung der Bedeutung ist ein Vorschlag.' },
{ id: 'fristen', kat: 'unterlagen', name: 'Fristen und Pflichten finden', kurz: 'Termine, Aufgaben und Nachweise aus Unterlagen', ber: ['verwaltung', 'fachlich'], w: W.dokument, d: 'business',
  tipp: 'Die Liste ist eine Hilfe zum Nachprüfen. Trag jede Frist erst in den Kalender, wenn du sie im Original gelesen hast.',
  start: 'Geh die hochgeladenen Unterlagen durch und zieh alle Fristen und Pflichten heraus.', b: [
  { id: 'art', l: 'Unterlagen', t: 'one', satz: 'Unterlagen: {}.', o: ['Vertrag', 'Bescheid', 'Ausschreibung', 'Förderbescheid', 'Protokoll'] },
  { id: 'was', l: 'Suchen nach', t: 'multi', satz: 'Suche nach: {}.', def: [0, 1], o: ['Fristen und Termine', 'Pflichten und Auflagen', 'Nachweise, die wir liefern müssen', 'Zahlungen', 'Kündigungsmöglichkeiten'] },
  { id: 'form', l: 'Ergebnis', t: 'one', satz: 'Form: {}.', o: [{ t: 'Tabelle nach Datum', p: 'Tabelle sortiert nach Datum mit Frist, Pflicht, wer, Fundstelle' }, { t: 'Excel-Datei', p: 'Excel-Datei mit Frist, Pflicht, wer, Fundstelle' }, { t: 'Liste für den Kalender', p: 'Liste, die ich in meinen Kalender übertragen kann' }] },
], ende: 'Nenne zu jedem Punkt die Fundstelle. Rechne relative Fristen wie „14 Tage nach Zugang“ nicht selbst aus. Schreib sie wörtlich ab und markiere sie.' },
{ id: 'pdftabelle', kat: 'unterlagen', name: 'Daten aus PDF oder Scan', kurz: 'Positionen, Beträge, Angaben als Tabelle', ber: ['verwaltung', 'fachlich', 'vertrieb'], w: W.extrakt, d: 'business',
  tipp: 'Nimm zuerst nur zwei, drei Dateien und prüf das Ergebnis Zeile für Zeile. Passt es, kommt der Rest.',
  start: 'Lies die hochgeladenen Dateien aus und übertrag die Angaben in eine Tabelle.', b: [
  { id: 'quelle', l: 'Dateien', t: 'one', satz: 'Dateien: {}.', o: ['Rechnungen', 'Lieferscheine', 'Angebote', 'Formulare', 'Fotos von Listen'] },
  { id: 'spalten', l: 'Spalten', t: 'area', satz: 'Spalten: {}', ph: 'zum Beispiel Datum, Lieferant, Artikel, Menge, Einzelpreis, Gesamt', pflicht: true },
  { id: 'aus', l: 'Ausgabe', t: 'one', satz: 'Ausgabe: {}.', o: [{ t: 'Excel-Datei', p: 'als Excel-Datei (.xlsx)' }, { t: 'Tabelle im Chat', p: 'als Tabelle hier im Chat' }, { t: 'CSV', p: 'als CSV-Datei' }] },
], ende: 'Übernimm Zahlen genau so, wie sie im Dokument stehen. Was du nicht sicher lesen kannst, markiere mit [unleserlich]. Ergänze eine Spalte mit Datei und Seite.' },
{ id: 'feedback', kat: 'unterlagen', name: 'Rückmeldungen sortieren', kurz: 'Kundenstimmen, Umfragen, Beschwerden nach Themen', ber: ['marketing', 'vertrieb', 'personal'], w: W.dokument, d: 'business',
  tipp: 'Bei mehr als ein paar Dutzend Rückmeldungen lieber eine Datei hochladen statt alles einzufügen.',
  start: 'Werte die folgenden Rückmeldungen aus.', b: [
  { id: 'quelle', l: 'Herkunft', t: 'one', satz: 'Herkunft: {}.', o: ['Kundenmails', 'Bewertungen im Internet', 'Umfrage mit Freitext', 'Rückmeldungen nach einer Veranstaltung', 'Mitarbeiterbefragung'] },
  { id: 'ziel', l: 'Ergebnis', t: 'multi', satz: 'Ergebnis: {}.', def: [0, 1], o: ['Themen mit Häufigkeit', 'typische Zitate je Thema', 'Lob und Kritik getrennt', 'konkrete Verbesserungsideen'] },
  { id: 'text', l: 'Rückmeldungen', t: 'area', satz: 'Rückmeldungen:\n"""\n{}\n"""', ph: 'Rückmeldungen einfügen oder Datei hochladen' },
], ende: 'Erfinde keine Themen dazu und zähle nur, was wirklich vorkommt. Namen von Personen lässt du weg.' },

/* ---------------- TABELLEN & ZAHLEN (dazu: excel) ---------------- */
{ id: 'bereinigen', kat: 'tabellen', name: 'Tabelle bereinigen', kurz: 'Schreibweisen, Dubletten, fehlende Werte', ber: ['verwaltung', 'vertrieb'], w: W.tabelle, d: 'business',
  tipp: 'Behalte immer eine Kopie der Originaldatei. Prüf danach Stichproben, besonders bei den Dubletten.',
  start: 'Bereinige die hochgeladene Tabelle.', b: [
  { id: 'was', l: 'Aufgaben', t: 'multi', satz: 'Aufgaben: {}.', def: [0, 1], o: ['einheitliche Schreibweisen', 'doppelte Einträge finden', 'fehlende Werte markieren', 'Datumsformate vereinheitlichen', 'Namen in Vor- und Nachname trennen', 'zwei Tabellen zusammenführen'] },
  { id: 'regel', l: 'Eigene Regeln', t: 'area', satz: 'Regeln: {}', ph: 'zum Beispiel: Firmen gelten als gleich, wenn Name und Postleitzahl übereinstimmen' },
  { id: 'aus', l: 'Ausgabe', t: 'one', satz: 'Ausgabe: {}.', o: [{ t: 'Excel-Datei', p: 'als Excel-Datei (.xlsx)' }, { t: 'CSV', p: 'als CSV-Datei' }] },
], ende: 'Lösche nichts endgültig. Markiere Dubletten und Änderungen in einer eigenen Spalte, damit ich sie prüfen kann. Arbeite mit Code, nicht von Hand.' },
{ id: 'auswerten', kat: 'tabellen', name: 'Tabelle oder Umfrage auswerten', kurz: 'eigene Fragen an die Daten, mit Diagramm', ber: ['verwaltung', 'vertrieb', 'marketing', 'fachlich'], w: W.tabelle, d: 'business',
  tipp: 'Frag zuerst: „Beschreib mir die Tabelle. Welche Spalten, wie viele Zeilen, was fällt auf?“ Dann siehst du, ob die KI die Daten richtig verstanden hat.',
  start: 'Werte die hochgeladene Tabelle aus.', b: [
  { id: 'daten', l: 'Daten', t: 'one', satz: 'Daten: {}.', o: ['Umsätze', 'Umfrage', 'Besucherzahlen', 'Einsatzzeiten', 'Kosten'] },
  { id: 'frage', l: 'Deine Fragen', t: 'area', satz: 'Meine Fragen:\n{}', ph: 'zum Beispiel: Welche Veranstaltungen hatten die meisten Einsatzstunden pro Gast? Wie hat sich das seit 2024 entwickelt?', pflicht: true },
  { id: 'extra', l: 'Extras', t: 'multi', satz: 'Außerdem: {}.', def: [0], o: [{ t: 'Diagramm', p: 'zeig das Wichtigste in einem Diagramm' }, { t: 'Auffälligkeiten', p: 'nenne Ausreißer und mögliche Fehler in den Daten' }, { t: 'Freitexte zusammenfassen', p: 'fasse Freitextantworten nach Themen zusammen' }] },
  { id: 'aus', l: 'Ausgabe', t: 'one', satz: 'Ausgabe: {}.', o: [{ t: 'im Chat', p: 'kurze Auswertung hier im Chat' }, { t: 'Excel-Datei', p: 'Excel-Datei mit Formeln und Diagramm' }, { t: 'Folie', p: 'eine PowerPoint-Folie' }] },
], ende: 'Rechne mit Code oder Formeln, nicht im Kopf. Beschreib kurz, wie du gerechnet hast, damit ich es nachprüfen kann.' },

/* ---------------- PLANEN & ENTSCHEIDEN ---------------- */
{ id: 'ideen', kat: 'planen', name: 'Brainstorming', kurz: 'viele Ideen in kurzer Zeit', ber: ['marketing', 'vertrieb', 'personal'], w: W.text, d: 'frei',
  tipp: 'Die ersten Ideen sind oft die naheliegenden. Frag nach: „Noch zehn, aber keine davon darf ähnlich sein wie die bisherigen.“',
  start: 'Sammle Ideen.', b: [
  { id: 'thema', l: 'Thema', t: 'area', satz: 'Thema: {}.', ph: 'zum Beispiel Wie gewinnen wir mehr Aufträge von Stadtfesten?', pflicht: true },
  { id: 'anzahl', l: 'Anzahl', t: 'one', satz: 'Anzahl: {}.', o: ['10', '20', '30'] },
  { id: 'richtung', l: 'Richtung', t: 'one', satz: 'Richtung: {}.', o: ['naheliegend und schnell umsetzbar', 'ungewöhnlich', 'gemischt'] },
  { id: 'methode', l: 'Methode', t: 'one', def: null, satz: 'Methode: {}.', o: [
    { t: 'Sicht der Kunden', p: 'denk aus Sicht unserer Kunden' }, { t: 'Kopfstand', p: 'sammle erst, wie wir es schlimmer machen würden, und dreh das dann um' },
    { t: 'Was wäre, wenn', p: 'spiel Fragen durch wie „Was wäre, wenn wir nur die Hälfte des Budgets hätten?“' }, { t: 'andere Branchen', p: 'übertrag Ideen aus anderen Branchen' } ] },
  { id: 'form', l: 'Ergebnis', t: 'one', satz: 'Form: {}.', o: [{ t: 'Liste' }, { t: 'Tabelle mit Aufwand und Nutzen', p: 'Tabelle mit Spalten Idee, Aufwand, Nutzen' }] },
] },
{ id: 'projekt', kat: 'planen', name: 'Projektplan', kurz: 'Phasen, Aufgaben, Termine', ber: ['fachlich', 'verwaltung'], w: W.datei, d: 'business',
  start: 'Erstelle einen Projektplan.', b: [
  { id: 'projekt', l: 'Projekt', t: 'area', satz: 'Projekt: {}.', ph: 'Was soll bis wann erreicht werden?', pflicht: true },
  { id: 'inhalt', l: 'Inhalt', t: 'multi', satz: 'Inhalt: {}.', def: [0, 1, 2], o: ['Phasen', 'Meilensteine', 'Aufgaben', 'Zuständige', 'Risiken'] },
  { id: 'form', l: 'Ausgabe', t: 'one', satz: 'Ausgabe: {}.', o: [{ t: 'Tabelle im Chat', p: 'als Tabelle direkt hier im Chat' }, { t: 'Excel-Datei', p: 'als Excel-Datei (.xlsx)' }, { t: 'Zeitstrahl', p: 'als Zeitstrahl' }] },
] },
{ id: 'agenda', kat: 'planen', name: 'Meeting-Agenda', kurz: 'Ablauf mit Zeiten und Zielen', ber: ['verwaltung', 'personal'], w: W.text, d: 'frei',
  start: 'Erstelle eine Agenda für ein Meeting.', b: [
  { id: 'anlass', l: 'Anlass', t: 'text', satz: 'Anlass: {}.', ph: 'zum Beispiel Abstimmung mit Veranstalter und Ordnungsamt', pflicht: true },
  { id: 'dauer', l: 'Dauer', t: 'one', satz: 'Dauer: {}.', o: ['30 Minuten', '60 Minuten', '2 Stunden'] },
  { id: 'ziel', l: 'Ziel', t: 'one', eigen: true, satz: 'Ziel: {}.', o: ['Entscheidungen treffen', 'informieren', 'Ideen sammeln', 'Aufgaben verteilen'] },
  { id: 'form', l: 'Form', t: 'one', satz: 'Form: {}.', o: ['Tabelle mit Zeit, Thema, Verantwortlich', 'Stichpunkte'] },
] },

{ id: 'entscheidung', kat: 'planen', name: 'Entscheidungsvorlage', kurz: 'Optionen, Kriterien, Annahmen, offene Fragen', ber: ['verwaltung', 'fachlich', 'vertrieb'], w: W.text, d: 'business',
  tipp: 'Gib alles mit, was du schon weißt, auch Bauchgefühl. Die KI sortiert es, entscheiden müsst ihr.',
  start: 'Erstelle eine Entscheidungsvorlage.', b: [
  { id: 'frage', l: 'Zu entscheiden', t: 'text', satz: 'Zu entscheiden: {}.', ph: 'zum Beispiel Kaufen wir eigene Absperrgitter oder mieten wir weiter?', pflicht: true },
  { id: 'optionen', l: 'Optionen und Wissen', t: 'area', satz: 'Optionen und was wir wissen:\n{}', ph: 'Stichpunkte zu jeder Option: Kosten, Erfahrungen, Bedenken' },
  { id: 'fuer', l: 'Für wen', t: 'one', satz: 'Für: {}.', o: ['Geschäftsführung', 'Team', 'Kunde', 'Gremium'] },
  { id: 'teile', l: 'Abschnitte', t: 'multi', satz: 'Abschnitte: {}.', def: [0, 1, 2, 3], o: ['Ausgangslage', 'Optionen mit Vor- und Nachteilen', 'Kriterien und Bewertung', 'offene Fragen und Annahmen', 'Empfehlung', 'nächste Schritte'] },
  { id: 'umfang', l: 'Umfang', t: 'one', satz: 'Umfang: {}.', o: ['eine Seite', 'zwei bis drei Seiten'] },
], ende: 'Trenne Fakten von Annahmen und markiere Annahmen als solche. Die Entscheidung treffen wir.' },
{ id: 'risiken', kat: 'planen', name: 'Risiken durchdenken', kurz: 'Was kann schiefgehen, und was tun wir dann?', ber: ['fachlich', 'verwaltung'], w: W.text, d: 'business',
  start: 'Hilf mir, die Risiken für das folgende Vorhaben durchzudenken.', b: [
  { id: 'vorhaben', l: 'Vorhaben', t: 'area', satz: 'Vorhaben: {}', ph: 'zum Beispiel Umzug ins neue Büro im März, der laufende Betrieb muss weitergehen', pflicht: true },
  { id: 'sicht', l: 'Denk an', t: 'multi', satz: 'Denk an: {}.', def: [0, 1, 2], o: ['Zeit', 'Kosten', 'Personal', 'Technik', 'Kunden', 'Recht und Datenschutz'] },
  { id: 'form', l: 'Ergebnis', t: 'one', satz: 'Form: {}.', o: [{ t: 'Tabelle', p: 'Tabelle mit Risiko, Wahrscheinlichkeit, Auswirkung, Gegenmaßnahme' }, { t: 'die fünf wichtigsten', p: 'die fünf wichtigsten Risiken mit Gegenmaßnahme' }] },
], ende: 'Bewerte Wahrscheinlichkeit und Auswirkung grob mit hoch, mittel oder niedrig und begründe kurz. Frag nach, wo dir Informationen fehlen.' },
{ id: 'kritisch', kat: 'planen', name: 'Kritisch prüfen', kurz: 'die KI als zweites Paar Augen', ber: ['fachlich', 'vertrieb'], w: W.text, d: 'business',
  start: 'Prüfe die folgende Arbeit kritisch.', b: [
  { id: 'was', l: 'Was', t: 'one', eigen: true, satz: 'Es geht um: {}.', o: ['Konzept', 'Angebot', 'Plan', 'Präsentation'] },
  { id: 'rolle', l: 'Die KI als', t: 'one', satz: 'Lies es als {}.', o: ['erfahrene Kollegin', 'skeptischer Kunde', 'prüfende Behörde', 'Wettbewerber'] },
  { id: 'fokus', l: 'Worauf achten', t: 'multi', satz: 'Achte besonders auf: {}.', def: [0, 1], o: ['Lücken', 'Risiken', 'Widersprüche', 'unbelegte Annahmen'] },
  { id: 'form', l: 'Ergebnis', t: 'one', satz: 'Form: {}.', o: ['Liste nach Wichtigkeit', 'Tabelle mit Stelle, Problem, Vorschlag'] },
], ende: 'Sei ehrlich und konkret. Wo dir Informationen fehlen, stell Fragen. Die Entscheidung, was übernommen wird, treffe ich.' },

/* ---------------- LERNEN & ÜBEN ---------------- */
{ id: 'erklaeren', kat: 'lernen', name: 'Fachthema erklären lassen', kurz: 'passend zu Vorwissen und Arbeitsalltag', ber: ['fachlich', 'personal', 'verwaltung'], w: W.text, d: 'frei',
  tipp: 'Bei Gesetzen und Normen gilt der aktuelle Originaltext. Lass dir die Fundstelle geben und lies dort nach.',
  start: 'Erkläre mir ein Thema.', b: [
  { id: 'thema', l: 'Thema', t: 'text', satz: 'Thema: {}.', ph: 'zum Beispiel Was regelt die Versammlungsstättenverordnung?', pflicht: true },
  { id: 'wissen', l: 'Dein Vorwissen', t: 'one', satz: 'Mein Vorwissen: {}.', o: ['keins', 'etwas', { t: 'gut', p: 'gut, ich will tiefer einsteigen' }] },
  { id: 'art', l: 'Erklären mit', t: 'multi', satz: 'Erkläre mit: {}.', def: [0, 1], o: ['einfachen Worten', 'einem Beispiel aus meinem Alltag', 'einem Vergleich', 'den wichtigsten Begriffen', 'typischen Missverständnissen'] },
  { id: 'kontext', l: 'Dein Arbeitsalltag', t: 'text', satz: 'Mein Arbeitsalltag: {}.', ph: 'zum Beispiel Ich plane Sicherheitskonzepte für Stadtfeste' },
  { id: 'form', l: 'Form', t: 'one', satz: 'Form: {}.', o: [{ t: 'kurz', p: 'kurz, in fünf Sätzen' }, { t: 'Schritt für Schritt', p: 'Schritt für Schritt, und frag nach jedem Schritt, ob ich es verstanden habe' }] },
], ende: 'Wenn du dir bei etwas nicht sicher bist, sag es. Nenne zum Schluss eine Quelle, in der ich nachlesen kann.' },
{ id: 'gespraech-vor', kat: 'lernen', name: 'Gespräch vorbereiten', kurz: 'Kundentermin oder schwieriges Gespräch', ber: ['vertrieb', 'personal'], w: W.text, d: 'business',
  tipp: 'Danach gleich üben: Unter „Gespräch üben“ spielt die KI dein Gegenüber.',
  start: 'Hilf mir, ein Gespräch vorzubereiten.', b: [
  { id: 'art', l: 'Gespräch', t: 'one', satz: 'Gespräch: {}.', o: ['Kundentermin', 'Preisverhandlung', 'Kritik ansprechen', 'Mitarbeitergespräch', 'Absage überbringen'] },
  { id: 'mit', l: 'Gegenüber', t: 'text', satz: 'Gegenüber: {}.', ph: 'zum Beispiel Einkaufsleiter eines Veranstalters, eher skeptisch' },
  { id: 'ziel', l: 'Dein Ziel', t: 'text', satz: 'Mein Ziel: {}.', ph: 'zum Beispiel Auftrag für das Sommerfest sichern, Preis nicht unter 18.000 €', pflicht: true },
  { id: 'teile', l: 'Vorbereiten', t: 'multi', satz: 'Bereite vor: {}.', def: [0, 1, 2], o: ['Einstieg in zwei Sätzen', 'wichtige Fragen an das Gegenüber', 'mögliche Einwände mit Antworten', 'Formulierungen für heikle Stellen', 'Plan B, falls es nicht klappt'] },
], ende: 'Halte es kurz genug für einen Spickzettel auf einer Seite.' },
{ id: 'gespraech', kat: 'lernen', name: 'Gespräch üben', kurz: 'Verhandlung, Reklamation, Mitarbeitergespräch', ber: ['vertrieb', 'personal'], w: W.ueben, d: 'frei',
  tipp: 'Im Sprachmodus der App fühlt es sich an wie ein echtes Gespräch. Den Prompt vorher eintippen, dann auf das Mikrofon wechseln.',
  start: 'Lass uns ein Gespräch üben. Du spielst die Gegenseite.', b: [
  { id: 'lage', l: 'Situation', t: 'one', eigen: true, satz: 'Situation: {}.', o: ['Preisverhandlung', 'Reklamation', 'Mitarbeitergespräch', 'Kunde zweifelt am Konzept'] },
  { id: 'rolle', l: 'Die KI spielt', t: 'one', eigen: true, satz: 'Du bist: {}.', o: ['verärgerter Kunde', 'skeptische Geschäftsführerin', 'unsicherer Mitarbeiter', 'harter Einkäufer'] },
  { id: 'schwer', l: 'Schwierigkeit', t: 'one', satz: 'Schwierigkeit: {}.', o: ['leicht', 'realistisch', 'hart'] },
], ende: 'Antworte immer nur mit einer Gesprächsrunde und warte auf mich. Wenn ich „Stopp“ schreibe, gib mir Rückmeldung: was gut war und was ich besser machen kann.' },
{ id: 'praesi', kat: 'lernen', name: 'Präsentation proben', kurz: 'kritische Fragen vorab hören', ber: ['vertrieb', 'fachlich'], w: W.ueben, d: 'business',
  start: 'Ich halte bald die angehängte Präsentation. Hilf mir bei der Vorbereitung.', b: [
  { id: 'publikum', l: 'Publikum', t: 'one', eigen: true, satz: 'Publikum: {}.', o: ['Kunden', 'Behörde', 'Geschäftsführung', 'Fachpublikum'] },
  { id: 'fragen', l: 'Fragen', t: 'one', satz: 'Stell mir {}.', o: ['kritische Rückfragen', 'Verständnisfragen', 'beides'] },
  { id: 'anzahl', l: 'Anzahl', t: 'one', satz: 'Anzahl: {}.', o: ['5', '10'] },
], ende: 'Stell die Fragen einzeln und bewerte meine Antwort jeweils kurz.' },
{ id: 'lernkarten', kat: 'lernen', name: 'Lernkarten und Quiz', kurz: 'aus euren Unterlagen üben', ber: ['personal', 'fachlich'], w: W.lernen, d: 'business',
  start: 'Erstelle aus den hochgeladenen Unterlagen Material zum Lernen.', b: [
  { id: 'art', l: 'Form', t: 'one', satz: 'Form: {}.', o: [{ t: 'Lernkarten', p: 'Lernkarten mit Frage und Antwort' }, { t: 'Quiz', p: 'ein Quiz mit Mehrfachauswahl' }, { t: 'im Chat abfragen', p: 'frag mich im Chat ab, eine Frage nach der anderen' }] },
  { id: 'anzahl', l: 'Anzahl', t: 'one', satz: 'Anzahl: {}.', o: ['10', '20', '30'] },
  { id: 'fuer', l: 'Für wen', t: 'one', satz: 'Für: {}.', o: ['mich selbst', 'neue Mitarbeitende', 'Aushilfen vor dem Einsatz'] },
  { id: 'schwer', l: 'Schwierigkeit', t: 'one', satz: 'Schwierigkeit: {}.', o: ['Grundlagen', 'gemischt', 'anspruchsvoll'] },
], ende: 'Nutze nur Inhalte aus den Unterlagen und nenne zu jeder Antwort die Fundstelle.' },

/* ---------------- KLEINE HELFER BAUEN (für Fortgeschrittene) ---------------- */
{ id: 'rechner', kat: 'helfer', name: 'Rechner bauen', kurz: 'Kosten, Mengen, Personalbedarf', ber: ['vertrieb', 'verwaltung', 'fachlich'], w: W.app, d: 'frei', profi: true,
  tipp: 'Rechne zwei, drei Fälle von Hand nach, bevor du dich auf den Rechner verlässt.',
  start: 'Baue einen kleinen interaktiven Rechner als einzelne HTML-Datei.', b: [
  { id: 'zweck', l: 'Er berechnet', t: 'text', satz: 'Er berechnet: {}.', ph: 'zum Beispiel Anzahl Ordner aus Besucherzahl und Fläche', pflicht: true },
  { id: 'eingaben', l: 'Eingaben und Regeln', t: 'area', satz: 'Eingaben und Regeln:\n{}', ph: 'Welche Werte gibt man ein, wie wird gerechnet? Zum Beispiel: 1 Ordner je 250 Gäste, mindestens 4' },
  { id: 'extra', l: 'Extras', t: 'multi', satz: 'Außerdem: {}.', def: [0], o: [{ t: 'Rechenweg zeigen', p: 'zeig unter dem Ergebnis, wie gerechnet wurde' }, { t: 'Druckansicht', p: 'mit sauberer Druckansicht' }, { t: 'Firmenfarben', p: 'in unseren Farben: [FARBEN]' }, { t: 'Ergebnis kopieren', p: 'mit einem Knopf zum Kopieren des Ergebnisses' }] },
], ende: 'Alles in einer Datei, ohne Installation und ohne Daten ins Internet zu senden. Bau zuerst eine einfache Version, die ich testen kann.' },
{ id: 'tool', kat: 'helfer', name: 'Formular oder Mini-Werkzeug', kurz: 'Abfrage, Liste, kleine Infoseite', ber: ['verwaltung', 'personal', 'marketing'], w: W.app, d: 'frei', profi: true,
  tipp: 'Soll ein Formular Daten sammeln und verschicken, reicht eine HTML-Datei nicht. Dann braucht es ein richtiges Werkzeug.',
  start: 'Baue ein kleines Werkzeug als einzelne HTML-Datei.', b: [
  { id: 'art', l: 'Art', t: 'one', satz: 'Art: {}.', o: ['Formular zum Ausfüllen und Ausdrucken', 'Checkliste zum Abhaken', 'kleine Infoseite', 'Übersicht mit Suche und Filter', 'klickbarer Entwurf einer App-Idee'] },
  { id: 'inhalt', l: 'Inhalt und Ablauf', t: 'area', satz: 'Inhalt und Ablauf:\n{}', ph: 'Was soll man damit tun können? Welche Felder oder Inhalte gibt es?', pflicht: true },
  { id: 'stil', l: 'Gestaltung', t: 'one', def: null, satz: 'Gestaltung: {}.', o: ['schlicht und sachlich', 'freundlich mit Farbe', { t: 'Firmenfarben', p: 'in unseren Firmenfarben: [FARBEN]' }] },
], ende: 'Alles in einer Datei, ohne Installation. Eingaben bleiben im Browser und werden nicht gesendet.' },
{ id: 'dateiskript', kat: 'helfer', name: 'Skript für Dateiaufgaben', kurz: 'umbenennen, sortieren, zusammenführen', ber: ['verwaltung', 'fachlich'], w: W.skript, d: 'frei', profi: true,
  tipp: 'Teste das Skript zuerst an einer Kopie des Ordners.',
  start: 'Schreib mir ein Skript für eine wiederkehrende Aufgabe mit Dateien.', b: [
  { id: 'aufgabe', l: 'Aufgabe', t: 'one', satz: 'Aufgabe: {}.', o: ['Dateien einheitlich umbenennen', 'Dateien in Ordner sortieren', 'PDFs zusammenführen', 'Bilder verkleinern', 'Excel-Dateien zusammenführen'] },
  { id: 'details', l: 'Details', t: 'area', satz: 'Details:\n{}', ph: 'zum Beispiel: Alle PDFs im Ordner sollen heißen Datum_Kunde_Thema.pdf', pflicht: true },
  { id: 'system', l: 'Dein Rechner', t: 'one', satz: 'Mein Rechner: {}.', o: ['Windows', 'Mac'] },
], ende: 'Erklär mir Schritt für Schritt, wie ich es ausführe, als hätte ich das noch nie gemacht. Das Skript löscht nichts und zeigt vorher an, was es tun würde.' },

/* ---------------- PAKET SICHERHEITSKONZEPTE ---------------- */
{ id: 'sk-gliederung', kat: 'sicherheit', name: 'Gliederung und Textbausteine', kurz: 'aus abgeschlossenen Konzepten', ber: ['fachlich'], w: W.text, d: 'business',
  start: 'Du bist erfahren in der Erstellung von Sicherheitskonzepten für Großveranstaltungen.', b: [
  { id: 'unterlagen', l: 'Unterlagen', t: 'one', eigen: true, satz: 'Anbei: {}.', o: ['zwei abgeschlossene Konzepte mit Platzhaltern', 'ein Konzept und unsere Mustergliederung'] },
  { id: 'aufgabe', l: 'Aufgabe', t: 'multi', satz: 'Aufgabe: {}.', def: [0, 1], o: ['leite eine Mustergliederung ab', 'markiere wiederverwendbare Textbausteine', 'markiere, was immer projektspezifisch ist'] },
  { id: 'form', l: 'Ergebnis', t: 'one', satz: 'Format: {}.', o: ['Tabelle mit Abschnitt, Zweck, wiederverwendbar ja oder nein, Hinweis', 'Gliederung als Word-Datei'] },
] },
{ id: 'sk-auflagen', kat: 'sicherheit', name: 'Auflagen abgleichen', kurz: 'Bescheid gegen Konzeptentwurf', ber: ['fachlich'], w: W.text, d: 'business',
  start: 'Du bist erfahren in Sicherheitskonzepten.', b: [
  { id: 'unterlagen', l: 'Unterlagen', t: 'one', eigen: true, satz: 'Anbei: {}.', o: [{ t: 'Bescheid und Entwurf', p: 'der Auflagenbescheid für [VERANSTALTUNG] und unser Konzeptentwurf' }, { t: 'nur Bescheid', p: 'der Auflagenbescheid für [VERANSTALTUNG]' }] },
  { id: 'ergebnis', l: 'Ergebnis', t: 'one', satz: 'Aufgabe: {}.', o: [
    { t: 'Tabelle', p: 'Liste jede Auflage mit Fundstelle auf und prüfe, ob und wo unser Entwurf sie erfüllt. Tabelle mit Auflage, Fundstelle, erfüllt (ja, teilweise, nein), Stelle im Konzept' },
    { t: 'offene Punkte', p: 'Liste nur die Auflagen, die unser Entwurf noch nicht erfüllt' },
    { t: 'Mail an Behörde', p: 'Entwirf eine Rückfrage an die Behörde zu unklaren Auflagen' } ] },
  { id: 'aus', l: 'Ausgabe als', t: 'one', satz: 'Ausgabe: {}.', o: [{ t: 'im Chat', p: 'direkt hier im Chat' }, { t: 'Excel-Datei', p: 'als Excel-Datei' }, { t: 'Word-Datei', p: 'als Word-Datei' }] },
], ende: 'Schreib „unklar“, wenn du eine Auflage nicht sicher zuordnen kannst.' },
{ id: 'sk-sparring', kat: 'sicherheit', name: 'Gefährdungs-Sparring', kurz: 'die KI als kritische Kollegin', ber: ['fachlich'], w: W.text, d: 'business',
  start: 'Hier ist unsere Gefährdungsanalyse.', b: [
  { id: 'veranst', l: 'Veranstaltung', t: 'text', satz: 'Veranstaltung: {}.', ph: 'Art, Größe, Gelände, Jahreszeit, zum Beispiel Stadtfest, 40.000 Gäste, Innenstadt, Juli', pflicht: true },
  { id: 'fokus', l: 'Worauf achten', t: 'multi', satz: 'Achte besonders auf: {}.', def: [0, 1], o: ['fehlende Gefährdungen', 'Bewertungen, die du hinterfragen würdest', 'Wetter', 'Personenströme', 'An- und Abreise'] },
], ende: 'Geh die Analyse als kritische Kollegin durch und begründe jeden Punkt. Stell Fragen, wo dir Informationen fehlen. Wir entscheiden, was übernommen wird. Sicherheitskritische Details wie Zufahrtsschutz und Einsatztaktik sind bewusst nicht enthalten.' },
{ id: 'sk-mail', kat: 'sicherheit', name: 'Korrespondenz mit Behörden', kurz: 'Mails an Behörden und Veranstalter', ber: ['fachlich', 'verwaltung'], w: W.text, d: 'business',
  start: 'Entwirf eine Mail.', b: [
  { id: 'an', l: 'An', t: 'one', eigen: true, satz: 'An: {}.', o: [{ t: 'Behörde', p: '[BEHÖRDE]' }, { t: 'Veranstalter', p: '[VERANSTALTER]' }, { t: 'Feuerwehr', p: 'die Feuerwehr' }, { t: 'Polizei', p: 'die Polizei' }] },
  { id: 'punkt', l: 'Worum es geht', t: 'area', satz: 'Punkte:\n{}', ph: 'Stichpunkte', pflicht: true },
  { id: 'ton', l: 'Ton', t: 'one', satz: 'Ton: {}.', o: ['sachlich, verbindlich, kollegial', 'förmlich', 'freundlich nachhakend'] },
], ende: 'Höchstens 150 Wörter. Nutze Platzhalter für Namen und Termine.' },
];

/* ============================================================
   ZU JEDEM FALL
   such:   weitere Suchwörter (die Suche findet auch Titel, Untertitel und Optionen)
   pruef:  „Vor dem Weitergeben prüfen“, zwei bis vier Punkte
   weiter: Folge-Prompts für denselben Chat, [Knopf, Prompt]
   ============================================================ */
const ZUSATZ: Record<string, Zusatz> = {
  mail: { such: 'beschwerde reklamation newsletter rundmail absage nachfassen anfrage antwort brief',
    pruef: ['Stimmen Namen, Daten und Beträge?', 'Hat die KI etwas zugesagt, das du nicht halten kannst?', 'Passt die Anrede zum Empfänger?'],
    weiter: [['Kürzer', 'Kürz die Mail um ein Drittel. Alle Fakten bleiben drin.'], ['Freundlicher', 'Formulier die Mail etwas freundlicher, ohne unterwürfig zu klingen.'], ['Betreff', 'Schlag mir drei kurze Betreffzeilen vor.']] },
  social: { such: 'linkedin instagram facebook post beitrag hashtag',
    pruef: ['Sind alle genannten Personen und Partner einverstanden?', 'Stimmen Zahlen und Namen?', 'Klingt es nach euch?'],
    weiter: [['Drei Varianten', 'Gib mir drei unterschiedliche Varianten: eine sachliche, eine persönliche, eine mit einer Frage an die Leser.'], ['Erster Satz', 'Schreib fünf Alternativen für den ersten Satz, die neugierig machen.'], ['Kürzer', 'Kürz den Post auf höchstens 60 Wörter.']] },
  stelle: { such: 'job stellenausschreibung recruiting bewerbung',
    pruef: ['Stimmen Gehalt, Ort und Arbeitszeit?', 'Ist die Anzeige frei von Benachteiligung (AGG)?', 'Würdest du dich selbst darauf bewerben?'],
    weiter: [['LinkedIn-Fassung', 'Mach daraus eine Kurzfassung für einen LinkedIn-Post.'], ['Bewerbersicht', 'Lies die Anzeige aus Sicht einer guten Bewerberin. Was fehlt ihr, was schreckt ab?']] },
  angebot: { such: 'leistungsbeschreibung kostenvoranschlag auftrag',
    pruef: ['Preise, Mengen und Termine selbst eingetragen und geprüft?', 'Ist klar, was nicht enthalten ist?', 'Keine Zusagen, die ihr nicht halten könnt?'],
    weiter: [['Kundensicht', 'Lies das als skeptischer Kunde. Welche Fragen hättest du?'], ['Einfacher', 'Formulier es verständlicher für jemanden ohne Fachwissen.'], ['Abgrenzung', 'Ergänz einen Abschnitt „Nicht enthalten“ mit typischen Missverständnissen.']] },
  webtext: { such: 'homepage startseite seo landingpage über uns faq',
    pruef: ['Stimmen alle Angaben zu Leistungen und Referenzen?', 'Liest es sich laut gut?', 'Ist der nächste Schritt für Besucher klar?'],
    weiter: [['Kürzer', 'Kürz den Text um ein Drittel. Die Zwischenüberschriften bleiben.'], ['Überschriften', 'Schlag mir fünf Alternativen für die Hauptüberschrift vor.'], ['Häufige Fragen', 'Schreib fünf häufige Fragen mit kurzen Antworten passend zu diesem Text.']] },
  tonfall: { such: 'umformulieren höflicher freundlicher sachlicher formulierung',
    pruef: ['Sind alle Fakten erhalten geblieben?', 'Klingt es noch nach dir?'],
    weiter: [['Noch etwas mehr', 'Noch einen Tick mehr in diese Richtung, aber nicht übertreiben.'], ['Was geändert', 'Zeig mir die drei wichtigsten Änderungen gegenüber dem Original.']] },
  kuerzen: { such: 'zusammenfassung management summary kurzfassung',
    pruef: ['Fehlt etwas Wichtiges aus dem Original?', 'Hat die KI etwas dazugedichtet?'],
    weiter: [['Noch kürzer', 'Halbier die Länge noch einmal.'], ['Was fehlt', 'Was hast du weggelassen, das für die Leserin wichtig sein könnte?']] },
  einfach: { such: 'leichte sprache verständlich laien barrierefrei',
    pruef: ['Ist der Inhalt noch korrekt?', 'Würde jemand ohne Vorwissen es verstehen?'],
    weiter: [['Noch einfacher', 'Mach es noch einfacher: kürzere Sätze, keine Fremdwörter.'], ['Wörterliste', 'Liste die schwierigen Wörter aus dem Original mit einer einfachen Erklärung auf.']] },
  uebersetzen: { such: 'englisch übersetzung fremdsprache',
    pruef: ['Stimmen Fachbegriffe und Zahlen?', 'Wichtige Texte vor dem Versand von einer Muttersprachlerin lesen lassen'],
    weiter: [['Rückübersetzung', 'Übersetz deine Fassung zurück ins Deutsche, damit ich den Sinn prüfen kann.'], ['Förmlicher', 'Mach die Übersetzung förmlicher.']] },
  protokoll: { such: 'meeting besprechung aufgaben todo mitschrift aufnahme ergebnisprotokoll',
    pruef: ['Stimmen Zuständige und Fristen?', 'Ist nichts dazuerfunden?', 'Sind die [unklar]-Stellen geklärt?'],
    weiter: [['Nur Aufgaben', 'Zieh nur die Aufgaben heraus: wer, was, bis wann, als Tabelle.'], ['Mail an alle', 'Schreib eine kurze Mail an alle Teilnehmenden mit dem Protokoll und den Aufgaben.']] },
  gegenlesen: { such: 'korrektur rechtschreibung lektorat korrekturlesen fehler',
    pruef: ['Hat die KI den Inhalt verändert?', 'Sind Fachbegriffe richtig geblieben?'],
    weiter: [['Nur Wichtiges', 'Zeig nur die fünf wichtigsten Verbesserungen.'], ['Ganze Fassung', 'Gib mir die korrigierte Fassung komplett.']] },
  word: { such: 'docx bericht konzept anleitung arbeitsanweisung faq einseiter onepager vorlage brief',
    pruef: ['Stimmen alle Zahlen, Namen und Daten?', 'Passt die Gliederung zum Zweck?', 'Formatierung in Word kurz durchsehen'],
    weiter: [['Einseiter', 'Mach aus dem Dokument eine einseitige Übersicht für die Geschäftsführung.'], ['Lücken', 'Welche Abschnitte sind noch dünn? Stell mir Fragen dazu.'], ['Kürzer', 'Kürz das Dokument um ein Drittel.']] },
  pptx: { such: 'präsentation folien vortrag slides',
    pruef: ['Höchstens ein Gedanke pro Folie?', 'Stimmen alle Zahlen?', 'Passt der Umfang zur Redezeit?'],
    weiter: [['Roter Faden', 'Fass die Kernbotschaft in einem Satz zusammen und prüf jede Folie dagegen.'], ['Weniger Text', 'Kürz den Text auf jeder Folie auf höchstens drei Stichpunkte.'], ['Notizen', 'Schreib Sprechernotizen für jede Folie, je etwa 30 Sekunden.']] },
  checkliste: { such: 'liste formular abhaken übergabe ablauf',
    pruef: ['Fehlt ein Schritt aus der Praxis?', 'Stimmt die Reihenfolge?'],
    weiter: [['Lücken', 'Was fehlt auf solchen Listen typischerweise? Nenn mir fünf Punkte zum Prüfen.'], ['Zuständige', 'Ergänz eine Spalte für Zuständige und eine für die Uhrzeit.']] },
  bild: { such: 'foto illustration grafik bildgenerierung motiv',
    pruef: ['Hände, Gesichter und Schrift genau ansehen', 'Keine echten Personen, Marken oder Logos ohne Erlaubnis', 'Passt das Format zur Verwendung?'],
    weiter: [['Gleich, aber …', 'Gleiches Bild, aber [ÄNDERUNG]. Alles andere bleibt genau so.'], ['Varianten', 'Mach drei Varianten mit anderem Bildausschnitt.'], ['Breiter', 'Erweitere das Bild nach links und rechts für ein breites Banner.']] },
  plakat: { such: 'flyer aushang poster veranstaltung einladung',
    pruef: ['Jeden Buchstaben lesen: Datum, Uhrzeit, Ort', 'Ist die Überschrift aus zwei Metern lesbar?'],
    weiter: [['Überschrift größer', 'Gleiches Plakat, aber die Überschrift größer und mit mehr Abstand.'], ['Als Story', 'Gleiche Gestaltung im Format 9:16 für eine Instagram-Story.']] },
  icon: { such: 'symbol piktogramm svg vektor',
    pruef: ['Klein und groß ansehen', 'Wirkt das Set einheitlich?'],
    weiter: [['Mehr Motive', 'Zeichne im exakt gleichen Stil noch Icons für: [MOTIVE].'], ['Einfacher', 'Vereinfache das Icon, damit es auch mit 16 Pixeln erkennbar ist.']] },
  logo: { such: 'marke wortmarke bildmarke branding',
    pruef: ['Gibt es schon ein ähnliches Logo? Kurz im Internet suchen', 'Funktioniert es klein und in Schwarz-Weiß?'],
    weiter: [['Richtung vertiefen', 'Nimm Richtung [NUMMER] und zeig mir vier Varianten davon.'], ['Schwarz-Weiß', 'Zeig diese Richtung nur in Schwarz auf Weiß.']] },
  diagramm: { such: 'infografik schaubild prozess ablauf organigramm zeitstrahl',
    pruef: ['Stimmen alle Zahlen und Beschriftungen?', 'Versteht man es ohne Erklärung?'],
    weiter: [['Vereinfachen', 'Lass alles weg, was nicht nötig ist, und mach die Beschriftung größer.'], ['Firmenfarben', 'Gleiches Diagramm in unseren Farben: [FARBEN].']] },
  bildedit: { such: 'freistellen hintergrund retusche foto bearbeiten',
    pruef: ['Sind Personen und Details unverändert geblieben?', 'Kanten und Hände genau ansehen'],
    weiter: [['Dezenter', 'Gleiche Änderung, aber dezenter.'], ['Nächster Schritt', 'Jetzt nur noch: [ÄNDERUNG]. Alles andere bleibt.']] },
  clip: { such: 'film reel animation',
    pruef: ['Bewegungen und Gesichter genau ansehen', 'Bei echten Orten und Marken: Rechte klären'],
    weiter: [['Ruhiger', 'Gleiche Szene, aber mit langsamerer Kamerabewegung.'], ['Bei Nacht', 'Gleiche Szene bei Nacht mit Scheinwerfern.']] },
  skript: { such: 'erklärvideo sprechertext storyboard drehbuch youtube',
    pruef: ['Laut vorlesen und die Zeit stoppen', 'Sind Fachbegriffe erklärt?'],
    weiter: [['Storyboard', 'Mach daraus ein Storyboard: Tabelle mit Szene, Bild, Sprechertext, Dauer.'], ['Kürzer', 'Kürz das Skript auf die halbe Länge.']] },
  transkript: { such: 'srt abschrift audio aufnahme podcast webinar',
    pruef: ['Namen und Fachbegriffe stichprobenartig gegenhören', 'Zeitstempel der Untertitel prüfen'],
    weiter: [['Zusammenfassung', 'Fass das Transkript in fünf Punkten zusammen, mit Zeitmarken.'], ['Protokoll', 'Mach aus dem Transkript ein Protokoll mit Aufgaben und Zuständigen.']] },
  recherche: { such: 'internet suche quellen studie überblick',
    pruef: ['Zwei, drei Quellen selbst öffnen', 'Sind die Quellen aktuell?', 'Fakten und Einschätzungen getrennt?'],
    weiter: [['Gegenpositionen', 'Was spricht gegen diese Ergebnisse? Such gezielt nach Gegenpositionen.'], ['Für die Chefin', 'Fass das Ergebnis in fünf Sätzen für meine Chefin zusammen.']] },
  vergleich: { such: 'anbieter produkt alternativen auswahl',
    pruef: ['Stimmen Preise und Angaben noch?', 'Fehlen Kriterien, die euch wichtig sind?'],
    weiter: [['Kriterium dazu', 'Ergänz das Kriterium [KRITERIUM] und bewerte neu.'], ['Fragen an Anbieter', 'Welche Fragen sollte ich jedem Anbieter vor der Entscheidung stellen?']] },
  firma: { such: 'kunde kundentermin firma profil vertrieb',
    pruef: ['Ist es das richtige Unternehmen?', 'Sind die Nachrichten aktuell?'],
    weiter: [['Gesprächsfragen', 'Schlag mir fünf gute Fragen für den Termin vor.'], ['Spickzettel', 'Mach daraus einen Spickzettel mit höchstens zehn Zeilen.']] },
  dokument: { such: 'pdf frage norm verordnung handbuch fundstelle wissen',
    pruef: ['Fundstelle im Original nachlesen', 'Bei „nicht enthalten“: wirklich nicht drin?'],
    weiter: [['Wörtlich', 'Zitier die Stelle wörtlich, auf die du dich beziehst.'], ['Weitere Fragen', 'Welche Fragen sollte ich zu diesem Dokument noch stellen?']] },
  vertrag: { such: 'klausel agb nda kündigung haftung',
    pruef: ['Jede wichtige Stelle im Original lesen', 'Im Zweifel rechtlich prüfen lassen'],
    weiter: [['Nachverhandeln', 'Welche Klauseln würdest du nachverhandeln, und mit welchem Vorschlag?'], ['Einfach erklärt', 'Erklär mir die drei wichtigsten Klauseln in einfachen Worten.']] },
  angebote: { such: 'preisvergleich ausschreibung lieferant kostenvoranschlag',
    pruef: ['Preise im Original nachrechnen', 'Ist „nicht angegeben“ wirklich nicht angegeben?', 'Sind die Angebote vergleichbar, etwa gleiche Menge und Dauer?'],
    weiter: [['Rückfragen-Mails', 'Schreib mir für jeden Anbieter eine kurze Mail mit den offenen Fragen.'], ['Nur Unterschiede', 'Zeig nur die Punkte, in denen sich die Angebote wirklich unterscheiden.']] },
  versionen: { such: 'änderungen fassung version alt neu',
    pruef: ['Wichtige Änderungen im Original nachsehen', 'Stichproben machen: nichts übersehen?'],
    weiter: [['Was tun', 'Was müssen wir wegen dieser Änderungen jetzt tun?'], ['Mail', 'Schreib eine kurze Mail, die die wichtigsten Änderungen erklärt.']] },
  fristen: { such: 'termine pflichten auflagen deadline kalender nachweise',
    pruef: ['Jede Frist im Original lesen', 'Relative Fristen selbst ausrechnen', 'Zuständige festlegen'],
    weiter: [['Kalendereinträge', 'Schreib zu jeder Frist einen Kalendereintrag mit Titel und einer Erinnerung eine Woche vorher.'], ['Nur dringend', 'Zeig nur die Fristen in den nächsten 30 Tagen.']] },
  pdftabelle: { such: 'scan rechnung extrahieren auslesen lieferschein',
    pruef: ['Stichproben mit dem Original vergleichen', 'Summen nachrechnen', '[unleserlich]-Stellen klären'],
    weiter: [['Summen', 'Ergänz Summen je Lieferant und eine Gesamtsumme, als Formel.'], ['Abgleich', 'Vergleich die Summe der Positionen mit den Endbeträgen auf den Belegen und nenn Abweichungen.']] },
  feedback: { such: 'kundenfeedback bewertungen beschwerden freitext',
    pruef: ['Stimmen die Häufigkeiten ungefähr?', 'Zitate wörtlich und ohne Namen?'],
    weiter: [['Maßnahmen', 'Schlag zu den drei häufigsten Kritikpunkten je eine Maßnahme vor.'], ['Antwortvorlage', 'Schreib eine Vorlage für Antworten auf die häufigste Beschwerde.']] },
  excel: { such: 'formel sverweis pivot',
    pruef: ['Zwei, drei Ergebnisse von Hand nachrechnen', 'Formeln in Excel nachvollziehen'],
    weiter: [['Erklären', 'Erklär mir die Formel Schritt für Schritt an einem Beispiel.'], ['Robuster', 'Was passiert, wenn Zellen leer sind? Mach die Formel robust dagegen.']] },
  bereinigen: { such: 'dubletten doppelt csv adressliste zusammenführen datenqualität',
    pruef: ['Original behalten', 'Markierte Dubletten stichprobenartig prüfen'],
    weiter: [['Übersicht', 'Wie viele Zeilen hast du geändert, zusammengeführt oder markiert? Gib mir eine Übersicht.'], ['Unklare Fälle', 'Welche Fälle waren unklar? Liste sie zur Entscheidung auf.']] },
  auswerten: { such: 'auswertung statistik daten analyse diagramm kennzahlen',
    pruef: ['Hat die KI die richtigen Spalten verwendet?', 'Ein Ergebnis von Hand nachrechnen', 'Schlüsse vorsichtig formulieren'],
    weiter: [['Einfach erklärt', 'Erklär die drei wichtigsten Ergebnisse so, dass es jemand ohne Zahlenkenntnis versteht.'], ['Folie', 'Mach aus dem Wichtigsten eine Folie mit Diagramm und einer Kernaussage.']] },
  ideen: { such: 'kreativ einfälle',
    pruef: ['Welche Ideen passen wirklich zu euch?'],
    weiter: [['Ganz anders', 'Noch zehn Ideen, aber keine darf den bisherigen ähneln.'], ['Bewerten', 'Bewerte die Ideen nach Aufwand und Nutzen und zeig die drei besten.']] },
  projekt: { such: 'meilensteine zeitplan',
    pruef: ['Sind die Zeiten realistisch?', 'Hat jede Aufgabe eine zuständige Person?'],
    weiter: [['Risiken', 'Was könnte den Plan verzögern? Nenn die drei größten Risiken.'], ['Erste Woche', 'Was genau ist in der ersten Woche zu tun?']] },
  agenda: { such: 'tagesordnung meeting besprechung workshop',
    pruef: ['Passt der Zeitplan?', 'Weiß jede Person, was sie vorbereiten soll?'],
    weiter: [['Einladung', 'Schreib die Einladungsmail mit dieser Agenda.'], ['Als Workshop', 'Mach daraus einen Workshop-Ablauf mit Übungen und Material.']] },
  entscheidung: { such: 'optionen abwägen pro contra',
    pruef: ['Sind Fakten und Annahmen sauber getrennt?', 'Fehlt eine Option?', 'Stimmen Kosten und Zahlen?'],
    weiter: [['Gegenargumente', 'Was spricht am stärksten gegen die empfohlene Option?'], ['Kurzfassung', 'Fass die Vorlage in fünf Sätzen zusammen.']] },
  risiken: { such: 'risikoanalyse gegenmaßnahmen schiefgehen',
    pruef: ['Fehlt ein Risiko aus eurer Erfahrung?', 'Sind die Gegenmaßnahmen umsetzbar?'],
    weiter: [['Übersehenes', 'Welche Risiken übersieht man bei solchen Vorhaben typischerweise?'], ['Plan B', 'Schreib für das größte Risiko einen kurzen Plan B.']] },
  kritisch: { such: 'feedback review zweite meinung schwachstellen',
    pruef: ['Welche Punkte übernehmt ihr wirklich?'],
    weiter: [['Wichtigster Punkt', 'Was ist der eine Punkt, den du an meiner Stelle zuerst ändern würdest?'], ['Andere Sicht', 'Prüf es noch einmal aus Sicht von [ROLLE].']] },
  erklaeren: { such: 'lernen verstehen einfach erklärt',
    pruef: ['Quelle oder Fundstelle selbst nachlesen', 'Bei Gesetzen und Normen den aktuellen Stand prüfen'],
    weiter: [['Noch ein Beispiel', 'Gib mir noch ein Beispiel aus meinem Arbeitsalltag.'], ['Abfragen', 'Stell mir drei Fragen, um zu prüfen, ob ich es verstanden habe.']] },
  'gespraech-vor': { such: 'kundentermin leitfaden verhandlung einwände',
    pruef: ['Passt das zu deinem Gegenüber?', 'Ist dein Ziel klar und realistisch?'],
    weiter: [['Jetzt üben', 'Spiel jetzt mein Gegenüber. Antworte immer nur mit einer Gesprächsrunde.'], ['Schwierigste Einwände', 'Welche drei Einwände sind am schwierigsten, und wie antworte ich darauf?']] },
  gespraech: { such: 'rollenspiel training verhandlung kundengespräch',
    pruef: ['Was nimmst du mit ins echte Gespräch?'],
    weiter: [['Härter', 'Noch einmal, aber diesmal härter.'], ['Rückmeldung', 'Stopp. Gib mir Rückmeldung: drei Dinge, die gut waren, drei, die besser gehen.']] },
  praesi: { such: 'proben vortrag vorbereitung fragen',
    pruef: ['Zu jeder schwierigen Frage eine Antwort parat?'],
    weiter: [['Schwerste Frage', 'Welche Frage würdest du an meiner Stelle am meisten fürchten?'], ['Kürzer antworten', 'Wie sage ich meine letzte Antwort in zwei Sätzen?']] },
  lernkarten: { such: 'quiz einarbeitung schulung prüfung',
    pruef: ['Antworten mit den Unterlagen abgleichen'],
    weiter: [['Schwerer', 'Noch zehn Fragen, diesmal anspruchsvoller.'], ['Fehler erklären', 'Erklär mir die Fragen, die ich falsch beantwortet habe.']] },
  rechner: { such: 'kalkulator berechnung html app',
    pruef: ['Zwei, drei Fälle von Hand nachrechnen', 'Grenzfälle testen, etwa 0 oder sehr große Werte'],
    weiter: [['Feld dazu', 'Ergänz ein Feld für [EINGABE].'], ['Testen', 'Teste den Rechner mit fünf Beispielwerten und zeig mir die Ergebnisse als Tabelle.']] },
  tool: { such: 'formular app webseite html prototyp klickdummy',
    pruef: ['Auf Handy und Rechner ausprobieren', 'Keine vertraulichen Daten eintragen, solange es ein Entwurf ist'],
    weiter: [['Besser bedienbar', 'Was würdest du an der Bedienung verbessern? Setz die drei wichtigsten Punkte um.'], ['Fürs Handy', 'Mach es auf dem Handy gut bedienbar.']] },
  dateiskript: { such: 'automatisieren umbenennen powershell python ordner',
    pruef: ['An einer Kopie testen', 'Freigabe der IT klären'],
    weiter: [['Zeile für Zeile', 'Erklär mir jede Zeile des Skripts in einfachen Worten.'], ['Fehlermeldung', 'Ich bekomme diese Fehlermeldung: [FEHLER]. Was tun?']] },
  'sk-gliederung': { such: 'sicherheitskonzept gliederung textbausteine vorlage',
    pruef: ['Platzhalter statt echter Namen?', 'Projektspezifisches richtig erkannt?'],
    weiter: [['Word-Vorlage', 'Mach aus der Gliederung eine Word-Vorlage mit Platzhaltern.'], ['Lücken', 'Welche Abschnitte fehlen im Vergleich zu üblichen Sicherheitskonzepten?']] },
  'sk-auflagen': { such: 'auflagen bescheid abgleich behörde',
    pruef: ['Jede Auflage im Bescheid nachlesen', '„unklar“-Stellen klären'],
    weiter: [['Nur offene', 'Zeig nur die Auflagen, die noch nicht erfüllt sind.'], ['Rückfrage', 'Entwirf eine Rückfrage an die Behörde zu den unklaren Auflagen.']] },
  'sk-sparring': { such: 'gefährdungsanalyse sparring risiko',
    pruef: ['Welche Punkte übernehmt ihr fachlich begründet?'],
    weiter: [['Tiefer', 'Geh beim Punkt [PUNKT] tiefer: Was müssten wir dafür noch wissen?'], ['Nach Dringlichkeit', 'Sortier deine Hinweise nach Dringlichkeit.']] },
  'sk-mail': { such: 'behörde ordnungsamt feuerwehr polizei veranstalter',
    pruef: ['Platzhalter ersetzt?', 'Zuständige Stelle richtig?'],
    weiter: [['Förmlicher', 'Formulier die Mail etwas förmlicher.'], ['Kürzer', 'Kürz die Mail auf höchstens 80 Wörter.']] },
};

/* Schalter, die an fast jeden Prompt gehängt werden können */
export const SCHALTER: Schalter[] = [
  { id: 'rueck', t: 'Erst Rückfragen', p: 'Stell mir zuerst bis zu drei Rückfragen, bevor du loslegst.' },
  { id: 'quelle', t: 'Nur aus meinen Unterlagen', p: 'Antworte nur auf Basis meiner Unterlagen und nenne die Fundstelle. Steht etwas nicht drin, schreib „nicht enthalten“.' },
  { id: 'platz', t: 'Platzhalter lassen', p: 'Platzhalter in eckigen Klammern wie [VERANSTALTER] lässt du stehen.' },
];

export const DATEN: Record<'frei' | 'business', { t: string }> = {
  frei: { t: 'Ohne vertrauliche Inhalte geht jedes Werkzeug, auch ein kostenloses Konto.' },
  business: { t: 'Mit Kunden- oder Projektdaten nur im Business-Konto mit Auftragsverarbeitungsvertrag. Sonst Namen durch Platzhalter ersetzen.' },
};

/**
 * Anwendungsfälle, wie Seiten und Skript sie brauchen: Optionen als Objekte,
 * „eigener Text“ standardmäßig an, Suchwörter, Prüfpunkte und Folge-Prompts
 * aus ZUSATZ eingemischt. Fehlt ein Zusatz, bricht der Build ab.
 */
export const FAELLE: Fall[] = ROH.map((f) => {
	const z = ZUSATZ[f.id];
	if (!z) throw new Error(`[prompt-generator] Zusatz fehlt für „${f.id}“`);
	return {
		...f,
		...z,
		b: f.b.map((b) =>
			b.o
				? { ...b, eigen: b.eigen ?? true, o: b.o.map((o) => (typeof o === 'string' ? { t: o } : o)) }
				: { ...b, o: undefined },
		),
	};
});

export const ALLE_KATEGORIEN = [...KATEGORIEN, ...PAKETE];
export const katName = (id: string) => ALLE_KATEGORIEN.find((k) => k.id === id)?.name ?? '';
