export type Server = { name: string; up: boolean };

export const startFleet = (): Server[] =>
	['web-1', 'web-2', 'db-1', 'cache-1', 'mail-1', 'edge-1'].map((name) => ({ name, up: true }));
