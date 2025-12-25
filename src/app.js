import express from 'express';
const app = express();

app.use(express.json());

const port = 3000;

import {
  signUp,
  login,
  readProfile,
  authMiddleware
} from "./routes/user.JWT.routes.js";

app.post('/userSignUp', signUp);
app.post('/login', login);
app.get('/profile', authMiddleware, readProfile);

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
