<script lang="ts">
	import { onMount } from 'svelte';
	import { Canvas } from '@threlte/core';
	import Scene from './Scene.svelte';

	let still = $state(false);
	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
</script>

<Canvas>
	<Scene {still} />
</Canvas>
