# NutriPlate

NutriPlate is a full-stack recipe discovery, ingredient nutrition lookup, and weekly meal planning web application built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma ORM, and SQLite.

## Features

- **Recipe Explorer (`/`):** Search global recipes by keyword, use quick example searches, or filter by dietary category via a server-side API proxy to TheMealDB (with built-in offline fallback recipes).
- **Recipe Detail & Nutrition (`/recipes/[id]`):** View full ingredients, step-by-step instructions, estimated per-serving macronutrients, and Schema.org `Recipe` JSON-LD structured data.
- **Ingredient Nutrition Lookup (`/nutrition`):** Query per-100g calories, protein, carbohydrates, fat, fiber, sugar, and Nutri-Score grades from OpenFoodFacts through the back-end.
- **User Accounts & Sessions (`/register`, `/login`):** Register and sign in using `scrypt` password hashing with per-user salts and database-backed opaque session tokens stored in `HttpOnly`, `SameSite=Lax` cookies.
- **Weekly Meal Plan & Saved Recipes (`/meal-plan`):** Protected dashboard for bookmarking favorite recipes, scheduling meals across Monday to Sunday (Breakfast, Lunch, Dinner), and tracking daily calorie goals in SQLite.
- **SEO & Accessibility:** Server-side rendering, dynamic metadata and Open Graph tags, `robots.txt`, dynamic `sitemap.xml`, semantic HTML5 landmarks, and responsive mobile-first layouts.

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling:** Tailwind CSS, Lucide Icons
- **Database & ORM:** SQLite with Prisma ORM
- **Validation & Security:** Zod, Node.js `crypto` (`scryptSync`, `timingSafeEqual`, SHA-256 session tokens), HTTP security headers
- **External APIs:** TheMealDB, OpenFoodFacts

## Getting Started

### Prerequisites

- Node.js 20+ and npm

### Installation & Local Setup

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/Bibon-dot/nutriplate.git
   cd nutriplate
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the root of `nutriplate/` (if not already present):

   ```env
   DATABASE_URL="file:./dev.db"
   ```

4. Initialize the SQLite database and generate Prisma Client:

   ```bash
   npx prisma db push
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```text
nutriplate/
├── prisma/
│   └── schema.prisma          # User, Session, SavedRecipe, MealPlanItem models
├── public/
│   └── recipes/               # Local fallback recipe SVG illustrations
├── src/
│   ├── app/
│   │   ├── api/               # Route Handlers (auth, recipes, nutrition, meal-plan, saved-recipes)
│   │   ├── login/             # Sign-in page
│   │   ├── meal-plan/         # Protected weekly meal planner & saved recipes
│   │   ├── nutrition/         # Ingredient nutrition lookup page
│   │   ├── recipes/[id]/      # SSR recipe detail page with JSON-LD
│   │   ├── register/          # Account registration page
│   │   ├── robots.ts          # Crawler directives
│   │   └── sitemap.ts         # Dynamic XML sitemap
│   ├── components/            # Navbar, Footer, RecipeExplorer, NutritionSearch, MealPlanBoard
│   └── lib/                   # Prisma client, auth/session helpers, API clients, fallback data
├── next.config.ts             # Image config and HTTP security headers
└── package.json
```

## API Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Create user account and session cookie | No |
| `POST` | `/api/auth/login` | Authenticate user and set session cookie | No |
| `POST` | `/api/auth/logout` | Invalidate session and clear cookie | No |
| `GET` / `PATCH` | `/api/auth/me` | Get current user or update daily calorie goal | `PATCH`: Yes |
| `GET` | `/api/recipes` | Search or filter recipes via TheMealDB proxy | No |
| `GET` | `/api/nutrition` | Search ingredient nutrition via OpenFoodFacts proxy | No |
| `GET` / `POST` / `DELETE` | `/api/saved-recipes` | Manage user's saved recipes | Yes |
| `GET` / `POST` / `DELETE` | `/api/meal-plan` | Manage user's weekly meal schedule | Yes |
