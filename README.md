# My Food Explorer

A kid-friendly, tap-through version of the "My Food Explorer" five-senses worksheet.
Works on iPad, phone, and computer. Entries are saved to a Google Sheet and shown
back in the in-app food journal.

Live: https://cmdurham.com/food-explorer/

## Connect the Google Sheet (one time, about 5 minutes)

1. Create a new Google Sheet (https://sheets.new) and name it anything.
2. In the sheet: **Extensions → Apps Script**. Delete the sample code, paste in
   everything from [`google-apps-script/Code.gs`](google-apps-script/Code.gs), and save.
3. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Deploy, approve the permission prompt, and copy the **Web app URL** (ends in `/exec`).
4. Open the app, tap ⚙️, answer the grown-up question, paste the URL, and tap **Save & test**.
5. For each other device: in ⚙️ tap **Copy setup link for another device**, send it to
   yourself, and open it once on that device.

The `/exec` URL is stored only on each device, not in this repository. Treat it like a
password: anyone who has it can read and add entries. To revoke it, delete the
deployment in Apps Script (Deploy → Manage deployments) and create a new one.

## How it behaves

- Without a connection, entries are kept on the device only.
- If the internet is down, entries wait on the device and are sent the next time the app opens.
- The journal shows whatever is in the sheet, so deleting a row in the sheet removes it from the journal.
- "Add to Home Screen" on iPad/iPhone gives it its own icon and a full-screen view.

No build step: the whole app is `index.html`.
