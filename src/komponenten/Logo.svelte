<script lang="ts">
	/** Logo eines KI-Werkzeugs aus den SVG-Definitionen, sonst eine Buchstaben-Kachel. Immer dekorativ. */
	import { TOOLS } from '../katalog/daten';

	let { id }: { id: string } = $props();
	const t = $derived(TOOLS[id]);
</script>

{#if t?.lg}
	<svg class="lg" viewBox="0 0 24 24" aria-hidden="true"><use href={`#lg-${t.lg}`} /></svg>
{:else}
	<span class="lg txt" aria-hidden="true">{t?.txt}</span>
{/if}
