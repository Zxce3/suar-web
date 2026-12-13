import { start, tick } from './sim.ts';

export const world = $state(start());

/** Runs the simulation while the tab is visible. Returns the stop function. */
export function run(): () => void {
	const timer = setInterval(() => {
		if (!document.hidden) tick(world);
	}, 700);
	return () => clearInterval(timer);
}

export const toggle = (i: number) => (world.servers[i].up = !world.servers[i].up);
export const toggleStress = (i: number) => (world.servers[i].stressed = !world.servers[i].stressed);
export const toggleSite = () => (world.site.up = !world.site.up);
