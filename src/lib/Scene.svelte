<script lang="ts">
	import { T, useTask } from '@threlte/core';
	import { interactivity } from '@threlte/extras';
	import type { Server } from './fleet';

	let { servers, toggle, still }: { servers: Server[]; toggle: (i: number) => void; still: boolean } =
		$props();

	interactivity();

	let clock = $state(0);
	useTask((delta) => {
		if (!still) clock += delta;
	});

	const lampY = 2.4;
	const alarm = $derived(servers.some((s) => !s.up));
	const signal = $derived(alarm ? '#ff6b7a' : '#ffb454');
	const spot = (i: number) => {
		const a = (i / servers.length) * Math.PI * 2 + 0.35;
		return [Math.cos(a) * 3.4, Math.sin(a) * 3.4] as const;
	};
	const phase = (offset: number, speed: number) => (clock * speed + offset) % 1;
</script>

<T.PerspectiveCamera makeDefault position={[0, 5.2, 9]} fov={42} oncreate={(c) => c.lookAt(0, 0.9, 0)} />
<T.AmbientLight intensity={0.8} />
<T.DirectionalLight position={[4, 8, 5]} intensity={1.6} />

<T.Group rotation.y={Math.sin(clock * 0.15) * 0.35}>
	<!-- tower and lamp -->
	<T.Mesh position.y={1}>
		<T.CylinderGeometry args={[0.16, 0.6, 2.2, 6]} />
		<T.MeshStandardMaterial color="#8d7bea" flatShading />
	</T.Mesh>
	<T.Mesh position.y={lampY}>
		<T.IcosahedronGeometry args={[0.34, 1]} />
		<T.MeshBasicMaterial color={signal} />
	</T.Mesh>
	<T.PointLight position.y={lampY} color={signal} intensity={14} />

	<!-- signal rings -->
	{#each [0, 0.33, 0.66] as offset (offset)}
		{@const p = phase(offset, 0.35)}
		<T.Mesh position.y={lampY} rotation.x={-Math.PI / 2} scale={0.5 + p * 3}>
			<T.TorusGeometry args={[1, 0.012, 8, 72]} />
			<T.MeshBasicMaterial color={signal} transparent opacity={(1 - p) * 0.7} />
		</T.Mesh>
	{/each}

	<T.Mesh rotation.x={-Math.PI / 2} position.y={-0.12}>
		<T.RingGeometry args={[3.38, 3.42, 96]} />
		<T.MeshBasicMaterial color="#4a3fa0" />
	</T.Mesh>

	{#each servers as server, i (server.name)}
		{@const [x, z] = spot(i)}
		<T.Mesh
			position={[x, 0.2, z]}
			onclick={(e: { stopPropagation: () => void }) => {
				e.stopPropagation();
				toggle(i);
			}}
			onpointerenter={() => (document.body.style.cursor = 'pointer')}
			onpointerleave={() => (document.body.style.cursor = '')}
		>
			<T.BoxGeometry args={[0.75, 0.55, 0.75]} />
			<T.MeshStandardMaterial color={server.up ? '#b9aef5' : '#6d2f4a'} />
		</T.Mesh>
		<T.Mesh position={[x, 0.55, z]}>
			<T.SphereGeometry args={[0.09, 12, 12]} />
			<T.MeshBasicMaterial color={server.up ? '#4fd39a' : '#ff6b7a'} />
		</T.Mesh>
		<!-- a report on its way to the dashboard -->
		{#if server.up}
			{@const p = phase(i / servers.length, 0.45)}
			<T.Mesh position={[x * (1 - p), 0.55 + (lampY - 0.55) * p + Math.sin(p * Math.PI) * 0.8, z * (1 - p)]}>
				<T.SphereGeometry args={[0.07, 8, 8]} />
				<T.MeshBasicMaterial color="#4fd39a" />
			</T.Mesh>
		{/if}
	{/each}
</T.Group>
