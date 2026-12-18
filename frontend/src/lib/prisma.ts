import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

// Singleton Prisma Client
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

let prisma: PrismaClient | null = null;
let prismaInitialized = false;

export function getPrismaClient(): PrismaClient | null {
  if (prismaInitialized) return prisma;

  if (!process.env.DATABASE_URL) {
    prismaInitialized = true;
    console.warn('⚠️  DATABASE_URL não configurado. Usando banco in-memory (modo demo).');
    return null;
  }

  try {
    if (global.__prisma) {
      prisma = global.__prisma;
      prismaInitialized = true;
      return prisma;
    }

    prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });

    global.__prisma = prisma;
    prismaInitialized = true;
    console.log('✅ Prisma Client inicializado. Conectando ao PostgreSQL (Supabase)...');
    return prisma;
  } catch (err) {
    prismaInitialized = true;
    prisma = null;
    console.error('❌ Erro ao inicializar Prisma Client:', err);
    return null;
  }
}

export function getDatabaseStatus() {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
  const hasDirectUrl = Boolean(process.env.DIRECT_URL);
  const hasSupabaseUrl = Boolean(process.env.SUPABASE_URL);
  const hasSupabaseKey = Boolean(process.env.SUPABASE_ANON_KEY);

  return {
    provider: 'PostgreSQL (Prisma ORM + Supabase)',
    prismaConnected: hasDatabaseUrl && prismaInitialized && prisma !== null,
    supabaseConnected: hasSupabaseUrl && hasSupabaseKey,
    mode: hasDatabaseUrl ? 'PostgreSQL Database (Supabase)' : 'In-Memory DB (Modo Demo)',
    envConfigured: {
      DATABASE_URL: hasDatabaseUrl,
      DIRECT_URL: hasDirectUrl,
      SUPABASE_URL: hasSupabaseUrl,
      SUPABASE_ANON_KEY: hasSupabaseKey,
    },
  };
}
