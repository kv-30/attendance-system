# Attendance Management System

This repository contains a web-based Attendance Management System built with:
- Backend: Node.js, Express, MySQL (mysql2/promise)
- Frontend: React (simple SPA in `client/`)

The database schema is in `schema.sql` at the project root.

## Contents
- `server/` — Express backend, `routes/api.js` contains DB config and API routes
- `client/` — React app (components and styles)
- `schema.sql` — Database schema, tables, sample data and views

---

## Prerequisites
- Node.js (v14+; tested with v20)
- npm
- MySQL server (5.7 or 8.x) running and accessible

---

## Setup

1. Clone the repository (you already have it locally):

   ```powershell
   git clone <repo-url> attendance-system
   cd attendance-system
   ```

2. Import the database schema into MySQL (replace credentials/paths as needed):

   ```powershell
   # from PowerShell, example using mysql client; enter your root password when prompted
   "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < schema.sql

   # or if mysql is in PATH
   mysql -u root -p < schema.sql
   ```

   Note: `schema.sql` creates `attendance_system` database and all required tables and sample data.

3. Install backend dependencies and start server:

   ```powershell
   cd server
   npm install
   # Edit DB config in server/routes/api.js if necessary
   node server.js
   ```

   The server is configured in `server/routes/api.js`. Example DB config block:

   ```js
   const dbConfig = {
     host: 'localhost',
     user: 'root',
     password: 'your_mysql_root_password',
     database: 'attendance_system',
     port: 3306
   };
   ```

4. Install and start the frontend (optional):

   ```powershell
   cd ..\client
   npm install
   npm start
   ```

   This starts the React dev server (usually on http://localhost:3000).

---

## Update all users' passwords (optional)
If you want to set every user password to a known value (for testing), you can run a small Node script that hashes a password with bcrypt and updates the `users` table.

Create a file `server/scripts/update_passwords.js` with this content:

```js
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function updateAll(password) {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);

  const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'YOUR_DB_PASSWORD',
    database: 'attendance_system',
    port: 3306
  });

  try {
    await pool.query('UPDATE users SET password = ?', [hash]);
    console.log('All user passwords updated.');
  } catch (err) {
    console.error('Error updating passwords:', err.message);
  } finally {
    await pool.end();
  }
}

// Run with: node update_passwords.js "password123"
if (require.main === module) {
  const pw = process.argv[2] || 'password123';
  updateAll(pw);
}
```

Then run (from `server` folder):

```powershell
node scripts/update_passwords.js "password123"
```

Important: only use this for testing. Do not run on production data.

---

## Useful Commands
- Start backend (from `server/`):

```powershell
node server.js
```

- Start frontend (from `client/`):

```powershell
npm start
```

- Re-import schema:

```powershell
mysql -u root -p < schema.sql
```

- Run quick DB check from project root (example using installed `mysql2`):

```powershell
cd server
node -e "const mysql=require('mysql2/promise');(async()=>{const p=mysql.createPool({host:'localhost',user:'root',password:'YOUR_DB_PASSWORD',database:'attendance_system',port:3306});const [rows]=await p.query('SHOW TABLES');console.log(rows);await p.end();})();"
```

---

## Notes
- Passwords are stored as bcrypt hashes; use `bcryptjs` on the server to compare hashed passwords.
- If you change DB credentials, update `server/routes/api.js` accordingly.
- The schema includes sample data and a view `student_attendance_summary` for reporting.

---

## Project Report & Diagrams
For report chapters and diagrams (ER, DFD, Sequence diagrams), see `schema.sql` for data model and use a visual tool (draw.io, dbdiagram.io) to draw diagrams. I can generate dbdiagram markup or draw.io XML on request.

---



---


