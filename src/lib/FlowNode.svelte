<script lang="ts">
	import { Handle, Position, type NodeProps } from '@xyflow/svelte';

	let { data, selected }: NodeProps = $props();
	const tall = $derived(Boolean(data.tall));
</script>

<div
	class="w-40 rounded-lg border-2 bg-white px-3 py-2 text-center shadow-sm {selected
		? 'border-beacon'
		: 'border-haze'}"
>
	<div class="font-semibold">{data.title}</div>
	<div class="text-xs text-ink/70">{data.sub}</div>
</div>
<Handle type="target" position={tall ? Position.Top : Position.Left} />
<Handle type="source" position={tall ? Position.Bottom : Position.Right} />
