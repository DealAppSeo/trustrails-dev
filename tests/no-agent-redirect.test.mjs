// tests/no-agent-redirect.test.mjs — no public page may post tasks to the agents' work queue.
//
// /dashboard had a "Redirect" button that posted to the trinity-dashboard-api edge function. That function
// is retired (Sean, 2026-12-02: "Retire it"): it also served made-up dashboard numbers. If agents need a
// redirect again, it goes behind a login, never on a public page.
//
// Scans every text file under app/, components/ and supabase/functions/, the places that reach readers.
// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

test('nothing under app/, components/ or supabase/functions/ calls trinity-dashboard-api', () => {
  const hits = [];
  for (const root of ['app', 'components', 'supabase/functions']) {
    if (!existsSync(root)) continue;
    for (const rel of readdirSync(root, { recursive: true })) {
      const file = join(root, rel);
      if (!/\.(tsx?|mjs|js|jsx)$/.test(file)) continue;
      readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
        if (line.includes('trinity-dashboard-api')) hits.push(`${file}:${i + 1}: ${line.trim().slice(0, 100)}`);
      });
    }
  }
  assert.deepEqual(hits, []);
});
