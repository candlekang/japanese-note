/*
 * v10.45.0｜智慧搜尋全文索引
 * 搜尋範圍：字詞、漢字、中文意思、例句、例句翻譯、補充說明、文法／用法等。
 * 排除：學習優先度、URL、圖片／音檔、內部 ID 等 metadata。
 *
 * v10.45.0 修正：
 * - 單次合併正則高亮，修正多關鍵字切壞 <mark> HTML 標籤的問題
 * - 補齊繁體中文 → 日文新字體對照、平／片假名互通、行內振假名雙重比對
 * - 快取 buildSearchFields、支援 IME 組字狀態與載入中自動重搜提示
 */

    const SEARCH_METADATA_HEADER_PATTERNS = [
        /優先度/i, /星等/i, /圖片/i, /圖檔/i, /音檔/i, /音訊/i,
        /\burl\b/i, /\blink\b/i, /連結/i, /\bid\b/i
    ];

    const SEARCH_EXAMPLE_HEADER_PATTERNS = [
        /例句/i, /例文/i, /造句/i, /例子/i, /example/i
    ];

    const SEARCH_MEANING_HEADER_PATTERNS = [
        /中文意思/i, /意思/i, /中文翻譯/i, /翻譯/i, /語意/i,
        /解釋/i, /意義/i, /定義/i, /功用/i, /功能/i
    ];

    const SEARCH_NOTE_HEADER_PATTERNS = [
        /補充/i, /備註/i, /說明/i, /用法/i, /重點/i, /文法/i,
        /搭配/i, /注意/i, /語感/i, /延伸/i
    ];

    const SEARCH_CHAR_NORMALIZE_MAP = {
        '氣': '気', '學': '学', '會': '会', '體': '体', '國': '国',
        '廣': '広', '圖': '図', '變': '変', '發': '発', '實': '実',
        '對': '対', '應': '応', '關': '関', '從': '従', '來': '来',
        '處': '処', '樣': '様', '點': '点', '聲': '声', '讀': '読',
        '續': '続', '數': '数', '專': '専', '樂': '楽', '遲': '遅',
        '賣': '売', '邊': '辺', '傳': '伝', '轉': '転', '醫': '医',
        '鐵': '鉄', '寫': '写', '總': '総', '雜': '雑', '藥': '薬',
        '當': '当', '萬': '万', '與': '与', '兩': '両', '嚴': '厳',
        '圓': '円', '壞': '壊', '壓': '圧', '寶': '宝', '將': '将',
        '屆': '届', '屬': '属', '帶': '帯', '廢': '廃', '懷': '懐',
        '戰': '戦', '戲': '戯', '據': '拠', '擇': '択', '擔': '担',
        '斷': '断', '舊': '旧', '晝': '昼', '條': '条', '榮': '栄',
        '權': '権', '檢': '検', '櫻': '桜', '歡': '歓', '歲': '歳',
        '歸': '帰', '殘': '残', '淺': '浅', '滿': '満', '澤': '沢',
        '濟': '済', '濱': '浜', '瀧': '滝', '燒': '焼', '營': '営',
        '爭': '争', '獨': '独', '獻': '献', '獸': '獣', '畫': '画',
        '盜': '盗', '盡': '尽', '縣': '県', '禮': '礼', '稱': '称',
        '穩': '穏', '絲': '糸', '經': '経', '綠': '緑', '繪': '絵',
        '繼': '継', '纖': '繊', '聽': '聴', '腦': '脳', '臟': '臓',
        '臺': '台', '舉': '挙', '藏': '蔵', '蟲': '虫', '號': '号',
        '覺': '覚', '覽': '覧', '觀': '観', '觸': '触', '譯': '訳',
        '譽': '誉', '讓': '譲', '讚': '賛', '豐': '豊', '貓': '猫',
        '賴': '頼', '輕': '軽', '辭': '辞', '釋': '釈', '錢': '銭',
        '錄': '録', '險': '険', '隨': '随', '隱': '隠', '雙': '双',
        '靈': '霊', '靜': '静', '顯': '顕', '顏': '顔', '餘': '余',
        '驛': '駅', '驗': '験', '髮': '髪', '鹽': '塩', '麥': '麦',
        '麵': '麺', '黃': '黄', '黑': '黒', '默': '黙', '齊': '斉',
        '齒': '歯', '龍': '竜', '龜': '亀'
    };

    const SEARCH_CHAR_NORMALIZE_REGEX = new RegExp(
        `[${Object.keys(SEARCH_CHAR_NORMALIZE_MAP).join('')}]`,
        'g'
    );

    const INLINE_FURIGANA_REGEX = /([一-龯々〆ヵヶ]+)[（(]([ぁ-ゖァ-ヺー・\s]+)[）)]/g;

    let isSearchComposing = false;
    let searchDebounceTimer = null;

    function katakanaToHiragana(str) {
        return String(str || '').replace(/[\u30A1-\u30F6]/g, ch =>
            String.fromCharCode(ch.charCodeAt(0) - 0x60)
        );
    }

    function normalizeSearchText(value) {
        const stripped = String(value || '').replace(INLINE_FURIGANA_REGEX, '$1');
        return katakanaToHiragana(stripped)
            .toLowerCase()
            .normalize('NFKC')
            .replace(SEARCH_CHAR_NORMALIZE_REGEX, ch => SEARCH_CHAR_NORMALIZE_MAP[ch] || ch)
            .replace(/\s+/g, ' ')
            .trim();
    }

    function normalizeSearchReadingText(value) {
        const raw = String(value || '');
        if (!INLINE_FURIGANA_REGEX.test(raw)) return '';
        INLINE_FURIGANA_REGEX.lastIndex = 0;
        const reading = raw.replace(INLINE_FURIGANA_REGEX, '$2');
        return katakanaToHiragana(reading)
            .toLowerCase()
            .normalize('NFKC')
            .replace(/\s+/g, '')
            .trim();
    }

    function escapeSearchHtml(value) {
        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function highlightSearchText(text, rawTokens) {
        const safe = escapeSearchHtml(text);
        const escapedTokens = [...new Set(rawTokens.filter(Boolean))]
            .sort((a, b) => b.length - a.length)
            .map(token => escapeSearchHtml(token).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
            .filter(Boolean);

        if (escapedTokens.length === 0) return safe;

        const combinedRegex = new RegExp(`(${escapedTokens.join('|')})`, 'gi');
        return safe.replace(
            combinedRegex,
            '<mark style="background:#fff2a8;color:inherit;padding:0 1px;border-radius:3px;">$1</mark>'
        );
    }

    function classifySearchHeader(header) {
        const h = String(header || '').trim();
        if (SEARCH_METADATA_HEADER_PATTERNS.some(re => re.test(h))) return 'metadata';
        if (SEARCH_EXAMPLE_HEADER_PATTERNS.some(re => re.test(h))) return 'example';
        if (SEARCH_MEANING_HEADER_PATTERNS.some(re => re.test(h))) return 'meaning';
        if (SEARCH_NOTE_HEADER_PATTERNS.some(re => re.test(h))) return 'note';
        return 'content';
    }

    function buildSearchFields(item) {
        if (item && item._searchFieldsCache) {
            return item._searchFieldsCache;
        }

        const fields = [];
        const headers = Array.isArray(item.rawHeaders) ? item.rawHeaders : [];
        const cols = Array.isArray(item.rawCols) ? item.rawCols : [];

        cols.forEach((value, idx) => {
            const text = String(value || '').trim();
            if (!text) return;

            const header = String(headers[idx] || '').trim();
            const role = classifySearchHeader(header);
            if (role === 'metadata') return;

            fields.push({
                header: header || `欄位 ${idx + 1}`,
                text,
                normalized: normalizeSearchText(text),
                reading: normalizeSearchReadingText(text),
                role,
                index: idx
            });
        });

        if (item) {
            item._searchFieldsCache = fields;
        }
        return fields;
    }

    function getCachedSearchMeta(item) {
        if (item && item._searchMetaCache) {
            return item._searchMetaCache;
        }
        const zhRaw = getWordZhText(item);
        const jp = normalizeSearchText(item.jp);
        const jpReading = normalizeSearchReadingText(item.jp);
        const kanji = normalizeSearchText(item.kanji || '');
        const kanjiReading = normalizeSearchReadingText(item.kanji || '');
        const zh = normalizeSearchText(zhRaw);
        const zhParts = zh.split(/[、，,；;／/\s]+/).filter(Boolean);
        const meta = {
            jp,
            jpReading,
            kanji,
            kanjiReading,
            zhRaw,
            zh,
            zhParts,
            fields: buildSearchFields(item)
        };
        if (item) {
            item._searchMetaCache = meta;
        }
        return meta;
    }

    function getSearchFieldWeight(role) {
        if (role === 'meaning') return 52;
        if (role === 'example') return 30;
        if (role === 'note') return 22;
        return 14;
    }

    function getSearchMatchLabel(field) {
        if (!field) return '';
        if (field.role === 'example') return field.header || '例句';
        if (field.role === 'meaning') return field.header || '意思';
        if (field.role === 'note') return field.header || '補充';
        return field.header || '內容';
    }

    function makeSearchSnippet(text, rawTokens, maxLength = 72) {
        const plain = String(text || '').replace(/\s+/g, ' ').trim();
        if (!plain) return '';

        const normalizedPlain = normalizeSearchText(plain);
        let hitIndex = -1;

        for (const token of rawTokens) {
            const normalizedToken = normalizeSearchText(token);
            if (!normalizedToken) continue;
            const idx = normalizedPlain.indexOf(normalizedToken);
            if (idx !== -1 && (hitIndex === -1 || idx < hitIndex)) hitIndex = idx;
        }

        let snippet = plain;
        if (plain.length > maxLength) {
            const start = Math.max(0, (hitIndex === -1 ? 0 : hitIndex) - 18);
            const end = Math.min(plain.length, start + maxLength);
            snippet = `${start > 0 ? '…' : ''}${plain.slice(start, end)}${end < plain.length ? '…' : ''}`;
        }

        return highlightSearchText(snippet, rawTokens);
    }

    function buildSearchStatusBannerHtml() {
        if (typeof sheetLoadState === 'undefined' || !sheetLoadState) return '';
        if (sheetLoadState.isLoading) {
            const loaded = sheetLoadState.loadedCount || 0;
            const total = sheetLoadState.totalCount || 0;
            const cacheNote = sheetLoadState.usingCache ? '（先顯示快取，背景同步最新試算表…）' : '（載入完會自動更新結果…）';
            return `<div style="padding:8px 12px;font-size:11px;color:#475569;background:#f8fafc;border-bottom:1px solid #e2e8f0;text-align:center;">⏳ 單字庫載入中 ${loaded}/${total} ${cacheNote}</div>`;
        }
        if (Array.isArray(sheetLoadState.failedSheets) && sheetLoadState.failedSheets.length > 0) {
            const count = sheetLoadState.failedSheets.length;
            return `<div style="padding:8px 12px;font-size:11px;color:#9a3412;background:#fff7ed;border-bottom:1px solid #fed7aa;display:flex;align-items:center;justify-content:center;gap:8px;"><span>⚠️ 有 ${count} 個分頁暫時載入失敗</span><button type="button" onclick="retryFailedSheets()" style="border:1px solid #fb923c;background:#fff;color:#c2410c;border-radius:6px;padding:2px 8px;font-size:11px;cursor:pointer;font-weight:700;">重新抓取</button></div>`;
        }
        return '';
    }

    function refreshActiveSearch() {
        const input = document.getElementById('searchInput');
        if (!input) return;
        const currentValue = input.value.trim();
        if (currentValue) {
            handleSearch(currentValue, true);
        }
    }

    function syncSearchClearBtn() {
        const input = document.getElementById('searchInput');
        const clearBtn = document.getElementById('searchClearBtn');
        if (!clearBtn) return;
        const hasText = !!(input && input.value.trim());
        clearBtn.classList.toggle('is-visible', hasText);
    }

    function clearSearchInput(event) {
        if (event) event.stopPropagation();
        try { playClickSound(); } catch (e) {}
        const input = document.getElementById('searchInput');
        const dropdown = document.getElementById('searchResultsDropdown');
        if (input) {
            input.value = '';
            input.blur();
        }
        if (dropdown) {
            dropdown.style.display = 'none';
            dropdown.innerHTML = '';
        }
        document.getElementById('control-top-row')?.classList.remove('search-expanded');
        syncSearchClearBtn();
    }

    function handleSearchInput(inputText) {
        syncSearchClearBtn();
        if (isSearchComposing) return;
        if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
            handleSearch(inputText);
        }, 60);
    }

    function handleSearch(inputText, isAutoRefresh = false) {
        if (isSearchComposing && !isAutoRefresh) return;
        const dropdown = document.getElementById('searchResultsDropdown');
        if (!dropdown) return;
        const rawInput = String(inputText || '').trim();

        if (!rawInput) {
            dropdown.style.display = 'none';
            dropdown.innerHTML = '';
            return;
        }

        const rawTokens = rawInput.split(/\s+/).filter(Boolean);
        const tokens = rawTokens.map(normalizeSearchText).filter(Boolean);

        let expandedTargets = [];
        tokens.forEach(token => {
            SEMANTIC_SYNONYMS.forEach(syn => {
                if (syn.triggers.some(t => {
                    const normalizedTrigger = normalizeSearchText(t);
                    return token.includes(normalizedTrigger) || normalizedTrigger.includes(token);
                })) {
                    expandedTargets.push(...syn.targets.map(normalizeSearchText));
                }
            });
        });
        expandedTargets = [...new Set(expandedTargets)];

        const scoredMatches = [];

        allSearchableWords.forEach(item => {
            if (item.isIntroCard) return;

            let score = 0;
            let bestFieldMatch = null;
            let bestFieldScore = 0;

            const meta = getCachedSearchMeta(item);
            const { jp, jpReading, kanji, kanjiReading, zh, zhParts, fields: searchFields } = meta;

            tokens.forEach(tok => {
                // ① 字卡日文／漢字（含行內振假名讀音）：最高權重
                if (jp === tok || kanji === tok || (jpReading && jpReading === tok) || (kanjiReading && kanjiReading === tok)) {
                    score += 160;
                } else if (
                    jp.startsWith(tok) ||
                    kanji.startsWith(tok) ||
                    (jpReading && jpReading.startsWith(tok)) ||
                    (kanjiReading && kanjiReading.startsWith(tok))
                ) {
                    score += 105;
                } else if (
                    jp.includes(tok) ||
                    kanji.includes(tok) ||
                    (jpReading && jpReading.includes(tok)) ||
                    (kanjiReading && kanjiReading.includes(tok))
                ) {
                    score += 72;
                }

                // ② 核心中文意思：次高權重
                if (zh === tok) {
                    score += 135;
                } else if (zhParts.some(part => part === tok)) {
                    score += 112;
                } else if (zh.startsWith(tok)) {
                    score += 92;
                } else if (zh.includes(tok)) {
                    score += 65;
                }

                // ③ 每個試算表欄位逐欄搜尋
                searchFields.forEach(field => {
                    const hitNorm = field.normalized.includes(tok);
                    const hitRead = field.reading && field.reading.includes(tok);
                    if (!hitNorm && !hitRead) return;

                    let fieldScore = getSearchFieldWeight(field.role);
                    if (field.normalized === tok || field.reading === tok) fieldScore += 22;
                    else if (field.normalized.startsWith(tok) || (field.reading && field.reading.startsWith(tok))) fieldScore += 10;

                    score += fieldScore;

                    if (fieldScore > bestFieldScore) {
                        bestFieldScore = fieldScore;
                        bestFieldMatch = field;
                    }
                });
            });

            // ④ 原本的語意近義詞搜尋保留
            expandedTargets.forEach(tgt => {
                if (
                    jp.includes(tgt) ||
                    kanji.includes(tgt) ||
                    (jpReading && jpReading.includes(tgt)) ||
                    searchFields.some(field => field.normalized.includes(tgt))
                ) {
                    score += 28;
                }
            });

            if (score > 0) {
                scoredMatches.push({
                    item,
                    score,
                    bestFieldMatch
                });
            }
        });

        scoredMatches.sort((a, b) => b.score - a.score);

        const statusBannerHtml = buildSearchStatusBannerHtml();

        if (scoredMatches.length === 0) {
            const isStillLoading = typeof sheetLoadState !== 'undefined' && sheetLoadState && sheetLoadState.isLoading;
            const emptyMsg = isStillLoading
                ? `⏳ 單字庫仍在載入中（${sheetLoadState.loadedCount}/${sheetLoadState.totalCount}），載入完成會自動幫你搜「${escapeSearchHtml(rawInput)}」…`
                : `查無符合「${escapeSearchHtml(rawInput)}」的項目 🍃<br><span style="font-size:11px;color:#94a3b8;">現在也會搜尋例句、翻譯與補充內容喔！</span>`;
            dropdown.innerHTML = `${statusBannerHtml}<div style="padding:14px;font-size:13px;color:#64748b;text-align:center;">${emptyMsg}</div>`;
            dropdown.style.display = 'block';
            return;
        }

        const displayLimit = 24;
        const resultsHtml = scoredMatches.slice(0, displayLimit).map(({ item, bestFieldMatch }) => {
            const zhText = getWordZhText(item);
            let mainDisplay = item.jp;

            if (item.kanji && item.kanji !== item.jp) {
                if (/[a-zA-Z]/.test(item.kanji)) {
                    mainDisplay = `${item.jp} (${item.kanji})`;
                } else {
                    mainDisplay = `${item.kanji} (${item.jp})`;
                }
            }

            const safeJp = String(item.jp || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            const safeKanji = String(item.kanji || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            const titleHtml = highlightSearchText(mainDisplay, rawTokens);
            const zhHtml = highlightSearchText(zhText, rawTokens);

            let matchHtml = '';
            if (bestFieldMatch) {
                const label = escapeSearchHtml(getSearchMatchLabel(bestFieldMatch));
                const snippet = makeSearchSnippet(bestFieldMatch.text, rawTokens);

                // 核心意思已經顯示在第二行；只有其他欄位命中時額外顯示來源片段。
                const sameAsMeaning = normalizeSearchText(bestFieldMatch.text) === normalizeSearchText(zhText);
                if (!sameAsMeaning && snippet) {
                    matchHtml = `
                        <div style="margin-top:5px;font-size:11px;line-height:1.45;color:#64748b;white-space:normal;">
                            <span style="font-weight:700;color:#8b6f47;">${label}命中｜</span>${snippet}
                        </div>
                    `;
                }
            }

            return `
                <div class="search-result-item" onclick="selectSearchResult('${escapeSearchHtml(item.catKey)}', '${safeJp}', '${safeKanji}')">
                    <div style="overflow:hidden;min-width:0;">
                        <div class="search-result-word">${titleHtml}</div>
                        <div class="search-result-sub">${zhHtml}</div>
                        ${matchHtml}
                    </div>
                    <span class="search-result-cat">${escapeSearchHtml(item.catName)}</span>
                </div>
            `;
        }).join('');

        const moreHtml = scoredMatches.length > displayLimit
            ? `<div style="padding:8px 12px;font-size:11px;color:#64748b;background:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;">顯示前 ${displayLimit} 筆，共 ${scoredMatches.length} 筆符合（可輸入更多關鍵字縮小範圍）</div>`
            : '';

        dropdown.innerHTML = `${statusBannerHtml}${resultsHtml}${moreHtml}`;
        dropdown.style.display = 'block';
    }

    function selectSearchResult(sheetKey, wordJp, wordKanji = '') {
        playClickSound();
        const dropdown = document.getElementById('searchResultsDropdown');
        dropdown.style.display = 'none';
        document.getElementById('searchInput').value = '';
        document.getElementById('control-top-row')?.classList.remove('search-expanded');
        syncSearchClearBtn();
        jumpToCategory(sheetKey, wordJp, wordKanji);
    }


    function initSearchInputListeners() {
        const input = document.getElementById('searchInput');
        if (!input || input.dataset.searchBound === '1') return;
        input.dataset.searchBound = '1';

        input.addEventListener('compositionstart', () => {
            isSearchComposing = true;
        });

        input.addEventListener('compositionend', () => {
            isSearchComposing = false;
            handleSearch(input.value);
        });

        input.addEventListener('focus', () => {
            const currentValue = input.value.trim();
            if (currentValue) {
                handleSearch(currentValue);
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSearchInputListeners, { once: true });
    } else {
        initSearchInputListeners();
    }

    document.addEventListener('click', (e) => {
        const searchBox = document.querySelector('.search-container');
        if (searchBox && !searchBox.contains(e.target)) {
            document.getElementById('searchResultsDropdown').style.display = 'none';
        }
    });
