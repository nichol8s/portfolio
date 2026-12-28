import { test, expect } from "@playwright/test";

test("full plasma paints bright, changing pixels throughout the intro and is composited above its backdrop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  let previousFrame = 0;
  let previousEnergy = 0;
  for (const progress of [.25, .5, .75, .95]) {
    await page.waitForFunction(p => Number(document.querySelector<HTMLElement>(".intro-loader")?.dataset.progress) >= p, progress);
    const result = await page.evaluate(() => {
      const root = document.querySelector<HTMLElement>(".intro-loader")!;
      const canvas = document.querySelector<HTMLCanvasElement>(".loader-canvas")!;
      const ctx = canvas.getContext("2d")!;
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let lit = 0, energy = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const light = (pixels[i] * .2126 + pixels[i + 1] * .7152 + pixels[i + 2] * .0722) * pixels[i + 3] / 255;
        if (light > 30) lit++;
        energy += light;
      }
      const style = getComputedStyle(canvas);
      canvas.style.pointerEvents = "auto";
      const aboveBackdrop = document.elementFromPoint(innerWidth * .3, innerHeight * .2) === canvas;
      canvas.style.pointerEvents = "";
      return { width: canvas.width, height: canvas.height, litFraction: lit / (pixels.length / 4), energy,
        frame: Number(canvas.dataset.frames), mode: root.dataset.motion, renderer: root.dataset.renderer,
        opacity: Number(style.opacity), visibility: style.visibility, aboveBackdrop,
        reduced: matchMedia("(prefers-reduced-motion: reduce)").matches };
    });
    expect(result.width).toBeGreaterThan(0);
    expect(result.height).toBeGreaterThan(0);
    expect(result.renderer).toBe("canvas");
    expect(result.mode).toBe("full");
    expect(result.reduced).toBe(false);
    expect(result.litFraction).toBeGreaterThan(.008);
    expect(result.frame).toBeGreaterThan(previousFrame);
    expect(result.energy).not.toBe(previousEnergy);
    expect(result.opacity).toBeGreaterThan(.3);
    expect(result.visibility).toBe("visible");
    expect(result.aboveBackdrop).toBe(true);
    previousFrame = result.frame; previousEnergy = result.energy;
  }
});

test("52 percent screenshot contains visible field outside the text, not just canvas backing pixels", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.waitForFunction(() => Number(document.querySelector<HTMLElement>(".intro-loader")?.dataset.progress) >= .52);
  const screenshot = await page.screenshot();
  const litFraction = await page.evaluate(async (base64) => {
    const image = new Image(); image.src = "data:image/png;base64," + base64; await image.decode();
    const canvas = document.createElement("canvas"); canvas.width = image.width; canvas.height = image.height;
    const ctx = canvas.getContext("2d")!; ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let lit = 0, sampled = 0;
    // Side regions of the field exclude greeting, logo, progress, and skip control.
    for (let y = 250; y < 710; y++) for (let x = 370; x < 1070; x++) {
      if (Math.abs(x - 720) < 220) continue;
      const i = (y * canvas.width + x) * 4;
      sampled++;
      if (pixels[i] * .2126 + pixels[i + 1] * .7152 + pixels[i + 2] * .0722 > 15) lit++;
    }
    return lit / sampled;
  }, screenshot.toString("base64"));
  expect(litFraction).toBeGreaterThan(.08);
});

