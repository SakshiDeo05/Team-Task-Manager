import { spawn } from 'child_process';
import path from 'path';
import EmbeddedPostgres from 'embedded-postgres';

const backendRoot = path.resolve(__dirname, '..');
const dataDir = process.env.PGDATA || path.resolve(backendRoot, '..', 'data', 'postgres');

const DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@127.0.0.1:5432/postgres';

function run(command: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: backendRoot,
      shell: true,
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL },
    });
    child.on('close', (code) =>
      code === 0 ? resolve() : reject(new Error(`${command} exited with code ${code}`))
    );
  });
}

async function main() {
  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: 'postgres',
    password: 'postgres',
    port: 5432,
    persistent: true,
  });

  console.log(`Starting embedded PostgreSQL (data: ${dataDir})...`);
  await pg.initialise();
  await pg.start();
  console.log('PostgreSQL is ready on port 5432');

  process.env.DATABASE_URL = DATABASE_URL;

  console.log('Applying database schema...');
  await run('npx', ['prisma', 'db', 'push', '--accept-data-loss']);

  console.log('Seeding database (if empty)...');
  await run('npm', ['run', 'db:seed']);

  console.log('Starting API server...');
  const server = spawn('npx', ['tsx', 'watch', 'src/index.ts'], {
    cwd: backendRoot,
    shell: true,
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL },
  });

  const shutdown = async () => {
    server.kill();
    await pg.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
