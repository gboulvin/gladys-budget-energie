# Budget Energie

Contrato de energía dinámico: el precio del kWh que paga ahora, la franja siguiente y las franjas baratas para sus escenas.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Budget Energie** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Los precios spot del mercado diario vienen del servicio público Energy-Charts: sin cuenta ni clave de API. Introduzca las condiciones de su contrato:

- **Zona de mercado**: Bélgica, Francia, Países Bajos o Alemania / Luxemburgo.
- **Margen del proveedor**, **costes e impuestos** (EUR/kWh, sin IVA) y tipo de **IVA**: el precio es `(spot + margen + costes) x (1 + IVA)`.
- **Umbral de precio bajo** (EUR/kWh, IVA incluido): por debajo, el precio es «bajo».

Use **Probar el servicio de precios** para comprobar la conexión. Los precios se calculan a partir del precio público del mercado: compárelos con su factura. Son estimaciones, no una tarifa oficial de ningún proveedor.

## Uso

Añada el dispositivo **Budget Energie - dynamic contract** desde la pestaña de descubrimiento. Lee los precios cada minuto y publica el precio del kWh, el de la franja siguiente y un estado binario «precio bajo», todos con historial.

## Escenas y paneles

- Disparador **Comienza una franja barata**: el precio baja de su umbral (variable `price`).
- Disparador **Comienza un precio negativo**: el precio es negativo (variable `price`).
- Acción **Actualizar los precios**: vuelve a leer los precios; salidas `price` y `cheap`.
- Widget **Precio de la energía**: precio actual, franjas más barata y más cara de las próximas 24 horas.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-budget-energie/issues).
