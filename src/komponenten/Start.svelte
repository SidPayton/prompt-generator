<script lang="ts">
	/**
	 * Kurze Startanimation beim Öffnen des Hauptfensters: „gebaut von“, dann setzt sich
	 * die Wortmarke zusammen ([werk][flow], gelber Strich, „Studio“). Nach knapp zweieinhalb Sekunden blendet sie aus. Ein Klick oder eine Taste
	 * überspringt sie. Bei reduzierter Bewegung steht alles sofort da.
	 */
	import { onMount } from 'svelte';
	import WerkflowLogo from './WerkflowLogo.svelte';

	let { onfertig }: { onfertig: () => void } = $props();
	let geht = $state(false);

	const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const DAUER = ruhig ? 800 : 1400;

	function weg() {
		if (geht) return;
		geht = true;
		setTimeout(onfertig, ruhig ? 150 : 380);
	}

	onMount(() => {
		const t = setTimeout(weg, DAUER);
		return () => clearTimeout(t);
	});
</script>

<svelte:window onkeydown={weg} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="start" class:geht class:ruhig onclick={weg} aria-hidden="true">
	<div class="buehne">
		<span class="label von">[ gebaut von ]</span>
		<WerkflowLogo hoehe={64} klasse="start-logo" />
	</div>
</div>

<style>
	.start {
		position: fixed;
		inset: 0;
		z-index: 100;
		display: grid;
		place-items: center;
		background: var(--paper);
		color: var(--ink);
		cursor: default;
		transition: opacity 0.38s var(--ease-machine);
	}
	.start.geht {
		opacity: 0;
		pointer-events: none;
	}
	.buehne {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 18px;
	}
	.von {
		font-family: var(--font-mono);
		font-size: 12px;
		letter-spacing: 0.12em;
		color: var(--ink-70);
		animation: auf 0.4s 0.05s var(--ease-human) both;
	}
	.buehne :global(.start-logo .wl-wort) {
		animation: auf 0.4s 0.15s var(--ease-human) both;
	}
	.buehne :global(.start-logo .wl-strich) {
		transform-origin: left center;
		animation: wisch 0.35s 0.4s var(--ease-machine) both;
	}
	.buehne :global(.start-logo .wl-studio) {
		transform-origin: center;
		animation: setzen 0.35s 0.6s var(--ease-human) both;
	}
	@keyframes auf {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes wisch {
		from {
			transform: scaleX(0);
		}
		to {
			transform: scaleX(1);
		}
	}
	@keyframes setzen {
		from {
			opacity: 0;
			transform: scale(0.86);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.ruhig .von,
	.ruhig :global(.start-logo .wl-wort),
	.ruhig :global(.start-logo .wl-strich),
	.ruhig :global(.start-logo .wl-studio) {
		animation: none;
	}
</style>
