<script lang="ts">
	const arches = ['x86_64', 'aarch64', 'armv7'];
	let arch = $state('x86_64');
	let copied = $state(false);

	const command = $derived(`BASE=https://github.com/Zxce3/suar/releases/latest/download
curl -fsSLO "$BASE/suar-${arch}" -O "$BASE/suar-${arch}.sha256"
sha256sum -c suar-${arch}.sha256
sudo install -m 0755 suar-${arch} /usr/local/bin/suar
suar install && suar serve`);

	async function copy() {
		await navigator.clipboard.writeText(command);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}
</script>

<div class="flex flex-wrap items-center gap-2" role="group" aria-label="CPU architecture">
	{#each arches as name (name)}
		<button
			class="rounded-full border border-line px-4 py-1.5 font-mono text-sm aria-pressed:bg-accent aria-pressed:text-on-accent"
			aria-pressed={arch === name}
			onclick={() => (arch = name)}>{name}</button
		>
	{/each}
	<button class="ml-auto rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-on-accent" onclick={copy}>
		{copied ? 'Copied' : 'Copy commands'}
	</button>
</div>
<pre class="mt-3 rounded-xl break-all whitespace-pre-wrap border border-line bg-surface p-5 font-mono text-sm leading-7"><code>{command}</code></pre>
<p class="mt-3 text-sm text-muted">
	Then open http://127.0.0.1:8000. There is no web installer, so nobody can claim a fresh instance
	from a browser.
</p>
