import { pool } from "../database/database.integretion.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SECRET_KEY = "MY_SECRET_KEY";

// SIGNUP 
export const signUp = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const checkUser = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (checkUser.rows.length > 0) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPass = await bcrypt.hash(password, 10);

    const newUser = await pool.query(
      "INSERT INTO users (name, email, password) VALUES ($1,$2,$3) RETURNING *",
      [name, email, hashedPass]
    );

    res.json({
      message: "Signup successful",
      user: newUser.rows[0]
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const getUser = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (getUser.rows.length === 0) {
      return res.status(400).json({ message: "Invalid email" });
    }

    const user = getUser.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect password" });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token: token
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// VERIFY TOKEN 
export const authMiddleware = (req, res, next) => {
  const token = req.headers["authorization"];

  if (!token) 
    return res.status(401).json({ message: "Token missing" });

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) 
      return res.status(401).json({ message: "Invalid token" });

    req.user = decoded;
    next();
  });
};

// PROFILE
export const readProfile = (req, res) => {
  res.json({
    message: "Access granted",
    user: req.user
  });
}


