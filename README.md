# Codex
A self-hosted, LAN-only campaign, character-sheet and monster app (no maps) that we use alongside Torchlit, our map and fog-of-war app, for in-person D&D 5E games.

## Key Features
- **Campaign Management** - Create, destroy and join campaigns, invite/kick players
- **Live Games** - See/edit your character sheet, send messages to fellow players, roll some dice
- **Game Overview for GMs** - All character/NPC sheets in one place with system specific useful info
- **Character Sheets** - All the things you would expect from digital character sheets, fully incorporated rolling and more
- **Import/Export** - Import/export your characters into simple .json files or between campaigns.
- **Language Module** - Transcribe message into a fantasy language (supports elvish, dwarvish and gnomish)

### D&D 5E
- **Quick-Create** - Create a new character quickly with 5E SRD Classes, Races, Spells and Equipment included *(I)*
- **Roll20 Import** - Import characters exported from Roll20 using the [VTTES](https://github.com/justas-d/roll20-enhancement-suite) plugin.
- **SRD Monsters** - As a GM, view, save, add and modify monsters in your campaigns (with all SRD monsters included)
- **GM Overview** - Includes initiative tracker and simple ordered views of characters' armor class and passive perceptions

*(I)* As there are no subclasses/backgrounds under the OGL, these still have to be added manually.

### Other systems
The code inherited from upstream also supports Cairn (character reroll, GM overview with Cairn SRD monsters) and Shadowdark (character sheet and ShadowDarklings import). We don't use them at the table.


## Dev Environment
You will need the following variables in a `.env` file in the repo root:
```
MONGO_INITDB_DATABASE=codex
MONGO_URL=mongodb://mongo/codex?readPreference=primary

JWT_SECRET='anything can be here for dev' ~ you can also use something like "openssl rand -base64 12"
JWT_REFRESH_SECRET='same as JWT_SECRET, should be different for prod'
```
Optional: `ADMIN_USER_ID` (the `_id` of the account the startup migration marks as admin; it never removes the flag from anyone), `PORT` (server port, defaults to `3000`), `DEV` (if set, the startup log prints a localhost URL) and `PINO_LOG_LEVEL` (defaults to `info`).

### Docker
There is a Docker dev setup (Linux recommended, WSL2 should work as well):
- `./bin/start-dev.sh` ~ creates the needed Docker volumes and starts separate client, server and MongoDB containers via `docker-compose.dev.yml`
- `./bin/stop-dev.sh` ~ stops the containers; you can also just Ctrl+C the running process, which calls this script to exit cleanly

You might need to add the execution permission for both of these, like so: `chmod +x <script>`.

The server listens on port `3000` and the client dev server on `8080`.

### Manual MongoDB
You can also run your own local MongoDB instance and run Codex like this (Node 18 recommended):
1. Create a local Docker MongoDB container ~ `docker run -d -p 27017:27017 -v ~/mongodb_data:/data/db --name codex-mongo-local mongo:latest`.
2. Change the `MONGO_URL` variable in `.env` to `mongodb://localhost:27017`.
3. Run either the full stack with `yarn run-stack-dev` OR in two separate terminals: `yarn server-dev` in the repo root and `yarn dev` in `src/client`.


## Credits
Codex is a fork of [morii-vtt](https://github.com/fjallnari/morii-vtt) by fjallnari, licensed under the MIT License. The original [LICENSE](LICENSE) and [Legal.md](Legal.md) are kept as-is.


## 📝 Licenses
-   **Notice of Open Game Content:** This project uses *open game content* under the [Open Gaming License, Version 1.0a](Legal.md).
-   **Designation of Open Game Content:** This project contains classes, races, spells, equipment and general rules contained in SRD5 under the aforementioned OGL license.
-   **Source Code:** The source code itself (typescript, svelte etc.) is licensed under the [MIT License](LICENSE).
-   **Race Icons:** All 5E race icons were created by fjallnari using Midjourney.
-   **Class Icons:** All 5E class icons were created by [Jime Mosqueda](https://www.artstation.com/jimemosqueda).
-   **Fonts:** *Midjungards* (the elvish font) was made by [Robert Pfeffer](http://robert-pfeffer.net). *Moonrune* (the dwarvish & gnomish font) was made by Morten Bek.
-   **Cairn:** All Cairn-related info comes from [Cairn SRD](https://cairnrpg.com/cairn-srd/), created by Yochai Gal and provided under the [CC-BY-SA 4.0.](https://creativecommons.org/licenses/by-sa/4.0/) license.
