// Loads the game in a headless browser, starts it, walks the unicorn, and fails on errors.
// Checks both the source page and the single-file build in dist/.
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--enable-unsafe-swiftshader'],
});
let failed = 0;

for (const file of ['index.html', 'dist/unicorn-adventure.html']) {
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
  page.setDefaultTimeout(120000);
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await page.goto(new URL(file, root).href + '?autostart=1&coat=2&name=Test');
    await page.waitForFunction(() => window.UA?.dbg?.mode === 'play');
    const where = () => page.evaluate(() => {
      const p = window.UA.dbg.unicorn.pos;
      return { x: p.x, z: p.z };
    });
    const before = await where();
    await page.keyboard.down('ArrowUp');
    await page.evaluate(() => window.UA.dbg.sim(3));
    await page.keyboard.up('ArrowUp');
    const after = await where();
    const moved = Math.hypot(after.x - before.x, after.z - before.z);
    if (!(moved > 1)) errors.push(`unicorn did not move (${moved})`);
    if (process.env.SHOTS) {
      await page.screenshot({ path: `${process.env.SHOTS}/${file.replace(/\W+/g, '-')}.png` });
    }
  } catch (e) {
    errors.push(e.message);
  }
  console.log(`${errors.length ? 'FAIL' : 'ok'}  ${file}`);
  errors.forEach((e) => console.log('      ' + e));
  if (errors.length) failed++;
  await page.close();
}

await browser.close();
process.exit(failed ? 1 : 0);
