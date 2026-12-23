import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PUBLIC_ROUTES = ["/", "/estoque", "/admin/login", "/vendedor/login"];

test.describe("Accessibility (axe-core) & Performance Budgets", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`@a11y ${route} has zero critical or serious WCAG violations`, async ({
      page,
    }) => {
      await page.goto(route, { waitUntil: "networkidle" });

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();

      const blocking = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );

      expect(
        blocking,
        `Found serious/critical a11y violations on ${route}: ${JSON.stringify(
          blocking.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
          null,
          2
        )}`
      ).toEqual([]);
    });

    test(`@perf ${route} meets Web Vitals, load timing, and zero-error budgets`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      const failedRequests: string[] = [];

      page.on("console", (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text());
        }
      });
      page.on("pageerror", (err) => {
        pageErrors.push(err.message);
      });
      page.on("response", (res) => {
        if (res.status() >= 400 && !res.url().includes("/api/auth/")) {
          failedRequests.push(`${res.status()} ${res.url()}`);
        }
      });

      await page.addInitScript(() => {
        (window as unknown as Record<string, unknown>).__perfMetrics = {
          lcp: 0,
          cls: 0,
        };

        try {
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const last = entries[entries.length - 1];
            if (last) {
              (
                window as unknown as {
                  __perfMetrics: { lcp: number; cls: number };
                }
              ).__perfMetrics.lcp = last.startTime;
            }
          }).observe({ type: "largest-contentful-paint", buffered: true });

          new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as Array<
              PerformanceEntry & { hadRecentInput?: boolean; value?: number }
            >) {
              if (!entry.hadRecentInput && entry.value) {
                (
                  window as unknown as {
                    __perfMetrics: { lcp: number; cls: number };
                  }
                ).__perfMetrics.cls += entry.value;
              }
            }
          }).observe({ type: "layout-shift", buffered: true });
        } catch {
          // PerformanceObserver unsupported in older engines.
        }
      });

      await page.goto(route, { waitUntil: "load" });
      await page.waitForTimeout(300);

      const metrics = await page.evaluate(() => {
        const nav = performance.getEntriesByType("navigation")[0] as
          | PerformanceNavigationTiming
          | undefined;
        const paint = performance.getEntriesByType("paint");
        const fcp = paint.find((p) => p.name === "first-contentful-paint")?.startTime ?? 0;
        const custom = (
          window as unknown as {
            __perfMetrics?: { lcp: number; cls: number };
          }
        ).__perfMetrics ?? { lcp: 0, cls: 0 };

        return {
          ttfbMs: nav ? Math.round(nav.responseStart - nav.requestStart) : 0,
          domContentLoadedMs: nav
            ? Math.round(nav.domContentLoadedEventEnd - nav.startTime)
            : 0,
          loadMs: nav ? Math.round(nav.loadEventEnd - nav.startTime) : 0,
          fcpMs: Math.round(fcp),
          lcpMs: Math.round(custom.lcp),
          cls: Number(custom.cls.toFixed(4)),
        };
      });

      expect(consoleErrors, `Console errors on ${route}`).toEqual([]);
      expect(pageErrors, `Uncaught page errors on ${route}`).toEqual([]);
      expect(failedRequests, `Failed HTTP >=400 requests on ${route}`).toEqual([]);

      // Generous local production budgets that still catch real regressions
      expect(metrics.ttfbMs, `TTFB too high on ${route}`).toBeLessThan(1500);
      expect(metrics.domContentLoadedMs, `DCL too high on ${route}`).toBeLessThan(3500);
      expect(metrics.loadMs, `Load event too high on ${route}`).toBeLessThan(5000);
      expect(metrics.lcpMs, `LCP too high on ${route}`).toBeLessThan(3500);
      expect(metrics.cls, `CLS exceeds 0.1 on ${route}`).toBeLessThanOrEqual(0.1);
    });
  }
});
