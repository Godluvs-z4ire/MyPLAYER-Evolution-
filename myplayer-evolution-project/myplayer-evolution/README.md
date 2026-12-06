# MyPLAYER Evolution

An NBA 2K MyNBA companion and **High School-to-Pro Basketball Career Progression Simulator** with persistent local storage, auditable progression ledgers, and full player save slot management.

## Features Included
- **Multi-Slot Player Management & Career Onboarding**: Create independent player profiles with custom starting ratings, archetype attribute potential caps, career starting points (*Summer before Freshman Year* through *Senior Year*), high school details, and initial star/national rankings.
- **Season & Schedule Management**: Configure seasons, track upcoming/completed/postponed/cancelled games, log stats directly from scheduled matchups, and complete an End-of-Season & Playoff questionnaire.
- **Optional Opponent Scouting**: Record pre-game opposing star stats, prospect status, and tendencies (or skip when unknown).
- **Game Tracker & Performance Engine**: Calculates FG%, 3P%, FT%, total rebounds, AST/TO ratio, 6-category weighted **GPR**, and **AP / BP / ANP** rewards with per-game caps and sample-size dampening.
- **Progression Integrity**: Enforces attribute caps, tracks progression debt on edits/deletes, records an auditable transaction ledger, and supports JSON backup/restore.
- **Recruiting, Summer Offseason, Media, Draft Projection & Post-HS Career**: Tracks college offers and ranking movement, enforces class-based summer circuit eligibility (configurable in Settings), generates fictional press coverage tied to real events, projects draft outlook with transparent factors, supports **College**, **G League**, or **Overseas** choices after high school, and builds a chronological **Career Timeline**.

## Installation & Running

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Optional: Start the local Node API server**
   ```bash
   npm run server
   ```

5. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```
