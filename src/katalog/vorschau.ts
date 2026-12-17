/* ACHTUNG: automatisch kopiert aus werkflow-studio-website/src/lib/prompt-generator/vorschau.ts
   Nicht hier ändern, sondern dort, dann `pnpm katalog`. */
/**
 * Vorschaubilder der Optionen. Fotos und Illustrationen kommen als Datei aus
 * src/assets/prompt-generator/ (Name: art-schlüssel.webp, erzeugt mit ChatGPT,
 * Dezember 2026), Formate, Paletten, Diagramme, Kamerafahrten, Folien und Icons
 * werden hier als SVG gezeichnet.
 *
 * Die Farben sind Teil der Illustration und darum fest: die Vorschauen stehen
 * auch im Dunkelmodus auf hellem Papier (Ausnahme in DESIGN-RULES.md).
 * Die Verläufe und Filter (`url(#g-sky)` …) liefert PgSvgDefs.astro.
 */
/** In der App ist ein Bild seine URL. */
type ImageMetadata = string;

const BILDER = import.meta.glob<string>('./bilder/*.webp', { eager: true, query: '?url', import: 'default' });
const bildNach = new Map(
	Object.entries(BILDER).map(([pfad, m]) => [pfad.split('/').pop()!.slice(0, -5).replace('-', ':'), m]),
);

