# Evidencias de pruebas · 28/12/2026

## 1. Pruebas automáticas (`node --test "tests/*.test.js"`)

| Archivo | Resultado |
|---|---|
| `01a-pruebas-primera-corrida-falla.txt` | 12/13. Falló una prueba: esperaba 6 errores con el formulario vacío y son 7 campos obligatorios. El error estaba en la prueba, no en la tienda. Se corrigió la prueba. |
| `01b-pruebas-automaticas-ok.txt` | **13/13 pasan.** |

Qué cubren: formato de pesos, fecha local de Bogotá, validación del pedido (celular, fecha pasada, campos vacíos, cantidad), código consecutivo `KM-0001`, cálculo del total, cambio de estado, resumen de ventas (no cuenta cancelados), datos dañados, catálogo (ids, precios, fotos) y enlace de WhatsApp.

## 2. Capturas de pantalla (`node tests/capturas.js`)

| Archivo | Qué muestra |
|---|---|
| `02-tienda-escritorio.png` | Tienda en computador: portada, filtros y catálogo |
| `03-tienda-celular.png` | Tienda en celular (390 px) |
| `04-panel-ingreso.png` | Ingreso al panel con PIN |
| `05-panel-pedidos-demo.png` | Panel con 8 pedidos de ejemplo: indicadores, tabla, estados y ranking |
| `06-panel-celular-demo.png` | Panel en celular |
| `07-logo-propuesta.png` | Logo actual frente a la propuesta juvenil, avatares y paleta |

## 3. Prueba manual en navegador (localhost:5500)

| Paso | Resultado |
|---|---|
| Enviar el formulario vacío | ✔ Muestra 4 errores (nombre, celular, localidad, dirección) y no guarda |
| Pedir 2 "Ramo de rosas amarillas" | ✔ El total cambia a $170.000 y se crea `KM-0001` |
| Nombre con HTML `<b>` | ✔ Se muestra como texto, no se ejecuta |
| Entrar al panel con PIN 0000 | ✔ Bloqueado, muestra "PIN incorrecto" |
| Entrar con PIN 1234 | ✔ Aparece el pedido hecho en la tienda |
| Marcar el pedido como Entregado | ✔ "Ventas entregadas" pasa a $170.000 |
| Tienda en celular 375 px | ✔ Sin desbordes horizontales |
