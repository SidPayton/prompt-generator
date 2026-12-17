/**
 * Bilder an Optionen eigener Vorlagen. Zwei Wege:
 * - ein Beispielbild aus dem Katalog: die Option bekommt dessen Schlüssel in `v`,
 *   genau wie die eingebauten Fälle (zum Beispiel „style:aqua“);
 * - ein eigenes Bild: wird auf 240 × 160 Pixel verkleinert und als data-URL in `bild`
 *   gespeichert. So steckt es in der Vorlage selbst und reist beim Export mit.
 */
import { vorschau, type Vorschau } from '../katalog/vorschau';

export const BILD_B = 240;
export const BILD_H = 160;
/** Obergrenze für ein gespeichertes Bild (etwa 75 KB), auch beim Import geprüft. */
export const BILD_MAX = 100_000;
export const BILD_MUSTER = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

const DATEIEN = import.meta.glob<string>('../katalog/bilder/*.webp', { eager: true, query: '?url', import: 'default' });

/** Die Beispielbilder des Katalogs, Schlüssel wie in vorschau.ts. */
export const BEISPIELBILDER: { v: string; url: string }[] = Object.entries(DATEIEN)
	.map(([pfad, url]) => ({ v: pfad.split('/').pop()!.slice(0, -5).replace('-', ':'), url }))
	.sort((a, b) => a.v.localeCompare(b.v, 'de'));

/** Vorschau einer Option; unbekannte Schlüssel (etwa aus einer alten Datei) zeigen nichts statt abzustürzen. */
export function optionVorschau(o: { v?: string; bild?: string }): Vorschau | undefined {
	if (o.bild) return { bild: o.bild };
	if (!o.v) return undefined;
	try {
		return vorschau(o.v);
	} catch {
		return undefined;
	}
}

export const hatBild = (o: { v?: string; bild?: string }) => !!(o.bild || o.v);

/**
 * Bilddatei laden und auf 240 × 160 bringen. Ein Bild etwa im Format 3:2 wird
 * passend zugeschnitten, ein deutlich anderes (Logo, Hochformat) ganz gezeigt,
 * auf weißem Grund. Ergebnis ist JPEG, weil Safari im Canvas kein WebP schreibt.
 */
export async function bildVerkleinern(datei: Blob): Promise<string> {
	if (!datei.type.startsWith('image/')) throw new Error('Das ist keine Bilddatei.');
	const quelle = await createImageBitmap(datei).catch(() => {
		throw new Error('Das Bild ließ sich nicht öffnen. Am besten JPG, PNG oder WebP nehmen.');
	});
	const c = document.createElement('canvas');
	c.width = BILD_B;
	c.height = BILD_H;
	const g = c.getContext('2d')!;
	g.fillStyle = '#ffffff';
	g.fillRect(0, 0, BILD_B, BILD_H);
	g.imageSmoothingQuality = 'high';
	const ziel = BILD_B / BILD_H;
	const ist = quelle.width / quelle.height;
	const zuschneiden = Math.abs(Math.log(ist / ziel)) < 0.3;
	const s = zuschneiden ? Math.max(BILD_B / quelle.width, BILD_H / quelle.height) : Math.min(BILD_B / quelle.width, BILD_H / quelle.height);
	const w = quelle.width * s;
	const h = quelle.height * s;
	g.drawImage(quelle, (BILD_B - w) / 2, (BILD_H - h) / 2, w, h);
	quelle.close();
	for (const q of [0.85, 0.7, 0.55]) {
		const url = c.toDataURL('image/jpeg', q);
		if (url.length <= BILD_MAX) return url;
	}
	throw new Error('Das Bild ist zu groß geworden.');
}
