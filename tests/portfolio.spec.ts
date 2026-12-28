import { test, expect } from "@playwright/test";

const VIEWPORTS = [360, 390, 430, 768, 1024, 1440, 1920];
const SECTIONS = ["home", "about", "education", "expertise", "projects", "contact"];

test("cinematic intro loader reveals hero cleanly and does not trap users", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  const loader = page.locator(".intro-loader");
  // Capture early loader frame if still visible
  if (await loader.isVisible().catch(() => false)) {
    await page.waitForTimeout(350);
    await page.screenshot({ path: "test-results/screenshots/1440-loader.png" });
  }
  await expect(loader).toBeHidden({ timeout: 9000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".sculpture canvas")).toBeVisible();
  await page.waitForTimeout(700);
  await page.screenshot({ path: "test-results/screenshots/1440-home.png" });
  expect(errors).toEqual([]);
});

for (const width of VIEWPORTS) {
  test(`layout, overflow, and navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.addInitScript(() => {
      try { sessionStorage.setItem("nb-portfolio-intro-seen-v1", "1"); } catch {}
    });

    await page.goto("/");
    await expect(page.locator(".intro-loader")).toBeHidden({ timeout: 9000 });
    await expect(page.locator(".sculpture canvas")).toBeVisible();
    await page.waitForTimeout(900);

    for (const id of SECTIONS) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(550);
      const noOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1
      );
      expect(noOverflow, `Horizontal overflow at ${width}px in #${id}`).toBe(true);

      const section = page.locator(`#${id}`);
      await expect(section).toBeVisible();

      if (width === 390 || width === 1440) {
        if (["home", "education", "expertise", "projects", "contact"].includes(id)) {
          await page.screenshot({ path: `test-results/screenshots/${width}-${id}.png` });
        }
      }
    }

    await page.getByRole("link", { name: "Back to top", exact: true }).click();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 6000 }).toBeLessThan(20);

    if (width < 768) {
      await page.getByRole("button", { name: "Open menu", exact: true }).click();
      await page
        .getByRole("navigation", { name: "Mobile navigation", exact: true })
        .getByRole("link", { name: /Expertise/ })
        .click();
      await expect(page.getByRole("button", { name: "Open menu", exact: true })).toBeVisible();
    } else {
      await page
        .getByRole("navigation", { name: "Main navigation", exact: true })
        .getByRole("link", { name: "Expertise", exact: true })
        .click();
    }

    await page.getByRole("button", { name: /02.*Data science/ }).click();
    await expect(page.locator("#capability-1")).toBeVisible();
    await expect(page.locator("#capability-0")).toBeHidden();
    expect(errors).toEqual([]);
  });
}

test("academic journey timeline expands interactively", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.addInitScript(() => {
    try { sessionStorage.setItem("nb-portfolio-intro-seen-v1", "1"); } catch {}
  });
  await page.goto("/");
  await expect(page.locator(".intro-loader")).toBeHidden({ timeout: 9000 });
  await page.locator("#education").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await expect(page.locator("#edu-detail-btech")).toBeVisible();
  await page.getByRole("button", { name: /Data Analytics Professional/ }).click();
  await expect(page.locator("#edu-detail-current")).toBeVisible();
  await expect(page.locator("#edu-detail-btech")).toBeHidden();
});

