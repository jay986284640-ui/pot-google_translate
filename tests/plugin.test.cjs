const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
const translate = vm.runInNewContext(source + ' translate', { URL });

test('joins translations and passes the text to Pot', async () => {
    const result = await translate('a & b', 'auto', 'zh-CN', {
        utils: { tauriFetch: async (url, options) => {
            assert.equal(new URL(url).origin, 'https://translate.google.com');
            assert.equal(new URL(url).pathname, '/translate_a/single');
            assert.equal(options.query.q, 'a & b');
            assert.equal(options.query.sl, 'auto');
            assert.equal(options.query.tl, 'zh-CN');
            return { ok: true, data: [[['甲'], null, ['乙']]] };
        } },
    });
    assert.equal(result, '甲乙');
});

test('uses a custom address and preserves dictionary results', async () => {
    const data = [[['你好']], [['noun', [], [['问候']]]]];
    data[13] = [[['Hello again.']]];
    const result = await translate('hello', 'en', 'zh-CN', {
        config: { custom_url: 'example.com/proxy/' },
        utils: { tauriFetch: async (url) => {
            assert.equal(new URL(url).pathname, '/proxy/translate_a/single');
            return { ok: true, data };
        } },
    });
    assert.deepEqual(JSON.parse(JSON.stringify(result)), {
        pronunciations: [], explanations: [{ trait: 'noun', explains: ['问候'] }],
        associations: [], sentence: [{ source: 'Hello again.' }],
    });
});

test('reports HTTP and response format errors', async () => {
    await assert.rejects(translate('hello', 'en', 'zh-CN', {
        utils: { tauriFetch: async () => ({ ok: false, status: 429 }) },
    }), /HTTP 429/);
    await assert.rejects(translate('hello', 'en', 'zh-CN', {
        utils: { tauriFetch: async () => ({ ok: true, data: {} }) },
    }), /unexpected response/);
});
