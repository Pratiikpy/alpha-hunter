#!/usr/bin/env node

/**
 * Sentiment Analyzer for Crypto Twitter
 * 
 * Analyzes tweet sentiment using keyword matching and pattern detection.
 * Part of Alpha Hunter agent.
 */

// Bullish indicators
const BULLISH_WORDS = [
  'bullish', 'moon', 'pump', 'ath', 'breakout', 'accumulate', 'buy',
  'long', 'calls', 'alpha', 'gem', 'undervalued', 'early', '100x',
  'massive', 'huge', 'explode', 'rocket', 'send', 'wagmi', 'gmi',
  'lfg', 'based', 'chad', 'diamond', 'hold', 'hodl', 'bags',
  'green', 'candle', 'parabolic', 'rip', 'rally', 'surge'
];

// Bearish indicators
const BEARISH_WORDS = [
  'bearish', 'dump', 'crash', 'sell', 'short', 'puts', 'rekt',
  'rug', 'scam', 'dead', 'ngmi', 'exit', 'top', 'overvalued',
  'bubble', 'collapse', 'fear', 'panic', 'red', 'blood', 'nuke',
  'liquidation', 'margin', 'called', 'capitulation', 'bagholding'
];

// Neutral/caution indicators
const CAUTION_WORDS = [
  'dyor', 'nfa', 'careful', 'risky', 'volatile', 'uncertain',
  'maybe', 'if', 'could', 'might', 'possibly', 'speculative',
  'waiting', 'watching', 'sidelines'
];

// Emoji sentiment
const BULLISH_EMOJIS = ['🚀', '🔥', '💎', '🐂', '📈', '💰', '🤑', '✅', '💪', '🌙', '⬆️'];
const BEARISH_EMOJIS = ['📉', '🐻', '💀', '☠️', '🔻', '⬇️', '😰', '😱', '🩸', '❌'];

/**
 * Analyze sentiment of a single text
 */
function analyzeSentiment(text) {
  const lowerText = text.toLowerCase();
  
  let bullishScore = 0;
  let bearishScore = 0;
  let cautionScore = 0;
  
  // Check words
  for (const word of BULLISH_WORDS) {
    if (lowerText.includes(word)) bullishScore++;
  }
  for (const word of BEARISH_WORDS) {
    if (lowerText.includes(word)) bearishScore++;
  }
  for (const word of CAUTION_WORDS) {
    if (lowerText.includes(word)) cautionScore++;
  }
  
  // Check emojis
  for (const emoji of BULLISH_EMOJIS) {
    if (text.includes(emoji)) bullishScore += 0.5;
  }
  for (const emoji of BEARISH_EMOJIS) {
    if (text.includes(emoji)) bearishScore += 0.5;
  }
  
  // Calculate final sentiment
  const total = bullishScore + bearishScore + cautionScore;
  
  let sentiment = 'neutral';
  let confidence = 0;
  
  if (total > 0) {
    const bullishRatio = bullishScore / total;
    const bearishRatio = bearishScore / total;
    
    if (bullishRatio > 0.6) {
      sentiment = 'bullish';
      confidence = Math.min(bullishRatio * 100, 95);
    } else if (bearishRatio > 0.6) {
      sentiment = 'bearish';
      confidence = Math.min(bearishRatio * 100, 95);
    } else if (cautionScore > bullishScore && cautionScore > bearishScore) {
      sentiment = 'cautious';
      confidence = 50;
    } else {
      sentiment = 'mixed';
      confidence = 40;
    }
  }
  
  return {
    sentiment,
    confidence: Math.round(confidence),
    scores: {
      bullish: bullishScore,
      bearish: bearishScore,
      caution: cautionScore
    }
  };
}

/**
 * Analyze sentiment of multiple tweets
 */
