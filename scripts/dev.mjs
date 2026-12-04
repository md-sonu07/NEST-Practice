import { spawn } from 'node:child_process';

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const processes = [
  spawn(npmCmd, ['--prefix', 'server', 'run', 'start:dev'], {
    stdio: 'inherit',
  }),
  spawn(npmCmd, ['--prefix', 'client', 'run', 'dev'], {
    stdio: 'inherit',
  }),
];

let shuttingDown = false;

function shutdown(signal = 'SIGTERM') {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of processes) {
    if (!child.killed) {
      child.kill(signal);
    }
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

for (const child of processes) {
  child.on('exit', (code) => {
    if (!shuttingDown) {
      shutdown('SIGTERM');
      process.exit(code ?? 0);
    }
  });
}
