<script lang="ts">
	/** Seitenkopf der Listen-Ansichten: Mono-Label, Titel, eine Zeile Zweck. */
	import type { Snippet } from 'svelte';
	let { label, titel, children }: { label: string; titel: string; children?: Snippet } = $props();
</script>

<header class="gen-head liste-kopf">
	<span class="label">[ {label} ]</span>
	<h1>{titel}</h1>
	{#if children}<p>{@render children()}</p>{/if}
</header>
