<script lang="ts">
	import { onMount } from 'svelte';
	import Shot from './Shot.svelte';

	const tabs = [['dashboard', 'Dashboard'], ['server', 'Server'], ['monitors', 'Monitors'], ['status', 'Status page']];
	let shown = $state(0);
	let auto = $state(false);

	onMount(() => {
		auto = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		const timer = setInterval(() => auto && !document.hidden && (shown = (shown + 1) % tabs.length), 4000);
		return () => clearInterval(timer);
	});
	function pick(i: number) {
		auto = false;
		shown = i;
	}
	const chips = [['left-0 top-8', 'One static binary'], ['right-0 top-24', 'Argon2id + CSRF'], ['left-6 -bottom-3', 'Discord · Telegram · webhook']];
</script>

<div class="relative mx-auto max-w-5xl px-5">
	<div class="relative">
		<div class="aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
			<Shot name={tabs[shown][0]} alt="{tabs[shown][1]} screen of Suar with demo data" class="w-full" />
		</div>
		<div class="absolute -right-3 -bottom-8 hidden w-40 overflow-hidden rounded-[1.6rem] border-4 border-line bg-surface shadow-2xl md:block">
			<Shot name="mobile" alt="Suar dashboard on a phone" class="h-80 w-full object-cover object-top" />
		</div>
		{#each chips as [at, text] (text)}
			<span class="label-dot absolute hidden rounded-full border border-line bg-surface px-3 py-1.5 shadow-lg lg:flex {at}">{text}</span>
		{/each}
	</div>
	<div class="mx-auto mt-10 flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-2xl border border-line bg-surface p-1" role="group" aria-label="Screens">
		{#each tabs as [, name], i (name)}
			<button class="rounded-xl px-4 py-2 text-sm text-muted aria-pressed:bg-accent aria-pressed:font-semibold aria-pressed:text-on-accent" aria-pressed={shown === i} onclick={() => pick(i)}>{name}</button>
		{/each}
	</div>
</div>
