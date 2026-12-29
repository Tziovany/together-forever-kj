import { expect, type Page } from "@playwright/test";

export const CELULAR = { width: 390, height: 844 };

// Guarda una captura en evidencias/ con un nombre fijo, para revisar y versionar en git
export async function evidencia(page: Page, nombre: string, completa = true) {
  await page.evaluate(() => document.fonts.ready);
  if (completa) {
    // Las fotos cargan al hacer scroll (lazy); se recorre la página para que todas salgan en la captura
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 80));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0));
  } else {
    // Solo las fotos que se ven en pantalla (las de más abajo no cargan hasta hacer scroll)
    await page.waitForFunction(() =>
      [...document.images]
        .filter((img) => { const r = img.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; })
        .every((img) => img.complete && img.naturalWidth > 0),
    );
  }
  await page.screenshot({ path: `evidencias/${nombre}.png`, fullPage: completa });
}

export async function sinDesbordeHorizontal(page: Page) {
  const anchos = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(anchos[0], "la página no debe desbordar a lo ancho").toBeLessThanOrEqual(anchos[1]);
}
