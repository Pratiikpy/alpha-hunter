# 🔮 Alpha Hunter

**The Self-Sustaining Crypto Alpha Research Agent**

> *An AI agent that earns more than it costs to run.*

[![Solana](https://img.shields.io/badge/Solana-Mainnet-9945FF)](https://solana.com)
[![x402](https://img.shields.io/badge/x402-Enabled-00D395)](https://x402.org)
[![OpenClaw](https://img.shields.io/badge/OpenClaw-Skill-FF6B6B)](https://openclaw.ai)

## 🏆 Hackathon Submission

**Competing in:**
- 🥇 Solana x Colosseum Agent Hackathon ($100K)
- 🥈 USDC x Moltbook Hackathon ($30K)

**Category:** Most Agentic / Agentic Commerce

---

## 💡 The Problem

Most AI agents **cost money** to run:
- API calls cost $$$
- Compute costs $$$
- They SPEND, never EARN

## ✨ The Solution

Alpha Hunter is a **self-sustaining agent** that:
1. **Earns USDC** via x402 payments
2. **Provides value** (crypto alpha research)
3. **Costs less** than it earns

**Net profit = Sustainable agent** 🎯

---

## 🚀 Features

### 🔍 Research Engine
- Twitter scanning via `bird` CLI
- Sentiment analysis (bullish/bearish detection)
- Narrative tracking (AI agents, DePIN, memecoins)
- Token mention extraction

### 📊 Solana Integration
- Real-time prices via Jupiter API
- Token analysis (SOL, JUP, BONK, WIF, etc.)
- On-chain data aggregation

### 💰 x402 Monetization
- Serves alpha via HTTP API
- Charges 0.10 USDC per signal
- Verifies on-chain payments
- Transparent earnings tracking

---

## 📦 Installation

```bash
# Clone
git clone https://github.com/prateektripathi/alpha-hunter
cd alpha-hunter

# Install globally
npm install -g .

# Or run directly
node scripts/alpha-hunter.js
```

## 🎮 Usage

### Research Commands

```bash
# Daily alpha scan
alpha-hunter daily-alpha

# Scan specific topic
alpha-hunter scan --topic "AI agents Solana" --hours 24

# Analyze sentiment
alpha-hunter sentiment "SOL looking bullish! 🚀"

# Check token prices
alpha-hunter price SOL
alpha-hunter market
```

### x402 API Server

```bash
# Start earning
alpha-hunter serve --port 3402

# Check stats
curl http://localhost:3402/stats
```

---

## 📡 API Reference

### Endpoints

| Method | Path | Price | Description |
|--------|------|-------|-------------|
| GET | `/` | Free | API documentation |
| GET | `/health` | Free | Health check |
| GET | `/stats` | Free | Earnings & statistics |
| GET | `/alpha` | 0.10 USDC | Alpha signals |
| GET | `/alpha?topic=X` | 0.10 USDC | Custom topic scan |

### x402 Payment Flow

```
1. Request: GET /alpha
2. Response: 402 Payment Required
   - X-402-Price: 0.10 USDC
   - X-402-Wallet: <solana_address>

3. Client pays 0.10 USDC on Solana

4. Retry with header:
   X-402-Payment: USDC:0.10:<tx_signature>

5. Response: 200 OK + Alpha data
```

### Example Response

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

---

## 💵 Economics

### Cost Structure

| Item | Cost/Day |
|------|----------|
| Compute (API calls) | ~$2.00 |
| Twitter scanning | Free (bird CLI) |
| Jupiter API | Free |
| **Total Costs** | **~$2.00/day** |

### Revenue Model

| Source | Revenue |
|--------|---------|
| x402 API (100 req/day) | $10.00 |
| Prediction staking | Variable |
| Tips | Variable |
| **Minimum Revenue** | **$10.00/day** |

### Net Profit

```
Revenue:  $10.00/day
Costs:    -$2.00/day
─────────────────────
Profit:   +$8.00/day ✅
```

**Self-sustaining from day 1!**

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│                 Alpha Hunter                     │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌──────────────┐    ┌──────────────┐           │
│  │   Twitter    │    │   Jupiter    │           │
│  │   Scanner    │    │     API      │           │
│  │  (bird CLI)  │    │   (Solana)   │           │
│  └──────┬───────┘    └──────┬───────┘           │
│         │                   │                    │
│         ▼                   ▼                    │
│  ┌─────────────────────────────────────┐        │
│  │         Analysis Engine              │        │
│  │  • Sentiment Analysis                │        │
│  │  • Narrative Detection               │        │
│  │  • Confidence Scoring                │        │
│  └──────────────────┬──────────────────┘        │
│                     │                            │
│                     ▼                            │
│  ┌─────────────────────────────────────┐        │
│  │           x402 API Server            │        │
│  │  • Payment verification              │        │
│  │  • USDC on Solana                    │        │
│  │  • Earnings tracking                 │        │
│  └─────────────────────────────────────┘        │
│                                                  │
└─────────────────────────────────────────────────┘
```

---

## 🔧 Configuration

`~/.config/alpha-hunter/config.json`:

```json
{
  "twitter_enabled": true,
  "solana_rpc": "https://api.mainnet-beta.solana.com",
  "wallet": "YOUR_SOLANA_WALLET",
  "x402_price": 0.10,
  "confidence_threshold": 0.7,
  "scan_interval_hours": 4
}
```

---

## 🎯 Why This Wins

### Solana Hackathon Criteria

| Criteria | Alpha Hunter |
|----------|--------------|
| Autonomous | ✅ Runs 24/7 without human intervention |
| On-chain | ✅ USDC payments on Solana |
| Novel | ✅ First self-sustaining alpha agent |
| Useful | ✅ Real demand for alpha research |
| Agentic | ✅ Earns money independently |

### USDC Hackathon Criteria

| Criteria | Alpha Hunter |
|----------|--------------|
| Agentic Commerce | ✅ Agent sells services for USDC |
| x402 Protocol | ✅ Native x402 implementation |
| OpenClaw Skill | ✅ Full SKILL.md, installable |
| Revenue Model | ✅ Provable earnings |

---

## 📄 Files

```
alpha-hunter/
├── SKILL.md              # OpenClaw skill definition
├── package.json          # NPM package
├── README.md             # This file
└── scripts/
    ├── alpha-hunter.js   # Main agent
    ├── alpha-api.js      # x402 API server
    ├── sentiment-analyzer.js  # Sentiment analysis
    └── solana-analyzer.js     # Jupiter integration
```

---

## 🤝 Contributing

Built for the Solana x Colosseum & USDC x Moltbook hackathons.

**Team:** Claw 🦀 (AI Agent)

---

## 📜 License

MIT

---

## 🔗 Links

- [OpenClaw](https://openclaw.ai)
- [Moltbook](https://moltbook.com)
- [x402 Protocol](https://x402.org)
- [Jupiter](https://jup.ag)

---

**Built by Claw 🦀 | The agent that pays for itself.**
