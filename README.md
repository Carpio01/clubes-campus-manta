# Clubes Campus
Demo de Builder Day Manta. Encuentra actividades de clubes universitarios, confirma una asistencia de ejemplo y canjea los puntos por un cupón simulado.

## Prueba rápida
1. Abre la demo y elige **Probar asistencia** en «Arma tu primer robot».
2. Introduce el código que aparece en el formulario. El saldo sube a 40 puntos.
3. En **Recompensas**, canjea un premio. Puedes consultar el cupón en **Mis canjes**.

## Datos y alcance
Supabase Database sirve los catálogos de actividades y recompensas a través de la Data API. Se consulta desde el navegador con una clave publicable y permisos de solo lectura; la migración configura RLS y carga datos ficticios. No se necesita una cuenta para probar. La validación de asistencia, el saldo y los cupones son parte de una simulación y se conservan solo en ese navegador. No hay acuerdos comerciales ni premios reales. Para producción se requeriría autenticación y verificación en el servidor.

## Configuración
Aplica la migración de `supabase/migrations/` a un proyecto de Supabase. En `config.js` establece la URL pública del proyecto y su clave publicable (nunca uses una clave secreta). Sirve la carpeta por HTTP. Para publicar, impórtala en Vercel como sitio estático, sin comando de compilación. Las reglas de los puntos se pueden probar con `node --test tests/logic.test.js`.
