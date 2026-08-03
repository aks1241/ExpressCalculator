const express = require('express');
const app = express();
const port = 8080;

/**
 * Parse the nums query parameter into an array of numbers.
 * Returns null if invalid.
 */
function parseNums(numsQuery) {
  if (!numsQuery) return null;
  const tokens = numsQuery.split(',');
  // Reject empty tokens (e.g. "1,,3") and non-numeric tokens (e.g. "1,foo,3")
  if (tokens.some(t => t.trim() === '' || Number.isNaN(Number(t)))) return null;
  return tokens.map(Number);
}

/** Calculate the mean (average) of an array of numbers. */
function mean(nums) {
  return nums.reduce((sum, n) => sum + n, 0) / nums.length;
}

/** Calculate the median of an array of numbers. */
function median(nums) {
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Calculate the mode (most frequent value) of an array of numbers. */
function mode(nums) {
  const freq = {};
  nums.forEach(n => {
    freq[n] = (freq[n] || 0) + 1;
  });
  let maxCount = 0;
  let modeValue = null;
  for (const [key, count] of Object.entries(freq)) {
    if (count > maxCount) {
      maxCount = count;
      modeValue = Number(key);
    }
  }
  return modeValue;
}

/** Middleware to validate the nums query parameter. */
function validateNums(req, res, next) {
  const nums = parseNums(req.query.nums);
  if (nums === null) {
    return res.status(400).json({ error: 'nums must be a comma-separated list of numbers' });
  }
  if (nums.length === 0) {
    return res.status(400).json({ error: 'nums must contain at least one number' });
  }
  req.nums = nums;
  next();
}

app.get('/mean', validateNums, (req, res) => {
  res.json({ operation: 'mean', value: mean(req.nums) });
});

app.get('/median', validateNums, (req, res) => {
  res.json({ operation: 'median', value: median(req.nums) });
});

app.get('/mode', validateNums, (req, res) => {
  res.json({ operation: 'mode', value: mode(req.nums) });
});

// Only start the server when run directly (not when imported for tests)
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Calculator server listening on port ${port}`);
  });
}

module.exports = { app, parseNums, mean, median, mode, validateNums };