<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { HTML, interactivity } from '@threlte/extras';
	import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, PerspectiveCamera } from 'three';
	import { world, toggle } from './world.svelte.ts';

	let { still }: { still: boolean } = $props();

	interactivity();
	const { size } = useThrelte();

	let clock = $state(0);
	let pointer = $state(0);
	useTask((delta) => {
		if (!still) clock += delta;
	});

	const alarm = $derived(world.open.length > 0);
	const flare = $derived(alarm ? '#ff5f73' : '#ffb454');

	// Narrow canvases need the camera further back to keep the outer houses in view.
	const distance = $derived(Math.max(12.5, 17.5 / ($size.width / $size.height)));
	let camera = $state<PerspectiveCamera>();
	$effect(() => {
		if (!camera) return;
		camera.position.set(Math.sin(pointer * 0.25) * distance, distance * 0.42, Math.cos(pointer * 0.25) * distance);
		camera.lookAt(0, 0.8, 0);
	});

	const spots = [[-4.3, 1.4], [-2.6, 3.4], [-0.2, 4.4], [2.4, 3.6], [4.3, 1.6], [4.4, -1.4]] as const;

	// A fixed sky, so it does not jump between renders.
	const stars = new Float32Array(600);
	let seed = 7;
	const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
	for (let i = 0; i < stars.length; i += 3) stars.set([(rand() - 0.5) * 60, 2 + rand() * 18, -12 - rand() * 14], i);

	const sky = new BufferGeometry().setAttribute('position', new BufferAttribute(stars, 3));

	const phase = (offset: number, speed: number) => (clock * speed + offset) % 1;
</script>

<svelte:window onpointermove={(e) => !still && (pointer = e.clientX / innerWidth - 0.5)} />

<T.PerspectiveCamera makeDefault fov={38} bind:ref={camera} />
<T.AmbientLight intensity={0.55} color="#9d8cff" />
<T.DirectionalLight position={[-6, 8, 3]} intensity={1.1} color="#c9c0ff" />

<T.Points>
	<T is={sky} />
	<T.PointsMaterial size={0.09} color="#e8e4ff" transparent opacity={0.8} />
</T.Points>
<T.Mesh position={[-9, 7.5, -14]}>
	<T.SphereGeometry args={[0.9, 24, 24]} />
	<T.MeshBasicMaterial color="#f4efd8" />
</T.Mesh>

<!-- ground and hill -->
<T.Mesh position.y={-0.55}>
	<T.CylinderGeometry args={[6.4, 7.2, 1, 11]} />
	<T.MeshStandardMaterial color="#241d5c" flatShading />
</T.Mesh>
<T.Mesh position.y={0.45}>
	<T.CylinderGeometry args={[0.9, 2.7, 1.1, 9]} />
	<T.MeshStandardMaterial color="#332a78" flatShading />
</T.Mesh>

<!-- beacon -->
<T.Mesh position.y={2}>
	<T.CylinderGeometry args={[0.22, 0.45, 2.1, 8]} />
	<T.MeshStandardMaterial color="#8d7bea" flatShading />
</T.Mesh>
<T.Mesh position.y={3.1}>
	<T.CylinderGeometry args={[0.42, 0.42, 0.12, 8]} />
	<T.MeshStandardMaterial color="#b9aef5" flatShading />
</T.Mesh>
<T.Mesh position.y={3.45}>
	<T.IcosahedronGeometry args={[0.3, 1]} />
	<T.MeshBasicMaterial color={flare} />
</T.Mesh>
<T.PointLight position.y={3.5} color={flare} intensity={alarm ? 45 : 22} distance={14} />
<T.Group position.y={3.45} rotation.y={clock * (alarm ? 2.6 : 0.6)}>
	{#each [1, -1] as side (side)}
		<T.Mesh position.x={side * 2.6} rotation.z={side * (Math.PI / 2)}>
			<T.ConeGeometry args={[0.75, 5.2, 20, 1, true]} />
			<T.MeshBasicMaterial color={flare} transparent opacity={0.08} depthWrite={false} side={DoubleSide} blending={AdditiveBlending} />
		</T.Mesh>
	{/each}
</T.Group>
{#if alarm}
	{#each [0, 0.5] as offset (offset)}
		{@const p = phase(offset, 0.6)}
		<T.Mesh position.y={3.45} rotation.x={-Math.PI / 2} scale={0.5 + p * 5}>
			<T.TorusGeometry args={[1, 0.012, 8, 80]} />
			<T.MeshBasicMaterial color={flare} transparent opacity={1 - p} />
		</T.Mesh>
	{/each}
{/if}

<!-- the servers, as houses around the hill -->
{#each world.servers as server, i (server.name)}
	{@const [x, z] = spots[i]}
	{@const hot = server.up && server.stressed}
	<T.Group position={[x, 0, z]} rotation.y={Math.atan2(x, z)}>
		<T.Mesh
			position.y={0.32}
			onclick={(e: { stopPropagation: () => void }) => {
				e.stopPropagation();
				toggle(i);
			}}
			onpointerenter={() => (document.body.style.cursor = 'pointer')}
			onpointerleave={() => (document.body.style.cursor = '')}
		>
			<T.BoxGeometry args={[0.9, 0.65, 0.7]} />
			<T.MeshStandardMaterial color={server.up ? '#6c5bd4' : '#2b2450'} flatShading />
		</T.Mesh>
		<T.Mesh position.y={0.89} rotation.y={Math.PI / 4}>
			<T.ConeGeometry args={[0.72, 0.5, 4]} />
			<T.MeshStandardMaterial color={server.up ? '#b9aef5' : '#3a3266'} flatShading />
		</T.Mesh>
		{#each [-0.2, 0.2] as wx (wx)}
			<T.Mesh position={[wx, 0.34, 0.36]}>
				<T.PlaneGeometry args={[0.2, 0.22]} />
				<T.MeshBasicMaterial color={!server.up ? '#161233' : hot ? '#ff5f73' : '#ffd58a'} />
			</T.Mesh>
		{/each}
		<HTML position={[0, 1.55, 0]} center pointerEvents="none" zIndexRange={[5, 0]}>
			<span class="rounded-full px-2 py-0.5 font-mono text-[11px] whitespace-nowrap {server.up && !hot ? 'bg-[#16113a]/70 text-[#b9aef5]' : 'bg-[#ff6b7a] text-[#16113a]'}">
				{server.name}{server.up ? (hot ? ' hot' : '') : ` silent ${server.silent}s`}
			</span>
		</HTML>
	</T.Group>
	{#if server.up}
		{@const p = phase(i / 6, 0.4)}
		<T.Mesh position={[x * (1 - p), 0.9 + 2.55 * p + Math.sin(p * Math.PI) * 1.1, z * (1 - p)]}>
			<T.SphereGeometry args={[0.07, 10, 10]} />
			<T.MeshBasicMaterial color="#4fd39a" />
		</T.Mesh>
	{/if}
{/each}
