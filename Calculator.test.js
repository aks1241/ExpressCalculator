const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const { app, parseNums, mean, median, mode } = require('./Calculator');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => {
  server.close();
});

/** Helper to make a GET request and return { status, body } */
async function getJson(path) {
  const res = await fetch(`${baseUrl}${path}`);
  const body = await res.json();
  return { status: res.status, body };
}

describe('parseNums', () => {
  test('parses a comma-separated list of numbers', () => {
    assert.deepStrictEqual(parseNums('1,2,3'), [1, 2, 3]);
  });

  test('parses decimal and negative numbers', () => {
    assert.deepStrictEqual(parseNums('1.5,-2,3.25'), [1.5, -2, 3.25]);
  });

  test('returns null when nums is missing', () => {
    assert.strictEqual(parseNums(undefined), null);
    assert.strictEqual(parseNums(null), null);
    assert.strictEqual(parseNums(''), null);
  });

  test('returns null when a value is not a number', () => {
    assert.strictEqual(parseNums('1,foo,3'), null);
    assert.strictEqual(parseNums('1,,3'), null);
  });
});

describe('mean', () => {
  test('calculates the mean of a list', () => {
    assert.strictEqual(mean([1, 2, 3, 4]), 2.5);
  });

  test('calculates the mean of a single number', () => {
    assert.strictEqual(mean([5]), 5);
  });
});

describe('median', () => {
  test('calculates the median of an odd-length list', () => {
    assert.strictEqual(median([3, 1, 2]), 2);
  });

  test('calculates the median of an even-length list', () => {
    assert.strictEqual(median([1, 2, 3, 4]), 2.5);
  });

  test('calculates the median of an unsorted list', () => {
    assert.strictEqual(median([5, 1, 3, 2, 4]), 3);
  });
});

describe('mode', () => {
  test('finds the most frequent value', () => {
    assert.strictEqual(mode([1, 2, 2, 3]), 2);
  });

  test('returns the first most frequent value on ties', () => {
    assert.strictEqual(mode([1, 1, 2, 2, 3]), 1);
  });

  test('returns the single value when all are unique', () => {
    assert.strictEqual(mode([1, 2, 3]), 1);
  });
});

describe('GET /mean', () => {
  test('returns the mean for valid nums', async () => {
    const { status, body } = await getJson('/mean?nums=1,2,3,4');
    assert.strictEqual(status, 200);
    assert.deepStrictEqual(body, { operation: 'mean', value: 2.5 });
  });

  test('returns 400 when nums is missing', async () => {
    const { status, body } = await getJson('/mean');
    assert.strictEqual(status, 400);
    assert.ok(body.error);
  });

  test('returns 400 when nums is empty', async () => {
    const { status, body } = await getJson('/mean?nums=');
    assert.strictEqual(status, 400);
    assert.ok(body.error);
  });

  test('returns 400 when nums contains non-numbers', async () => {
    const { status, body } = await getJson('/mean?nums=1,foo,3');
    assert.strictEqual(status, 400);
    assert.ok(body.error);
  });
});

describe('GET /median', () => {
  test('returns the median for valid nums', async () => {
    const { status, body } = await getJson('/median?nums=3,1,2');
    assert.strictEqual(status, 200);
    assert.deepStrictEqual(body, { operation: 'median', value: 2 });
  });

  test('returns 400 when nums is missing', async () => {
    const { status, body } = await getJson('/median');
    assert.strictEqual(status, 400);
    assert.ok(body.error);
  });

  test('returns 400 when nums is empty', async () => {
    const { status, body } = await getJson('/median?nums=');
    assert.strictEqual(status, 400);
    assert.ok(body.error);
  });

  test('returns 400 when nums contains non-numbers', async () => {
    const { status, body } = await getJson('/median?nums=1,,3');
    assert.strictEqual(status, 400);
    assert.ok(body.error);
  });
});

describe('GET /mode', () => {
  test('returns the mode for valid nums', async () => {
    const { status, body } = await getJson('/mode?nums=1,2,2,3');
    assert.strictEqual(status, 200);
    assert.deepStrictEqual(body, { operation: 'mode', value: 2 });
  });

  test('returns 400 when nums is missing', async () => {
    const { status, body } = await getJson('/mode');
    assert.strictEqual(status, 400);
    assert.ok(body.error);
  });

  test('returns 400 when nums is empty', async () => {
    const { status, body } = await getJson('/mode?nums=');
    assert.strictEqual(status, 400);
    assert.ok(body.error);
  });

  test('returns 400 when nums contains non-numbers', async () => {
    const { status, body } = await getJson('/mode?nums=foo,2,3');
    assert.strictEqual(status, 400);
    assert.ok(body.error);
  });
});