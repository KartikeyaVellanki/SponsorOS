import type { YogaInitialContext } from 'graphql-yoga';
import { prisma } from '../config/prisma';
import { redis } from '../config/redis';
import { env } from '../config/env';
import { verifyAuth0Token } from '../utils/auth';

export type GraphQLContext = {
  prisma: typeof prisma;
  redis: typeof redis;
  user: { id: string; email: string; role: 'BRAND' | 'SELLER' | 'ADMIN' } | null;
};

export type UserRole = NonNullable<GraphQLContext['user']>['role'];

export const createContext = async ({ request }: YogaInitialContext): Promise<GraphQLContext> => {
  const authHeader = request.headers.get('authorization');
  const demoUser = request.headers.get('x-demo-user');
  let user = null as GraphQLContext['user'];

  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.replace('Bearer ', '');
    const decoded = await verifyAuth0Token(token);
    if (decoded?.email) {
      let dbUser = await prisma.user.findUnique({ where: { email: decoded.email as string } });
      if (!dbUser) {
        const rawRoles =
          decoded['https://sponsoros.dev/roles'] || decoded['roles'] || ([] as string[]);
        const roles = Array.isArray(rawRoles) ? rawRoles : [rawRoles as string];
        const mappedRole = roles.includes('ADMIN')
          ? 'ADMIN'
          : roles.includes('SELLER')
            ? 'SELLER'
            : 'BRAND';
        const organization = await prisma.organization.create({
          data: {
            name: decoded['org_name'] ? String(decoded['org_name']) : 'New Organization',
            type: mappedRole === 'SELLER' ? 'SELLER' : 'BRAND',
          },
        });
        dbUser = await prisma.user.create({
          data: { email: decoded.email as string, role: mappedRole },
        });
        await prisma.membership.create({
          data: { userId: dbUser.id, organizationId: organization.id, role: mappedRole },
        });
      }
      user = { id: dbUser.id, email: dbUser.email, role: dbUser.role };
    }
  }

  if (!user && (env.DEMO_MODE === 'true' || env.NODE_ENV === 'development')) {
    const email = demoUser || 'brand@sponsoros.dev';
    const dbUser = await prisma.user.findUnique({ where: { email } });
    if (dbUser) {
      user = { id: dbUser.id, email: dbUser.email, role: dbUser.role };
    }
  }

  return { prisma, redis, user };
};

export const requireRole = (context: GraphQLContext, roles: UserRole[]) => {
  if (!context.user || !roles.includes(context.user.role)) {
    throw new Error('Unauthorized');
  }
};
