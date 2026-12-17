import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/jetbrains-mono';
import './katalog/tokens.css';
import './katalog/generator.css';
import './styles/app.css';

import { mount } from 'svelte';
import App from './App.svelte';
import Schnell from './Schnell.svelte';
import { darstellungSetzen } from './lib/plattform';
import { db, neuLaden, starten } from './lib/speicher.svelte';

/** Das Schnellfenster lädt dieselbe Seite mit ?schnell und zeigt nur die Suche. */
const schnell = new URLSearchParams(location.search).has('schnell');
if (schnell) {
	document.documentElement.classList.add('schnell');
	await neuLaden();
} else await starten();

darstellungSetzen(db.einstellungen.darstellung);
// Wechselt das Gerät zwischen hell und dunkel, zieht „Wie das Gerät“ mit.
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => darstellungSetzen(db.einstellungen.darstellung));

export default mount(schnell ? Schnell : App, { target: document.getElementById('app')! });
