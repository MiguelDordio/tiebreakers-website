import { spawn } from 'node:child_process';

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { input += chunk; });
process.stdin.on('end', () => {
  const config = JSON.parse(input);
  const child = spawn('npm', ['run', 'build'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      VITE_OCH_USE_LIVE_API: 'true',
      VITE_OCH_PUBLIC_API_BASE: 'https://opencourthub.com/api/public/v1',
      VITE_OCH_PROD_PUBLISHABLE_KEY: config.productionKey,
      VITE_OCH_DEV_PUBLISHABLE_KEY: config.developmentKey,
    },
  });
  child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
});
