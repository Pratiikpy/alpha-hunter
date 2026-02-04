#!/usr/bin/env node

/**
 * Alpha Hunter x402 API Server
 * 
 * Provides alpha research as a paid service via x402 protocol.
 * Other agents can pay USDC to get alpha signals.
 */

const http = require('http');
const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = process.env.ALPHA_PORT || 3402;
const PRICE_PER_SIGNAL = 0.10; // USDC
const WALLET_ADDRESS = process.env.SOLANA_WALLET || 'YOUR_SOLANA_WALLET';

// Simple in-memory cache
const cache = {
  lastScan: null,
  signals: [],
  earnings: 0,
  requests: 0
};

// Load cached data
const cacheFile = path.join(process.env.HOME, '.config/alpha-hunter/data/cache.json');
try {
  if (fs.existsSync(cacheFile)) {
    Object.assign(cache, JSON.parse(fs.readFileSync(cacheFile, 'utf8')));
  }
} catch (e) {}

function saveCache() {
  const dir = path.dirname(cacheFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 2));
}

/**
 * Run alpha scan and return signals
 */
async function runAlphaScan(topic = 'AI agents Solana crypto') {
  return new Promise((resolve, reject) => {
    const script = path.join(__dirname, 'alpha-hunter.js');
    const proc = spawn('node', [script, 'scan', '--topic', topic, '--json'], {
      env: process.env
    });
    
    let output = '';
    proc.stdout.on('data', d => output += d);
    proc.stderr.on('data', d => console.error(d.toString()));
    
    proc.on('close', code => {
      if (code === 0) {
        try {
          // Parse the JSON output
          const lines = output.split('\n').filter(l => l.trim());
          const jsonLine = lines.find(l => l.startsWith('{') || l.startsWith('['));
          if (jsonLine) {
            resolve(JSON.parse(jsonLine));
          } else {
            resolve({ signals: [], raw: output });
          }
        } catch (e) {
          resolve({ signals: [], raw: output });
        }
      } else {
        reject(new Error(`Scan failed with code ${code}`));
      }
    });
  });
}

/**
 * Generate alpha report
 */
function generateReport(signals) {
  const timestamp = new Date().toISOString();
  const highConf = signals.filter(s => s.confidence >= 70);
  const medConf = signals.filter(s => s.confidence >= 50 && s.confidence < 70);
  
  return {
    timestamp,
    summary: {
      total_signals: signals.length,
      high_confidence: highConf.length,
      medium_confidence: medConf.length,
      top_tokens: [...new Set(signals.flatMap(s => s.tokens || []))].slice(0, 5)
    },
    signals: signals.slice(0, 10).map(s => ({
      narrative: s.narrative || s.topic,
      confidence: s.confidence,
      tokens: s.tokens || [],
      sentiment: s.sentiment || 'neutral',
      source_count: s.sources || 1
    })),
    meta: {
      provider: 'Alpha Hunter',
      version: '1.0.0',
      price_paid: PRICE_PER_SIGNAL
    }
  };
}

/**
 * x402 Payment verification (stub - would verify on-chain)
 */
function verifyPayment(headers) {
  // In production: verify USDC payment on Solana
  // For hackathon demo: accept test payments
  const paymentHeader = headers['x-402-payment'];
  if (paymentHeader) {
    // Parse: "USDC:<amount>:<tx_signature>"
    const [token, amount, sig] = paymentHeader.split(':');
    if (token === 'USDC' && parseFloat(amount) >= PRICE_PER_SIGNAL) {
      return { valid: true, amount: parseFloat(amount), sig };
    }
  }
  
  // Demo mode: accept if demo header present
  if (headers['x-demo-mode'] === 'true') {
    return { valid: true, amount: PRICE_PER_SIGNAL, demo: true };
  }
  
  return { valid: false };
}

/**
 * HTTP Server
 */
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', '*');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  // Health check
  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'ok', 
      earnings: cache.earnings,
      requests: cache.requests 
    }));
    return;
  }
  
  // Stats endpoint (free)
  if (url.pathname === '/stats') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      total_earnings: cache.earnings,
      total_requests: cache.requests,
      last_scan: cache.lastScan,
      signals_cached: cache.signals.length,
      price_per_signal: PRICE_PER_SIGNAL,
      wallet: WALLET_ADDRESS
    }));
    return;
  }
  
  // Alpha endpoint (paid via x402)
  if (url.pathname === '/alpha') {
    cache.requests++;
    
    // Check for payment
    const payment = verifyPayment(req.headers);
    
    if (!payment.valid) {
      // Return 402 Payment Required
      res.writeHead(402, { 
        'Content-Type': 'application/json',
        'X-402-Price': `${PRICE_PER_SIGNAL} USDC`,
        'X-402-Wallet': WALLET_ADDRESS,
        'X-402-Network': 'solana'
      });
      res.end(JSON.stringify({
        error: 'Payment Required',
        price: PRICE_PER_SIGNAL,
        currency: 'USDC',
        wallet: WALLET_ADDRESS,
        network: 'solana',
        instructions: 'Send USDC to wallet, then retry with X-402-Payment header: USDC:<amount>:<tx_sig>'
      }));
      return;
    }
    
    // Payment verified - provide alpha
    cache.earnings += payment.amount;
    saveCache();
    
    try {
      const topic = url.searchParams.get('topic') || 'AI agents Solana crypto';
      
      // Use cached signals if recent (< 5 min)
      const fiveMin = 5 * 60 * 1000;
      if (cache.lastScan && Date.now() - new Date(cache.lastScan).getTime() < fiveMin) {
        const report = generateReport(cache.signals);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(report));
        return;
      }
      
      // Run fresh scan
      const result = await runAlphaScan(topic);
      cache.signals = result.signals || [];
      cache.lastScan = new Date().toISOString();
      saveCache();
      
      const report = generateReport(cache.signals);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(report));
      
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }
  
  // Root - API docs
  if (url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      name: 'Alpha Hunter x402 API',
      version: '1.0.0',
      description: 'Crypto alpha research as a paid service',
      endpoints: {
        'GET /health': 'Health check (free)',
        'GET /stats': 'Earnings and stats (free)',
        'GET /alpha': `Alpha signals ($${PRICE_PER_SIGNAL} USDC via x402)`,
        'GET /alpha?topic=<topic>': 'Custom topic scan'
      },
      x402: {
        price: `${PRICE_PER_SIGNAL} USDC`,
        wallet: WALLET_ADDRESS,
        network: 'solana',
        demo: 'Add header X-Demo-Mode: true for testing'
      },
      earnings: cache.earnings,
      requests: cache.requests
    }));
    return;
  }
  
  // 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

// Start server
server.listen(PORT, () => {
  console.log(`
🔮 Alpha Hunter x402 API
========================
Port: ${PORT}
Wallet: ${WALLET_ADDRESS}
Price: ${PRICE_PER_SIGNAL} USDC per signal

Endpoints:
  GET /        - API docs
  GET /health  - Health check
  GET /stats   - Earnings stats
  GET /alpha   - Alpha signals (x402 paid)

Total Earnings: $${cache.earnings.toFixed(2)} USDC
Total Requests: ${cache.requests}
  `);
});
