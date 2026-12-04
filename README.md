# 💰 Silverstone - Secure Digital Banking System

Secure, modular, and scalable banking system with core features like user authentication, role-based access control, encrypted storage, and inter-user transactions.

### 🌐 Hosted On

- **Frontend**: [Vercel](https://silverstone-dun.vercel.app/)
- **Backend**: Render
- **Database**: Aiven (MySQL)

## Self-Hosting On Windows

This educational setup runs MySQL and the Spring API on the laptop, then exposes the API through a Cloudflare Quick Tunnel. The React frontend remains hosted on Vercel. The database is not published to the internet.

Use fabricated data only. This application has known security weaknesses and is not suitable for real accounts, personal information, or funds. A Quick Tunnel URL is public and temporary, and may change when the tunnel restarts.

1. Install and start Docker Desktop with the Linux container engine enabled.
2. Revoke any previously exposed Gmail app password, generate a replacement, and update `banking-app/.env`. The file must contain `DB_USERNAME`, `DB_PASSWORD`, `SILVERSTONE_EMAIL`, `SILVERSTONE_EMAIL_PASSWORD`, and `BACKEND_URL`. Keep `.env` out of Git.
3. From the repository root, build and start the backend stack:

   ```powershell
   docker compose --env-file .\banking-app\.env up --build -d
   ```

4. Get the public API URL from the tunnel logs:

   ```powershell
   docker compose --env-file .\banking-app\.env logs -f cloudflared
   ```

   Look for a URL ending in `trycloudflare.com`. Anyone with that URL can reach the API. For a local API check, use `http://localhost:8090`.
5. In Vercel project settings, set `REACT_APP_BACKEND_URL` to the tunnel URL (without a trailing slash), then redeploy the frontend. The backend already allows the Vercel origin through CORS.
6. Set `BACKEND_URL` in `banking-app/.env` to the same public URL, then restart the API so account verification emails use it:

   ```powershell
   docker compose --env-file .\banking-app\.env up -d --force-recreate backend
   ```

Keep Docker Desktop running and prevent Windows from sleeping while plugged in. A Quick Tunnel URL can change when the tunnel restarts; if it does, update both the Vercel variable and `BACKEND_URL`, then redeploy Vercel and recreate the backend. The MySQL data is stored in the `mysql_data` Docker volume and survives container restarts; it is not a backup, so export backups separately. To stop the stack, run `docker compose --env-file .\banking-app\.env down` from the repository root.

## Admin Access

Signed-in standard users can submit an admin access request from the sidebar. Existing admins review and approve or decline requests in the Admin Dashboard. New accounts are always created as standard users; approval changes the role on the server and records the reviewer.

Account roles are encrypted per account, so do not update the `role` column with plaintext SQL. For a one-time local bootstrap, run the app's encrypted promotion command with the desired account ID (the initial local admin is account `1`):

```powershell
docker compose --env-file .\banking-app\.env run --rm -e ADMIN_BOOTSTRAP_ACCOUNT_ID=1 backend java -jar app.jar --spring.main.web-application-type=none
```

The bootstrap ID is passed only to this one-off container. Do not add it to `.env` or production environment settings.

---

## 🔐 Features

1. **RSA/AES Hybrid Encryption**
   - AES key encrypts user data.
   - RSA (public key) encrypts AES key.
   - RSA (private key) decrypts AES, which then decrypts the data.

2. **Secure Password Management**
   - BCrypt hashing for user passwords.
   - Passwords and RSA private keys stored in a **vault-like**, separate database.

3. **JWT-Based Authentication**
   - JWT tokens used to protect API routes.
   - Verification and RBAC implemented at the API entrypoint.

4. **Role-Based Access Control (RBAC)**
   - Admin-only routes and dashboard with restricted functionality.

5. **Spring MVC Architecture**
   - Modular and clean code structure following Java Spring MVC patterns.

6. **Google SMTP Integration**
   - Automated email services and verification via Gmail SMTP.

7. **Cross-User Operations**
   - Includes `SendMoney`, `RequestMoney` functionality beyond standard CRUD.

---

## ⚠️ Drawbacks

- Very basic frontend with limited user interactivity.
- No proper async/delay/loading feedback handling.
- No session refresh or multiple session detection.
- JWT tokens aren't invalidated (no delisting or blacklisting).
- Unverified accounts are not auto-deleted.
- Password reset lacks OTP verification (if email is compromised, so is the account).

---

## 🔧 Planned Improvements

- ✨ **Modern, responsive frontend UI** with better UX and animations.
- 🚪 **API Gateway layer** for:
  - Rate limiting
  - Load balancing
  - API flooding protection
- 💳 **Transaction framework** with:
  - ACID compliance
  - Rollback support
- 📊 **ML/AI-Based Analytics**
  - Monthly spending analysis
  - Category-based insights
- 📈 **Data Visualizations**
  - Graphs and charts for financial metrics
- 📈 **Investment Simulation**
  - SIPs, FDs, interest logic, stock trading modules

---

## 📎 Live Link

🔗 [silverstone-dun.vercel.app](https://silverstone-dun.vercel.app/)

---

## 📂 Technologies Used

- **Frontend**: React.js, Vercel
- **Backend**: Spring Boot, Render
- **Database**: MySQL (Aiven)
- **Security**: RSA, AES, BCrypt, JWT
- **Email**: Gmail SMTP
