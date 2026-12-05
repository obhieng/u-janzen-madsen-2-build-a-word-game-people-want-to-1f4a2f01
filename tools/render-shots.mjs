// Render the 3 screenshot scenes for Chainword. Serves game/ with serve.ts, screenshots
// each ?shot= scene with headless Chrome, converts to JPEG (<=256 KiB, 1280x800).
// Usage: node tools/render-shots.mjs [port]
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync, statSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const project = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.argv[2] || '8901');
const CHROME = process.env.CHROME_BIN ||
  `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`;
const SHOTS = [
  ['play', '1-cover.jpg'],
  ['start', '2-howto.jpg'],
  ['end', '3-win.jpg'],
];

if (!existsSync(CHROME)) {
  console.error(`no chrome at ${CHROME}`);
  process.exit(2);
}
const server = spawn('node', ['serve.ts', '--port', String(port)], { cwd: project, stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(1500);

let failed = 0;
try {
  for (const [scene, file] of SHOTS) {
    const png = join(project, 'screenshots', `.${scene}.png`);
    const jpg = join(project, 'screenshots', file);
    const url = `http://127.0.0.1:${port}/?shot=${scene}&seed=7`;
    await execFileAsync(CHROME, [
      '--headless', '--disable-gpu', '--no-sandbox',
      `--screenshot=${png}`, '--window-size=1280,800',
      '--hide-scrollbars', '--virtual-time-budget=5000', url,
    ], { timeout: 60000 });
    await execFileAsync('python3', ['-c',
      `from PIL import Image; im = Image.open(${JSON.stringify(png)}).convert('RGB'); ` +
      `im.save(${JSON.stringify(jpg)}, 'JPEG', quality=82)`,
    ], { timeout: 30000 });
    unlinkSync(png);
    const bytes = statSync(jpg).size;
    console.log(`${file}: ${bytes} bytes ${bytes <= 262144 ? 'OK' : 'OVER 256 KiB!'}`);
    if (bytes > 262144) failed++;
  }
} finally {
  server.kill();
}
process.exit(failed ? 1 : 0);
