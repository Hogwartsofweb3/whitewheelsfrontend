# White Wheels Frontend

The official frontend for **White Wheels** — a modern luxury car marketplace built with Next.js 15 and Tailwind CSS.

## Tech Stack

| Technology | Purpose |
|---|---|
| [Next.js 15](https://nextjs.org/) | React framework with App Router |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [Tailwind CSS](https://tailwindcss.com/) | Utility-first styling |
| [Framer Motion](https://www.framer.com/motion/) | Animations & transitions |
| [Zustand](https://zustand-demo.pmnd.rs/) | Lightweight global state management |
| [TanStack Query](https://tanstack.com/query) | Server state & data fetching |

## Getting Started

### Prerequisites

- [Node.js 20+](https://nodejs.org/) (npm comes with it)

This project uses **npm**: `package-lock.json` is the lockfile. Don't add a pnpm or yarn lockfile.

### Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-org/white-wheels-frontend.git
   cd white-wheels-frontend
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Then open `.env.local` and fill in the required values (see [.env.example](.env.example)).

3. **Install dependencies**

   ```bash
   npm install
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

   The app will be available at [http://localhost:3000](http://localhost:3000).

## Backend

The White Wheels REST API is hosted at:

> **https://white-wheels-backend.onrender.com**

Interactive API docs (Swagger UI): [https://white-wheels-backend.onrender.com/docs](https://white-wheels-backend.onrender.com/docs)

## Project Structure

```
src/
├── app/           # Next.js App Router pages & layouts
├── components/    # Reusable UI components
├── hooks/         # Custom React hooks
├── lib/           # Utilities, API clients, helpers
├── store/         # Zustand state stores
└── types/         # TypeScript type definitions
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server (Turbopack) |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check with TypeScript |

## License

MIT
