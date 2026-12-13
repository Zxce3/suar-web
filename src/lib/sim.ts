// A sped-up model of what Suar does: the rules and messages follow src/worker.rs in Zxce3/suar.

export const OFFLINE_AFTER = 60; // seconds without a report
export const LIMIT = 90; // percent
export const MONITOR_FAILS = 3;
/** Simulated seconds that pass on every tick. */
export const STEP = 15;
/** Sustained load before an alert, shortened from 120 s so a visitor need not wait. */
export const SUSTAIN = 30;

export type Server = { name: string; up: boolean; stressed: boolean; silent: number; hot: number; cpu: number; mem: number; disk: number; history: number[] };
export type Message = { id: number; ok: boolean; title: string; text: string };
export type State = {
	servers: Server[];
	site: { up: boolean; fails: number; ticks: boolean[] };
	open: string[];
	feed: Message[];
	sent: number;
};

const NAMES: [string, number, number, number][] = [
	['web-1', 31, 48, 39], ['web-2', 26, 41, 37], ['db-1', 52, 77, 71],
	['cache-1', 9, 62, 18], ['mail-1', 16, 57, 66], ['edge-1', 13, 34, 44]
];

export function start(): State {
	return {
		servers: NAMES.map(([name, cpu, mem, disk]) => ({ name, up: true, stressed: false, silent: 0, hot: 0, cpu, mem, disk, history: Array(40).fill(cpu) })),
		site: { up: true, fails: 0, ticks: Array(30).fill(true) },
		open: [],
		feed: [],
		sent: 0
	};
}

/** One problem is sent once, and its recovery once. */
function notify(s: State, key: string, broken: boolean, subject: string, message: string) {
	if (broken === s.open.includes(key)) return;
	s.open = broken ? [...s.open, key] : s.open.filter((k) => k !== key);
	s.sent += 1;
	const entry = { id: s.sent, ok: !broken, title: `${broken ? '[ALERT]' : '[OK]'} ${subject}`, text: message };
	s.feed = [entry, ...s.feed].slice(0, 6);
}

/** Advances the world by one step. `noise` is between 0 and 1 and jitters the meters. */
export function tick(s: State, noise: () => number = Math.random) {
	for (const [i, server] of s.servers.entries()) {
		const { name } = server;
		if (!server.up) {
			server.silent += STEP;
			if (server.silent > OFFLINE_AFTER) notify(s, `${name}:offline`, true, name, `${name} has not reported for ${server.silent}s`);
			continue;
		}
		server.silent = 0;
		notify(s, `${name}:offline`, false, name, `${name} is reporting again`);
		const base = NAMES[i][1];
		server.cpu = server.stressed ? 95 + noise() * 4 : base + (noise() - 0.5) * 10;
		server.history = [...server.history.slice(1), server.cpu];
		if (server.cpu >= LIMIT) {
			server.hot += STEP;
			if (server.hot >= SUSTAIN) notify(s, `${name}:cpu`, true, `${name} CPU`, `${name} CPU is at ${server.cpu.toFixed(1)}% (limit ${LIMIT}%)`);
		} else {
			server.hot = 0;
			notify(s, `${name}:cpu`, false, `${name} CPU`, `${name} CPU is back to normal (${server.cpu.toFixed(1)}%)`);
		}
	}
	const site = s.site;
	site.fails = site.up ? 0 : site.fails + 1;
	site.ticks = [...site.ticks.slice(1), site.up];
	if (site.fails >= MONITOR_FAILS) notify(s, 'site', true, 'Website', 'Monitor Website (https://example.com) is down');
	else if (site.up) notify(s, 'site', false, 'Website', 'Monitor Website is up again');
}

export const status = (s: Server) => (!s.up ? 'offline' : s.cpu >= LIMIT ? 'over' : 'online');
