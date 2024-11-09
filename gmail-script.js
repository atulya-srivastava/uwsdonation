// Unnati Donation Sync - Google Apps Script
//
// configure setup

function configure() {
  const props = PropertiesService.getScriptProperties();
  props.setProperties({
    BACKEND_URL: "http://<domain>/api/sms",
    API_KEY:     "secret key"
  });
  Logger.log("Config saved to Script Properties.");
}

// Finds unread bank credit emails, forwards them to backend, marks them read.
function syncBankEmails() {
  const props = PropertiesService.getScriptProperties();
  const BACKEND_URL = props.getProperty("BACKEND_URL");
  const API_KEY     = props.getProperty("API_KEY");

  if (!BACKEND_URL || !API_KEY) {
    Logger.log("Missing config. Please run the configure() function first.");
    return;
  }

  const threads = GmailApp.search('is:unread ("credited" OR "transfer from") newer_than:2d');

  for (const thread of threads) {
    for (const msg of thread.getMessages()) {
      if (!msg.isUnread()) continue;

      const sent = sendToBackend(msg.getPlainBody(), BACKEND_URL, API_KEY);

      if (sent) msg.markRead();
    }
  }
}

function sendToBackend(text, url, key) {
  try {
    const res = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      headers: { "x-api-key": key },
      payload: JSON.stringify({ text }),
      muteHttpExceptions: true
    });

    const data = JSON.parse(res.getContentText());
    if (data.ok) Logger.log(`Recorded: ${data.name} - ₹${data.amount}`);
    else         Logger.log(`Skipped: ${res.getContentText()}`);

    return data.ok;
  } catch (err) {
    Logger.log(`Error: ${err.message}`);
    return false;
  }
}
