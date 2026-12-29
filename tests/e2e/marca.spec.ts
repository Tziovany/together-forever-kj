import { expect, test } from "@playwright/test";
import { evidencia } from "./utilidades";

test("hoja de marca con el logo y sus colores", async ({ page }) => {
  await page.goto("/marca");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  const logo = page.getByTestId("logo-principal").getByRole("img", { name: /KM Together Forever/ });
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0); // la imagen cargó
  await expect(page.getByText("#c49a4c")).toBeVisible(); // dorado del logo
  await evidencia(page, "10-marca-logo");
});

test("logo y emblema en SVG para descargar", async ({ page, request }) => {
  await page.goto("/marca");
  for (const nombre of ["Descargar logo SVG", "Descargar emblema SVG"]) {
    const href = await page.getByRole("link", { name: nombre }).getAttribute("href");
    const svg = await request.get(href!);
    expect(svg.ok(), href!).toBe(true);
    expect(svg.headers()["content-type"]).toContain("image/svg+xml");
    expect(await svg.text()).toMatch(/^<svg[^>]+viewBox="[^"]+"[^>]+aria-label="KM Together Forever/);
  }
});

test("logo en el encabezado e ícono de la pestaña", async ({ page, request }) => {
  await page.goto("/");
  const logo = page.getByRole("banner").getByRole("img", { name: /KM Together Forever/ });
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

  const icono = await page.locator('link[rel="icon"]').getAttribute("href");
  const respuesta = await request.get(icono!);
  expect(respuesta.headers()["content-type"]).toContain("image/png");
});
