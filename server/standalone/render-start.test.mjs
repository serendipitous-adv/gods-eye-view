import test from 'node:test';
import assert from 'node:assert/strict';
import { portFromEnvironment, startPublicServer } from '../../scripts/render-start.mjs';

test('Render port defaults to the platform port', () => {
  assert.equal(portFromEnvironment(undefined), 10000);
  assert.equal(portFromEnvironment(''), 10000);
});

test('Render port accepts a valid integer', () => {
  assert.equal(portFromEnvironment('12345'), 12345);
});

test('Render port rejects invalid values', () => {
  for (const value of ['abc', '0', '-1', '65536', '1.5', ' 12x']) {
    assert.throws(() => portFromEnvironment(value), /PORT must be an integer/);
  }
});

test('public startup refuses to run without its explicit deployment flag', async () => {
  let called = false;
  await assert.rejects(
    startPublicServer({
      env: { PORT: '10000' },
      createPreview: async () => {
        called = true;
        return {};
      },
    }),
    /GEV_PUBLIC_DEPLOYMENT=1/,
  );
  assert.equal(called, false);
});
