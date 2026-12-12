<script lang="ts">
	import { onMount } from 'svelte';
	import Flow from '#lib/Flow.svelte';
	import Install from '#lib/Install.svelte';
	import { startFleet } from '#lib/fleet.ts';

	const repo = 'https://github.com/Zxce3/suar';
	const title = 'Suar: one binary, every server in sight';
	const description =
		'Self-hosted server monitoring in a single static Rust binary: dashboard, agent, uptime checks, alerts and a status page.';

	let servers = $state(startFleet());
	const down = $derived(servers.filter((s) => !s.up));
	const toggle = (i: number) => (servers[i].up = !servers[i].up);

	// three.js is large and needs a browser, so it loads after the page.
	let Beacon = $state<typeof import('#lib/Beacon.svelte').default>();
	let failed = $state(false);
	onMount(async () => {
		if (!document.createElement('canvas').getContext('webgl2')) return void (failed = true);
		try {
			Beacon = (await import('#lib/Beacon.svelte')).default;
		} catch {
			failed = true;
		}
	});

	const shots = [
		['dashboard', 'Dashboard', 'Problems are named and listed first.'],
		['server', 'One server', 'Live values and history over 1h, 6h, 24h and 7d.'],
		['monitors', 'Monitors', 'HTTP, TCP and ping checks with response times.'],
		['status', 'Status page', 'Public only if you say so, and only what you mark.']
	];
	let shot = $state(0);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content="https://suar.zxce3.net/" />
	<meta property="og:image" content="https://suar.zxce3.net/shots/dashboard.jpg" />
</svelte:head>

<header class="bg-night text-white">
	<nav class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-5">
		<a href="/" class="mr-auto flex items-center gap-2 font-display text-2xl font-bold">
			<img src="/logo.svg" alt="" width="32" height="32" /> suar
		</a>
		<a class="hover:underline" href="{repo}/wiki">Docs</a>
		<a class="hover:underline" href="{repo}/releases">Releases</a>
		<a class="hover:underline" href={repo}>GitHub</a>
	</nav>

	<div class="mx-auto grid max-w-6xl items-center gap-6 px-5 pt-6 pb-16 lg:grid-cols-[2fr_3fr]">
		<div>
			<h1 class="text-5xl leading-[1.02] sm:text-6xl">One binary, every server in sight.</h1>
			<p class="mt-5 max-w-md text-lg text-haze">
				Self-hosted monitoring for your Linux servers. Dashboard, agent, uptime checks, alerts and a
				status page in one file of about 6 MB.
			</p>
			<div class="mt-7 flex flex-wrap gap-3">
				<a class="rounded-full bg-flare px-6 py-3 font-semibold text-night" href="#install">Install Suar</a>
				<a class="rounded-full border border-haze/50 px-6 py-3" href="#how">See how it works</a>
			</div>
		</div>

		<div>
			<div class="h-80 sm:h-[26rem]">
				{#if Beacon}
					<Beacon {servers} {toggle} />
				{:else if failed}
					<img class="mx-auto h-full object-contain p-16" src="/logo.svg" alt="Suar beacon" />
				{/if}
			</div>
			<div class="flex flex-wrap justify-center gap-2" role="group" aria-label="Demo servers">
				{#each servers as server, i (server.name)}
					<button
						class="flex items-center gap-2 rounded-full border border-haze/30 px-3 py-1 text-sm"
						aria-pressed={!server.up}
						onclick={() => toggle(i)}
					>
						<span class="size-2 rounded-full {server.up ? 'bg-good' : 'bg-bad'}"></span>
						{server.name}
						<span class="sr-only">{server.up ? 'online' : 'offline'}</span>
					</button>
				{/each}
			</div>
			<p class="mt-3 min-h-12 text-center text-sm" aria-live="polite">
				{#if down.length}
					<span class="text-bad">[ALERT] {down.map((s) => s.name).join(', ')} stopped reporting.</span>
					Switch it back on for the recovery message.
				{:else}
					<span class="text-haze">A demo: pick a server to take it offline.</span>
				{/if}
			</p>
		</div>
	</div>
</header>

<main>
	<section id="how" class="mx-auto max-w-6xl px-5 py-20">
		<h2 class="text-4xl">How it works</h2>
		<p class="mt-3 mb-8 max-w-xl">
			Agents push, one process does the rest. Pick a box to read about it, or drag it around.
		</p>
		<Flow />
	</section>

	<section class="mx-auto max-w-6xl px-5 pb-20" aria-labelledby="see">
		<h2 id="see" class="text-4xl">What you get</h2>
		<div class="mt-6 flex flex-wrap gap-2" role="group" aria-label="Screenshot">
			{#each shots as [, name], i (name)}
				<button
					class="rounded-full border border-beacon/30 px-4 py-1.5 aria-pressed:bg-beacon aria-pressed:text-white"
					aria-pressed={shot === i}
					onclick={() => (shot = i)}>{name}</button
				>
			{/each}
		</div>
		<p class="mt-4">{shots[shot][2]}</p>
		<img
			class="mt-4 w-full rounded-2xl border border-haze shadow-xl shadow-beacon/10"
			src="/shots/{shots[shot][0]}.jpg"
			alt="{shots[shot][1]} screen with demo data"
			loading="lazy"
		/>
	</section>

	<section id="install" class="bg-night py-20 text-white">
		<div class="mx-auto max-w-3xl px-5">
			<h2 class="mb-6 text-4xl">Install</h2>
			<Install />
		</div>
	</section>

	<section class="mx-auto max-w-3xl px-5 py-20">
		<h2 class="text-4xl">An experiment in Rust</h2>
		<p class="mt-4">
			Suar is a rewrite of <a class="underline" href="https://github.com/Zxce3/simpeda">SIMPEDA</a>,
			a PHP monitor, made to try out Rust. It is vibecoded: written with an AI coding agent. It has
			had no outside security review, its ARM builds have not run on ARM hardware, and the dashboard
			has only been tested in Chrome.
		</p>
		<p class="mt-4">
			<a class="font-semibold text-beacon underline" href="{repo}/wiki/The-Rust-Experiment">Read what we learned</a>
		</p>
	</section>
</main>

<footer class="border-t border-haze px-5 py-8 text-center text-sm">
	Suar is MIT licensed. <a class="underline" href={repo}>Source</a> ·
	<a class="underline" href="https://github.com/Zxce3/suar-web">This site</a>
</footer>