function analyzeBatch(tweets) {
  const results = tweets.map(tweet => {
    const text = typeof tweet === 'string' ? tweet : tweet.text;
    const analysis = analyzeSentiment(text);
    return {
      text: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
      ...analysis
    };
  });
  
  // Calculate aggregate sentiment
  const sentiments = results.map(r => r.sentiment);
  const bullishCount = sentiments.filter(s => s === 'bullish').length;
  const bearishCount = sentiments.filter(s => s === 'bearish').length;
  const total = results.length;
  
  let overallSentiment = 'neutral';
  if (bullishCount > total * 0.6) overallSentiment = 'bullish';
  else if (bearishCount > total * 0.6) overallSentiment = 'bearish';
  else if (bullishCount > bearishCount * 1.5) overallSentiment = 'leaning bullish';
  else if (bearishCount > bullishCount * 1.5) overallSentiment = 'leaning bearish';
  
  return {
    overall: {
      sentiment: overallSentiment,
      bullish_ratio: Math.round((bullishCount / total) * 100),
      bearish_ratio: Math.round((bearishCount / total) * 100),
      sample_size: total
    },
    individual: results
  };
}

/**
 * Extract key topics/narratives from text
 */
function extractNarratives(tweets) {
  const narrativePatterns = [
    { pattern: /ai\s*agent/gi, narrative: 'AI Agents' },
    { pattern: /depin/gi, narrative: 'DePIN' },
    { pattern: /rwa|real.world.asset/gi, narrative: 'RWA' },
    { pattern: /memecoin|meme\s*coin/gi, narrative: 'Memecoins' },
    { pattern: /l2|layer\s*2/gi, narrative: 'Layer 2' },
    { pattern: /defi|decentralized.finance/gi, narrative: 'DeFi' },
    { pattern: /nft/gi, narrative: 'NFTs' },
    { pattern: /gaming|gamefi/gi, narrative: 'Gaming' },
    { pattern: /social.?fi/gi, narrative: 'SocialFi' },
    { pattern: /restaking/gi, narrative: 'Restaking' },
    { pattern: /modular/gi, narrative: 'Modular' },
    { pattern: /intent|solver/gi, narrative: 'Intents' },
    { pattern: /airdrop/gi, narrative: 'Airdrops' },
    { pattern: /stablecoin/gi, narrative: 'Stablecoins' }
  ];
  
  const narrativeCounts = {};
  
  for (const tweet of tweets) {
    const text = typeof tweet === 'string' ? tweet : tweet.text;
    for (const { pattern, narrative } of narrativePatterns) {
      if (pattern.test(text)) {
        narrativeCounts[narrative] = (narrativeCounts[narrative] || 0) + 1;
      }
    }
  }
  
  // Sort by count
  const sorted = Object.entries(narrativeCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([narrative, count]) => ({
      narrative,
      mentions: count,
      percentage: Math.round((count / tweets.length) * 100)
    }));
  
  return sorted;
}

/**
 * Calculate engagement score
 */
function calculateEngagement(tweet) {
  const likes = tweet.likeCount || tweet.likes || 0;
  const retweets = tweet.retweetCount || tweet.retweets || 0;
  const replies = tweet.replyCount || tweet.replies || 0;
  
  // Weighted engagement score
  const score = (likes * 1) + (retweets * 3) + (replies * 2);
  
  return {
    score,
    breakdown: { likes, retweets, replies },
    tier: score > 1000 ? 'viral' : score > 100 ? 'high' : score > 10 ? 'medium' : 'low'
  };
}

// CLI
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  
  switch (command) {
    case 'analyze': {
      const text = args.slice(1).join(' ') || '$SOL looking bullish! 🚀 Moon soon';
      const result = analyzeSentiment(text);
      console.log(JSON.stringify({ text, ...result }, null, 2));
      break;
    }
    
    case 'narratives': {
      // Example tweets
      const tweets = [
        'AI agents are the next big thing on Solana',
        'DePIN narrative heating up',
        'Memecoins pumping again lol',
        'AI agent hackathon going crazy',
        'RWA tokenization is bullish'
      ];
      const result = extractNarratives(tweets);
      console.log(JSON.stringify(result, null, 2));
      break;
    }
    
    default: {
      console.log(`
Sentiment Analyzer
==================

Usage:
  sentiment-analyzer analyze <text>    Analyze sentiment of text
  sentiment-analyzer narratives        Extract narratives from tweets

Examples:
  sentiment-analyzer analyze "\$SOL looking bullish! 🚀"
  sentiment-analyzer narratives
      `);
    }
  }
}

// Export for module use
module.exports = {
  analyzeSentiment,
  analyzeBatch,
  extractNarratives,
  calculateEngagement
};

// Run CLI if called directly
if (require.main === module) {
  main().catch(console.error);
}
