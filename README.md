# Focista-nyilvántartó (Angular + Material, Node.js, MongoDB)

## Indítás
Szükséges: Node.js 20 vagy 22, és futó MongoDB (helyi telepítés, Atlas, vagy `docker run -d -p 27017:27017 mongo`).
Atlas esetén a kapcsolati címet a `MONGO_URL` környezeti változóban add meg.

1. terminál: `cd backend && npm install && npm start`
2. terminál: `cd frontend && npm install && npm start`

Böngésző: http://localhost:4200  —  név: `admin`, jelszó: `admin123`

## Felépítés
- `backend/server.js`: REST API, MongoDB modellek, JWT bejelentkezés (a jelszó bcrypt hash-ként tárolódik)
- `frontend/src/app`: `app.ts` (keret), `login.ts` (bejelentkezés), `players.ts` (lista és új játékos)

## Követelmények teljesítése
- Bejelentkezés név és jelszó alapján
- Játékosok listázása és hozzáadása
- Duplikátum tiltása (azonos név vagy igazolásszám)
- Adatellenőrzés a kliensen és a szerveren is
- Angular Material felület