test("all project dialogs, keyboard focus, verified links, and resume", async ({ page, request }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.addInitScript(() => {
    try { sessionStorage.setItem("nb-portfolio-intro-seen-v1", "1"); } catch {}
  });
  await page.goto("/");
  await expect(page.locator(".intro-loader")).toBeHidden({ timeout: 9000 });

  const triggers = page.locator(".art-button, .archive-row");
  const count = await triggers.count();
  expect(count).toBe(9);

  for (let index = 0; index < count; index++) {
    const trigger = triggers.nth(index);
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.locator("#dialog-title")).not.toBeEmpty();
    if (index === 0) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: "test-results/screenshots/1440-dialog-modelflow.png" });
    }
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("dialog"))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(trigger).toBeFocused();
  }

  // Verify flagship lineup & Conditioning System removal
  const titles = await page.locator(".project-slide h3").allTextContents();
  expect(titles).toEqual([
    "ModelFlow",
    "JARVIS",
    "E-Learning Engagement Detection System",
    "EcoDrive",
  ]);
  await expect(page.getByText(/Conditioning System/i)).toHaveCount(0);

  // Verify Radiology Report Generation links directly to its GitHub repository & displays reported metric
  const radiologyItem = page.locator(".archive-item").filter({ hasText: /Radiology Report Generation/i });
  await expect(radiologyItem).toContainText(/Mean RES 0\.3547/i);
  await expect(radiologyItem).toContainText(/~42% vs baseline/i);
  const radiologyArchiveLink = radiologyItem.locator(".archive-repo-link");
  await expect(radiologyArchiveLink).toBeVisible();
  await expect(radiologyArchiveLink).toHaveAttribute("href", "https://github.com/nichol8s/Radiology-Kaggle-Project");
  await expect(radiologyArchiveLink).toHaveAttribute("target", "_blank");
  await expect(radiologyArchiveLink).toHaveAttribute("rel", "noopener noreferrer");

  // Verify showcase outcomes & direct repo links appear only where verified in projects.ts
  await expect(page.locator(".project-outcome-inline")).toHaveCount(4);
  await expect(page.locator(".project-repo-link")).toHaveCount(4);
  // Machining Fault Detection already links to Conditioning-System in the committed data.
  await expect(page.locator(".archive-repo-link")).toHaveCount(5);

  const radiologyRow = page.locator(".archive-row, .art-button").filter({ hasText: /Radiology Report Generation/i }).first();
  await radiologyRow.scrollIntoViewIfNeeded();
  await radiologyRow.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText(/mean RES 0\.3547/i);
  await expect(page.getByRole("dialog")).toContainText(/42%/);
  await expect(page.getByRole("dialog")).toContainText(/not clinically validated/i);
  const radiologyGithub = page.getByRole("dialog").getByRole("link", { name: /View on GitHub/i });
  await expect(radiologyGithub).toBeVisible();
  await expect(radiologyGithub).toHaveAttribute("href", "https://github.com/nichol8s/Radiology-Kaggle-Project");
  await expect(radiologyGithub).toHaveAttribute("target", "_blank");
  await expect(radiologyGithub).toHaveAttribute("rel", "noopener noreferrer");
  await page.waitForTimeout(300);
  await page.screenshot({ path: "test-results/screenshots/1440-dialog-radiology.png" });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  await expect(page.locator(".contact-cta-btn")).toHaveAttribute(
    "href",
    "mailto:nikhil080305@gmail.com"
  );
  const resume = await request.get("/resume.pdf");
  expect(resume.ok()).toBe(true);
  expect(resume.headers()["content-type"]).toContain("application/pdf");
});

test("carousel jump controls open exact matching project and show final card unclipped at 1357x936", async ({ page }) => {
  await page.setViewportSize({ width: 1357, height: 936 });
  await page.goto("/");
  const skip = page.getByRole("button", { name: /Skip intro/i });
  if (await skip.isVisible({ timeout: 3000 }).catch(() => false)) await skip.click();
  await expect(page.locator(".intro-loader")).toBeHidden({ timeout: 9000 });

  await page.locator(".projects-stage").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);

  const expected = [
    "ModelFlow",
    "JARVIS",
    "E-Learning Engagement Detection System",
    "EcoDrive",
  ];

  for (let i = 0; i < expected.length; i++) {
    const jumpBtn = page.locator(".stage-jump-btn").nth(i);
    await jumpBtn.click();
    await page.waitForTimeout(950);

    const slide = page.locator(".project-slide").nth(i);
    const box = await slide.boundingBox();
    expect(box, `Slide ${expected[i]} bounding box missing`).not.toBeNull();
    if (i === expected.length - 1 && box) {
      expect(box.x, "Final EcoDrive card clipped on left").toBeGreaterThanOrEqual(-2);
      expect(box.x + box.width, "Final EcoDrive card clipped on right").toBeLessThanOrEqual(1357 + 2);
      await page.screenshot({ path: "test-results/screenshots/1357-slide-ecodrive.png" });
    }
    if (i === 1) {
      await page.screenshot({ path: "test-results/screenshots/1357-slide-jarvis.png" });
    }

    await slide.locator(".art-button").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.locator("#dialog-title")).toHaveText(expected[i]);
    if (i === 1) {
      await expect(page.getByRole("dialog").getByRole("link", { name: /View on GitHub/i })).toHaveAttribute(
        "href",
        "https://github.com/nichol8s/JARVIS"
      );
      await page.screenshot({ path: "test-results/screenshots/1357-dialog-jarvis.png" });
    }
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  }
});

