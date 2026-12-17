<script lang="ts">
	import { dialog } from '../lib/dialog.svelte';

	let el: HTMLDialogElement | undefined = $state();
	let wert = $state('');

	$effect(() => {
		if (dialog.frage && el && !el.open) {
			wert = dialog.frage.wert;
			el.showModal();
		}
	});

	function schliessen(antwort: string | boolean | undefined) {
		const f = dialog.frage;
		dialog.frage = undefined;
		el?.close();
		f?.fertig(antwort);
	}
</script>

{#if dialog.frage}<div class="dlg-grund"></div>{/if}
<dialog bind:this={el} class="dlg" onclose={() => dialog.frage && schliessen(undefined)}>
	{#if dialog.frage}
		{@const f = dialog.frage}
		<form
			method="dialog"
			onsubmit={(e) => {
				e.preventDefault();
				schliessen(f.art === 'name' ? wert : true);
			}}
		>
			<h2>{f.titel}</h2>
			{#if f.text}<p>{f.text}</p>{/if}
			{#if f.art === 'name'}
				<!-- svelte-ignore a11y_autofocus -->
				<input class="field" bind:value={wert} aria-label={f.titel} autofocus />
			{/if}
			<div class="dlg-acts">
				{#if f.art !== 'info'}
					<button type="button" class="knopf zweit" onclick={() => schliessen(undefined)}>Abbrechen</button>
				{/if}
				<button type="submit" class="knopf" class:gefahr={f.gefahr} disabled={f.art === 'name' && !wert.trim()}>{f.knopf}</button>
			</div>
		</form>
	{/if}
</dialog>
