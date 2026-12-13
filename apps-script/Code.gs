/**
 * Pickleball Night RSVP -> Google Sheet (download as Excel any time: File > Download > .xlsx)
 *
 * Setup (5 minutes):
 * 1. Create a new Google Sheet, e.g. "Pickleball Night RSVP".
 * 2. Extensions > Apps Script. Delete the sample code and paste this whole file. Save.
 * 3. Deploy > New deployment > type "Web app".
 *      Execute as: Me
 *      Who has access: Anyone
 *    Click Deploy, approve the permissions, and copy the Web app URL (ends with /exec).
 * 4. Paste that URL into ENDPOINT in index.html, then push to GitHub.
 *
 * Updating this code later: Deploy > Manage deployments > pencil icon > Version: "New version" > Deploy.
 * That keeps the same /exec URL. ("New deployment" gives a NEW URL and the page keeps calling the old code.)
 *
 * Lucky numbers: the page proposes the number the person scratched. This script keeps it if it is free,
 * otherwise it assigns a new unused one and sends it back, so no two rows share a number.
 */

const SHEET_NAME = 'RSVP';
const HEADERS = ['Submitted at', 'Name', 'Lucky number', 'Duplicate number?', 'Company', 'Department', 'Attending', 'Schedule vote',
                 'Chicken tenders', 'Supper choice', 'Siopan flavour', 'Drink', 'Own paddle', 'Level'];
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // same as the page: no I or O
const CODE_RE = /^[A-HJ-NP-Z][0-9]{3}$/;

function doPost(e) {
  const lock = LockService.getScriptLock();
  let locked = false;
  try {
    locked = lock.tryLock(20000);
    if (!locked) return json_({ ok: false, error: 'busy' });
    const d = JSON.parse(e.postData.contents);
    const sheet = getSheet_();
    let code = '', note = '';
    if (clean_(d.attending) === 'Yes') {
      const used = usedCodes_(sheet);
      const asked = clean_(d.luckyNumber).toUpperCase();
      if (CODE_RE.test(asked) && !used[asked]) {
        code = asked;
      } else {
        code = freeCode_(used);
        note = asked ? 'Reassigned (was ' + asked + ')' : 'Assigned by sheet';
      }
    }
    sheet.appendRow([
      new Date(),
      clean_(d.name), code, note, clean_(d.company), clean_(d.department), clean_(d.attending), clean_(d.schedule),
      clean_(d.tenders), clean_(d.side), clean_(d.flavour), clean_(d.drink), clean_(d.paddle), clean_(d.level)
    ]);
    SpreadsheetApp.flush();
    return json_({ ok: true, luckyNumber: code });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    if (locked) lock.releaseLock();
  }
}

function usedCodes_(sheet) {
  const used = {};
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 3, sheet.getLastRow() - 1, 1).getValues()
      .forEach(r => { const c = String(r[0]).trim().toUpperCase(); if (c) used[c] = true; });
  }
  return used;
}

function freeCode_(used) {
  for (let i = 0; i < 5000; i++) {
    const c = LETTERS[Math.floor(Math.random() * LETTERS.length)] + String(Math.floor(Math.random() * 1000)).padStart(3, '0');
    if (!used[c]) return c;
  }
  throw new Error('No free lucky numbers left');
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Stops formula injection (a value starting with = + - @ is stored as plain text) and trims length.
function clean_(v) {
  let s = String(v == null ? '' : v).slice(0, 200);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
