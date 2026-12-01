# KAIZEN HOSTING — starter build

This is a real web dashboard starter for controlling an **already-created Minecraft Bedrock server** through the Pterodactyl Client API.

## Important: what is and is not live

- The website and login flow run as an Express app.
- Start / stop / restart and live resource status call the Pterodactyl API.
- It does **not** create game servers by itself. A Pterodactyl Panel + Wings node with a Bedrock server already installed is required.
- A free website host is not the same thing as a free game-server node. Free web tiers may sleep; game hosting also needs persistent storage and UDP networking for Bedrock.

## Run locally

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env`.
3. Set a long `SESSION_SECRET` and a private `KAIZEN_PASSWORD`.
4. Set `PTERODACTYL_URL`, `PTERODACTYL_CLIENT_API_KEY`, and `PTERODACTYL_SERVER_ID`.
5. Set `BEDROCK_ADDRESS` and `BEDROCK_PORT`.
6. Run:

   ```bash
   npm install
   npm start
   ```

7. Open `http://localhost:3000`.

## Security

- Never put Pterodactyl API keys in `public/` or commit `.env`.
- Use HTTPS in production.
- Use a restricted Client API key for the one server, not an Application API key.
- Change the default session secret and admin password.
- This starter is a single-owner control panel, not a public multi-user hosting business.

## To become a real public hosting platform

You still need:
1. A reliable server node that can run Docker and Pterodactyl Wings.
2. A Pterodactyl Panel configured with a Bedrock Dedicated Server egg.
3. An allocation of a reachable Bedrock UDP port (normally 19132).
4. A secure account database and per-user server ownership.
5. Server creation through the Pterodactyl Application API on the backend only, with strict resource quotas and abuse protection.

Pterodactyl docs: https://docs.pterodactyl.io/
Bedrock server setup: https://help.minecraft.net/hc/en-us/articles/49914677714957
