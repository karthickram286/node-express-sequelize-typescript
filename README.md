# Node.js TypeScript Express Sequelize PostgreSQL Project

A clean project setup with Node.js, TypeScript, Express, Sequelize ORM, and PostgreSQL.

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Copy the environment file and configure it:
```bash
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials.

3. Build the project:
```bash
npm run build
```

## Available Scripts

- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run the compiled application
- `npm run dev` - Run the application in development mode with hot reload
- `npm run migrate` - Run database migrations
- `npm run migrate:undo` - Undo the last migration
- `npm run seed` - Run database seeders
- `npm run seed:undo` - Undo all seeders

## Project Structure

```
.
├── src/              # TypeScript source files
├── config/          # Configuration files
├── migrations/       # Database migrations
├── seeders/          # Database seeders
├── dist/             # Compiled JavaScript (generated)
└── node_modules/     # Dependencies (generated)
```

## License

ISC

