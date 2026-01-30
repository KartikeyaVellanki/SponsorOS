import jwt, { JwtHeader, SigningKeyCallback } from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';
import { env } from '../config/env';

const client = env.AUTH0_DOMAIN
  ? jwksClient({
      jwksUri: `https://${env.AUTH0_DOMAIN}/.well-known/jwks.json`,
      cache: true,
      rateLimit: true,
    })
  : null;

const getKey = (header: JwtHeader, callback: SigningKeyCallback) => {
  if (!client || !header.kid) {
    return callback(new Error('JWKS not configured'));
  }
  client.getSigningKey(header.kid, (err, key) => {
    const signingKey = key?.getPublicKey();
    callback(err || null, signingKey);
  });
};

export const verifyAuth0Token = async (token: string) => {
  if (!client || !env.AUTH0_AUDIENCE) {
    return null;
  }
  return new Promise<Record<string, unknown> | null>((resolve) => {
    jwt.verify(
      token,
      getKey,
      {
        audience: env.AUTH0_AUDIENCE,
        issuer: `https://${env.AUTH0_DOMAIN}/`,
        algorithms: ['RS256'],
      },
      (err, decoded) => {
        if (err) {
          resolve(null);
        } else {
          resolve(decoded as Record<string, unknown>);
        }
      },
    );
  });
};
