<script lang="ts">
	import { Handle, Position, type NodeProps } from '@xyflow/svelte';

	let { data }: NodeProps = $props();
	const d = $derived(data as { title: string; sub: string; bad: boolean; action?: string; act?: () => void; narrow?: boolean; side?: 'in' | 'out' });
</script>

<div class="{d.narrow ? 'w-32' : 'w-40'} rounded-xl border-2 px-3 py-2 text-center shadow-sm transition-colors {d.bad ? 'border-bad bg-surface' : 'border-line bg-surface'}">
	<div class="font-semibold">{d.title}</div>
	<div class="text-xs text-muted">{d.sub}</div>
	{#if d.act}
		<button class="nodrag nopan mt-2 w-full rounded-full px-2 py-1 text-xs font-semibold {d.bad ? 'bg-accent text-on-accent' : 'border border-line bg-bg'}" onclick={d.act}>
			{d.action}
		</button>
	{/if}
</div>
<Handle type="target" position={Position.Top} />
<Handle type="source" position={Position.Bottom} />
<!-- the monitor line runs sideways -->
{#if d.side === 'in'}<Handle id="side" type="source" position={Position.Right} />{/if}
{#if d.side === 'out'}<Handle id="side" type="target" position={Position.Left} />{/if}
