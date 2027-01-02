import { expect, test } from "@playwright/test";
import { CELULAR, evidencia, sinDesbordeHorizontal } from "./utilidades";

test.describe("POS del vendedor", () => {
  test("no se indexa en buscadores", async ({ page }) => {
    await page.goto("/pos");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  });

  test("el formulario de ingreso no llega en el HTML del servidor (el PIN no puede terminar en la URL)", async ({ request }) => {
    const html = await (await request.get("/pos")).text();
    expect(html).toContain("Cargando…");
    expect(html).not.toContain('name="clave"');
  });

  test("menú del POS entre Pedidos, Productos y Mensajes", async ({ page }) => {
    await page.goto("/pos?demo=1");
    const menu = page.getByRole("navigation", { name: "Secciones del POS" });
    await expect(menu.getByRole("link", { name: "Pedidos" })).toHaveAttribute("aria-current", "page");
    await menu.getByRole("link", { name: "Productos" }).click();
    await expect(page).toHaveURL(/\/pos\/productos$/);
    await expect(page.getByRole("heading", { name: "Productos" })).toBeVisible();
    await menu.getByRole("link", { name: "Mensajes" }).click();
    await expect(page).toHaveURL(/\/pos\/mensajes$/);
    await expect(page.getByRole("heading", { name: "Mensajes" })).toBeVisible();
  });

  test("PIN incorrecto bloquea y el correcto entra", async ({ page }) => {
    await page.goto("/pos");
    await evidencia(page, "06-pos-ingreso", false);
    await page.getByLabel("PIN").fill("0000");
    await page.getByRole("button", { name: "Entrar" }).click();
    // Next.js agrega su propio role="alert" (anunciador de rutas), por eso se filtra por texto
    await expect(page.getByRole("alert").filter({ hasText: "PIN incorrecto" })).toBeVisible();

    await page.getByLabel("PIN").fill("1234");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByRole("heading", { name: "Resumen del negocio" })).toBeVisible();
    await expect(page.getByText("Aún no hay pedidos")).toBeVisible();
  });

  test("pedidos de ejemplo, cambio de estado y ventas", async ({ page }) => {
    await page.goto("/pos");
    await page.getByLabel("PIN").fill("1234");
    await page.getByRole("button", { name: "Entrar" }).click();
    await page.getByRole("button", { name: "Cargar ejemplos" }).click();

    await expect(page.getByTestId("fila-pedido")).toHaveCount(8);
    const kpis = page.getByTestId("kpis");
    await expect(kpis).toContainText("Ventas entregadas$365.000");
    await expect(kpis).toContainText("Por entregar$310.000");

    // Entregar el pedido listo (KM-0003, $120.000) mueve el dinero de "por entregar" a "ventas"
    await page.getByLabel("Estado de KM-0003").selectOption("entregado");
    await expect(kpis).toContainText("Ventas entregadas$485.000");
    await expect(kpis).toContainText("Por entregar$190.000");

    await page.getByLabel("Filtrar por estado").selectOption("nuevo");
    await expect(page.getByTestId("fila-pedido")).toHaveCount(2);

    // Los pedidos siguen ahí al recargar
    await page.reload();
    await expect(page.getByTestId("fila-pedido")).toHaveCount(8);
  });

  test("descarga los pedidos en CSV", async ({ page }) => {
    await page.goto("/pos?demo=1");
    await expect(page.getByTestId("fila-pedido")).toHaveCount(8);
    const descarga = page.waitForEvent("download");
    await page.getByRole("button", { name: "Descargar CSV" }).click();
    expect((await descarga).suggestedFilename()).toMatch(/^pedidos-\d{4}-\d{2}-\d{2}\.csv$/);
  });

  test("vista con datos de ejemplo", async ({ page }) => {
    await page.goto("/pos?demo=1");
    await expect(page.getByTestId("fila-pedido")).toHaveCount(8);
    await evidencia(page, "07-pos-pedidos-escritorio");
  });

  test.describe("en celular", () => {
    test.use({ viewport: CELULAR, isMobile: true, hasTouch: true });

    test("el POS cabe en la pantalla (la tabla se desplaza dentro de su caja)", async ({ page }) => {
      await page.goto("/pos?demo=1");
      await expect(page.getByTestId("fila-pedido")).toHaveCount(8);
      await sinDesbordeHorizontal(page);
      await evidencia(page, "08-pos-celular", false);
    });
  });
});
