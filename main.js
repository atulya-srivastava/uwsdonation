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


