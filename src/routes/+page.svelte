<script lang="ts">
	import { onMount } from 'svelte';
	import Bar from '#lib/Bar.svelte';
	import Demo from '#lib/Demo.svelte';
	import Feature from '#lib/Feature.svelte';
	import Showcase from '#lib/Showcase.svelte';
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

	const release = `${repo}/releases/latest/download`;
	const downloads = [['x86_64', 'Download x86_64'], ['aarch64', 'ARM 64-bit'], ['armv7', 'ARMv7']];
	const stats = [
		['6', 'MB', 'The whole product: dashboard, API, worker, agent and installer.'],
		['0', 'extra services', 'SQLite is inside. No database server, no PHP, no Node.'],
		['1', 'command', 'Adds a server: the installer tests the token and starts a service.'],
		['3', 'CPU types', 'Static Linux builds for x86_64, aarch64 and armv7.']
	];
	const security: [string, string][] = [
		['First run', 'No web installer. The admin is created on the command line with a hidden password prompt.'],
		['Sign-in', 'Argon2id, limited per address and per account. Server-side sessions.'],
		['Browser', 'CSRF token on every write and a strict Content-Security-Policy.'],
		['Agents', 'One token per server, stored only as a hash. No remote shell, no commands.'],
		['Releases', 'SHA-256 checksums and build provenance attestations.'],
		['Not yet', 'No outside security review. ARM builds not run on ARM hardware.']
	];
	const faq = [
		['Is it really one file?', 'Yes. The dashboard, API, worker, agent and installer are all the suar binary. It creates its SQLite database itself.'],
		['Is it vibecoded?', 'Yes. It is an experiment in Rust, written with an AI coding agent.'],
		['Can I move from SIMPEDA?', 'Agents keep working, the report API is the same. PocketBase data is not imported.'],
		['Windows or macOS?', 'No. Suar targets Linux.'],
		['Are alerts sent if the dashboard is down?', 'No. Watch the dashboard itself from somewhere else.']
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

<Bar />

<header class="px-5 pt-14 pb-16 text-center">
	<a class="inline-flex items-center gap-2 rounded-full border border-accent/40 px-3 py-1 text-sm" href="{repo}/releases/tag/v0.1.0">
		<span class="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">NEW</span> Suar v0.1.0 is out &rarr;
	</a>
	<p class="label-dot mt-5 justify-center uppercase">Server monitoring &middot; self-hosted &middot; open source</p>
	<h1 class="mt-5 text-5xl leading-[0.98] sm:text-7xl lg:text-8xl"><span class="text-accent">Every server,</span><br />one binary.</h1>
	<p class="mx-auto mt-6 max-w-2xl text-muted sm:text-lg">
		Watch your Linux servers and websites from one dashboard: CPU, memory, disk, network and uptime, checks over HTTP, TCP and ping, and an alert when something stops.
	</p>
	<div class="mt-8 flex flex-wrap justify-center gap-3">
		{#each downloads as [arch, text], i (arch)}
			<a class={i ? 'btn' : 'btn-main'} href="{release}/suar-{arch}">{text}</a>
		{/each}
	</div>
	<p class="mt-4 font-mono text-xs text-muted">Linux &middot; about 6 MB &middot; MIT &middot; <a class="underline" href="#install">checksums and install commands</a></p>
</header>

<Showcase />

<dl class="mx-auto mt-20 grid max-w-6xl border-y border-line sm:grid-cols-2 lg:grid-cols-4">
	{#each stats as [number, unit, text] (unit)}
		<div class="border-line p-6 lg:border-r lg:last:border-r-0">
			<dt class="font-display text-5xl font-bold">{number} <span class="font-sans text-base font-normal text-muted">{unit}</span></dt>
			<dd class="mt-2 text-sm text-muted">{text}</dd>
		</div>
	{/each}
</dl>

<main>
	<section id="night" class="mx-auto max-w-6xl px-5 py-20">
		<div class="text-center">
			<p class="label-dot justify-center uppercase">Try it</p>
			<h2 class="mt-3 text-4xl sm:text-5xl">It is 3 a.m.<br />Which server went quiet?</h2>
		</div>
		<div class="sky mt-8 overflow-hidden rounded-3xl pt-4">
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
		<p class="mb-3 text-sm text-[#b9aef5]">Try it. Switch something off and wait for the message.</p>
		<div class="flex flex-wrap justify-center gap-2" role="group" aria-label="Demo servers">
			{#each world.servers as server, i (server.name)}
				<button
					class="flex items-center gap-2 rounded-full border border-white/25 px-3 py-1.5 text-sm aria-pressed:border-[#ff6b7a]"
					aria-pressed={!server.up}
					onclick={() => toggle(i)}
				>
					<span class="size-2 rounded-full {server.up ? 'bg-[#4fd39a]' : 'bg-[#ff6b7a]'}"></span>
					{server.name}
					<span class="sr-only">{server.up ? 'online' : 'offline'}</span>
				</button>
			{/each}
			<button class="flex items-center gap-2 rounded-full border border-white/25 px-3 py-1.5 text-sm aria-pressed:border-[#ff6b7a]" aria-pressed={!world.site.up} onclick={toggleSite}>
				<span class="size-2 rounded-full {world.site.up ? 'bg-[#4fd39a]' : 'bg-[#ff6b7a]'}"></span>
				website
				<span class="sr-only">{world.site.up ? 'up' : 'down'}</span>
			</button>
		</div>
	</div>
		</div>
	</section>

	<div id="features">
		<Feature label="Dashboard" title={['Problems', 'come first.']} shot="dashboard"
			text="Every server on one page, updating live. Whatever is offline or over its limit is named at the top."
			rows={[['Watches', 'CPU, memory, disk, load, network, uptime and traffic'], ['Limits', 'Meters turn amber near your threshold and red past it'], ['Offline', 'Shows last seen and last known values, never live-looking ones'], ['Scale', 'Search and filter, usable with 50 servers']]} />
		<Feature label="Monitors" title={['Know before', 'your users do.']} shot="monitors" flip
			text="Check websites, ports and hosts from the dashboard machine, and keep the response times."
			rows={[['Types', 'HTTP and HTTPS, TCP connect, ping'], ['History', 'Recent results as ticks, response time chart, 24h uptime'], ['Alerts', 'Down after 3 failed checks, one recovery message'], ['Send to', 'Discord, Telegram or any webhook']]} />
		<Feature label="Status page" title={['Show only', 'what you choose.']} shot="status"
			text="An optional public page, off until you turn it on."
			rows={[['Shows', 'Only the servers and monitors you mark public'], ['Hides', 'IP addresses, hostnames, targets and notes'], ['Cached', 'So visitors cannot load your database']]} />
	</div>

	<section id="how" class="mx-auto max-w-6xl px-5 py-20">
		<p class="label-dot uppercase">How it works</p>
		<h2 class="mt-3 mb-4 text-4xl sm:text-5xl">Follow one report.</h2>
		<p class="mb-8 max-w-xl text-muted">Each server pushes its numbers. One process stores them, checks the rules and speaks up. Cut a line and see.</p>
		<Flow />
	</section>

	<section class="mx-auto max-w-6xl px-5 pb-20" aria-labelledby="try">
		<p class="label-dot uppercase">Replica</p>
		<h2 id="try" class="mt-3 mb-4 text-4xl sm:text-5xl">Break something.</h2>
		<p class="mb-8 max-w-xl text-muted">A small copy of the dashboard with made-up data. Pull a plug or stress a CPU and read the messages.</p>
		<Demo />
	</section>

	<section class="mx-auto max-w-4xl px-5 py-16">
		<p class="label-dot uppercase">Security</p>
		<h2 class="mt-3 mb-6 text-4xl sm:text-5xl">Closed by default.</h2>
		<dl class="text-sm">
			{#each security as [name, value] (name)}
				<div class="grid grid-cols-[7rem_1fr] gap-4 border-b border-line py-4">
					<dt class="font-semibold">{name}</dt>
					<dd class="text-muted">{value}</dd>
				</div>
			{/each}
		</dl>
	</section>

	<section id="install" class="mx-auto max-w-4xl px-5 py-16">
		<p class="label-dot uppercase">Install</p>
		<h2 class="mt-3 mb-6 text-4xl sm:text-5xl">Running in a minute.</h2>
		<Install />
	</section>

	<section id="changelog" class="mx-auto max-w-4xl px-5 py-16">
		<p class="label-dot uppercase">Changelog</p>
		<h2 class="mt-3 mb-6 text-4xl sm:text-5xl">What is new.</h2>
		<article class="rounded-2xl border border-line bg-surface p-6">
			<h3 class="text-2xl">v0.1.0 <span class="font-mono text-sm font-normal text-muted">December 2026, first release</span></h3>
			<ul class="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
				<li>Live dashboard and history over 1h, 6h, 24h and 7d</li>
				<li>One-command agent install on three CPU types</li>
				<li>HTTP, TCP and ping monitors, with alerts and recoveries</li>
				<li>Public status page, and <code>suar passwd</code> to reset the password</li>
			</ul>
			<a class="mt-4 inline-block text-sm text-accent underline" href="{repo}/releases">All releases</a>
		</article>
	</section>

	<section id="faq" class="mx-auto max-w-4xl px-5 py-16">
		<p class="label-dot uppercase">FAQ</p>
		<h2 class="mt-3 mb-6 text-4xl sm:text-5xl">Questions.</h2>
		{#each faq as [question, answer] (question)}
			<details class="border-b border-line py-4">
				<summary class="cursor-pointer font-semibold">{question}</summary>
				<p class="mt-2 text-sm text-muted">{answer}</p>
			</details>
		{/each}
	</section>
</main>

<footer class="border-t border-line px-5 py-10 text-center text-sm text-muted">
	Suar is MIT licensed. <a class="underline" href={repo}>Source</a> &middot;
	<a class="underline" href="{repo}/wiki/The-Rust-Experiment">The Rust experiment</a> &middot;
	<a class="underline" href="https://github.com/Zxce3/suar-web">This site</a>
</footer>
