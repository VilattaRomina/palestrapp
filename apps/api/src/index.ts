import { createApp } from './app';
import { parseEnv } from './lib/env';
import { createJwtVerifier } from './lib/jwt';
import { createAdminClient } from './lib/supabase';
import type { Env } from './types';

const apps = new WeakMap<Env, ReturnType<typeof createApp>>();

function getApp(env: Env): ReturnType<typeof createApp> {
  const parsed = parseEnv(env);
  const appEnv: Env = {
    ...parsed,
    ...(env.AUTH_RATE_LIMITER ? { AUTH_RATE_LIMITER: env.AUTH_RATE_LIMITER } : {}),
  };
  let app = apps.get(env);

  if (!app) {
    app = createApp({
      env: appEnv,
      verifyJwt: createJwtVerifier(appEnv),
      admin: createAdminClient(appEnv),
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
