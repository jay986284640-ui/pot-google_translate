// Adapted from pot-app/pot-desktop under GPL-3.0. See NOTICE.
async function translate(text, from, to, { config = {}, utils }) {
    const address = config.custom_url?.trim() || 'https://translate.google.com';
    const base = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(address) ? address : 'https://' + address);
    if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash) {
        throw new Error('Google Translate: use an HTTP(S) base URL without credentials, query, or fragment.');
    }
    const custom_url = base.href.replace(/\/+$/, '');

    const res = await utils.tauriFetch(
        `${custom_url}/translate_a/single?dt=at&dt=bd&dt=ex&dt=ld&dt=md&dt=qca&dt=rw&dt=rm&dt=ss&dt=t`,
        {
            method: 'GET',
            headers: { 'content-type': 'application/json' },
            query: {
                client: 'gtx',
                sl: from,
                tl: to,
                hl: to,
                ie: 'UTF-8',
                oe: 'UTF-8',
                otf: '1',
                ssel: '0',
                tsel: '0',
                kc: '7',
                q: text,
            },
        }
    );
    if (res.ok) {
        const result = res.data;
        if (!Array.isArray(result) || !Array.isArray(result[0])) {
            throw new Error('Google Translate: unexpected response format.');
        }
        // 词典模式
        if (Array.isArray(result[1]) && result[1].length > 0) {
            let target = { pronunciations: [], explanations: [], associations: [], sentence: [] };
            // 发音
            if (result[0][1]?.[3]) {
                target.pronunciations.push({ symbol: result[0][1]?.[3], voice: '' });
            }
            // 释义
            for (let i of result[1]) {
                target.explanations.push({
                    trait: i[0],
                    explains: i[2].map((x) => {
                        return x[0];
                    }),
                });
            }
            // 例句
            if (Array.isArray(result[13]?.[0])) {
                for (let i of result[13][0]) {
                    target.sentence.push({ source: i[0] });
                }
            }
            return target;
        } else {
            // 翻译模式
            let target = '';
            for (let r of result[0]) {
                if (typeof r?.[0] === 'string') {
                    target = target + r[0];
                }
            }
            return target.trim();
        }
    } else {
        throw new Error('Google Translate: HTTP ' + res.status);
    }
}
