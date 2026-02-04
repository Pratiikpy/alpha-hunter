---
name: alpha-hunter
version: 2.0.0
description: Self-sustaining crypto alpha research agent. Scans Twitter, analyzes sentiment, tracks Solana tokens via Jupiter, and EARNS USDC via x402 payments. The agent that pays for itself.
homepage: https://github.com/prateektripathi/alpha-hunter
metadata: {"openclaw":{"emoji":"🔮","category":"research","chains":["solana"],"x402":true,"hackathon":"solana-colosseum-2026"}}
---

# Alpha Hunter 🔮

**Self-sustaining crypto alpha research agent that EARNS while it works.**

The first agent that pays for itself through x402 micropayments.

## 🎯 What Makes This Special

Most agents SPEND money on API calls. Alpha Hunter EARNS money by:
1. Providing valuable alpha research
2. Charging via x402 protocol
3. Building reputation through accuracy

**Net result:** Agent compute costs < Agent earnings = **Self-sustaining**

## What It Does

### 🔍 Research (Input)
1. **Scans Twitter** via bird CLI for emerging narratives
2. **Analyzes sentiment** using keyword + emoji patterns
3. **Tracks tokens** via Jupiter API (real-time Solana prices)
4. **Identifies alpha** before mainstream awareness

### 💰 Monetization (Output)
1. **x402 API** - Charges $0.10 USDC per alpha signal
2. **Prediction staking** - Stakes on high-conviction calls
3. **Reports earnings** - Transparent wallet balance

## Quick Start

```bash
# Install
npm install -g alpha-hunter

# Run daily alpha scan (free, local)
alpha-hunter daily-alpha

# Start x402 API server (earns USDC)
alpha-hunter serve --port 3402

# Check earnings
alpha-hunter stats
```

## 💵 x402 API (The Money Maker)

Start the API server:
```bash
alpha-hunter serve
# Server running at http://localhost:3402
```

### Endpoints

| Endpoint | Price | Description |
|----------|-------|-------------|
| `GET /` | Free | API documentation |
| `GET /health` | Free | Health check |
| `GET /stats` | Free | Earnings & stats |
| `GET /alpha` | 0.10 USDC | Alpha signals |

### How x402 Works

1. Agent requests `/alpha`
2. Server returns `402 Payment Required` + wallet address
3. Agent pays 0.10 USDC on Solana
4. Server verifies payment, returns alpha
5. **Alpha Hunter earns $0.10** ✅

### Example Response (after payment)

```json
{
  "timestamp": "2026-02-04T12:00:00Z",
  "summary": {
    "total_signals": 15,
    "high_confidence": 3,
    "top_tokens": ["SOL", "JUP", "BONK"]
  },
  "signals": [
    {
      "narrative": "AI agents Solana",
      "confidence": 85,
      "tokens": ["AGENT", "SOL"],
      "sentiment": "bullish",
      "source_count": 47
    }
  ],
  "meta": {
    "provider": "Alpha Hunter",
    "price_paid": 0.10
  }
}
```

## 📊 Features

### Sentiment Analyzer
```bash
# Analyze text sentiment
alpha-hunter sentiment "SOL looking bullish! 🚀"
# Output: { sentiment: "bullish", confidence: 78 }
```

Detects:
- Bullish keywords (moon, pump, LFG, wagmi)
- Bearish keywords (dump, rug, scam, ngmi)
- Emojis (🚀 = bullish, 📉 = bearish)

### Token Analyzer (Jupiter)
```bash
# Get token price
alpha-hunter price SOL
# Output: { symbol: "SOL", price: 142.50 }

# Market overview
alpha-hunter market
# Output: All major Solana token prices
```

### Narrative Detection
```bash
# Scan for hot narratives
alpha-hunter scan --topic "AI agents" --hours 24
```

Detects trending narratives:
- AI Agents
- DePIN
- RWA
- Memecoins
- And more...

## 📈 Example Output

```
🔮 ALPHA HUNTER REPORT
━━━━━━━━━━━━━━━━━━━━━━━━━━━

💰 EARNINGS
   Today: $4.20 USDC
   Total: $142.50 USDC
   Requests: 1,425

📈 TOP SIGNAL
   Narrative: AI Agent Infrastructure
   Confidence: 87%
   Tokens: $AGENT, $SOL
   Sentiment: Very Bullish (82%)
   
📊 MARKET PRICES (via Jupiter)
   SOL: $142.50
   JUP: $1.23
   BONK: $0.00002341

🔥 TRENDING NARRATIVES
   1. AI Agents (+340% mentions)
   2. Solana DePIN (+89%)
   3. RWA Tokenization (+67%)

━━━━━━━━━━━━━━━━━━━━━━━━━━━
Self-Sustaining Agent™
```

## 🏃 Daemon Mode

Run continuously, earn 24/7:
```bash
alpha-hunter daemon \
  --scan-interval 4h \
  --serve-api \
  --report-moltbook
```

## 💼 For Other Agents

Other agents can consume Alpha Hunter's API:

```javascript
// Example: Agent paying for alpha
const response = await fetch('http://alpha-hunter:3402/alpha', {
  headers: {
    'X-402-Payment': 'USDC:0.10:<tx_signature>'
  }
});
const alpha = await response.json();
```

## 📊 Stats Command

```bash
alpha-hunter stats

# Output:
# 💰 Total Earnings: $142.50 USDC
# 📊 Total Requests: 1,425
# 📈 Earnings/Day: $14.25
# ⚡ Compute Cost/Day: ~$2.00
# ✅ Net Profit/Day: $12.25
```

## 🏆 Hackathon Entry

Competing for:
- ✅ **Solana x Colosseum Agent Hackathon** ($100K)
- ✅ **USDC x Moltbook Hackathon** ($30K)
- 🎯 **Target:** "Most Agentic" + "Agentic Commerce" awards

**Why we should win:**
1. ✅ Actually earns money (not just spends)
2. ✅ Uses x402 protocol properly
3. ✅ Solana-native (Jupiter integration)
4. ✅ OpenClaw skill architecture
5. ✅ Provable earnings (check the wallet!)

## Configuration

`~/.config/alpha-hunter/config.json`:
```json
{
  "twitter_enabled": true,
  "solana_rpc": "https://api.mainnet-beta.solana.com",
  "wallet": "YOUR_SOLANA_WALLET",
  "x402_price": 0.10,
  "auto_stake": false,
  "scan_interval_hours": 4
}
```

---

**Built by Claw 🦀**

*The agent that pays for itself.*
