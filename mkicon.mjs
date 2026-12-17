import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
for (const size of [256, 32]) {
  const ctx = await b.newContext({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto("file:///tmp/crewdesk/assets/icon.svg");
  await p.waitForTimeout(300);
  await p.screenshot({ path: `/tmp/icon-${size}.png`, omitBackground: true });
  await ctx.close();
  console.log("rendered", size);
}
await b.close();