test("continuous neural network motion, pause/resume, and reversible scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.addInitScript(() => {
    try { sessionStorage.setItem("nb-portfolio-intro-seen-v1", "1"); } catch {}
  });
  await page.goto("/");
  await expect(page.locator(".intro-loader")).toBeHidden({ timeout: 9000 });
  const canvas = page.locator(".sculpture canvas");
  await expect(canvas).toBeVisible();
  await page.waitForTimeout(1000);

  const first = await canvas.screenshot();
  await page.waitForTimeout(700);
  const second = await canvas.screenshot();
  expect(first.equals(second)).toBe(false);

  await page.getByRole("button", { name: "Pause ambient animation" }).click();
  await page.waitForTimeout(450);
  const paused = await canvas.screenshot();
  await page.waitForTimeout(650);
  expect(paused.equals(await canvas.screenshot())).toBe(true);

  await page.getByRole("button", { name: "Play ambient animation" }).click();
  await page.waitForTimeout(550);
  expect(paused.equals(await canvas.screenshot())).toBe(false);

  await page.evaluate(() => window.scrollTo({ top: 520, behavior: "instant" }));
  await page.waitForTimeout(700);
  const scrolled = await page.locator(".hero-line-1").evaluate((node) => getComputedStyle(node).transform);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(700);
  const reversed = await page.locator(".hero-line-1").evaluate((node) => getComputedStyle(node).transform);
  expect(scrolled).not.toBe(reversed);
});

test("intro plays automatically even with OS reduced motion and no enable-animations prompt exists", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 960 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.locator(".motion-notice")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Enable full animations/i })).toHaveCount(0);

  const loader = page.locator(".intro-loader");
  await expect(loader).toBeVisible({ timeout: 3000 });
  await page.screenshot({ path: "test-results/screenshots/1440-reduced-os-loader.png" });
  await expect(loader).toBeHidden({ timeout: 9000 });

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".sculpture canvas")).toBeVisible();
  await page.waitForTimeout(900);
  const first = await page.locator(".sculpture canvas").screenshot();
  await page.waitForTimeout(700);
  expect(first.equals(await page.locator(".sculpture canvas").screenshot())).toBe(false);

  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await expect(page.locator("#contact h2")).toBeVisible();
  await expect(page.locator(".motion-notice")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("skip intro dismisses loader immediately without blocking the page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/");
  const loader = page.locator(".intro-loader");
  await expect(loader).toBeVisible({ timeout: 3000 });
  await page.getByRole("button", { name: /Skip intro/i }).click();
  await expect(loader).toBeHidden({ timeout: 3000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore work", exact: true })).toBeVisible();
});

for (const [width, height] of [[1357, 936], [1440, 960], [390, 844]] as const) {
  test(`About to Education transition has clean separation with zero overlap at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const loader = page.locator(".intro-loader");
    if (await loader.isVisible().catch(() => false)) {
      await page.getByRole("button", { name: /Skip intro/i }).click();
    }
    await expect(loader).toBeHidden({ timeout: 9000 });

    // Scroll to the boundary where #education starts entering the viewport
    await page.evaluate(() => {
      const edu = document.getElementById("education");
      if (edu) window.scrollTo({ top: edu.offsetTop - Math.round(window.innerHeight * 0.2), behavior: "instant" });
    });
    await page.waitForTimeout(700);
    await page.screenshot({ path: `test-results/screenshots/${width}-about-education-boundary.png` });

    const rects = await page.evaluate(() => {
      const aboutHeading = document.querySelector(".about-heading")?.getBoundingClientRect();
      const aboutContent = document.querySelector(".about-content")?.getBoundingClientRect();
      const aboutSection = document.getElementById("about")?.getBoundingClientRect();
      const eduKicker = document.querySelector("#education .section-kicker")?.getBoundingClientRect();
      const eduHeading = document.querySelector("#education h2")?.getBoundingClientRect();
      return {
        aboutHeadingBottom: aboutHeading?.bottom ?? 0,
        aboutContentBottom: aboutContent?.bottom ?? 0,
        aboutBottom: aboutSection?.bottom ?? 0,
        eduKickerTop: eduKicker?.top ?? 0,
        eduHeadingTop: eduHeading?.top ?? 0,
      };
    });

    expect(
      rects.aboutHeadingBottom,
      `about-heading bottom (${rects.aboutHeadingBottom}) overlapped education kicker top (${rects.eduKickerTop}) at ${width}px`
    ).toBeLessThanOrEqual(rects.eduKickerTop - 16);
    expect(
      rects.aboutContentBottom,
      `about-content bottom (${rects.aboutContentBottom}) overlapped education kicker top (${rects.eduKickerTop}) at ${width}px`
    ).toBeLessThanOrEqual(rects.eduKickerTop - 16);
    expect(
      rects.aboutHeadingBottom,
      `about-heading bottom (${rects.aboutHeadingBottom}) overflowed #about bottom (${rects.aboutBottom}) at ${width}px`
    ).toBeLessThanOrEqual(rects.aboutBottom + 1);
    expect(rects.eduHeadingTop).toBeGreaterThan(rects.eduKickerTop);
    const minRevealOpacity = await page.evaluate(() => {
      const lines = Array.from(document.querySelectorAll("#education .reveal-line"));
      return Math.min(...lines.map((el) => parseFloat(getComputedStyle(el).opacity)));
    });
    expect(minRevealOpacity, `Education reveal line too faint at ${width}px`).toBeGreaterThanOrEqual(0.25);
  });
}

