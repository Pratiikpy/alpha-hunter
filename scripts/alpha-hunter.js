#!/usr/bin/env node
/**
 * Alpha Hunter - Autonomous Crypto Alpha Research Agent
 * Built for Solana x Colosseum & USDC x Moltbook Hackathons
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Config
const CONFIG_PATH = path.join(process.env.HOME, '.config/alpha-hunter/config.json');
const DATA_PATH = path.join(process.env.HOME, '.config/alpha-hunter/data');

// Default config
const DEFAULT_CONFIG = {
  twitter_enabled: true,
  solana_rpc: 'https://api.mainnet-beta.solana.com',
  auto_stake: false,
  max_stake_usdc: 10,
  confidence_threshold: 0.8,
  scan_interval_hours: 4
};

// Load or create config
function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    }
  } catch (e) {}
  
  // Create default config
  const dir = path.dirname(CONFIG_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(DEFAULT_CONFIG, null, 2));
  return DEFAULT_CONFIG;
}

// Twitter scanning via bird CLI
async function scanTwitter(topic, hours = 24) {
  console.log(`🔍 Scanning Twitter for: "${topic}" (last ${hours}h)`);
  
  try {
    const cmd = `bird search "${topic}" -n 50 --json 2>/dev/null`;
    const result = execSync(cmd, { encoding: 'utf8', timeout: 60000 });
    const tweets = JSON.parse(result);
    
    return analyzeTweets(tweets, topic);
  } catch (e) {
    console.error('Twitter scan failed:', e.message);
    return null;
  }
}

// Analyze tweets for alpha signals
function analyzeTweets(tweets, topic) {
  if (!tweets || tweets.length === 0) return null;
  
  const signals = {
    totalMentions: tweets.length,
    highEngagement: 0,
    influencerMentions: 0,
    sentiment: { positive: 0, negative: 0, neutral: 0 },
    keyAccounts: [],
    topTweets: [],
    tokens: new Map(),
    narratives: []
  };
  
  // Token pattern: $WORD or word in caps (3-6 chars)
  const tokenPattern = /\$([A-Z]{2,10})|(?:^|\s)([A-Z]{3,6})(?:\s|$)/g;
  
  tweets.forEach(tweet => {
    const engagement = (tweet.likeCount || 0) + (tweet.retweetCount || 0) * 2;
    
    // High engagement threshold
    if (engagement > 50) {
      signals.highEngagement++;
      signals.topTweets.push({
        text: tweet.text?.substring(0, 200),
        author: tweet.author?.username,
        engagement,
        id: tweet.id
      });
    }
    
    // Extract tokens mentioned
    const text = tweet.text || '';
    let match;
    while ((match = tokenPattern.exec(text)) !== null) {
      const token = match[1] || match[2];
      if (token && token.length >= 2) {
        signals.tokens.set(token, (signals.tokens.get(token) || 0) + 1);
      }
    }
    
    // Simple sentiment (can be improved with actual NLP)
    const lowerText = text.toLowerCase();
    if (lowerText.includes('bullish') || lowerText.includes('moon') || lowerText.includes('pump') || lowerText.includes('🚀')) {
      signals.sentiment.positive++;
    } else if (lowerText.includes('bearish') || lowerText.includes('dump') || lowerText.includes('scam') || lowerText.includes('rug')) {
      signals.sentiment.negative++;
    } else {
      signals.sentiment.neutral++;
    }
    
    // Track influential accounts (can be improved with follower data)
    if (engagement > 100) {
      signals.influencerMentions++;
      if (tweet.author?.username && !signals.keyAccounts.includes(tweet.author.username)) {
        signals.keyAccounts.push(tweet.author.username);
      }
    }
  });
  
  // Sort and limit top tweets
  signals.topTweets = signals.topTweets
    .sort((a, b) => b.engagement - a.engagement)
    .slice(0, 5);
  
  // Convert tokens map to sorted array
  signals.tokens = Array.from(signals.tokens.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  
  return signals;
}

// Calculate confidence score
function calculateConfidence(signals) {
  if (!signals) return 0;
  
  let score = 50; // Base score
  
  // Volume factor
  if (signals.totalMentions > 30) score += 10;
  if (signals.totalMentions > 50) score += 10;
  
  // Engagement factor
  if (signals.highEngagement > 5) score += 10;
  if (signals.highEngagement > 10) score += 10;
  
  // Influencer factor
  if (signals.influencerMentions > 3) score += 10;
  
  // Sentiment factor
  const totalSentiment = signals.sentiment.positive + signals.sentiment.negative + signals.sentiment.neutral;
  const positiveRatio = signals.sentiment.positive / (totalSentiment || 1);
  if (positiveRatio > 0.5) score += 5;
  if (positiveRatio > 0.7) score += 5;
  
  // Cap at 95
  return Math.min(95, Math.max(5, score));
}

// Generate alpha report
function generateReport(topic, signals, confidence) {
  const timestamp = new Date().toISOString();
  
  let report = `
🔮 ALPHA HUNTER REPORT
━━━━━━━━━━━━━━━━━━━━━━━━━━━
Topic: ${topic}
Generated: ${timestamp}
Confidence: ${confidence}%

📊 SIGNAL SUMMARY
• Total mentions: ${signals?.totalMentions || 0}
• High engagement posts: ${signals?.highEngagement || 0}
• Influencer mentions: ${signals?.influencerMentions || 0}

💭 SENTIMENT
• Positive: ${signals?.sentiment?.positive || 0}
• Negative: ${signals?.sentiment?.negative || 0}
• Neutral: ${signals?.sentiment?.neutral || 0}

🪙 TOKENS MENTIONED
${signals?.tokens?.map(([token, count]) => `• $${token}: ${count} mentions`).join('\n') || 'None detected'}

👤 KEY ACCOUNTS
${signals?.keyAccounts?.slice(0, 5).map(a => `• @${a}`).join('\n') || 'None detected'}

📝 TOP POSTS
${signals?.topTweets?.map((t, i) => `
${i + 1}. @${t.author} (${t.engagement} engagement)
   "${t.text}..."
`).join('') || 'None'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━
🦀 Alpha Hunter v1.0
`;

  return report;
}

// Fetch Solana token data
async function analyzeToken(tokenAddress) {
  console.log(`📊 Analyzing token: ${tokenAddress}`);
  
  try {
    // Use Jupiter API for token info (free)
    const response = await fetch(`https://token.jup.ag/strict`);
    const tokens = await response.json();
    
    const token = tokens.find(t => 
      t.address === tokenAddress || 
      t.symbol?.toUpperCase() === tokenAddress.toUpperCase()
    );
    
    if (token) {
      return {
        name: token.name,
        symbol: token.symbol,
        address: token.address,
        decimals: token.decimals,
        logoURI: token.logoURI
      };
    }
    
    return null;
  } catch (e) {
    console.error('Token analysis failed:', e.message);
    return null;
  }
}

// Main CLI
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  
  const config = loadConfig();
  
  console.log('🔮 Alpha Hunter - Autonomous Crypto Alpha Agent');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  switch (command) {
    case 'scan': {
      const topicIdx = args.indexOf('--topic');
      const topic = topicIdx !== -1 ? args[topicIdx + 1] : 'AI agents crypto';
      
      const hoursIdx = args.indexOf('--hours');
      const hours = hoursIdx !== -1 ? parseInt(args[hoursIdx + 1]) : 24;
      
      const signals = await scanTwitter(topic, hours);
      const confidence = calculateConfidence(signals);
      const report = generateReport(topic, signals, confidence);
      
      console.log(report);
      
      // Save report
      if (!fs.existsSync(DATA_PATH)) {
        fs.mkdirSync(DATA_PATH, { recursive: true });
      }
      const filename = `report-${Date.now()}.txt`;
      fs.writeFileSync(path.join(DATA_PATH, filename), report);
      console.log(`\n📁 Report saved to: ${path.join(DATA_PATH, filename)}`);
      break;
    }
    
    case 'daily-alpha': {
      console.log('🌅 Running daily alpha scan...\n');
      
      const topics = [
        'AI agents crypto Solana',
        'meme coins trending',
        'DeFi alpha',
        'NFT mint hot',
        'airdrop farming'
      ];
      
      for (const topic of topics) {
        console.log(`\n📍 Scanning: ${topic}`);
        const signals = await scanTwitter(topic, 24);
        const confidence = calculateConfidence(signals);
        
        if (confidence >= 60) {
          console.log(`   ✅ Confidence: ${confidence}% - Worth investigating`);
          if (signals?.tokens?.length > 0) {
            console.log(`   🪙 Tokens: ${signals.tokens.slice(0, 3).map(([t]) => '$' + t).join(', ')}`);
          }
        } else {
          console.log(`   ⚪ Confidence: ${confidence}% - Low signal`);
        }
      }
      break;
    }
    
    case 'analyze': {
      const tokenIdx = args.indexOf('--token');
      const token = tokenIdx !== -1 ? args[tokenIdx + 1] : null;
      
      if (!token) {
        console.log('Usage: alpha-hunter analyze --token <TOKEN_SYMBOL_OR_ADDRESS>');
        break;
      }
      
      const tokenData = await analyzeToken(token);
      if (tokenData) {
        console.log('Token found:', JSON.stringify(tokenData, null, 2));
      } else {
        console.log('Token not found in Jupiter registry');
      }
      
      // Also scan Twitter for this token
      const signals = await scanTwitter(`$${token}`, 48);
      const confidence = calculateConfidence(signals);
      const report = generateReport(`$${token}`, signals, confidence);
      console.log(report);
      break;
    }
    
    case 'help':
    default:
      console.log(`
Usage: alpha-hunter <command> [options]

Commands:
  scan --topic <topic> --hours <n>   Scan Twitter for alpha signals
  daily-alpha                        Run comprehensive daily scan
  analyze --token <symbol>           Analyze a specific token
  help                               Show this help

Examples:
  alpha-hunter scan --topic "AI agents" --hours 24
  alpha-hunter daily-alpha
  alpha-hunter analyze --token SOL

Config: ${CONFIG_PATH}
Data:   ${DATA_PATH}
`);
  }
}

main().catch(console.error);
