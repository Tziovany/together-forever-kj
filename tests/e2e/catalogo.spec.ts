import { expect, test } from "@playwright/test";
import { CELULAR, evidencia, sinDesbordeHorizontal } from "./utilidades";

test.describe("catálogo en computador", () => {
  test("muestra portada y los 20 detalles", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Detalles que");
    await expect(page.getByTestId("producto")).toHaveCount(20);
    await expect(page.getByRole("link", { name: /pos/i })).toHaveCount(0); // el POS no se enlaza al público
    await evidencia(page, "02-catalogo-escritorio");
  });

  test("filtra por categoría y busca por ocasión", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Ramos eternos" }).click();
    await expect(page.getByRole("button", { name: "Ramos eternos" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("producto")).toHaveCount(6);

    await page.getByRole("button", { name: "Todo" }).click();
    await page.getByLabel("Buscar detalles").fill("boda");
    await expect(page.getByTestId("producto")).toHaveCount(1);
    await expect(page.getByTestId("producto")).toContainText("Cuadro collage de boda");

    await page.getByLabel("Buscar detalles").fill("unicornio");
    await expect(page.getByText("No encontramos detalles")).toBeVisible();
  });

  test("ficha del producto con pedido por WhatsApp", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("producto").filter({ hasText: "Ramo de rosas amarillas" }).getByRole("link", { name: "Ver detalle" }).click();
    await expect(page).toHaveURL(/\/producto\/ramo-amarillo$/);
    await expect(page).toHaveTitle("Ramo de rosas amarillas · Together Forever");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ramo de rosas amarillas");

    const enlace = page.getByTestId("pedir-whatsapp");
    await expect(enlace).toHaveText("Pedir por WhatsApp");
    const href = decodeURIComponent((await enlace.getAttribute("href"))!);
    expect(href).toContain("wa.me/573016748224");
    expect(href).toContain('Vi en el catálogo "Ramo de rosas amarillas" (desde $85.000) y quiero pedirlo.');
    await expect(page.getByRole("button", { name: "Confirmar pedido" })).toHaveCount(0); // modo catálogo

    // Vista previa al compartir el enlace (WhatsApp, Instagram)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/productos\/ramo-amarillo\.webp$/);
    await evidencia(page, "04-ficha-producto-escritorio");
  });

  test("producto inexistente muestra página amable", async ({ page }) => {
    const respuesta = await page.goto("/producto/no-existe");
    expect(respuesta?.status()).toBe(404);
    await expect(page.getByText("Ups, no encontramos ese detalle")).toBeVisible();
  });
});

test.describe("catálogo en celular", () => {
  test.use({ viewport: CELULAR, isMobile: true, hasTouch: true });

  test("catálogo sin desbordes", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("producto").first()).toBeVisible();
    await sinDesbordeHorizontal(page);
    await evidencia(page, "03-catalogo-celular", false);
  });

  test("ficha del producto sin desbordes", async ({ page }) => {
    await page.goto("/producto/cuadro-corazon-qr");
    await expect(page.getByTestId("pedir-whatsapp")).toBeVisible();
    await sinDesbordeHorizontal(page);
    await evidencia(page, "05-ficha-producto-celular");
  });
});
