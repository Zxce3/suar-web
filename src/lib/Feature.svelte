<script lang="ts">
	import Shot from './Shot.svelte';

	let { label, title, text, rows, shot, flip = false }: {
		label: string; title: [string, string]; text: string; rows: [string, string][]; shot: string; flip?: boolean;
	} = $props();
</script>

<section class="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 lg:grid-cols-2">
	<div>
		<p class="label-dot uppercase">{label}</p>
		<h2 class="mt-3 text-4xl leading-[1.05] sm:text-5xl">{title[0]}<br />{title[1]}</h2>
		<p class="mt-4 max-w-md text-muted">{text}</p>
		<dl class="mt-6 text-sm">
			{#each rows as [name, value] (name)}
				<div class="grid grid-cols-[7rem_1fr] gap-4 border-b border-line py-3">
					<dt class="font-semibold">{name}</dt>
					<dd class="text-muted">{value}</dd>
				</div>
			{/each}
		</dl>
	</div>
	<div class="overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl {flip ? 'lg:order-first' : ''}">
		<Shot name={shot} alt="{label} in Suar, with demo data" class="w-full" />
	</div>
</section>
