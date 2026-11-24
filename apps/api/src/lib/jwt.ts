import { createRemoteJWKSet, jwtVerify } from 'jose';
import { z } from 'zod';
import type { Env } from '../types';
import { ApiError } from './errors';

const claimsSchema = z.object({
  sub: z.uuid(),
  role: z.literal('authenticated'),
});

export interface VerifiedClaims {
  sub: string;
}

export type JwtVerifier = (token: string) => Promise<VerifiedClaims>;

export function createJwtVerifier(env: Env): JwtVerifier {
  const jwks = createRemoteJWKSet(
    new URL(`${env.SUPABASE_URL}/auth/v1/.well-known/jwks.json`),
  );

  return async (token) => {
    try {
      const { payload } = await jwtVerify(token, jwks, {
        audience: 'authenticated',
        issuer: `${env.SUPABASE_URL}/auth/v1`,
        algorithms: ['ES256', 'RS256'],
      });

      const claims = claimsSchema.parse(payload);

      return { sub: claims.sub };
    } catch {
      throw new ApiError(401, 'UNAUTHENTICATED', 'Token inválido o expirado');
    }
  };
}
