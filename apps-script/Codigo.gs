/**
 * ARCO CONSULTORES - Receptor de la encuesta "Uso de la IA".
 *
 * Este código NO va en la página: va en Google Apps Script, pegado
 * dentro de la hoja de cálculo donde quiere recibir las respuestas.
 * Los pasos exactos están en el README.md del proyecto.
 *
 * Crea la fila de encabezados automáticamente la primera vez y
 * agrega columnas nuevas si en el futuro se añaden preguntas.
 */

var NOMBRE_HOJA = 'Respuestas';

function doPost(e) {
  var candado = LockService.getScriptLock();
  candado.waitLock(30000); // evita que dos respuestas simultáneas se pisen

  try {
    var datos = JSON.parse(e.postData.contents);
    var hoja = obtenerHoja();
    var encabezados = obtenerEncabezados(hoja, datos);

    var fila = encabezados.map(function (clave) {
      return datos[clave] !== undefined ? datos[clave] : '';
    });
    hoja.appendRow(fila);

    return respuesta({ ok: true });
  } catch (error) {
    return respuesta({ ok: false, error: String(error) });
  } finally {
    candado.releaseLock();
  }
}

/** Permite abrir la URL /exec en el navegador para comprobar que está publicada. */
function doGet() {
  return respuesta({ ok: true, mensaje: 'El receptor de la encuesta está funcionando.' });
}

function obtenerHoja() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var hoja = libro.getSheetByName(NOMBRE_HOJA);
  if (!hoja) hoja = libro.insertSheet(NOMBRE_HOJA);
  return hoja;
}

function obtenerEncabezados(hoja, datos) {
  var claves = Object.keys(datos);

  if (hoja.getLastRow() === 0) {
    hoja.appendRow(claves);
    hoja.getRange(1, 1, 1, claves.length)
        .setFontWeight('bold')
        .setBackground('#0E3B2E')
        .setFontColor('#FFFFFF');
    hoja.setFrozenRows(1);
    return claves;
  }

  var encabezados = hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0];

  // Si llega una pregunta nueva, se agrega como columna al final.
  claves.forEach(function (clave) {
    if (encabezados.indexOf(clave) === -1) {
      encabezados.push(clave);
      hoja.getRange(1, encabezados.length)
          .setValue(clave)
          .setFontWeight('bold')
          .setBackground('#0E3B2E')
          .setFontColor('#FFFFFF');
    }
  });

  return encabezados;
}

function respuesta(objeto) {
  return ContentService
    .createTextOutput(JSON.stringify(objeto))
    .setMimeType(ContentService.MimeType.JSON);
}
