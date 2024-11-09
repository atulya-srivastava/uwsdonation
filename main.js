function showThankYouMessage() {
  const message = document.getElementById('thankYouMessage');
  message.style.display = 'block';
}

let inpv = "499";

function redirect(){
  if(parseInt(inpv)>0)
    {
      window.location.href = `upi://pay?pa=6387811379-2@axl&pn=Unnati%20Welfare%20Society&am=${inpv}&cu=INR`;
      console.log("hi there")

      showThankYouMessage()
  }}

function generateqr(){
  document.getElementById('qrcode').innerHTML='';
  if(parseInt(inpv)>0)
    {
    document.getElementById('msg').innerHTML='Please scan the QR Code below';
    const qrcode = new QRCode("qrcode", {
    text: `upi://pay?pa=6387811379-2@axl&pn=Unnati%20Welfare%20Society&am=${inpv}&cu=INR`,
    width: 200,
    height: 200,
    colorDark : "#000000",
    colorLight : "#ffffff",
    correctLevel : QRCode.CorrectLevel.H
    });
document.getElementById('desktopbtn').setAttribute('disabled',true);
showThankYouMessage();
}}

const inpInput = document.getElementById("inp");


    inpInput.addEventListener("change", () => {

      inpv = inpInput.value;
      console.log(inpv);
      if(parseInt(inpv)<1)
      {
        alert("Amount must be greater than 0");
        return;
      }
      document.getElementById('desktopbtn').removeAttribute('disabled');
    });

// Fetch and display recent donations
async function loadDonations() {
  try {
    const res = await fetch('/api/donations');
    if (!res.ok) return;
    const donations = await res.json();
    const list = document.getElementById('donationsList');
    if (!list) return;

    if (!donations || donations.length === 0) {
      list.innerHTML = '<div style="color: #888; font-size: 13px; text-align: center;">No recent donations yet</div>';
      return;
    }

    list.innerHTML = donations.map(d => {
      const safeName = String(d.name || 'Well-wisher').replace(/[<>&"]/g, '');
      const safeAmount = String(d.maskedAmount || 'XX').replace(/[<>&"]/g, '');
      const safeDate = String(d.date || '').replace(/[<>&"]/g, '');
      return `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; background: #fdfaf6; border: 1px solid #f0e6dc; border-radius: 6px; font-size: 13px;">
          <div style="text-align: left;">
            <div style="color: #333; font-weight: 500;">${safeName}</div>
            ${safeDate ? `<div style="color: #888; font-size: 11px;">${safeDate}</div>` : ''}
          </div>
          <span style="color: #222; font-weight: 600; font-size: 14px;">₹${safeAmount}</span>
        </div>
      `;
    }).join('');
  } catch (err) {
    // Fail silently in case backend is starting or offline
    console.debug('Unable to reach backend:', err);
  }
}

loadDonations();
setInterval(loadDonations, 5000);



