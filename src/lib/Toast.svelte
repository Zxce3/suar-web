<script lang="ts">
	import { world } from './world.svelte.ts';

	// The newest message, shown for a few seconds like a chat notification.
	let shown = $state<number>(0);
	const message = $derived(world.feed[0]);
	$effect(() => {
		const id = world.sent;
		if (!id) return;
		shown = id;
		const timer = setTimeout(() => (shown = 0), 6000);
		return () => clearTimeout(timer);
	});
</script>

<div aria-live="polite">
	{#if message && shown === message.id}
		<div class="toast flex gap-3 rounded-xl border-l-4 bg-white px-4 py-3 text-left text-[#1a1a24] shadow-2xl {message.ok ? 'border-good' : 'border-bad'}">
			<img src="/logo.svg" alt="" class="size-9" />
			<div class="min-w-0">
				<div class="font-semibold">Suar <span class="ml-1 text-xs font-normal text-[#5d6072]">Discord, just now</span></div>
				<div class="font-semibold">{message.title}</div>
				<div class="text-sm">{message.text}</div>
			</div>
		</div>
	{/if}
</div>

<style>
	.toast { animation: drop 0.35s cubic-bezier(0.2, 1.4, 0.4, 1); }
	@keyframes drop { from { transform: translateY(-1rem); opacity: 0; } }
	@media (prefers-reduced-motion: reduce) { .toast { animation: none; } }
</style>