const STYLE: Record<string, string> = {
  foto: '<rect width="96" height="64" fill="url(#g-sky)"/><circle cx="70" cy="20" r="12" fill="url(#g-sun)"/><path d="M0 44 Q24 30 50 40 T96 36 V64 H0Z" fill="#9DB98A" filter="url(#f-blur)"/><path d="M0 52 Q30 40 62 50 T96 48 V64 H0Z" fill="url(#g-hill)"/><rect x="24" y="36" width="2.5" height="12" fill="#4A3A2A"/><circle cx="25" cy="33" r="7" fill="#2F5A2A"/>',
  illu: '<rect width="96" height="64" fill="#BFE3F2"/><circle cx="70" cy="18" r="8" fill="#FFCC03" stroke="#1F2125" stroke-width="1.5"/><path d="M-2 46 Q24 32 50 42 T98 38 V66 H-2Z" fill="#8BCB7F" stroke="#1F2125" stroke-width="1.5"/><path d="M-2 54 Q30 44 62 52 T98 50 V66 H-2Z" fill="#5FAE62" stroke="#1F2125" stroke-width="1.5"/><rect x="23" y="34" width="3" height="12" fill="#8C5A2B" stroke="#1F2125" stroke-width="1.2"/><circle cx="24.5" cy="31" r="7" fill="#4C9A4F" stroke="#1F2125" stroke-width="1.5"/>',
  flat: '<rect width="96" height="64" fill="#F1ECE2"/><circle cx="70" cy="18" r="8" fill="#E8603C"/><path d="M0 64 L30 30 L60 64Z" fill="#35688C"/><path d="M36 64 L66 36 L96 64Z" fill="#8FB4D4"/><path d="M18 64 L24 46 L30 64Z" fill="#1F2125"/>',
  '3d': '<rect width="96" height="64" fill="#ECE7DD"/><ellipse cx="38" cy="54" rx="16" ry="4" fill="#1F2125" opacity=".18" filter="url(#f-blur)"/><circle cx="38" cy="36" r="16" fill="url(#g-ball)"/><path d="M62 30 L74 24 L86 30 L74 36Z" fill="#B4CCE0"/><path d="M62 30 L74 36 V52 L62 46Z" fill="url(#g-box)"/><path d="M74 36 L86 30 V46 L74 52Z" fill="#224259"/>',
  aqua: '<rect width="96" height="64" fill="#FBF8F2"/><g filter="url(#f-aqua)"><rect x="4" y="4" width="88" height="40" rx="10" fill="#8FC0E3" opacity=".45"/><circle cx="70" cy="18" r="9" fill="#FFCC03" opacity=".6"/><path d="M2 46 Q24 32 50 42 T94 38 V60 H2Z" fill="#7FB77E" opacity=".55"/><path d="M2 54 Q30 44 62 52 T94 50 V62 H2Z" fill="#4C8A4C" opacity=".5"/><circle cx="25" cy="32" r="7" fill="#2F6A2A" opacity=".55"/></g>',
  skizze: '<rect width="96" height="64" fill="#FAF7F1"/><g fill="none" stroke="#4A4A4A" stroke-width="1" stroke-linecap="round" filter="url(#f-sketch)"><circle cx="70" cy="18" r="7"/><path d="M70 6v3M70 27v3M58 18h3M79 18h3M62 10l2 2M76 24l2 2M62 26l2-2M76 12l2-2"/><path d="M0 46 Q24 32 50 42 T96 38"/><path d="M0 54 Q30 44 62 52 T96 50"/><path d="M24 46 V36"/><circle cx="24.5" cy="31" r="6.5"/><path d="M8 60l6-4M40 60l6-4M70 60l6-4" stroke="#9A9A9A"/></g>',
};
const PERSP: Record<string, string> = {
  nah: '<rect width="96" height="64" fill="#F1ECE2"/><path d="M14 64 Q48 36 82 64Z" fill="#B4CCE0" stroke="#1F2125" stroke-width="1.5"/><circle cx="48" cy="28" r="15" fill="#FFF" stroke="#1F2125" stroke-width="1.5"/>',
  halb: '<rect width="96" height="64" fill="#F1ECE2"/><path d="M30 64 L33 40 Q48 32 63 40 L66 64Z" fill="#B4CCE0" stroke="#1F2125" stroke-width="1.5"/><circle cx="48" cy="22" r="9" fill="#FFF" stroke="#1F2125" stroke-width="1.5"/>',
  total: '<rect width="96" height="64" fill="#E2ECF3"/><path d="M0 44 H96 V64 H0Z" fill="#D8E6C8"/><path d="M52 44 L66 26 L80 44Z" fill="#B4CCE0" stroke="#1F2125" stroke-width="1.2"/><circle cx="34" cy="34" r="2.6" fill="#FFF" stroke="#1F2125" stroke-width="1.2"/><path d="M34 37v6M31 40h6" stroke="#1F2125" stroke-width="1.2"/><path d="M14 44V34" stroke="#1F2125" stroke-width="1.2"/><circle cx="14" cy="31" r="4" fill="#8BCB7F" stroke="#1F2125" stroke-width="1.2"/>',
  vogel: '<rect width="96" height="64" fill="#D8E6C8"/><path d="M0 16H96M0 32H96M0 48H96M24 0V64M48 0V64M72 0V64" stroke="#1F2125" stroke-opacity=".12"/><ellipse cx="48" cy="34" rx="16" ry="7" fill="#B4CCE0" stroke="#1F2125" stroke-width="1.5"/><circle cx="48" cy="32" r="7" fill="#FFF" stroke="#1F2125" stroke-width="1.5"/><path d="M10 10 L20 20" stroke="#1F2125" stroke-width="1.2" stroke-dasharray="2 2"/>',
  frosch: '<rect width="96" height="64" fill="#E2ECF3"/><path d="M8 64 L40 8M88 64 L56 8" stroke="#1F2125" stroke-opacity=".15"/><path d="M30 64 L41 24 Q48 20 55 24 L66 64Z" fill="#B4CCE0" stroke="#1F2125" stroke-width="1.5"/><circle cx="48" cy="15" r="5" fill="#FFF" stroke="#1F2125" stroke-width="1.5"/>',
};
const LIGHT: Record<string, string> = {
  tag: 'linear-gradient(180deg,#FFFFFF,#D9E8F3)', studio: 'radial-gradient(circle at 50% 45%,#FFFFFF 0,#E4E2DE 45%,#AFACA6 100%)',
  gold: 'linear-gradient(180deg,#FFD38A,#FF9A5A 60%,#C8553D)', nacht: 'radial-gradient(circle at 70% 25%,#FFF6C8 0,#FFF6C8 3%,transparent 4%),linear-gradient(180deg,#151B33,#2E3B66)',
  grau: 'linear-gradient(180deg,#C8CCD1,#E8EAEC)',
};
const ICON: Record<string, (s: number | string) => string> = {
  outline: s => `<path d="M14 30 L32 15 L50 30 V50 H14Z M27 50 V38 H37 V50" fill="none" stroke="#1F2125" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round"/>`,
  filled: () => '<path d="M14 30 L32 15 L50 30 V50 H37 V38 H27 V50 H14Z" fill="#1F2125"/>',
  duo: s => `<path d="M14 30 L32 15 L50 30 V50 H14Z" fill="#FFCC03"/><path d="M14 30 L32 15 L50 30 V50 H14Z M27 50 V38 H37 V50" fill="none" stroke="#1F2125" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round"/>`,
};
const K = 'stroke="#1F2125" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const DIA: Record<string, string> = {
  ablauf: `<rect x="6" y="24" width="20" height="16" rx="3" fill="#FFF" ${K}/><rect x="38" y="24" width="20" height="16" rx="3" fill="#FFF" ${K}/><rect x="70" y="24" width="20" height="16" rx="3" fill="#FFCC03" ${K}/><path d="M27 32h9m-3-3 3 3-3 3M59 32h9m-3-3 3 3-3 3" ${K}/>`,
  zeit: `<path d="M8 34h80" ${K}/><circle cx="18" cy="34" r="4" fill="#FFF" ${K}/><circle cx="40" cy="34" r="4" fill="#FFF" ${K}/><circle cx="62" cy="34" r="4" fill="#FFCC03" ${K}/><circle cx="82" cy="34" r="4" fill="#FFF" ${K}/><path d="M12 22h12M34 46h12M56 22h12M76 46h12" stroke="#1F2125" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/>`,
  vergleich: `<rect x="14" y="10" width="30" height="44" rx="3" fill="#FFF" ${K}/><rect x="52" y="10" width="30" height="44" rx="3" fill="#FFF" ${K}/><path d="M14 20h30M52 20h30" ${K}/><path d="M20 28l3 3 5-5M20 38l3 3 5-5M58 28l3 3 5-5M58 38l5 5m0-5-5 5" ${K}/><path d="M32 29h8M32 39h8M70 29h8M70 39h8" stroke="#1F2125" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>`,
  org: `<rect x="36" y="6" width="24" height="12" rx="2" fill="#FFCC03" ${K}/><rect x="8" y="42" width="22" height="12" rx="2" fill="#FFF" ${K}/><rect x="37" y="42" width="22" height="12" rx="2" fill="#FFF" ${K}/><rect x="66" y="42" width="22" height="12" rx="2" fill="#FFF" ${K}/><path d="M48 18v12M19 42V30h58v12M48 30v12" ${K}/>`,
  balken: `<path d="M10 54h76" ${K}/><rect x="16" y="34" width="12" height="20" fill="#B4CCE0" ${K}/><rect x="34" y="22" width="12" height="32" fill="#B4CCE0" ${K}/><rect x="52" y="28" width="12" height="26" fill="#B4CCE0" ${K}/><rect x="70" y="12" width="12" height="42" fill="#FFCC03" ${K}/>`,
  mindmap: `<path d="M48 32 22 14M48 32 18 44M48 32 76 12M48 32 80 34M48 32 60 54" ${K}/><circle cx="22" cy="14" r="5" fill="#FFF" ${K}/><circle cx="18" cy="44" r="5" fill="#FFF" ${K}/><circle cx="76" cy="12" r="5" fill="#FFF" ${K}/><circle cx="80" cy="34" r="5" fill="#FFF" ${K}/><circle cx="60" cy="54" r="5" fill="#FFF" ${K}/><circle cx="48" cy="32" r="9" fill="#FFCC03" ${K}/>`,
  torte: `<circle cx="48" cy="32" r="22" fill="#B4CCE0" ${K}/><path d="M48 32V10a22 22 0 0 1 21 28Z" fill="#FFCC03" ${K}/><path d="M48 32l21 6a22 22 0 0 1-30 14Z" fill="#FFF" ${K}/>`,
  matrix: `<rect x="20" y="6" width="56" height="52" fill="#FFF" ${K}/><path d="M48 6v52M20 32h56" ${K}/><rect x="49" y="7" width="26" height="24" fill="#FFCC03" opacity=".5"/><circle cx="60" cy="18" r="3" fill="#1F2125"/><circle cx="32" cy="22" r="3" fill="#1F2125"/><circle cx="38" cy="46" r="3" fill="#1F2125"/><circle cx="64" cy="44" r="3" fill="#1F2125"/>`,
};
const FR = `<rect x="22" y="14" width="52" height="36" rx="3" fill="#FFF" ${K}/>`;
const CAM: Record<string, string> = {
  still: FR + `<path d="M48 50v8M40 60l8-2 8 2" ${K}/><circle cx="48" cy="32" r="6" fill="#FFCC03" ${K}/>`,
  zoom: FR + `<rect x="38" y="25" width="20" height="14" rx="2" fill="#FFCC03" ${K}/><path d="M26 18l9 6m35-6-9 6M26 46l9-6m35 6-9-6" ${K}/>`,
  drohne: `<path d="M36 22h24M48 22v8" ${K}/><circle cx="34" cy="20" r="5" fill="#FFF" ${K}/><circle cx="62" cy="20" r="5" fill="#FFF" ${K}/><rect x="42" y="28" width="12" height="7" rx="2" fill="#FFCC03" ${K}/><path d="M24 54c10-6 38-6 48 0M66 50l6 4-7 2" ${K}/>`,
  schwenk: FR + `<path d="M30 58c10 5 26 5 36 0m-5-4 5 4-6 2" ${K}/><circle cx="48" cy="32" r="6" fill="#FFCC03" ${K}/>`,
  fahrt: FR + `<path d="M26 58h44m-5-4 5 4-5 4" ${K}/><path d="M34 40l8-10 6 7 4-4 8 7" ${K}/>`,
  orbit: `<ellipse cx="48" cy="36" rx="32" ry="12" ${K} stroke-dasharray="3 4"/><circle cx="48" cy="30" r="9" fill="#FFCC03" ${K}/><path d="M80 36l-3-6M80 36l-6 2" ${K}/><rect x="10" y="30" width="12" height="9" rx="2" fill="#FFF" ${K}/>`,
  hand: FR + `<path d="M26 58c4-4 6 4 10 0s6 4 10 0 6 4 10 0 6 4 10 0" ${K}/><circle cx="48" cy="32" r="6" fill="#FFCC03" ${K}/>`,
  zeitlupe: FR + `<circle cx="34" cy="32" r="5" fill="#FFCC03" opacity=".25"/><circle cx="44" cy="32" r="5" fill="#FFCC03" opacity=".55"/><circle cx="56" cy="32" r="5" fill="#FFCC03" ${K}/>`,
};
const SL = (bg: string, body: string) => `<rect x="12" y="8" width="72" height="48" rx="2" fill="${bg}" stroke="#1F2125" stroke-opacity=".25"/>${body}`;
const SLIDE: Record<string, string> = {
  schlicht: SL('#FFF', '<rect x="20" y="18" width="34" height="5" rx="1" fill="#1F2125"/><path d="M20 32h44M20 39h38M20 46h30" stroke="#1F2125" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/>'),
  dunkel: SL('#1F2125', '<rect x="20" y="18" width="34" height="5" rx="1" fill="#FAF7F1"/><rect x="20" y="27" width="10" height="2.5" fill="#FFCC03"/><path d="M20 38h44M20 45h32" stroke="#FAF7F1" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/>'),
  bild: SL('#8FB4D4', '<path d="M12 46l20-16 14 10 14-12 24 18v10H12z" fill="#35688C"/><circle cx="68" cy="20" r="5" fill="#FFCC03"/><rect x="20" y="16" width="30" height="6" rx="1" fill="#FFF"/>'),
  firma: SL('#FFF', '<rect x="12" y="8" width="72" height="12" fill="#35688C"/><rect x="18" y="12" width="26" height="4" rx="1" fill="#FFF"/><rect x="70" y="11" width="8" height="6" rx="1" fill="#FFCC03"/><path d="M20 30h40M20 37h34M20 44h28" stroke="#1F2125" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/>'),
  daten: SL('#FFF', '<rect x="20" y="14" width="28" height="4" rx="1" fill="#1F2125"/><path d="M22 50V40M32 50V32M42 50V36M52 50V26" stroke="#35688C" stroke-width="6"/><circle cx="68" cy="38" r="10" fill="#B4CCE0"/><path d="M68 38V28a10 10 0 0 1 9 14z" fill="#FFCC03"/>'),
  verspielt: SL('#FFF6D6', '<circle cx="74" cy="16" r="10" fill="#E8603C" opacity=".8"/><rect x="18" y="40" width="20" height="10" rx="5" fill="#8BCB7F"/><rect x="20" y="18" width="34" height="6" rx="3" fill="#1F2125"/><path d="M20 32h30" stroke="#1F2125" stroke-opacity=".4" stroke-width="2.5" stroke-linecap="round"/>'),
};

