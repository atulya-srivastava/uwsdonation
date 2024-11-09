export function maskAmount(amount) {
  const num = Math.floor(parseFloat(String(amount).replace(/[^0-9.]/g, '')));
  if (isNaN(num) || num <= 0) return 'XX';
  const str = num.toString();
  return str.length <= 1 ? str : str[0] + 'X'.repeat(str.length - 1);
}

export function formatName(name) {
  if (!name) return 'Well-wisher';
  const cleaned = String(name)
    .replace(/[<>"/\\{}[\];]/g, '')
    .replace(/^(mr|mrs|ms|dr)\.?\s+/i, '')
    .replace(/\s+(via|on|ref|upi|axl|okaxis|okhdfcbank|axis|paytm|sbi).*$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
  if (!cleaned) return 'Well-wisher';
  return cleaned.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

// parse text to extract name, amount, and transc refId
export function parseTransaction(raw) {
  if (!raw) return null;

  const text = typeof raw === 'object'
    ? (raw.body || raw.text || raw.message || raw.content || raw.subject || JSON.stringify(raw))
    : String(raw);

  // extract amount
  const amtMatch = text.match(/(?:INR|Rs\.?|₹|credited\s+(?:with|for|by)?|received)\s*([0-9,]+(?:\.[0-9]+)?)/i)
                || text.match(/([0-9,]+(?:\.[0-9]+)?)\s*(?:INR|Rs\.?|₹)/i);
  const amount = amtMatch ? parseFloat(amtMatch[1].replace(/,/g, '')) : null;

  let name = null;
  let txnId = raw?.txnId || raw?.messageId || raw?.id || null;

  const upi = text.match(/UPI\/([A-Za-z0-9_-]+)\/([A-Za-z\s.-]{2,40})\//i);
  if (upi) {
    if (!txnId) txnId = upi[1];
    name = upi[2];
  }

  if (!name) {
    const from = text.match(/(?:from|transfer\s+from|received\s+from)\s+([A-Za-z\s.-]{2,40}?)(?:\s+(?:via|on|ref|upi|a\/c|to|[0-9])|[.,\n]|$)/i);
    if (from) name = from[1];
  }

  if (!name) {
    const by = text.match(/by\s+([A-Za-z\s.-]{2,40}?)(?:\s+(?:on|ref|upi|a\/c|[0-9])|[.,\n]|$)/i);
    if (by && !/upi|imps|neft|rtgs|cheque|cash|transfer/i.test(by[1])) name = by[1];
  }

  if (!txnId) {
    const refMatch = text.match(/(?:ref(?:\s+no)?|utr|rrn|txn\s*(?:id|no)?)[:.\s/]+([A-Za-z0-9]{6,25})/i);
    if (refMatch) txnId = refMatch[1];
  }

  return {
    name: formatName(name),
    amount,
    maskedAmount: maskAmount(amount),
    txnId: txnId ? String(txnId).trim() : null
  };
}
