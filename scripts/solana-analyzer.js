#!/usr/bin/env node

/**
 * Solana Token Analyzer
 * 
 * Analyzes Solana tokens using Jupiter, Birdeye, and on-chain data.
 * Part of Alpha Hunter agent.
 */

const https = require('https');

// Jupiter API for price data (v4 is more reliable)
const JUPITER_PRICE_API = 'https://api.jup.ag/price/v2';
const JUPITER_QUOTE_API = 'https://quote-api.jup.ag/v6/quote';

// Common token mints
const TOKENS = {
  SOL: 'So11111111111111111111111111111111111111112',
  USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  BONK: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
  JUP: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
  WIF: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm',
  PYTH: 'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3',
  RAY: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R'
};

/**
 * Fetch JSON from URL with timeout
 */
function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { 
      timeout: 10000,
      headers: { 'User-Agent': 'AlphaHunter/2.0' }
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          if (res.statusCode !== 200) {
            resolve({ error: `HTTP ${res.statusCode}` });
            return;
          }
          resolve(JSON.parse(data));
        } catch (e) {
          resolve({ error: e.message });
        }
      });
    });
    req.on('error', err => resolve({ error: err.message }));
    req.on('timeout', () => {
      req.destroy();
      resolve({ error: 'timeout' });
    });
  });
}

/**
 * Get token price from Jupiter
 */
async function getPrice(tokenMint) {
  try {
    const url = `${JUPITER_PRICE_API}?ids=${tokenMint}`;
    const data = await fetchJson(url);
    return data.data?.[tokenMint]?.price || null;
  } catch (e) {
    return null;
  }
}

/**
 * Get multiple token prices
 */
async function getPrices(tokenMints) {
  try {
    const ids = tokenMints.join(',');
    const url = `${JUPITER_PRICE_API}?ids=${ids}`;
    const data = await fetchJson(url);
    return data.data || {};
  } catch (e) {
    return {};
  }
}

/**
 * Analyze a token
 */
async function analyzeToken(symbol) {
  const mint = TOKENS[symbol.toUpperCase()];
  if (!mint) {
    return { error: `Unknown token: ${symbol}` };
  }
  
  const price = await getPrice(mint);
  
  return {
    symbol: symbol.toUpperCase(),
    mint,
    price,
    priceFormatted: price ? `$${price.toFixed(price < 0.01 ? 8 : 4)}` : 'N/A',
    timestamp: new Date().toISOString()
  };
}

/**
 * Get market overview
 */
async function getMarketOverview() {
  const mints = Object.values(TOKENS);
  const prices = await getPrices(mints);
  
  const overview = [];
  for (const [symbol, mint] of Object.entries(TOKENS)) {
    const priceData = prices[mint];
    overview.push({
      symbol,
      mint,
      price: priceData?.price || null,
      priceFormatted: priceData?.price 
        ? `$${priceData.price.toFixed(priceData.price < 0.01 ? 8 : 4)}` 
        : 'N/A'
    });
  }
  
  return {
    timestamp: new Date().toISOString(),
    tokens: overview
  };
}

/**
 * Extract token mentions from text and get prices
 */
async function analyzeTokenMentions(text) {
  // Common token patterns
  const patterns = [
    /\$([A-Z]{2,10})/g,  // $SOL, $BONK
    /\b(SOL|USDC|BONK|JUP|WIF|PYTH|RAY)\b/gi
  ];
  
  const mentions = new Set();
  for (const pattern of patterns) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      mentions.add(match[1].toUpperCase());
    }
  }
  
  const results = [];
  for (const symbol of mentions) {
    if (TOKENS[symbol]) {
      const analysis = await analyzeToken(symbol);
      results.push(analysis);
    }
  }
  
  return results;
}

/**
 * Calculate simple metrics
 */
function calculateMetrics(priceHistory) {
  if (!priceHistory || priceHistory.length < 2) {
    return null;
  }
  
  const latest = priceHistory[priceHistory.length - 1];
  const first = priceHistory[0];
  const change = ((latest - first) / first) * 100;
  
  const max = Math.max(...priceHistory);
  const min = Math.min(...priceHistory);
  const avg = priceHistory.reduce((a, b) => a + b, 0) / priceHistory.length;
  
  return {
    change: change.toFixed(2) + '%',
    max,
    min,
    avg: avg.toFixed(4),
    volatility: (((max - min) / avg) * 100).toFixed(2) + '%'
  };
}

// CLI
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  
  switch (command) {
    case 'price': {
      const symbol = args[1] || 'SOL';
      const result = await analyzeToken(symbol);
      console.log(JSON.stringify(result, null, 2));
      break;
    }
    
    case 'market': {
      const overview = await getMarketOverview();
      console.log(JSON.stringify(overview, null, 2));
      break;
    }
    
    case 'mentions': {
      const text = args.slice(1).join(' ') || '$SOL and $BONK looking bullish';
      const results = await analyzeTokenMentions(text);
      console.log(JSON.stringify(results, null, 2));
      break;
    }
    
    default: {
      console.log(`
Solana Token Analyzer
=====================

Usage:
  solana-analyzer price <symbol>     Get token price
  solana-analyzer market             Get market overview  
  solana-analyzer mentions <text>    Extract and price token mentions

Examples:
  solana-analyzer price SOL
  solana-analyzer market
  solana-analyzer mentions "\$SOL and \$BONK looking bullish"
      `);
    }
  }
}

// Export for use as module
module.exports = {
  TOKENS,
  getPrice,
  getPrices,
  analyzeToken,
  getMarketOverview,
  analyzeTokenMentions,
  calculateMetrics
};

// Run CLI if called directly
if (require.main === module) {
  main().catch(console.error);
}
