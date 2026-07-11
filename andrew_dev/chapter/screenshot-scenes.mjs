import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(__dirname, 'chapter-visuals.html');
const outDir = path.join(__dirname, 'screenshots');

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  await page.goto(`file://${htmlPath}`);
  await page.waitForSelector('svg', { timeout: 10000 });
  await page.waitForTimeout(1000); // let React render

  // Count scene buttons
  const buttons = await page.$$('button');
  const sceneButtons = [];
  for (const btn of buttons) {
    const text = await btn.textContent();
    if (/^\d+$/.test(text.trim())) sceneButtons.push(btn);
  }
  console.log(`Found ${sceneButtons.length} scenes`);

  // Create output dir
  const fs = await import('fs');
  fs.mkdirSync(outDir, { recursive: true });

  for (let i = 0; i < sceneButtons.length; i++) {
    await sceneButtons[i].click();
    await page.waitForTimeout(500);

    // Get the SVG container (the div wrapping the svg)
    const svgContainer = await page.$('svg');
    if (svgContainer) {
      await svgContainer.screenshot({ path: path.join(outDir, `scene_${i + 1}.png`) });
      console.log(`Captured scene ${i + 1}`);
    }
  }

  await browser.close();
  console.log(`Screenshots saved to ${outDir}`);
}

main().catch(e => { console.error(e); process.exit(1); });
