<script lang="ts">
	import { onMount } from 'svelte';
	import Demo from '#lib/Demo.svelte';
	import Flow from '#lib/Flow.svelte';
	import Install from '#lib/Install.svelte';
	import Toast from '#lib/Toast.svelte';
	import { world, run, toggle, toggleSite } from '#lib/world.svelte.ts';

	const repo = 'https://github.com/Zxce3/suar';
	const title = 'Suar: one binary, every server in sight';
	const description =
		'Self-hosted server monitoring in a single static Rust binary: dashboard, agent, uptime checks, alerts and a status page.';

	// three.js is large and needs a browser, so it loads after the page.
	let Beacon = $state<typeof import('#lib/Beacon.svelte').default>();
	let failed = $state(false);
	onMount(() => {
		const stop = run();
		if (!document.createElement('canvas').getContext('webgl2')) failed = true;
		else
			import('#lib/Beacon.svelte').then(
				(m) => (Beacon = m.default),
				() => (failed = true)
			);
		return stop;
	});

	const shots = [
		['dashboard', 'Dashboard'],
		['server', 'One server'],
		['monitors', 'Monitors'],
		['status', 'Status page']
	];
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content="https://suar.zxce3.net/" />
	<meta property="og:image" content="https://suar.zxce3.net/shots/dashboard.jpg" />
</svelte:head>

<header class="sky relative overflow-hidden text-white">
	<nav class="relative z-10 mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-5">
		<a href="/" class="mr-auto flex items-center gap-2 font-display text-2xl font-bold">
			<img src="/logo.svg" alt="" width="32" height="32" /> suar
		</a>
		<a class="hover:underline" href="{repo}/wiki">Docs</a>
		<a class="hover:underline" href="{repo}/releases">Releases</a>
		<a class="hover:underline" href={repo}>GitHub</a>
	</nav>

	<div class="relative z-10 mx-auto max-w-3xl px-5 pt-2 text-center sm:pt-6">
		<h1 class="text-4xl leading-[1.04] sm:text-6xl">It is 3 a.m.<br />Which server went quiet?</h1>
		<p class="mx-auto mt-4 max-w-xl text-haze sm:text-lg">
			Suar is self-hosted monitoring in one file of about 6 MB. It watches your Linux servers and websites and tells you when something stops.
		</p>
		<div class="mt-5 flex justify-center gap-3">
			<a class="rounded-full bg-flare px-6 py-3 font-semibold text-night" href="#install">Install Suar</a>
			<a class="rounded-full border border-haze/50 px-6 py-3" href="#how">How it works</a>
		</div>
	</div>

	<div class="relative mx-auto max-w-6xl">
		<div class="h-72 sm:h-[28rem]">
			{#if Beacon}
				<Beacon />
			{:else if failed}
				<img class="mx-auto h-full object-contain p-16" src="/logo.svg" alt="Suar beacon" />
			{/if}
		</div>
		<div class="pointer-events-none absolute inset-x-4 bottom-0 z-10 sm:top-2 sm:bottom-auto sm:left-auto sm:w-96">
			<Toast />
		</div>
	</div>

	<div class="relative z-10 mx-auto max-w-3xl px-5 pb-8 text-center">
		<p class="mb-3 text-sm text-haze">Try it. Switch something off and wait for the message.</p>
		<div class="flex flex-wrap justify-center gap-2" role="group" aria-label="Demo servers">
			{#each world.servers as server, i (server.name)}
				<button
					class="flex items-center gap-2 rounded-full border border-haze/30 px-3 py-1.5 text-sm aria-pressed:border-bad"
					aria-pressed={!server.up}
					onclick={() => toggle(i)}
				>
					<span class="size-2 rounded-full {server.up ? 'bg-good' : 'bg-bad'}"></span>
					{server.name}
					<span class="sr-only">{server.up ? 'online' : 'offline'}</span>
				</button>
			{/each}
			<button class="flex items-center gap-2 rounded-full border border-haze/30 px-3 py-1.5 text-sm aria-pressed:border-bad" aria-pressed={!world.site.up} onclick={toggleSite}>
				<span class="size-2 rounded-full {world.site.up ? 'bg-good' : 'bg-bad'}"></span>
				website
				<span class="sr-only">{world.site.up ? 'up' : 'down'}</span>
			</button>
		</div>
	</div>
</header>

<main>
	<section id="how" class="mx-auto max-w-6xl px-5 py-20">
		<h2 class="text-4xl">Follow one report</h2>
		<p class="mt-3 mb-8 max-w-xl">
			Each server pushes its numbers. One process stores them, checks the rules and speaks up. Cut a line and see.
		</p>
		<Flow />
	</section>

	<section class="mx-auto max-w-6xl px-5 pb-20" aria-labelledby="try">
		<h2 id="try" class="text-4xl">Problems come first</h2>
		<p class="mt-3 mb-8 max-w-xl">A small replica of the dashboard with made-up data. Break a server and it moves to the top.</p>
		<Demo />

		<h3 class="mt-12 font-display text-2xl font-bold">The real screens</h3>
		<ul class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each shots as [file, name] (file)}
				<li>
					<a href="/shots/{file}.jpg" class="block">
						<img class="h-40 w-full rounded-xl border border-haze object-cover object-top" src="/shots/{file}.jpg" alt="{name} screen with demo data" loading="lazy" />
						<span class="mt-2 block text-sm underline">{name}</span>
					</a>
				</li>
			{/each}
		</ul>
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
