# Historicle

Geschichts-Quiz auf Deutsch, spielbar im Browser und als Web-App auf dem Home-Bildschirm: https://4jdhs57rrk-source.github.io/historicle/

Reines HTML, CSS und JavaScript ohne Build-Schritt. Die Bilder stammen aus Wikimedia Commons, die Nachweise stehen in `cred.json` und in der App unter Einstellungen.

## Freunde und Battles

`server/worker.js` ist ein kleiner Cloudflare Worker für 4-stellige Freundescodes, Anfragen, die Rangliste und Live-Battles. Gespeichert werden Name, Code, Zahl der gekonnten Fragen je Kategorie, Freundschaften und gewonnene Battles.

1. Im [Cloudflare-Dashboard](https://dash.cloudflare.com) unter **Workers & Pages** eine neue Anwendung anlegen und dieses Repository importieren.
2. Projektname `historicle`, Build-Befehl leer lassen, Deploy-Befehl `npx wrangler deploy`.
3. Die Adresse steht in `app.js` bei `const API`. Jeder Push auf `main` aktualisiert auch den Server.

Lokal: `npx wrangler dev --var TEST_ORIGIN:http://localhost:8000`, die App verbindet sich auf `localhost` mit Port 8787.
