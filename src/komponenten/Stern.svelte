<script lang="ts">
	/** Favoriten-Stern. Gewählt trägt er Tinte (DESIGN-RULES §15.2), nie Gelb. */
	import { favoritUmschalten, istFavorit } from '../lib/speicher.svelte';

	let { schluessel, name }: { schluessel: string; name: string } = $props();
	const an = $derived(istFavorit(schluessel));
</script>

<button
	type="button"
	class="stern"
	aria-pressed={an}
	aria-label={an ? `${name} aus den Favoriten nehmen` : `${name} zu den Favoriten`}
	title={an ? 'Aus den Favoriten nehmen' : 'Zu den Favoriten'}
	onclick={(e) => {
		e.preventDefault();
		e.stopPropagation();
		favoritUmschalten(schluessel);
	}}
>
	<svg viewBox="0 0 24 24" aria-hidden="true"
		><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" /></svg
	>
</button>
