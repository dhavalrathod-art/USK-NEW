// node img/sign-in/build-qr.js https://<live-site>  -> writes img/sign-in/qr-app.svg (QR of <site>/app.html)
const QR = require(process.env.QR_LIB || "qrcode"), fs = require("fs"), path = require("path");
const base = (process.argv[2] || "https://usk-new.vercel.app").replace(/\/$/, "");
QR.toString(base + "/app.html", { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#000000", light: "#FFFFFF" } })
  .then(svg => { fs.writeFileSync(path.join(__dirname, "qr-app.svg"), svg); console.log("ok", base + "/app.html"); });
