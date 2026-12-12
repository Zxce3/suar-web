<script lang="ts">
	import { onMount } from 'svelte';
	import { Canvas } from '@threlte/core';
	import Scene from './Scene.svelte';
	import type { Server } from './fleet';

	let props: { servers: Server[]; toggle: (i: number) => void } = $props();
	let still = $state(false);

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
</script>

<Canvas>
	<Scene {...props} {still} />
</Canvas>
