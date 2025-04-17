# PredictPay Frontend

PredictPay is an AI-powered cash flow management tool for small and medium-sized businesses. This repository contains the frontend application built with React, TypeScript, and Tailwind CSS.

## Features

- Cash flow predictions and visualization
- Invoice management
- Client management with payment profiles
- Automated payment reminders
- Accounting software integrations

## Tech Stack

- **React**: UI library
- **TypeScript**: Type safety
- **Vite**: Fast development and building
- **React Router**: Navigation
- **React Query**: Data fetching and caching
- **Zustand**: State management
- **React Hook Form**: Form handling
- **Zod**: Schema validation
- **Tailwind CSS**: Utility-first styling
- **Recharts**: Data visualization

## Getting Started

### Prerequisites

- Node.js (v14+)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
# or
yarn
```

3. Set up environment variables:

Create a `.env.local` file in the root directory with the following content:

```
VITE_API_URL=http://localhost:5000/api
```

Adjust the API URL as needed.

4. Start the development server:

```bash
npm run dev
# or
yarn dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

- `/src/components`: Reusable UI components
- `/src/features`: Feature-specific components organized by domain
- `/src/hooks`: Custom React hooks
- `/src/lib`: Utility functions and API client
- `/src/stores`: Zustand stores for state management
- `/src/types`: TypeScript type definitions

## Building for Production

```bash
npm run build
# or
yarn build
```

The built assets will be in the `dist` directory.

## License

[MIT](LICENSE)
