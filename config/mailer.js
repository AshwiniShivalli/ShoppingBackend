const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "ashwinishivallii@gmail.com",
    pass: "mwpn umfo vmtg hvje"
  }
});

module.exports = transporter;