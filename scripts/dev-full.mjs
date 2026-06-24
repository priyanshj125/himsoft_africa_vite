import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const server = spawn('node', ['server/index.js'], { cwd: root, stdio: 'inherit' });
const vite = spawn('npx', ['vite'], { cwd: root, stdio: 'inherit', shell: true });

function shutdown() {
  server.kill();
  vite.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

server.on('exit', code => {
  if (code !== 0 && code !== null) shutdown();
});

vite.on('exit', code => shutdown());
