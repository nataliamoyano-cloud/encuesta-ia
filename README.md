# Encuesta "Uso de la IA" — ARCO Consultores

Página web gratuita para publicar la encuesta y recibir las respuestas en una hoja de cálculo de Google. No requiere pagar hosting, dominio ni plataforma de encuestas.

## Qué hay en la carpeta

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página: portada, explicación y encuesta. |
| `assets/preguntas.js` | **Las preguntas.** Es el único archivo que hay que tocar para cambiar textos u opciones. |
| `assets/app.js` | La lógica (avance, validaciones, envío). Aquí se pega la URL de Google. |
| `assets/styles.css` | Los colores y el diseño, con los tokens del manual de marca. |
| `assets/arco-logo-blanco.png` · `assets/arco-logo-verde.png` | Los logos oficiales de ARCO. |
| `apps-script/Codigo.gs` | El código que va **dentro de Google Sheets**, no en la página. |

Para verla en el computador basta con abrir `index.html` con doble clic. Mientras no se configure Google, la encuesta funciona en **modo prueba**: no guarda nada y muestra las respuestas en la consola del navegador (tecla F12).

---

## Paso 1 · Recibir las respuestas en Google Sheets

1. Entrar a [sheets.new](https://sheets.new) y crear una hoja de cálculo nueva. Nombrarla, por ejemplo, *Encuesta Uso de la IA — Respuestas*.
2. En el menú: **Extensiones → Apps Script**.
3. Borrar el código de ejemplo que aparece y pegar todo el contenido de `apps-script/Codigo.gs`.
4. Guardar (ícono del disquete).
5. Botón azul **Implementar → Nueva implementación**.
   - En el engranaje, elegir tipo **Aplicación web**.
   - *Ejecutar como*: **Yo** (su cuenta).
   - *Quién tiene acceso*: **Cualquier usuario**. ← es indispensable, si no, nadie podrá responder.
   - **Implementar** y autorizar los permisos que pida Google (aparecerá un aviso de "app no verificada": *Configuración avanzada → Ir a…*; es su propio script).
6. Copiar la **URL de la aplicación web**. Termina en `/exec`.
7. Abrir `assets/app.js` y pegarla en la primera línea útil:

   ```js
   const URL_APPS_SCRIPT = 'https://script.google.com/macros/s/XXXXXXXX/exec';
   ```

Para comprobar que quedó bien, abrir esa URL en el navegador: debe responder `{"ok":true,...}`.

La hoja `Respuestas` se crea sola con la primera respuesta, con una columna por pregunta.

> Si más adelante modifica `Codigo.gs`, hay que volver a **Implementar → Administrar implementaciones → editar (lápiz) → Versión: nueva → Implementar**. Si crea una implementación nueva, la URL cambia y hay que actualizarla en `app.js`.

## Paso 2 · Publicar la página gratis en GitHub Pages

Es el mismo sistema que usa la landing actual de ARCO (`arco-consultores.github.io`).

1. Entrar a [github.com](https://github.com) con la cuenta de ARCO → **New repository**.
2. Nombre: por ejemplo `encuesta-ia`. Marcar **Public**. Crear.
3. En el repositorio: **Add file → Upload files** y arrastrar `index.html`, la carpeta `assets` y el `README.md`. **Commit changes**.
4. Ir a **Settings → Pages**.
   - *Source*: **Deploy from a branch**.
   - *Branch*: `main` y carpeta `/ (root)`. **Save**.
5. Esperar uno o dos minutos y recargar. GitHub muestra la dirección pública:
   `https://<usuario>.github.io/encuesta-ia/`

Esa es la URL que se comparte por correo o LinkedIn. Para medir de dónde llega la gente se pueden añadir parámetros, igual que en la campaña actual:

```
https://<usuario>.github.io/encuesta-ia/?utm_source=linkedin&utm_campaign=encuesta-ia
```

El origen y la campaña quedan registrados en las columnas `origen` y `campana` de la hoja.

## Paso 3 · Probar antes de difundir

Responder la encuesta una vez de principio a fin desde el celular y verificar que la fila aparece en Google Sheets. Después se puede borrar esa fila de prueba.

---

## Cómo editar la encuesta

Todo está en `assets/preguntas.js`, con comentarios en español. Cada pregunta es un bloque como este:

```js
{
  id: 'sector',              // nombre de la columna en Sheets: no repetir
  numero: '05',              // lo que ve el encuestado
  bloque: 'Su organización', // título pequeño encima
  texto: '¿A qué sector pertenece su organización?',
  ayuda: 'Selección única.',
  tipo: 'unica',             // 'texto' | 'unica' | 'multiple'
  obligatoria: true,
  opciones: [ 'Salud', 'Educación', { texto: 'Otro', otro: true } ]
}
```

- `maximo: 3` limita cuántas opciones se pueden marcar en las preguntas de tipo `multiple`.
- `{ texto: 'Otra', otro: true }` habilita el campo abierto "¿cuál?", que se guarda en una columna aparte (`sector_otro`, por ejemplo).
- `mostrarSi` hace que una pregunta aparezca solo en ciertos casos. Así está resuelta la pregunta 07: se muestra en presente a quienes ya usan IA y en condicional a quienes no.

## La marca

El diseño no es genérico: sale del **Manual de Identidad Corporativa de ARCO**, tomado de los tokens que ya están documentados en `Desktop/ARCOLAB/design_handoff_arco_lab/design-system/tokens/`.

- **Colores**, con los valores exactos del manual: Verde ARCO `#8CC63F` (principal) y azul `#006699`, amarillo `#EFC545` y morado `#6D3C7D` como secundarios. Los cuatro aparecen en los pasos de la página de introducción, igual que los capítulos de las presentaciones de ARCO.
- **Texto**: negro al 70 %, nunca negro puro, como exige el manual.
- **Tipografía**: Malgun Gothic, la tipografía principal de la marca, con respaldo a la fuente del sistema en equipos que no la tengan (Mac y algunos celulares).
- **Logos**: el logo oficial en blanco sobre el verde oscuro de la portada y del pie; el logo verde como ícono de la pestaña del navegador.
- **Radios, sombras y espaciados**: los mismos valores del design system de ARCO LAB.

Una sola salvedad: el design system propone texto blanco sobre el verde de marca, pero esa combinación tiene un contraste de 1,9:1, por debajo del mínimo legible. En los botones y las opciones seleccionadas se usa el negro al 75 % del manual, que llega a 7:1. Está anotado en el CSS.

Todos esos valores están al inicio de `assets/styles.css`: cambiando ahí un color, cambia toda la página.

## Decisiones que conviene revisar

Tres puntos que el documento original no definía y que quedaron resueltos así:

1. **Si alguien responde "No autorizo"** el tratamiento de datos, la encuesta no le pide nombre, correo, empresa ni cargo, y sus respuestas quedan anónimas. Para pedir los datos en todos los casos, cambie `OMITIR_DATOS_SIN_AUTORIZACION` a `false` en `preguntas.js`.
2. **La pregunta 07 en presente** se muestra a quienes respondieron alguna de las tres opciones "Sí…" y también a quienes están *en etapa de evaluación o prueba*. La versión condicional ("si su organización permitiera…") se muestra a quienes respondieron *No se permite* o *No tengo conocimiento*. La lista está en `P06_USA_IA`, dentro de `preguntas.js`.
3. **La Política de Tratamiento de Datos** se menciona en el texto pero no está enlazada. Si existe publicada, conviene enlazarla en la primera pregunta.
