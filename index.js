require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const db = require("./config/db");
const bcrypt = require("bcryptjs");
const saltRounds = 10;
const app = express();
const jwt = require("jsonwebtoken");

// Require route modules
const productsRouter = require('./routes/products');
const cartRouter = require('./routes/cart');
const ordersRouter = require('./routes/orders');
const usersRouter = require('./routes/users');
const wishlistRouter = require('./routes/wishlist');

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

//json secret key
const SECRET_KEY = "mysecretkey";

app.get("/", (req, res) => {
  res.send("AI Shopping Assistant Backend Running");
});


//port
const PORT = 5000;


//otp creation
const OtpStore = {};

let transporter;
async function initTransporter() {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  } else {
    // Fallback to Ethereal Testing Email
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user, // generated ethereal user
        pass: testAccount.pass, // generated ethereal password
      },
    });
    console.log("Using Ethereal Email for testing...");
  }
}
initTransporter();

app.post("/api/otp_create", async (req, res) => {
  const { email } = req.body;

  const otp = Math.floor(100000 + Math.random() * 900000); // 6 digit otp generate 
  OtpStore[email] = otp;

  try {
    if (!transporter) await initTransporter();

    const info = await transporter.sendMail({
      from: '"ShopMart Security" <noreply@shopmart.com>',
      to: email,
      subject: "Your OTP for ShopMart Verification",
      text: `Your OTP code is ${otp} . It will expire shortly.`,
      html: `<b>Your OTP verification code is: ${otp}</b><br/>It will expire shortly.`,
    });

    console.log("Message sent to %s: %s", email, info.messageId);
    if (!process.env.EMAIL_USER) {
      console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    }

    res.json({
      success: true,
      message: "otp sent successfully",
    });
  } catch (err) {
    console.error("Error sending email:", err);
    res.json({
      success: false,
      message: "failed to send otp",
    });
  }
});

//otp verify
app.post("/api/verify_otp", (req, res) => {
  const { email, otp } = req.body;
  if (OtpStore[email] == otp) {
    res.json({
      success: true,
      message: "OTP VERIFIED"
    })

    delete OtpStore[email];
  } else {
    res.json({
      success: false,
      message: "INVALID OTP"
    })
  }
})

//Register User
app.post("/api/register_user", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const query = "INSERT INTO users(name,email,password,role) VALUES (?,?,?,'user')";
    db.query(query, [name, email, hashedPassword], (err, result) => {

      if (err) {
        console.log(err);
        return res.json({ success: false, message: "Database error" });
      }

      res.json({
        success: true,
        message: "User Registered Successfully"
      });

    });

  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Server Error" });
  }

});

//Login User
app.post("/api/login_user", (req, res) => {

  const { email, password } = req.body;

  const query = "SELECT * FROM users WHERE email=?";

  db.query(query, [email], async (err, result) => {

    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    if (result.length === 0) {
      return res.json({ success: false, message: "User not found" });
    }

    const user = result[0];

    const passwordcheck = await bcrypt.compare(password, user.password);

    if (!passwordcheck) {
      return res.json({ success: false, message: "Wrong password" });
    }

    try {

      const token = jwt.sign(
        {
          id: user.userid || user.id,
          email: user.email,
          role: user.role
        },
        SECRET_KEY,
        { expiresIn: "1h" }
      );

      res.json({
        success: true,
        token: token,
        role: user.role,
        id: user.userid || user.id
      });

    } catch (error) {
      console.log(error);
      res.json({ success: false, message: "Token error" });
    }

  });

});

// Mount New Routes
app.use('/api/products', productsRouter);
app.use('/api/cart', cartRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/users', usersRouter);
app.use('/api/wishlist', wishlistRouter);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});