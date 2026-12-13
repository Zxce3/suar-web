<script lang="ts">
	const repo = 'https://github.com/Zxce3/suar';
	const links = [['#night', 'Try it'], ['#features', 'Features'], ['#how', 'How it works'], ['#install', 'Install'], ['#changelog', 'Changelog'], ['#faq', 'FAQ']];

	function toggleTheme() {
		const root = document.documentElement;
		const next = root.dataset.theme === 'light' ? 'dark' : 'light';
		root.dataset.theme = next;
		localStorage.theme = next;
	}
</script>

<div class="sticky top-0 z-30 px-3 pt-3">
	<nav class="mx-auto flex max-w-6xl items-center gap-5 rounded-2xl border border-line bg-surface/85 px-4 py-2.5 backdrop-blur">
		<a href="/" class="flex items-center gap-2 font-display text-lg font-bold">
			<img src="/logo.svg" alt="" width="30" height="30" /> Suar
		</a>
		<a class="rounded-full border border-line px-2 py-0.5 font-mono text-xs text-muted" href="{repo}/releases/tag/v0.1.0">v0.1.0</a>
		<div class="ml-auto hidden gap-5 text-sm text-muted lg:flex">
			{#each links as [href, name] (href)}<a class="hover:text-text" {href}>{name}</a>{/each}
		</div>
		<a class="ml-auto text-sm text-muted hover:text-text lg:ml-0" href="{repo}/wiki">Docs</a>
		<button class="rounded-lg border border-line px-2.5 py-1 text-sm" onclick={toggleTheme} aria-label="Switch between dark and light">◐</button>
		<a class="rounded-lg border border-line px-3 py-1 text-sm font-semibold" href={repo}>GitHub</a>
	</nav>
</div>
