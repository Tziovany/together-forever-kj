import { expect, test, type Page } from "@playwright/test";
import { CELULAR, evidencia, sinDesbordeHorizontal } from "./utilidades";

// Modo demostración: los mensajes quedan en el navegador y el POS los lee de ahí.
// WhatsApp no se abre de verdad: se responde una página vacía para no salir a internet.
test.beforeEach(async ({ context }) => {
  await context.route("https://wa.me/**", (ruta) => ruta.fulfill({ body: "WhatsApp" }));
});

// Envía el formulario y devuelve el texto con el que se abrió WhatsApp
async function enviar(page: Page) {
  const ventana = page.waitForEvent("popup");
  await page.locator("#escribenos").getByRole("button", { name: "Enviar por WhatsApp" }).click();
  const url = (await ventana).url();
  expect(url.startsWith("https://wa.me/573016748224?text=")).toBe(true);
  return decodeURIComponent(url.split("text=")[1]);
}

async function escribir(page: Page, nombre = "Laura Gómez") {
  const formulario = page.locator("#escribenos");
  await formulario.getByLabel("Tu nombre").fill(nombre);
  await formulario.getByLabel("Celular").fill("310 111 2233");
  await formulario.getByLabel("¿Qué detalle te interesa?").selectOption({ label: "Ramo de rosas amarillas" });
  await formulario.getByLabel("Tu mensaje").fill("Quiero el ramo con una tarjeta que diga Feliz cumpleaños, para el viernes.");
  return formulario;
}

test.describe("mensajes al vendedor", () => {
  test("el formulario valida, abre WhatsApp con el mensaje y lo guarda en la bandeja del POS", async ({ page }) => {
    await page.goto("/#escribenos");
    const formulario = page.locator("#escribenos");
    await formulario.getByRole("button", { name: "Enviar por WhatsApp" }).click();
    const errores = formulario.getByRole("alert");
    await expect(errores).toContainText("Escribe tu nombre");
    await expect(errores).toContainText("El celular debe tener 10 dígitos");
    await expect(errores).toContainText("Cuéntanos un poco más");

    await page.reload(); // la captura sale sin los errores del intento vacío
    await escribir(page);
    await formulario.scrollIntoViewIfNeeded();
    await evidencia(page, "14-mensaje-formulario", false);
    const texto = await enviar(page);
    expect(texto).toBe(
      "Hola, soy Laura Gómez (cel. 3101112233).\nMe interesa: Ramo de rosas amarillas.\n\n" +
        "Quiero el ramo con una tarjeta que diga Feliz cumpleaños, para el viernes.",
    );
    await expect(formulario.getByRole("status")).toContainText("¡Casi listo, Laura!");
    await expect(formulario.getByRole("status")).toContainText("Solo toca “Enviar” allá");
    await expect(formulario.getByRole("link", { name: "¿No se abrió? Abrir WhatsApp" })).toHaveAttribute("href", /wa\.me\/573016748224/);

    // En el POS
    await page.goto("/pos/mensajes?demo=1");
    const menu = page.getByRole("navigation", { name: "Secciones del POS" });
    await expect(menu.getByTestId("mensajes-sin-leer")).toHaveText("1");
    const tarjeta = page.getByTestId("mensaje");
    await expect(tarjeta).toHaveCount(1);
    await expect(tarjeta).toContainText("Nuevo");
    await expect(tarjeta).toContainText("Laura Gómez");
    await expect(tarjeta).toContainText("3101112233");
    await expect(tarjeta).toContainText("Ramo de rosas amarillas");
    await expect(tarjeta).toContainText("Feliz cumpleaños, para el viernes");
    const respuesta = decodeURIComponent((await tarjeta.getByRole("link", { name: "Responder por WhatsApp" }).getAttribute("href"))!);
    expect(respuesta).toContain("wa.me/573101112233");
    expect(respuesta).toContain("Hola Laura, te escribimos de Together Forever");
    await evidencia(page, "15-pos-mensajes", false);

    // Leído / sin leer
    await tarjeta.getByRole("button", { name: "Marcar como leído" }).click();
    await expect(menu.getByTestId("mensajes-sin-leer")).toHaveCount(0);
    await page.getByLabel(/Solo sin leer/).check();
    await expect(page.getByText("No hay mensajes sin leer.")).toBeVisible();
    await page.getByLabel(/Solo sin leer/).uncheck();

    // Eliminar (con confirmación)
    page.once("dialog", (d) => d.accept());
    await tarjeta.getByRole("button", { name: "Eliminar mensaje de Laura Gómez" }).click();
    await expect(page.getByText("Aún no hay mensajes")).toBeVisible();
  });

  test("el mensaje aparece en el POS abierto sin recargar", async ({ context }) => {
    const pos = await context.newPage();
    await pos.goto("/pos/mensajes?demo=1");
    await expect(pos.getByText("Aún no hay mensajes")).toBeVisible();

    const pagina = await context.newPage();
    await pagina.goto("/#escribenos");
    const formulario = await escribir(pagina, "Camilo Rojas");
    expect(await enviar(pagina)).toContain("Hola, soy Camilo Rojas");
    await expect(formulario.getByRole("status")).toBeVisible();

    await expect(pos.getByTestId("mensaje")).toContainText("Camilo Rojas");
    await expect(pos.getByTestId("mensajes-sin-leer")).toHaveText("1");
  });

  test.describe("en celular", () => {
    test.use({ viewport: CELULAR, isMobile: true, hasTouch: true });

    test("el formulario y la bandeja caben en la pantalla", async ({ page }) => {
      await page.goto("/#escribenos");
      await sinDesbordeHorizontal(page);
      const formulario = await escribir(page);
      await enviar(page);
      await expect(formulario.getByRole("status")).toBeVisible();
      await page.goto("/pos/mensajes?demo=1");
      await expect(page.getByTestId("mensaje")).toHaveCount(1);
      await sinDesbordeHorizontal(page);
    });
  });
});
