import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start, tick, status } from '../src/lib/sim.ts';

const run = (s: ReturnType<typeof start>, n: number) => { for (let i = 0; i < n; i++) tick(s, () => 0.5); };

test('a quiet fleet sends nothing', () => {
	const s = start();
	run(s, 20);
	assert.equal(s.feed.length, 0);
});

test('an offline server alerts once after 60 s, then recovers once', () => {
	const s = start();
	s.servers[2].up = false;
	run(s, 4);
	assert.equal(s.feed.length, 0);
	run(s, 6);
	assert.deepEqual(s.feed.map((m) => m.title), ['[ALERT] db-1']);
	s.servers[2].up = true;
	run(s, 3);
	assert.deepEqual(s.feed.map((m) => m.title), ['[OK] db-1', '[ALERT] db-1']);
});

test('a short blip stays quiet', () => {
	const s = start();
	s.servers[0].up = false;
	run(s, 2);
	s.servers[0].up = true;
	run(s, 2);
	assert.equal(s.feed.length, 0);
});

test('load must be sustained, and shows as over limit', () => {
	const s = start();
	s.servers[0].stressed = true;
	run(s, 1);
	assert.equal(s.feed.length, 0);
	assert.equal(status(s.servers[0]), 'over');
	run(s, 1);
	assert.equal(s.feed[0].title, '[ALERT] web-1 CPU');
});

test('a monitor is down after three failures', () => {
	const s = start();
	s.site.up = false;
	run(s, 2);
	assert.equal(s.feed.length, 0);
	run(s, 1);
	assert.equal(s.feed[0].title, '[ALERT] Website');
	s.site.up = true;
	run(s, 1);
	assert.equal(s.feed[0].title, '[OK] Website');
});
