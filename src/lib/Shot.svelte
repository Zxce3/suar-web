<script lang="ts">
	// A real screenshot in both themes; CSS shows the one that matches.
	let { name, alt, class: extra = '' }: { name: string; alt: string; class?: string } = $props();
</script>

<img class="dark-only {extra}" src="/shots/{name}-dark.jpg" {alt} loading="lazy" />
<img class="light-only {extra}" src="/shots/{name}.jpg" {alt} loading="lazy" />

<style>
	.light-only { display: none; }
	:global(:root[data-theme='light']) .light-only { display: block; }
	:global(:root[data-theme='light']) .dark-only { display: none; }
</style>
