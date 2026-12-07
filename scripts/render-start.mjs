#!/usr/bin/env node
/**
 * Public container entry point for Render.
 *
 * Runs the built application through Vite's preview middleware so the
 * standalone provider API plugins remain available, without exposing the
 * Vite development server, source transforms, filesystem browser or HMR.
 */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { preview } from 'vite';

export function portFromEnvironment(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return 10000;
  if (!/^\d+$/.test(raw)) throw new Error('PORT must be an integer from 1 to 65535.');
  const port = Number(raw);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer from 1 to 65535.');
  }
  return port;
}

export async function startPublicServer({
  env = process.env,
  createPreview = preview,
} = {}) {
  if (env.GEV_PUBLIC_DEPLOYMENT !== '1') {
    throw new Error('Refusing public startup without GEV_PUBLIC_DEPLOYMENT=1.');
  }
  const port = portFromEnvironment(env.PORT);
  const server = await createPreview({
    preview: {
      host: '0.0.0.0',
      port,
      strictPort: true,
    },
  });
  server.printUrls();
  console.log(`[Render] Public build ready on port ${port}.`);

  const shutdown = async () => {
    await server.close();
    process.exit(0);
  };
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, shutdown);
  }
  return server;
}

const invokedUrl = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : '';
if (import.meta.url === invokedUrl) {
  startPublicServer().catch((error) => {
    console.error(`[Render] Startup refused: ${error.message}`);
    process.exitCode = 1;
  });
}
