<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteFlow, Background, MarkerType, type Node, type Edge } from '@xyflow/svelte';
	import '@xyflow/svelte/style.css';
	import FlowNode from './FlowNode.svelte';
	import { world, toggle, toggleSite } from './world.svelte.ts';
	import { OFFLINE_AFTER, MONITOR_FAILS } from './sim.ts';

	const nodeTypes = { part: FlowNode };
	const shown = [0, 1, 2];

	let narrow = $state(false);
	onMount(() => {
		narrow = matchMedia('(max-width: 639px)').matches;
	});

	const at = (id: string, x: number, y: number, data: Record<string, unknown>): Node => ({
		id, type: 'part', position: { x, y }, data: { ...data, narrow }, width: narrow ? 128 : 160
	});

	function build(): Node[] {
		const latest = world.feed[0];
		return [
			...shown.map((i) => {
				const s = world.servers[i];
				return at(s.name, i * (narrow ? 136 : 185), 0, {
					title: s.name, bad: !s.up,
					sub: s.up ? 'agent, reporting' : `silent for ${s.silent}s`,
					action: s.up ? 'Pull the plug' : 'Plug it back', act: () => toggle(i)
				});
			}),
			at('web', narrow ? 136 : 185, 160, { title: 'suar serve', sub: 'web, API, SQLite', bad: false }),
			at('worker', narrow ? 60 : 185, 290, { side: 'in', title: 'Worker', sub: world.open.length ? `${world.open.length} open problem${world.open.length > 1 ? 's' : ''}` : 'all quiet', bad: world.open.length > 0 }),
			at('site', narrow ? 240 : 440, 290, {
				side: 'out',
				title: 'Your website', bad: !world.site.up,
				sub: world.site.up ? 'HTTP monitor: up' : `${Math.min(world.site.fails, MONITOR_FAILS)} of ${MONITOR_FAILS} failed${world.site.fails >= MONITOR_FAILS ? ', down' : ''}`,
				action: world.site.up ? 'Take it down' : 'Bring it back', act: toggleSite
			}),
			at('out', narrow ? 60 : 185, 420, { title: 'Discord', sub: latest ? latest.title : 'nothing to say', bad: Boolean(latest && !latest.ok) })
		];
	}

	const link = (source: string, target: string, flowing: boolean, label?: string): Edge => ({
		id: `${source}-${target}`, source, target, label, animated: flowing,
		style: flowing ? 'stroke: var(--accent); stroke-width: 2' : 'stroke: var(--bad); stroke-width: 2; stroke-dasharray: 3 6',
		markerEnd: { type: MarkerType.ArrowClosed, color: flowing ? '#8b72f0' : '#ff6b7a' }
	});

	let nodes = $state.raw<Node[]>(build());
	let edges = $state.raw<Edge[]>([]);
	$effect(() => {
		nodes = build();
		edges = [
			...shown.map((i) => link(world.servers[i].name, 'web', world.servers[i].up)),
			link('web', 'worker', true),
			{ ...link('worker', 'site', world.site.up, narrow ? undefined : 'checks'), sourceHandle: 'side', targetHandle: 'side' },
			link('worker', 'out', true)
		];
	});
</script>

<div class="h-[34rem] overflow-hidden rounded-2xl border border-line bg-surface/40">
	{#key narrow}
	<SvelteFlow
		style="--xy-background-color: transparent; --xy-edge-label-background-color: var(--surface); --xy-edge-label-color: var(--text)"
		bind:nodes
		bind:edges
		{nodeTypes}
		fitView
		fitViewOptions={{ padding: 0.08 }}
		minZoom={0.3}
		zoomOnScroll={false}
		preventScrolling={false}
		panOnDrag={false}
		nodesDraggable={false}
		nodesConnectable={false}
		elementsSelectable={false}
		deleteKey={null}
	>
		<Background />
	</SvelteFlow>
	{/key}
</div>
<p class="mt-3 text-sm text-muted">
	Sped up: a server alerts after {OFFLINE_AFTER} seconds of silence, a monitor after {MONITOR_FAILS} failed checks.
</p>
