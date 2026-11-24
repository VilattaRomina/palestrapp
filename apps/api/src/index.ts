import { createApp } from './app';
import { parseEnv } from './lib/env';
import { createJwtVerifier } from './lib/jwt';
import { createAdminClient } from './lib/supabase';
import type { Env } from './types';

const apps = new WeakMap<Env, ReturnType<typeof createApp>>();

function getApp(env: Env): ReturnType<typeof createApp> {
  const parsed = parseEnv(env);
  let app = apps.get(env);

  if (!app) {
    app = createApp({
      env: parsed,
      verifyJwt: createJwtVerifier(parsed),
      admin: createAdminClient(parsed),
    });
    apps.set(env, app);
  }

  return app;
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    return getApp(env).fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
