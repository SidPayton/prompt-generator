#!/usr/bin/env node
/**
 * Holt den Katalog des Prompt-Generators aus dem Webseiten-Repo.
 *
 * Die Anwendungsfälle haben genau eine Quelle: werkflow-studio-website,
 * src/lib/prompt-generator/. Dieses Skript kopiert sie nach src/katalog/, damit
 * App und Webseite denselben Prompt erzeugen. Dateien in src/katalog/ nie von
 * Hand ändern, sondern im Webseiten-Repo und dann `pnpm katalog`.
 *
 * Kopiert werden:
 *   daten.ts, prompt.ts      unverändert
 *   vorschau.ts              Astro-Bilder werden zu Vite-URLs
 *   bilder/*.webp            Vorschaubilder
 *   generator.css            Stile der Webseite (alles unter .pg)
 *   svg-defs.ts              Verläufe, Filter und Werkzeug-Logos aus PgSvgDefs.astro
 *   test/web-prompts.json    nur wenn ein Build der Webseite vorliegt: der fertige
 *                            Start-Prompt jeder Fall-Seite, für den Gleichheitstest
 *
 * Aufruf: pnpm katalog [Pfad zum Webseiten-Repo]
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url));
const app = resolve(hier, '..');
const web = resolve(process.argv[2] ?? join(app, '..', 'werkflow-studio-website'));
const ziel = join(app, 'src', 'katalog');

const q = {
	lib: join(web, 'src', 'lib', 'prompt-generator'),
	bilder: join(web, 'src', 'assets', 'prompt-generator'),
	komp: join(web, 'src', 'components', 'tools', 'prompt-generator'),
	dist: join(web, 'dist', 'client', 'werkzeuge', 'prompt-generator'),
};
for (const p of [q.lib, q.bilder, q.komp]) {
	if (!existsSync(p)) {
		console.error(`[katalog] Nicht gefunden: ${p}\nPfad zum Webseiten-Repo als Argument angeben.`);
		process.exit(1);
	}
}

const KOPF = (quelle) =>
	`/* ACHTUNG: automatisch kopiert aus werkflow-studio-website/${quelle}\n   Nicht hier ändern, sondern dort, dann \`pnpm katalog\`. */\n`;

rmSync(ziel, { recursive: true, force: true });
mkdirSync(join(ziel, 'bilder'), { recursive: true });

// daten.ts und prompt.ts: unverändert
for (const f of ['daten.ts', 'prompt.ts']) {
	writeFileSync(join(ziel, f), KOPF(`src/lib/prompt-generator/${f}`) + readFileSync(join(q.lib, f), 'utf8'));
}

// vorschau.ts: Astros ImageMetadata durch Vite-URLs ersetzen
let vorschau = readFileSync(join(q.lib, 'vorschau.ts'), 'utf8');
const ersetzen = (alt, neu) => {
	if (!vorschau.includes(alt)) {
		console.error(`[katalog] vorschau.ts hat sich geändert, Stelle nicht gefunden:\n${alt}`);
		process.exit(1);
	}
	vorschau = vorschau.replace(alt, neu);
};
ersetzen("import type { ImageMetadata } from 'astro';", '/** In der App ist ein Bild seine URL. */\ntype ImageMetadata = string;');
ersetzen(
	"import.meta.glob<{ default: ImageMetadata }>('../../assets/prompt-generator/*.webp', { eager: true })",
	"import.meta.glob<string>('./bilder/*.webp', { eager: true, query: '?url', import: 'default' })",
);
ersetzen('m.default])', 'm])');
writeFileSync(join(ziel, 'vorschau.ts'), KOPF('src/lib/prompt-generator/vorschau.ts') + vorschau);

// Bilder
let n = 0;
for (const f of readdirSync(q.bilder)) {
	if (!f.endsWith('.webp')) continue;
	cpSync(join(q.bilder, f), join(ziel, 'bilder', f));
	n++;
}

// Stile. Die Webseite fragt die Fensterbreite ab; in der App steht links die
// Seitenleiste, darum zählt hier die Breite des Inhalts (Container `inhalt`).
const css = readFileSync(join(q.komp, 'prompt-generator.css'), 'utf8');
const breiten = css.match(/@media \((?:min|max)-width:\s*\d+px\)/g) ?? [];
if (!breiten.length) throw new Error('[katalog] generator.css: keine Breiten-Abfragen gefunden, Umbau prüfen');
writeFileSync(
	join(ziel, 'generator.css'),
	KOPF('src/components/tools/prompt-generator/prompt-generator.css') +
		css.replace(/@media \(((?:min|max)-width:\s*\d+px)\)/g, '@container inhalt ($1)'),
);

// Design-Tokens: :root und Dunkelmodus aus global.css, dazu die Schrift-Stimmen aus @theme
const global = readFileSync(join(web, 'src', 'styles', 'global.css'), 'utf8');
const block = (start) => {
	const i = global.indexOf(start);
	if (i < 0) {
		console.error(`[katalog] global.css: „${start}“ nicht gefunden`);
		process.exit(1);
	}
	let tiefe = 0;
	for (let j = global.indexOf('{', i); j < global.length; j++) {
		if (global[j] === '{') tiefe++;
		else if (global[j] === '}' && --tiefe === 0) return global.slice(i, j + 1);
	}
	process.exit(1);
};
const schrift = ['--font-display', '--font-body', '--font-mono']
	.map((v) => global.match(new RegExp(`\\t${v}:[^;]+;`))?.[0].trim())
	.filter(Boolean);
if (schrift.length !== 3) {
	console.error('[katalog] global.css: Schrift-Variablen nicht gefunden');
	process.exit(1);
}
writeFileSync(
	join(ziel, 'tokens.css'),
	KOPF('src/styles/global.css (Runtime-Tokens)') +
		block(':root {\n\t/* ---------- Farben: Basis') +
		'\n\n' +
		block("html[data-mode='dark'] {") +
		`\n\n:root {\n\t${schrift.join('\n\t')}\n}\n`,
);

// SVG-Definitionen
const defs = readFileSync(join(q.komp, 'PgSvgDefs.astro'), 'utf8').match(/<svg[\s\S]*?<\/svg>/)?.[0];
if (!defs) {
	console.error('[katalog] Kein <svg> in PgSvgDefs.astro gefunden');
	process.exit(1);
}
writeFileSync(
	join(ziel, 'svg-defs.ts'),
	KOPF('src/components/tools/prompt-generator/PgSvgDefs.astro') +
		`/** Verläufe, Filter und Werkzeug-Logos, einmal im Dokument einbinden. */\nexport const SVG_DEFS = ${JSON.stringify(defs)};\n`,
);

// Start-Prompts der gebauten Webseite für den Gleichheitstest
let prompts = 0;
if (existsSync(q.dist)) {
	const roh = {};
	const ent = (s) =>
		s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
	for (const id of readdirSync(q.dist)) {
		const html = join(q.dist, id, 'index.html');
		if (!existsSync(html)) continue;
		const m = readFileSync(html, 'utf8').match(/<pre id="pg-prompt"[^>]*>([\s\S]*?)<\/pre>/);
		if (m) {
			roh[id] = ent(m[1]);
			prompts++;
		}
	}
	mkdirSync(join(app, 'test'), { recursive: true });
	writeFileSync(join(app, 'test', 'web-prompts.json'), JSON.stringify(roh, null, 1) + '\n');
}

console.log(
	`[katalog] aus ${web}: 3 Module, ${n} Bilder, Stile, SVG-Definitionen` +
		(prompts ? `, ${prompts} Start-Prompts der Webseite` : ' (kein Webseiten-Build, Gleichheitstest übersprungen)'),
);
