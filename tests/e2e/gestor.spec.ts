import { expect, test, type Page } from "@playwright/test";
import { CELULAR, evidencia, sinDesbordeHorizontal } from "./utilidades";

// Modo demostración: el gestor guarda en el navegador (scripts/pruebas-navegador.mjs compila sin Supabase)
async function abrirGestor(page: Page) {
  await page.goto("/pos/productos?demo=1");
  await expect(page.getByTestId("fila-producto")).toHaveCount(20);
}

const fila = (page: Page, nombre: string) => page.getByTestId("fila-producto").filter({ hasText: nombre });

test.describe("gestor de productos", () => {
  test("lista los productos y avisa del modo demostración", async ({ page }) => {
    await abrirGestor(page);
    await expect(page.getByText("Modo demostración")).toBeVisible();
    await expect(page.getByTestId("conteo-productos")).toHaveText("20 de 20");
    await page.getByLabel("Buscar producto").fill("boda");
    await expect(page.getByTestId("fila-producto")).toHaveCount(1);
    await evidencia(page, "11-gestor-productos", false);
  });

  test("no guarda un producto incompleto", async ({ page }) => {
    await abrirGestor(page);
    await page.getByRole("button", { name: "+ Nuevo producto" }).click();
    await page.getByLabel("Nombre", { exact: true }).fill("Ab");
    await page.getByRole("button", { name: "Crear producto" }).click();
    const errores = page.getByRole("alert").filter({ hasText: "nombre" }); // Next agrega su propio role="alert"
    await expect(errores).toContainText("El nombre debe tener");
    await expect(errores).toContainText("Elige una categoría");
    await expect(errores).toContainText("Sube una foto");
    await expect(page.getByTestId("fila-producto")).toHaveCount(20);
  });

  test("crear con foto y descuento, editar, ocultar y eliminar", async ({ page }) => {
    await abrirGestor(page);

    // Crear
    await page.getByRole("button", { name: "+ Nuevo producto" }).click();
    await page.getByLabel("Nombre", { exact: true }).fill("Ramo de girasoles");
    await page.getByLabel("Categoría").selectOption("ramos");
    await page.getByLabel("Precio (COP)").fill("75000");
    await page.getByLabel("Descuento (%)").fill("10");
    await page.getByLabel("Descripción").fill("Girasoles eternos con luces cálidas.");
    await page.getByLabel("Ocasiones (separadas por coma)").fill("amistad, cumpleaños");
    await page.getByLabel("Foto del producto").setInputFiles("public/productos/ramo-amarillo.webp");
    await expect(page.getByAltText("Vista previa de la foto")).toBeVisible();
    await expect(page.getByTestId("vista-precio")).toContainText("$67.500");
    await evidencia(page, "12-gestor-nuevo-producto", false);
    await page.getByRole("button", { name: "Crear producto" }).click();

    await expect(page.getByRole("status")).toContainText("“Ramo de girasoles” creado");
    await expect(page.getByTestId("fila-producto")).toHaveCount(21);
    await expect(fila(page, "Ramo de girasoles")).toContainText("-10%");
    await expect(fila(page, "Ramo de girasoles")).toContainText("$67.500");

    // Editar precio y quitar el descuento
    await page.getByRole("button", { name: "Editar Ramo de girasoles" }).click();
    await page.getByLabel("Precio (COP)").fill("80000");
    await page.getByLabel("Descuento (%)").fill("0");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByRole("status")).toContainText("guardado");
    await expect(fila(page, "Ramo de girasoles")).toContainText("$80.000");
    await expect(fila(page, "Ramo de girasoles")).not.toContainText("-10%");

    // Ocultar y volver a mostrar
    await fila(page, "Ramo de girasoles").getByRole("button", { name: "Ocultar" }).click();
    await expect(fila(page, "Ramo de girasoles")).toContainText("Oculto");
    await page.getByLabel("Filtrar productos").selectOption("ocultos");
    await expect(page.getByTestId("fila-producto")).toHaveCount(1);
    await fila(page, "Ramo de girasoles").getByRole("button", { name: "Mostrar" }).click();
    await expect(page.getByText("No hay productos con ese filtro.")).toBeVisible();
    await page.getByLabel("Filtrar productos").selectOption("todos");

    // Los cambios siguen al recargar
    await page.reload();
    await expect(page.getByTestId("fila-producto")).toHaveCount(21);

    // Eliminar (con confirmación)
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Eliminar Ramo de girasoles" }).click();
    await expect(page.getByRole("status")).toContainText("eliminado");
    await expect(page.getByTestId("fila-producto")).toHaveCount(20);
  });

  test("cancelar la confirmación no elimina", async ({ page }) => {
    await abrirGestor(page);
    page.once("dialog", (d) => d.dismiss());
    await page.getByRole("button", { name: "Eliminar Ramo de rosas amarillas" }).click();
    await expect(page.getByTestId("fila-producto")).toHaveCount(20);
  });

  test("filtro de productos con descuento", async ({ page }) => {
    await abrirGestor(page);
    await page.getByRole("button", { name: "Editar Cuadro collage de boda" }).click();
    await page.getByLabel("Descuento (%)").fill("25");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByRole("status")).toContainText("guardado");
    await page.getByLabel("Filtrar productos").selectOption("descuento");
    await expect(page.getByTestId("fila-producto")).toHaveCount(1);
    await expect(page.getByTestId("fila-producto")).toContainText("$71.300"); // 95.000 - 25 % = 71.250 -> 71.300
  });

  test("fotos extra para la ficha: agregar varias, quitar y guardar", async ({ page }) => {
    await abrirGestor(page);
    await page.getByRole("button", { name: "Editar Ramo de rosas amarillas" }).click();
    const galeria = page.getByTestId("galeria-formulario");
    await page.getByLabel("Más fotos del producto").setInputFiles(["public/productos/ramo-gato.webp", "public/productos/ramo-elefante.webp"]);
    await expect(galeria.getByRole("img")).toHaveCount(2);
    await page.getByRole("button", { name: "Quitar foto extra 1" }).click();
    await expect(galeria.getByRole("img")).toHaveCount(1);
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByRole("status")).toContainText("guardado");
    await expect(fila(page, "Ramo de rosas amarillas")).toContainText("+1 foto");

    // Siguen al volver a editar
    await page.getByRole("button", { name: "Editar Ramo de rosas amarillas" }).click();
    await expect(page.getByTestId("galeria-formulario").getByRole("img")).toHaveCount(1);
  });

  test.describe("en celular", () => {
    test.use({ viewport: CELULAR, isMobile: true, hasTouch: true });

    test("el gestor cabe en la pantalla", async ({ page }) => {
      await abrirGestor(page);
      await sinDesbordeHorizontal(page);
      await page.getByRole("button", { name: "+ Nuevo producto" }).click();
      await sinDesbordeHorizontal(page);
      await evidencia(page, "13-gestor-celular", false);
    });
  });
});
