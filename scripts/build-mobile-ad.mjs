import { spawnSync } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const root = process.cwd();
const outputDirectory = path.join(root, "public", "media");
const workingDirectory = path.join(root, ".next", "gancho-ad");
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
await mkdir(outputDirectory, { recursive: true });
await mkdir(workingDirectory, { recursive: true });

const browser = await chromium.launch({ executablePath: chromePath, headless: true });
const context = await browser.newContext({
  viewport: { width: 430, height: 764 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  locale: "en-AE",
});
const page = await context.newPage();
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.waitForTimeout(1000);
await page.addStyleTag({ content: "html{scroll-behavior:auto!important}.loader{display:none!important}.page{opacity:1!important}" });

const scenes = [
  { name: "01-hero", selector: "#home", offset: 0 },
  { name: "02-trending", selector: ".favorites", offset: -8 },
  { name: "03-menu", selector: "#menu", offset: -12 },
  { name: "04-location", selector: "#find-us", offset: -12 },
  { name: "05-social", selector: ".social-grid", offset: -12 },
];

for (const scene of scenes) {
  const locator = page.locator(scene.selector).first();
  await locator.waitFor({ state: "visible" });
  await locator.evaluate((element, options) => {
    const top = element.getBoundingClientRect().top + window.scrollY;
    const target = options.alignBottom ? Math.max(0, top + element.getBoundingClientRect().height - window.innerHeight) : Math.max(0, top + options.offset);
    window.scrollTo(0, target);
  }, scene);
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(workingDirectory, `${scene.name}.png`), animations: "disabled" });
}
const hookPng = path.join(workingDirectory, "brand-hook.png");
const hookPage = await context.newPage();
await hookPage.setViewportSize({ width: 260, height: 390 });
const hookSvg = await readFile(path.join(root, "video-assets", "brand-hook.svg"), "utf8");
await hookPage.setContent(`<style>html,body{margin:0;background:transparent;overflow:hidden}</style>${hookSvg}`);
await hookPage.screenshot({ path: hookPng, omitBackground: true });
await browser.close();

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit" });
  if (result.status !== 0) throw new Error(`${command} failed with exit code ${result.status}`);
}

const screenshots = scenes.map((scene) => path.join(workingDirectory, `${scene.name}.png`));
const mp4Output = path.join(outputDirectory, "gancho-mobile-ad.mp4");
const inputArgs = screenshots.flatMap((file) => ["-loop", "1", "-framerate", "30", "-t", "3", "-i", file]);
inputArgs.push("-loop", "1", "-framerate", "30", "-t", "13", "-i", hookPng);

const sceneFilters = screenshots.map((_, index) => `[${index}:v]scale=1080:1920:flags=lanczos,zoompan=z='min(zoom+0.00022,1.025)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1[s${index}]`).join(";");
const transitionFilters = [
  "[s0][s1]xfade=transition=slideleft:duration=0.55:offset=2.45[x1]",
  "[x1][s2]xfade=transition=slideleft:duration=0.55:offset=4.90[x2]",
  "[x2][s3]xfade=transition=slideleft:duration=0.55:offset=7.35[x3]",
  "[x3][s4]xfade=transition=slideleft:duration=0.55:offset=9.80[x4]",
].join(";");
const hookFilters = [
  "[5:v]scale=250:-1,format=rgba,split=4[h1][h2][h3][h4]",
  "[x4][h1]overlay=x='W-(t-2.28)/0.72*(W+w*1.2)':y='H*0.42-h/2':enable='between(t,2.28,3.00)'[o1]",
  "[o1][h2]overlay=x='W-(t-4.73)/0.72*(W+w*1.2)':y='H*0.42-h/2':enable='between(t,4.73,5.45)'[o2]",
  "[o2][h3]overlay=x='W-(t-7.18)/0.72*(W+w*1.2)':y='H*0.42-h/2':enable='between(t,7.18,7.90)'[o3]",
  "[o3][h4]overlay=x='W-(t-9.63)/0.72*(W+w*1.2)':y='H*0.42-h/2':enable='between(t,9.63,10.35)'[video]",
].join(";");

run("ffmpeg", [
  "-y", ...inputArgs,
  "-filter_complex", `${sceneFilters};${transitionFilters};${hookFilters}`,
  "-map", "[video]", "-t", "12.8", "-an",
  "-c:v", "libx264", "-preset", "slow", "-b:v", "8M", "-minrate", "8M", "-maxrate", "8M", "-bufsize", "16M", "-x264-params", "nal-hrd=cbr:force-cfr=1", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-r", "30", "-movflags", "+faststart",
  mp4Output,
]);

const gifOutput = path.join(outputDirectory, "gancho-mobile-ad-preview.gif");
run("ffmpeg", [
  "-y", "-i", mp4Output,
  "-filter_complex", "fps=12,scale=540:-1:flags=lanczos,split[p0][p1];[p0]palettegen=max_colors=192[p];[p1][p]paletteuse=dither=sierra2_4a",
  "-loop", "0", gifOutput,
]);

console.log(`Created ${mp4Output}`);
console.log(`Created ${gifOutput}`);
