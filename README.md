# Clubes Campus
Demo de Builder Day Manta. Encuentra actividades de clubes universitarios, confirma una asistencia de ejemplo y canjea los puntos por un cupón simulado.

## Prueba rápida
1. Guarda una actividad y consulta el filtro **Guardadas**.
2. Elige una actividad virtual o presencial. En **Probar asistencia**, sigue el enlace al **Panel del club** y genera un código (10 minutos).
3. Copia el código, pulsa **Volver como estudiante** y confírmalo para sumar puntos. No se puede acreditar la misma actividad dos veces.
4. Canjea un premio. Desde **Mis canjes**, pulsa **Probar en tienda** y valida el cupón. Si repites la validación, el panel lo rechaza.

La modalidad virtual usa el mismo flujo: el club comparte el código al terminar la videollamada. La demo no aloja ni enlaza reuniones reales.

## Datos y alcance
Supabase Database sirve los catálogos de actividades y recompensas a través de la Data API. Se consulta desde el navegador con una clave publicable y permisos de solo lectura; la migración configura RLS y carga datos ficticios. No se necesita una cuenta para probar. Las actividades guardadas, los códigos, el saldo, los cupones y los roles del club y la tienda se simulan y solo se conservan en ese navegador. No hay acuerdos comerciales ni premios reales. Para producción se requeriría autenticación y verificación en el servidor.

## Configuración
Aplica la migración de `supabase/migrations/` a un proyecto de Supabase. En `config.js` establece la URL pública del proyecto y su clave publicable (nunca uses una clave secreta). Sirve la carpeta por HTTP. Para publicar, impórtala en Vercel como sitio estático, sin comando de compilación. Las reglas de los puntos se pueden probar con `node --test tests/logic.test.js`.
