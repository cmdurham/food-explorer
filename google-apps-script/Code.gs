/**
 * My Food Explorer — Google Sheet backend.
 *
 * Paste this into Extensions > Apps Script of your Google Sheet, then
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * The resulting ".../exec" URL goes into the app's grown-ups settings.
 *
 * Treat that URL like a password: anyone who has it can read and add entries.
 */

const SHEET_NAME = 'Entries';
const HEADERS = ['ID', 'Saved at', 'Date', 'Food', 'Colors', 'Look', 'Touch', 'Smell',
                 'Texture', 'Taste', 'How hard', 'Something I noticed', 'Device'];
const LIST_FIELDS = ['colors', 'look', 'touch', 'smell', 'texture', 'taste'];
const SEP = ', ';

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME, 0);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#e7f2ea');
    sh.setFrozenRows(1);
    sh.getRange(2, 1, sh.getMaxRows() - 1, HEADERS.length).setNumberFormat('@'); // plain text
    sh.setColumnWidths(4, 9, 170);
    sh.hideColumns(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Keep typed text from ever being treated as a spreadsheet formula.
function clean_(v) {
  const s = String(v == null ? '' : v).slice(0, 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function doGet(e) {
  try {
    const action = (e.parameter && e.parameter.action) || 'ping';
    if (action === 'ping') return json_({ ok: true });
    if (action === 'list') {
      const sh = getSheet_();
      const n = sh.getLastRow() - 1;
      const rows = n > 0 ? sh.getRange(2, 1, n, HEADERS.length).getDisplayValues() : [];
      const split = s => (s ? s.split(SEP).map(x => x.trim()).filter(String) : []);
      const entries = rows.filter(r => r[0] && r[3]).map(r => ({
        id: r[0], savedAt: r[1], date: r[2], food: r[3],
        colors: split(r[4]), look: split(r[5]), touch: split(r[6]), smell: split(r[7]),
        texture: split(r[8]), taste: split(r[9]), hard: r[10], noticed: r[11], device: r[12],
      }));
      return json_({ ok: true, entries: entries });
    }
    return json_({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const body = JSON.parse(e.postData.contents);
    if (body.action !== 'add' || !body.entry || !body.entry.id || !body.entry.food) {
      return json_({ ok: false, error: 'Bad request' });
    }
    const en = body.entry;
    const sh = getSheet_();
    const n = sh.getLastRow() - 1;
    if (n > 0) { // the app retries when offline, so skip anything already saved
      const ids = sh.getRange(2, 1, n, 1).getDisplayValues();
      for (let i = 0; i < ids.length; i++) if (ids[i][0] === String(en.id)) return json_({ ok: true, duplicate: true });
    }
    const list = k => clean_((Array.isArray(en[k]) ? en[k] : []).map(x => String(x).replace(/,/g, ' ')).join(SEP));
    sh.appendRow([
      clean_(en.id), clean_(en.savedAt), clean_(en.date), clean_(en.food),
      list('colors'), list('look'), list('touch'), list('smell'), list('texture'), list('taste'),
      clean_(en.hard), clean_(en.noticed), clean_(en.device),
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}
