/**
 * Load test: sends N concurrent POST /reserve requests for the same seat_id.
 * Expected result: exactly 1 success (201), the rest are conflicts (409).
 *
 * Usage:
 *   npx ts-node scripts/load-test.ts [concurrency] [seat_id]
 *
 * Defaults: 100 concurrent requests, seat_id = "A1"
 */

const CONCURRENCY = Number(process.argv[2] ?? 100);
const SEAT_ID = process.argv[3] ?? 'A1';
const API_URL = process.env.API_URL ?? 'http://localhost:3000/reserve';

async function sendRequest(userId: number): Promise<{ status: number; body: unknown }> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: `user_${userId}`, seat_id: SEAT_ID }),
  });
  const body = await res.json();
  return { status: res.status, body };
}

async function main() {
  console.log(`Sending ${CONCURRENCY} concurrent requests for seat "${SEAT_ID}" → ${API_URL}`);

  const results = await Promise.allSettled(
    Array.from({ length: CONCURRENCY }, (_, i) => sendRequest(i + 1)),
  );

  let success = 0;
  let conflict = 0;
  let errors = 0;

  for (const r of results) {
    if (r.status === 'fulfilled') {
      if (r.value.status === 201 || r.value.status === 200) success++;
      else if (r.value.status === 409) conflict++;
      else errors++;
    } else {
      errors++;
      console.error('Request failed:', r.reason);
    }
  }

  console.log(`\nResults:`);
  console.log(`  201/200 (reserved):  ${success}`);
  console.log(`  409 (conflict):      ${conflict}`);
  console.log(`  other/errors:        ${errors}`);

  if (success === 1 && conflict === CONCURRENCY - 1) {
    console.log('\n✓ PASS — exactly one reservation succeeded, all others got conflict.');
  } else {
    console.log('\n✗ FAIL — unexpected result distribution.');
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
