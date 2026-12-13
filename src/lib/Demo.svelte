<script lang="ts">
	import { world, toggle, toggleStress } from './world.svelte.ts';
	import { status, LIMIT, type Server } from './sim.ts';

	let filter = $state<'All' | 'Problems'>('All');
	let chosen = $state('web-1');

	const rank = { offline: 0, over: 1, online: 2 };
	const list = $derived(
		world.servers
			.map((server, i) => ({ server, i }))
			.filter(({ server }) => filter === 'All' || status(server) !== 'online')
			.sort((a, b) => rank[status(a.server)] - rank[status(b.server)])
	);
	const index = $derived(world.servers.findIndex((s) => s.name === chosen));
	const picked = $derived(world.servers[index]);
	const problems = $derived(world.servers.filter((s) => status(s) !== 'online').length + (world.site.fails >= 3 ? 1 : 0));
	const line = $derived(picked.history.map((v, x) => `${(x / 39) * 400},${110 - v}`).join(' '));

	const meters = (s: Server) => [['CPU', s.cpu], ['Mem', s.mem], ['Disk', s.disk]] as const;
	const words = { offline: 'Offline', over: 'Over limit', online: 'Online' };
</script>

<div class="rounded-2xl border border-haze bg-white p-3 shadow-2xl shadow-beacon/10 sm:p-5">
	<div class="flex flex-wrap items-center gap-3">
		<p class="mr-auto font-display text-lg font-bold {problems ? 'text-[#b3203a]' : ''}" aria-live="polite">
			{problems ? `${problems} thing${problems > 1 ? 's need' : ' needs'} attention` : 'Everything is fine'}
		</p>
		<div class="flex rounded-full border border-haze p-0.5" role="group" aria-label="Filter">
			{#each ['All', 'Problems'] as const as name (name)}
				<button class="rounded-full px-3 py-1 text-sm aria-pressed:bg-beacon aria-pressed:text-white" aria-pressed={filter === name} onclick={() => (filter = name)}>{name}</button>
			{/each}
		</div>
	</div>

	<div class="mt-4 grid gap-4 lg:grid-cols-[3fr_2fr]">
		<ul class="grid content-start gap-3 sm:grid-cols-2">
			{#each list as { server } (server.name)}
				{@const st = status(server)}
				<li>
					<button class="w-full rounded-xl border-2 p-3 text-left {chosen === server.name ? 'border-beacon' : st === 'online' ? 'border-haze/60' : 'border-bad'}" aria-pressed={chosen === server.name} onclick={() => (chosen = server.name)}>
						<span class="flex justify-between font-semibold">
							{server.name}
							<span class="text-xs {st === 'online' ? 'text-[#0d6b43]' : 'text-[#b3203a]'}">{words[st]}</span>
						</span>
						{#each meters(server) as [label, value] (label)}
							<span class="mt-1.5 grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 text-xs">
								{label}
								<span class="h-1.5 overflow-hidden rounded-full bg-paper">
									<span class="block h-full rounded-full {!server.up ? 'bg-ink/30' : value >= LIMIT ? 'bg-bad' : 'bg-beacon'}" style:width="{value}%"></span>
								</span>
								<span class="text-right">{Math.round(value)}%</span>
							</span>
						{/each}
					</button>
				</li>
			{:else}
				<li class="rounded-xl border-2 border-dashed border-haze p-6 text-sm sm:col-span-2">No problems. Break something on the right to see it here.</li>
			{/each}
		</ul>

		<div class="space-y-4">
			<div class="rounded-xl bg-paper p-4">
				<p class="font-semibold">{picked.name} <span class="text-sm font-normal text-ink/70">CPU, limit {LIMIT}%</span></p>
				<svg viewBox="0 0 400 110" class="mt-2 h-28 w-full" preserveAspectRatio="none" role="img" aria-label="CPU history of {picked.name}">
					<line x1="0" x2="400" y1={110 - LIMIT} y2={110 - LIMIT} stroke="#ff5f73" stroke-dasharray="5 5" />
					<polyline points={line} fill="none" stroke="#5637c9" stroke-width="2.5" vector-effect="non-scaling-stroke" />
				</svg>
				<div class="mt-3 flex gap-2">
					<button class="flex-1 rounded-full bg-night px-3 py-2 text-sm font-semibold text-white" onclick={() => toggle(index)}>{picked.up ? 'Pull the plug' : 'Plug it back'}</button>
					<button class="flex-1 rounded-full border border-night px-3 py-2 text-sm font-semibold disabled:opacity-40" disabled={!picked.up} onclick={() => toggleStress(index)}>{picked.stressed ? 'Calm it down' : 'Stress the CPU'}</button>
				</div>
			</div>
			<div class="rounded-xl bg-paper p-4">
				<p class="font-semibold">Messages sent</p>
				<ol class="mt-2 h-36 space-y-1.5 overflow-y-auto text-sm">
					{#each world.feed as message (message.id)}
						<li class="border-l-4 pl-2 {message.ok ? 'border-good' : 'border-bad'}"><strong>{message.title}</strong><br />{message.text}</li>
					{:else}
						<li class="text-ink/70">None yet. Each problem is sent once, then one recovery.</li>
					{/each}
				</ol>
			</div>
		</div>
	</div>
</div>
