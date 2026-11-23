import { spawnSync } from 'node:child_process';

const databaseUrl = process.env.DATABASE_URL ?? '';
const schema = databaseUrl.startsWith('postgres') || databaseUrl.startsWith('prisma+postgres')
  ? 'prisma/postgres/schema.prisma'
  : 'prisma/schema.prisma';
const result = spawnSync('npx', ['prisma', 'generate', '--schema', schema], {
  stdio: 'inherit',
  shell: true,
});

process.exit(result.status ?? 1);
