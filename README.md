# Currency Converter

A modern, responsive currency converter application built with React, TypeScript, and Vite. Features real-time exchange rates, offline support, and a clean, intuitive user interface.

## Features

- 💱 Real-time currency conversion with live exchange rates
- 🔄 Automatic rate refresh on page load
- 💾 Local caching for offline support
- ⌨️ Keyboard navigation support
- 🔍 Currency search functionality
- 📱 Fully responsive design (mobile-first)
- 🌐 Network status indicator
- 💰 Support for 30+ currencies

## Setup Requirements

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** or **yarn** package manager
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd currency-converter
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory (see `.env.example` for reference):
```bash
cp .env.example .env
```

4. Configure environment variables (optional):
   - `VITE_API_URL`: Exchange rates API endpoint (defaults to VATComply API)
   - `VITE_CACHE_DURATION_MS`: Cache duration in milliseconds (default: 300000 = 5 minutes)

5. Start the development server:
```bash
npm run dev
```

6. Open your browser and navigate to `http://localhost:5173`

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Exchange rates API endpoint
VITE_API_URL=https://api.vatcomply.com/rates

# Cache duration in milliseconds (5 minutes = 300000)
VITE_CACHE_DURATION_MS=300000
```

### Example `.env` file

```env
VITE_API_URL=https://api.vatcomply.com/rates
VITE_CACHE_DURATION_MS=300000
```

**Note:** All Vite environment variables must be prefixed with `VITE_` to be accessible in the client-side code.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint to check code quality

## Architecture & Key Decisions

### Technology Stack

- **React 18** - Modern UI library with hooks
- **TypeScript** - Type safety and better developer experience
- **Vite** - Fast build tool and dev server
- **CSS3** - Custom styling with responsive design

### API Choice: VATComply API

**Decision:** Using [VATComply API](https://www.vatcomply.com/documentation) for exchange rates.

**Rationale:**
- Free tier with no API key required
- Reliable and well-documented
- Returns rates in EUR base currency
- Simple REST API with JSON responses
- Good response times and uptime

**API Endpoint:** `https://api.vatcomply.com/rates`

**Response Format:**
```json
{
  "date": "2025-01-06",
  "base": "EUR",
  "rates": {
    "EUR": 1.0,
    "USD": 1.1491,
    "GBP": 0.8795,
    ...
  }
}
```

### Caching Strategy

**Decision:** Implemented client-side caching using `localStorage` with time-based expiration.

**Implementation:**
- Cache duration: 5 minutes (configurable via `VITE_CACHE_DURATION_MS`)
- Cache key: `currency_converter_cache`
- Cache structure includes timestamp for expiration checking

**Benefits:**
- Reduces API calls and improves performance
- Enables offline functionality
- Better user experience with instant loading
- Graceful degradation when API is unavailable

**Cache Flow:**
1. On page load, check if valid cache exists
2. If cache is valid (< 5 minutes old), use cached data
3. If cache is expired or missing, fetch from API
4. If API fails, fall back to expired cache (if available)
5. Always refresh cache on manual "Refresh rates" button click

### Formatting & Number Handling

**Decision:** Custom formatting with support for multiple decimal separators.

**Features:**
- Supports both `.` and `,` as decimal separators
- Automatic conversion for user input
- Formatted display with proper thousand separators
- 2 decimal places for converted amounts
- 6 decimal places for exchange rate display

**Implementation:**
- Input parsing: Normalizes comma to dot for JavaScript parsing
- Display formatting: Uses `toLocaleString()` for proper localization
- Scientific notation handling for very large numbers

### State Management

**Decision:** React hooks (`useState`, `useEffect`, `useCallback`) for local state management.

**State Persistence:**
- Conversion state (amount, from/to currencies) saved to `localStorage`
- Persists across page refreshes
- Automatic restoration on app load

### Component Architecture

**Structure:**
```
src/
├── components/
│   ├── CurrencySelector.tsx    # Currency selection button
│   ├── CurrencyModal.tsx        # Currency selection modal
│   └── *.css                    # Component styles
├── services/
│   ├── exchangeRates.ts         # API integration & caching
│   └── utils.ts                 # Utility functions
├── hooks/
│   └── useNetworkStatus.ts      # Network status & debounce hooks
├── types/
│   └── index.ts                 # TypeScript interfaces
└── utils/
    └── currencyData.ts          # Currency data utilities
```

**Key Components:**
- `App.tsx` - Main application component with state management
- `CurrencySelector` - Reusable currency picker button
- `CurrencyModal` - Searchable currency selection modal with keyboard navigation

### Responsive Design

**Approach:** Mobile-first design with breakpoints at 480px and 1024px.

**Features:**
- Full-width currency selectors on mobile
- Fixed-width selectors (252px) on desktop
- Adaptive layout: single column (mobile) → two columns (desktop)
- Touch-friendly button sizes
- Optimized modal for mobile devices

### Accessibility

- Keyboard navigation support (Arrow keys, Enter, Escape)
- ARIA labels for screen readers
- Focus management in modals
- Semantic HTML structure

## Project Structure

```
currency-converter/
├── public/                 # Static assets
├── src/
│   ├── components/         # React components
│   ├── services/           # API and business logic
│   ├── hooks/              # Custom React hooks
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Utility functions
│   ├── App.tsx             # Main app component
│   ├── App.css             # Main app styles
│   ├── main.tsx            # Application entry point
│   └── index.css           # Global styles
├── currencies.json         # Currency data (names, symbols)
├── .env.example            # Environment variables template
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite configuration
└── README.md               # This file
```

## Deployment

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### Deploy to Vercel

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

Or connect your GitHub repository to Vercel for automatic deployments.

### Deploy to Netlify

1. Install Netlify CLI:
```bash
npm i -g netlify-cli
```

2. Build and deploy:
```bash
npm run build
netlify deploy --prod --dir=dist
```

Or connect your repository to Netlify and configure:
- Build command: `npm run build`
- Publish directory: `dist`

### Environment Variables in Production

Make sure to set environment variables in your hosting platform:
- Vercel: Project Settings → Environment Variables
- Netlify: Site Settings → Build & Deploy → Environment

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is private and proprietary.

## Contributing

This is a test assignment project. For questions or issues, please contact the repository owner.

