<script lang="ts">
	/** Wer die App gebaut hat und was werkflow studio sonst macht, mit Wegen auf die Webseite. */
	import Kopf from '../komponenten/Kopf.svelte';
	import WerkflowLogo from '../komponenten/WerkflowLogo.svelte';
	import { oeffnen } from '../lib/plattform';

	const SEITE = 'https://werkflow.studio';
	const LEISTUNGEN: { titel: string; text: string; pfad: string }[] = [
		{ titel: 'KI-Schulung für Unternehmen', text: 'Ein gemeinsamer Rahmen, damit das ganze Team KI bewusst und sicher nutzt.', pfad: '/leistungen/ki-schulung-unternehmen/' },
		{ titel: 'KI-Schulung für Einzelpersonen', text: 'KI an den eigenen Aufgaben lernen, vom ersten Prompt bis zum eigenen Workflow.', pfad: '/leistungen/ki-schulung-fuer-einzelpersonen/' },
		{ titel: 'Workflow-Optimierung', text: 'Abläufe ansehen, Hebel finden und KI dort einsetzen, wo sie spürbar entlastet.', pfad: '/leistungen/prozessoptimierung/' },
		{ titel: 'Individuelle Software', text: 'Das Werkzeug, das genau deinen Ablauf abbildet. Diese App ist ein Beispiel dafür.', pfad: '/leistungen/softwareentwicklung/' },
		{ titel: 'Lokale KI-Infrastruktur', text: 'KI auf eigenen Servern, damit vertrauliche Daten im Haus bleiben.', pfad: '/leistungen/lokale-ki-infrastruktur/' },
		{ titel: 'KI-Ansprechpartner', text: 'Eine feste Ansprechperson für alle Fragen rund um KI im Unternehmen.', pfad: '/leistungen/ki-ansprechpartner/' },
	];
</script>

<div class="pg liste-ansicht">
	<div class="wrap schmal ueber">
		<Kopf label="werkflow studio" titel="Gebaut von werkflow studio" />

		<section class="ue-marke">
			<WerkflowLogo hoehe={44} />
			<p>
				Hinter werkflow studio steht Jan Sprenger. Ich designe und baue Workflows, Tools und KI-Infrastruktur nach Maß, damit
				Fachwissen den Takt vorgibt und KI die Ausführung übernimmt. Den Prompt-Generator gibt es kostenlos, als App und auf
				der Webseite.
			</p>
			<div class="leiste-oben">
				<button type="button" class="ue-cta" onclick={() => oeffnen(`${SEITE}/`)}>werkflow.studio öffnen →</button>
				<button type="button" class="knopf zweit" onclick={() => oeffnen(`${SEITE}/kontakt/`)}>Kostenloses Erstgespräch</button>
			</div>
		</section>

		<section class="einst">
			<h2>Was werkflow studio sonst macht</h2>
			<ul class="ue-liste">
				{#each LEISTUNGEN as l (l.pfad)}
					<li>
						<button type="button" class="ue-karte" onclick={() => oeffnen(SEITE + l.pfad)}>
							<strong>{l.titel}</strong>
							<span>{l.text}</span>
							<span class="label ue-pfeil">[ mehr lesen → ]</span>
						</button>
					</li>
				{/each}
			</ul>
		</section>

		<section class="einst">
			<h2>Weiterlesen</h2>
			<div class="leiste-oben">
				<button type="button" class="knopf zweit" onclick={() => oeffnen(`${SEITE}/ratgeber/`)}>Ratgeber</button>
				<button type="button" class="knopf zweit" onclick={() => oeffnen(`${SEITE}/ueber-mich/`)}>Über Jan Sprenger</button>
				<button type="button" class="knopf zweit" onclick={() => oeffnen(`${SEITE}/werkzeuge/prompt-generator/`)}>Prompt-Generator im Web</button>
			</div>
		</section>
	</div>
</div>
