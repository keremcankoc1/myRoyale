# 👑 myRoyale - Clash Royale Analytics & Deck Recommendation Engine

A lightweight, modular Go REST API, 7-archetype deck recommendation engine, and embedded responsive Web UI backed by Microsoft SQL Server (MSSQL) that fetches, caches, and analyzes Clash Royale player profiles, card collections, and decks.

## 🚀 Features & Endpoints

*   `GET /player/{tag}/playerStats` ➡️ Player profile details, trophies, win/loss stats, clan info, and favourite card.
*   `GET /player/{tag}/cards` ➡️ Full collection of player's cards with normalized in-game levels (1–16), evolution/hero bitmask status, and tactical attributes (`role`, `is_flying`, `targets_air`, `targets_only_builds`, `is_splash`, `is_split`).
*   `GET /player/{tag}/deck` ➡️ Player's active 8-card battle deck preserving exact in-game slot order (`0–7`) with **Average Elixir Cost** and **Average Card Level**.
*   `GET /player/{tag}/generate-deck` ➡️ Generates **7 personalized archetype decks** (`Control`, `Cycle`, `Beatdown`, `Bait`, `Bridge Spam`, `Siege`, `Split-Lane`) tailored to the player's card levels and unlocked Evolutions/Heroes, enforcing Clash Royale's official 3-special-slot rules.
*   **Embedded Web UI (`/`):** Responsive Light/Dark mode dashboard (desktop & mobile), 4×2 compact deck cards, 4-card cycle calculation, searchable/sortable 13-role card collection, and one-click **Copy Deck to Clash Royale** (direct mobile deep-link + desktop QR code modal).

## 🏗️ Architecture Highlights

*   **Cache-Aside Pattern (5-Min TTL) & Proxy Integration:** Checks MSSQL freshness (`IsPlayerFresh`) before querying the Clash Royale API via RoyaleAPI's static proxy (`proxy.royaleapi.dev`) to minimize latency and avoid IP/rate-limit issues.
*   **ACID SQL Transactions & Connection Pooling:** Persists player card updates atomically (`Begin / defer Rollback / Prepare / Commit`) with tuned MSSQL connection pooling and non-clustered indexing (`IX_PlayerCards_PlayerTag`).
*   **Thread-Safe In-Memory Cache (`sync.RWMutex`):** Safely caches official Supercell card artwork (`Normal / Evo / Hero`) and card IDs across concurrent HTTP requests.
*   **Database Seeding & Normalization:** Automatically seeds 122 cards across 13 tactical roles (`card_catalog.json` ➡️ `card_catalog` table, including split-lane mechanics) on startup and merges them with player data via SQL `INNER JOIN`.
*   **Thin Client & Automated Testing:** All deck scoring, slot seating, and rounding logic lives in the Go backend, backed by unit and regression tests (`go test -v ./...`).

## 📸 Screenshots

### Landing Page
![myRoyale Landing Page](docs/screenshots/landing.jpg)

### Player Profile & Stats
![myRoyale Player Stats](docs/screenshots/profile.jpg)

### 7-Archetype Deck Recommendation Engine
![myRoyale Recommended Decks](docs/screenshots/decks.jpg)

## 🛠️ Quick Start

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/keremcankoc1/myRoyale.git
    cd myRoyale/Go
    ```

2.  **Set up your environment variables:**
    *   Copy `.env.example` to `.env`
    *   Add your Clash Royale Developer API token (`CR_API_TOKEN`) and MSSQL connection string (`DB_DSN`) into `.env`

3.  **Run tests & start the server:**
    ```bash
    go test -v ./...
    go run main.go
    ```

4.  **Open the Web UI or API:**
    *   Web UI: [http://localhost:8081](http://localhost:8081)
    *   API Example: [http://localhost:8081/player/8GJCL2V09/generate-deck](http://localhost:8081/player/8GJCL2V09/generate-deck)