test("WebGL failure shows SVG neural fallback cleanly without noisy Three.js console errors", async ({ page }) => {
  const webglErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" && /webgl|three/i.test(msg.text())) {
      webglErrors.push(msg.text());
    }
  });
  await page.addInitScript(() => {
    try { sessionStorage.setItem("nb-portfolio-intro-seen-v1", "1"); } catch {}
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
      return original.apply(this, [type, ...args] as Parameters<typeof original>);
    } as typeof original;
  });
  await page.goto("/");
  await expect(page.locator(".intro-loader")).toBeHidden({ timeout: 9000 });
  await expect(page.locator(".sculpture-fallback")).toBeVisible();
  expect(webglErrors).toEqual([]);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "Explore work", exact: true }).click();
  await page.getByRole("button", { name: /Explore AI Model Generation/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

for (const width of [1440, 390]) {
  test(`Email mailto CTA, copy fallback, secondary Gmail link, and non-intercepting background at ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/");
    await expect(page.locator(".intro-loader")).toBeHidden({ timeout: 9000 });
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);

    // Animated background layers must never intercept pointer clicks
    const bgNonBlocking = await page.evaluate(() =>
      [".sculpture", ".atmosphere", ".grain-overlay"].every(
        (sel) => getComputedStyle(document.querySelector(sel)!).pointerEvents === "none"
      )
    );
    expect(bgNonBlocking).toBe(true);

    // Verify primary Email CTA uses standard mailto: (works without Google sign-in)
    const emailBtn = page.locator(".contact-cta-btn");
    await expect(emailBtn).toHaveAttribute("href", "mailto:nikhil080305@gmail.com");

    // Verify secondary Open in Gmail Compose link still works cleanly in a new tab
    const gmailLink = page.locator(".contact-gmail-link");
    await expect(gmailLink).toHaveAttribute(
      "href",
      "https://mail.google.com/mail/?view=cm&fs=1&to=nikhil080305@gmail.com"
    );
    await expect(gmailLink).toHaveAttribute("target", "_blank");
    await expect(gmailLink).toHaveAttribute("rel", "noopener noreferrer");

    const requestedUrls: string[] = [];
    await context.route("https://mail.google.com/**", (route) => {
      requestedUrls.push(route.request().url());
      return route.fulfill({ status: 200, contentType: "text/html", body: "Gmail stub" });
    });

    const [popup] = await Promise.all([
      context.waitForEvent("page"),
      gmailLink.click(),
    ]);
    await popup.waitForLoadState("domcontentloaded");
    await popup.close();
    expect(requestedUrls[0]).toBe(
      "https://mail.google.com/mail/?view=cm&fs=1&to=nikhil080305@gmail.com"
    );

    // Verify Copy Email button works
    await page.locator(".copy-email").click();
    await expect(page.locator(".copy-email")).toContainText("Copied");

    // Verify GitHub, LinkedIn, Résumé, and phone links
    const contact = page.locator("#contact");
    await expect(contact.getByRole("link", { name: /GitHub/ })).toHaveAttribute(
      "href",
      "https://github.com/nichol8s"
    );
    await expect(contact.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/nikhilbiju08"
    );
    await expect(contact.getByRole("link", { name: /Résumé/ })).toHaveAttribute(
      "href",
      "/resume.pdf"
    );
    await expect(contact.getByRole("link", { name: /\+91 8891941923/ })).toHaveAttribute(
      "href",
      "tel:+918891941923"
    );

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
    ).toBe(true);
    expect(errors).toEqual([]);
  });
}
