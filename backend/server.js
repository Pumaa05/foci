import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'fejlesztoi-titok';
const app = express();
app.use(express.json());

const User = mongoose.model('User', new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true }
}));

const Player = mongoose.model('Player', new mongoose.Schema({
  licenseId: { type: String, required: true, unique: true, uppercase: true, trim: true, match: /^[A-Z0-9-]{3,20}$/ },
  name: { type: String, required: true, trim: true, minlength: 2 },
  position: { type: String, required: true, trim: true },
  shirtNumber: { type: Number, required: true, min: 1, max: 99, validate: Number.isInteger },
  goals: { type: Number, required: true, min: 0, validate: Number.isInteger }
}));

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username: String(username) });
  if (!user || !(await bcrypt.compare(String(password), user.passwordHash)))
    return res.status(401).json({ message: 'Hibás név vagy jelszó.' });
  res.json({ token: jwt.sign({ username: user.username }, SECRET, { expiresIn: '2h' }) });
});

function auth(req, res, next) {
  try {
    jwt.verify(req.headers.authorization?.split(' ')[1], SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Jelentkezz be újra.' });
  }
}

app.get('/api/players', auth, async (req, res) => {
  res.json(await Player.find().sort({ name: 1 }));
});

app.post('/api/players', auth, async (req, res) => {
  const { licenseId, name, position, shirtNumber, goals } = req.body;
  if (typeof shirtNumber !== 'number' || typeof goals !== 'number' ||
      [licenseId, name, position].some(v => typeof v !== 'string' || !v.trim()))
    return res.status(400).json({ message: 'Hiányzó vagy rossz típusú adat.' });
  try {
    const escaped = name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (await Player.exists({ name: new RegExp(`^${escaped}$`, 'i') }))
      return res.status(409).json({ message: 'Ilyen nevű játékos már van.' });
    res.status(201).json(await Player.create({ licenseId, name, position, shirtNumber, goals }));
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'Ez az igazolásszám már foglalt.' });
    res.status(400).json({ message: 'Érvénytelen adat.' });
  }
});

await mongoose.connect(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/foci');
await Player.init();
if (!(await User.exists({ username: 'admin' })))
  await User.create({ username: 'admin', passwordHash: await bcrypt.hash('admin123', 10) });
app.listen(3000, () => console.log('API: http://localhost:3000'));
