<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteFlow, Background, MarkerType, type Node, type Edge } from '@xyflow/svelte';
	import '@xyflow/svelte/style.css';
	import FlowNode from './FlowNode.svelte';

	const parts = [
		{ id: 'agent', title: 'suar agent', sub: 'on each server', wide: [0, 90], tall: [95, 0],
			text: 'Reads CPU, memory, disk, load and network from /proc and posts them every 5 seconds with its own token. It runs no commands from the dashboard.' },
		{ id: 'web', title: 'Web and API', sub: 'suar serve', wide: [230, 90], tall: [95, 120],
			text: 'Takes the reports, serves the dashboard and the optional public status page. Sign-in is rate limited, writes need a CSRF token and the CSP is strict.' },
		{ id: 'db', title: 'SQLite', sub: 'embedded', wide: [460, 90], tall: [95, 240],
			text: 'One database file holds servers, history, monitors and settings. History is one sample per server per minute, kept 7 days by default.' },
		{ id: 'worker', title: 'Worker', sub: 'inside the same process', wide: [690, 90], tall: [95, 360],
			text: 'Runs HTTP, TCP and ping checks, evaluates alert rules every 10 seconds and prunes old data.' },
		{ id: 'alerts', title: 'Alerts', sub: 'Discord, Telegram, webhook', wide: [920, 90], tall: [95, 480],
			text: 'Each problem is sent once, followed by one recovery message.' }
	];
	const links = [['agent', 'web'], ['web', 'db'], ['db', 'worker'], ['worker', 'alerts']];

	const nodeTypes = { part: FlowNode };
	const build = (tall: boolean): Node[] =>
		parts.map((p) => {
			const [x, y] = tall ? p.tall : p.wide;
			return { id: p.id, type: 'part', position: { x, y }, data: { title: p.title, sub: p.sub, tall } };
		});

	let tall = $state(false);
	let nodes = $state.raw<Node[]>(build(false));
	let edges = $state.raw<Edge[]>(
		links.map(([source, target]) => ({ id: `${source}-${target}`, source, target, animated: true, markerEnd: { type: MarkerType.ArrowClosed } }))
	);
	let chosen = $state('agent');
	const part = $derived(parts.find((p) => p.id === chosen)!);

	onMount(() => {
		tall = matchMedia('(max-width: 767px)').matches;
		nodes = build(tall);
	});
</script>

<div class="h-[34rem] overflow-hidden rounded-2xl border border-haze bg-white/60 md:h-96">
	{#key tall}
		<SvelteFlow
			bind:nodes
			bind:edges
			{nodeTypes}
			fitView
			zoomOnScroll={false}
			preventScrolling={false}
			nodesConnectable={false}
			deleteKey={null}
			onnodeclick={({ node }) => (chosen = node.id)}
			onselectionchange={({ nodes: picked }) => picked[0] && (chosen = picked[0].id)}
		>
			<Background />
		</SvelteFlow>
	{/key}
</div>
<p class="mt-4 min-h-18 max-w-2xl" aria-live="polite">
	<strong>{part.title}.</strong>
	{part.text}
</p>
