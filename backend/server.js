const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = express();
app.use(express.json());
app.use(cors());

const SECRET = "mysecretkey123";

const users = [
  {
    id: 1,
    name: "Aarav Shah",
    email: "aarav@gmail.com",
    password: bcrypt.hashSync("password123", 10),
  },
];

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  console.log(email);
  console.log(password);

  const user = users.find((u) => u.email === email);
  if (!user) {
    return res.status(401).json({ message: "User not found" });
  }
  console.log(user.password);
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: "Wrong password" });
  }

  const token = jwt.sign({ id: user.id, name: user.name }, SECRET, {
    expiresIn: "1h",
  });

  res.json({ token });
});

function authMiddleware(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1];
   console.log(token);
  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }



  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

app.get("/api/profile", authMiddleware, (req, res) => {
  res.json({
    id: req.user.id,
    name: req.user.name,
    email: "aarav@gmail.com",
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});