export interface Vorschau {
	bild?: ImageMetadata;
	/** Logo-Entwürfe ganz zeigen statt beschneiden */
	ganz?: boolean;
	html?: string;
}

export function vorschau(v: string): Vorschau {
	const bild = bildNach.get(v);
	if (bild) return { bild, ganz: v.startsWith('logo:') };
	const [k, a = ''] = v.split(':');
	const svg = (box: string, inhalt: string, cls = '') =>
		`<svg${cls ? ` class="${cls}"` : ''} viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inhalt}</svg>`;
	if (k === 'style' && STYLE[a]) return { html: svg('0 0 96 64', STYLE[a]) };
	if (k === 'persp' && PERSP[a]) return { html: svg('0 0 96 64', PERSP[a]) };
	if (k === 'light' && LIGHT[a]) return { html: `<div style="width:100%;height:100%;background:${LIGHT[a]}"></div>` };
	if (k === 'pal') return { html: `<div class="pal">${a.split(',').map((c) => `<i style="background:${c}"></i>`).join('')}</div>` };
	if (k === 'r') {
		const [w, h] = a.split('/').map(Number);
		const sc = Math.min(70 / w, 48 / h);
		return { html: `<div class="rat" style="width:${(w * sc).toFixed(1)}px;height:${(h * sc).toFixed(1)}px"></div>` };
	}
	if (k === 'dia' && DIA[a]) return { html: svg('0 0 96 64', DIA[a], 'dg') };
	if (k === 'cam' && CAM[a]) return { html: svg('0 0 96 64', CAM[a], 'dg') };
	if (k === 'slide' && SLIDE[a]) return { html: svg('0 0 96 64', SLIDE[a], 'dg') };
	if (k === 'ico' && ICON[a]) return { html: svg('0 0 64 64', ICON[a](2.5)) };
	if (k === 'stroke') return { html: svg('0 0 64 64', ICON.outline(a)) };
	if (k === 'corner') {
		const rund = a === 'rund';
		return {
			html: svg(
				'0 0 64 64',
				`<path d="M14 30 L32 15 L50 30 V50 H14Z M27 50 V38 H37 V50" fill="none" stroke="#1F2125" stroke-width="3.5" stroke-linejoin="${rund ? 'round' : 'miter'}" stroke-linecap="${rund ? 'round' : 'square'}"/>`,
			),
		};
	}
	throw new Error(`[prompt-generator] Keine Vorschau für „${v}“`);
}

/** Symbole für „Kostenlos?“: nein, begrenzt, ja */
export const FREI: [string, string][] = [['nein', '<circle cx="9" cy="9" r="7.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6.2 6.2l5.6 5.6M11.8 6.2l-5.6 5.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'],
  ['begrenzt', '<circle cx="9" cy="9" r="7.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9 1.5a7.5 7.5 0 0 1 0 15z" fill="currentColor"/>'],
  ['ja', '<circle cx="9" cy="9" r="8.25" fill="currentColor"/><path d="M5.4 9.2l2.4 2.4 4.8-5" fill="none" stroke="var(--card)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>']];
