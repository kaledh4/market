# **App Name**: MarketSight Dashboard

## Core Features:

- Data Ingestion: Poll free APIs (CoinGecko, Alpha Vantage, FRED) to ingest crypto, equities, and economic data, respecting rate limits by performing fetch operations from reliable sources.
- Signal Calculation: Compute trend, momentum, and volatility scores for each asset based on historical and current data using time series analysis and derive macro signals (M2 growth).
- Market Direction Aggregation: Aggregate individual asset signals into a single market direction (Bullish, Bearish, Sideways) and compute a confidence score based on volatility and historical consistency, acting as a decision-making tool.
- Risk Assessment Display: Fetch news headlines and show major data source/calculation related risks.
- Interactive Analysis: Provide interactive controls to adjust M2 growth and assess the impacts.
- Dashboard UI: Display market direction, confidence gauge, top risks, and key metrics (SP500, Crypto, M2) through a single-page dashboard.
- Historical Backtesting: Persist historical snapshots and show timeline indicators (chips).

## Style Guidelines:

- Primary color: Light blue (#ADD8E6) to convey stability and trust.
- Background color: Very light gray (#F5F5F5) to keep the dashboard clean and readable.
- Accent color: Pale orange (#FFB347) for highlighting key indicators and interactive elements.
- Body and headline font: 'Inter' (sans-serif) for a modern and neutral appearance.
- Use minimalist, line-style icons to represent different asset classes and indicators.
- Single-page layout with clear sections for market direction, confidence gauge, risk assessment, and key metrics.
- Subtle transitions and animations for interactive elements to enhance user engagement.