test("reduced motion paints a static field with Play full animation control that persists and restores", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".intro-loader")).toHaveAttribute("data-motion", "reduced");
  await expect(page.locator(".loader-motion-note")).toHaveCount(0);
  await expect(page.locator(".loader-canvas")).toHaveAttribute("data-frames", "1");
  const alpha = await page.locator(".loader-canvas").evaluate((element) => {
    const c = element as HTMLCanvasElement;
    return c.getContext("2d")!.getImageData(c.width / 2, c.height / 2, 1, 1).data[3];
  });
  expect(alpha).toBeGreaterThan(50);

  // Shorter 1.1s reduced-motion intro finishes cleanly and exposes persistent hero control
  await expect(page.locator(".loader-full-btn")).toBeVisible();
  await expect(page.locator(".intro-loader")).toBeHidden({ timeout: 2500 });

  // Clicking "Play full animation" immediately launches full motion and persists it
  await page.getByRole("button", { name: "Play full animation", exact: true }).click();
  await expect(page.locator(".intro-loader")).toHaveAttribute("data-motion", "full");
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
  await expect.poll(async () => Number(await page.locator(".loader-canvas").getAttribute("data-frames"))).toBeGreaterThan(3);

  // Verify actual canvas pixel change across consecutive animated frames
  const frameA = await page.locator(".loader-canvas").screenshot();
  await page.waitForTimeout(350);
  const frameB = await page.locator(".loader-canvas").screenshot();
  expect(frameA.equals(frameB)).toBe(false);

  await page.getByRole("button", { name: "Skip intro", exact: true }).click();
  await expect(page.locator(".intro-loader")).toBeHidden();

  // Preference persists across reload even while OS reduced-motion remains enabled
  await page.reload();
  await expect(page.locator(".intro-loader")).toHaveAttribute("data-motion", "full");
  await page.getByRole("button", { name: "Skip intro", exact: true }).click();
  await expect(page.locator(".intro-loader")).toBeHidden();

  // Restoring system motion preference returns next reload to reduced-motion mode
  await page.getByRole("button", { name: "Use system motion preference", exact: true }).click();
  await page.reload();
  await expect(page.locator(".intro-loader")).toHaveAttribute("data-motion", "reduced");
  await expect(page.locator(".intro-loader")).toBeHidden({ timeout: 2500 });
});

for (const width of [320, 390]) {
  test(`explicit Play full animation control remains reachable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".intro-loader")).toBeHidden({ timeout: 2500 });
    const heroBtn = page.getByRole("button", { name: "Play full animation", exact: true });
    await expect(heroBtn).toBeInViewport();
    const bounds = await heroBtn.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width + 1);
    await heroBtn.click();
    await expect(page.locator(".intro-loader")).toHaveAttribute("data-motion", "full");
    await page.getByRole("button", { name: "Skip intro", exact: true }).click();
  });
}

for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
  test(`plasma intro fits ${width}px and preserves greetings`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    await page.goto("/");
    const loader = page.locator(".intro-loader");
    await expect(loader).toBeVisible();
    await expect(page.locator(".greeting-item")).toHaveCount(5);
    expect(await page.locator(".greeting-item").allTextContents()).toEqual([
      "WelcomeEnglish", "HolaSpanish", "NamasteHindi", "നമസ്കാരംMalayalam", "こんにちはJapanese",
    ]);
    const geometry = await page.evaluate(() => {
      const canvas = document.querySelector(".loader-canvas")!.getBoundingClientRect();
      const skip = document.querySelector(".loader-skip")!.getBoundingClientRect();
      const lines = Array.from(document.querySelectorAll(".greeting-line"), node => {
        const r = node.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth;
      });
      return { canvas: canvas.width === innerWidth && canvas.height === innerHeight,
        skip: skip.height >= 44 && skip.bottom <= innerHeight, lines };
    });
    expect(geometry.canvas).toBe(true);
    expect(geometry.skip).toBe(true);
    expect(geometry.lines.every(Boolean)).toBe(true);
    await expect(loader).toBeHidden({ timeout: 7000 });
    await expect(page.locator(".portfolio")).toHaveClass(/is-revealed/);
  });
}

for (const phase of ["awakening", "accumulation", "greetings", "compression", "ignition", "reveal"]) {
  test(`keyboard skip during ${phase} leaves hero usable`, async ({ page }) => {
    await page.goto("/");
    await page.waitForFunction(p => document.querySelector(".intro-loader")?.getAttribute("data-phase") === p, phase);
    await page.getByRole("button", { name: "Skip intro", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".intro-loader")).toBeHidden();
    await expect(page.locator(".portfolio")).toHaveClass(/is-revealed/);
  });
}

test("reduced motion, replay, missing canvas and tab interruption recover", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".intro-loader")).toBeHidden({ timeout: 2500 });
  await page.getByRole("button", { name: "Play full animation", exact: true }).click();
  await expect(page.locator(".intro-loader")).toBeVisible();
  await expect(page.locator(".intro-loader")).toHaveAttribute("data-motion", "full");
  await expect(page.locator(".intro-loader")).toBeHidden({ timeout: 7000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: Parameters<typeof original>) {
      if (args[0] === "2d") return null;
      return original.apply(this, args);
    } as typeof original;
  });
  await page.reload();
  await expect(page.locator(".intro-loader")).toBeVisible();
  await expect(page.locator(".intro-loader")).toHaveAttribute("data-renderer", "unavailable");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.locator(".intro-loader")).toBeHidden();
  await expect(page.locator(".portfolio")).toHaveClass(/is-revealed/);
});
