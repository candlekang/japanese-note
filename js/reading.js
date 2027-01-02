/*
 * v10.54.0｜📚 活版短文閱讀模組（點一句讀一句 ＋ 整篇連播 ＋ 單字快查 ＋ 文章克漏字測驗）
 * 資料來源：Google 試算表「閱讀短文」分頁（READING_SHEET_URL），含本地快取與內建示範短文 fallback。
 */

(function () {
    const READING_CACHE_KEY = 'kyoto_reading_stories_v1';
    const READING_CACHE_TTL = 10 * 60 * 1000; // 10 分鐘

    const FALLBACK_STORIES = [
        {
            title: '屋台の焼きそばと、猫のベル',
            tag: '🐾 溫馨日常',
            level: 'N4〜N3',
            vocab: ['焼きそば', '屋外', '明かり', '首輪', 'ベル', 'エサ', '幸せそうに', 'なんだか', '〜ちゃう', '〜ますように'],
            content: `夕方(ゆうがた)、屋外(おくがい)のイベントで熱々(あつあつ)の焼きそば(やきそば)を買(か)いました。\n傍晚時，我在戶外活動買了一份熱騰騰的日式炒麵。\n\n街(まち)の明かり(あかり)がつき始(はじ)めたころ、曲(ま)がり角(かど)で小(ちい)さい猫(ねこ)に出会(であ)いました。\n在街燈開始亮起的時候，我在轉角遇見了一隻小貓。\n\n猫(ねこ)の首輪(くびわ)には赤(あか)いベルがついていて、歩(ある)くたびにチリンと鳴(な)ります。\n貓咪的項圈上掛著紅色鈴鐺，每走一步就會清脆地響起來。\n\n近(ちか)くの店員(てんいん)さんがエサをあげると、猫(ねこ)は本当(ほんとう)に幸せそうに(しあわせそうに)食(た)べ始(はじ)めました。\n附近的店員餵了牠飼料，貓咪就看起來一臉幸福地吃了起來。\n\nその姿(すがた)を見(み)ていたら、なんだか私(わたし)まで笑顔(えがお)になっちゃいました。\n看著牠那副模樣，我不知怎麼地也跟著笑出來了。\n\nこの町(まち)の猫(ねこ)たちが、これからもずっと幸せになりますように。\n願這座城市的貓咪們，今後也能一直幸福下去。`,
            clozeTargets: ['焼きそば', '明かり', '首輪', 'ベル', '幸せそうに', 'なんだか']
        },
        {
            title: '本音で語る、新しい企画',
            tag: '💼 職場企劃',
            level: 'N3',
            vocab: ['状況', '代理店', 'コスト', '利益', '効率のいい', '説得します', '本音', '素直', '現実的', '無理しない'],
            content: `今日(きょう)は広告(こうこく)代理店(だいりてん)との会議(かいぎ)で、新(あたら)しい企画(きかく)の状況(じょうきょう)を共有(きょうゆう)しました。\n今天在與廣告代理商的會議上，分享了新企劃的最新狀況。\n\n最初(さいしょ)はコストが高(たか)すぎて、利益(りえき)が出(で)ないのではないかと心配(しんぱい)でした。\n一開始很擔心成本太高，會不會根本賺不到利潤。\n\nそこで、もっと効率のいい(こうりつのいい)方法(ほうほう)を考(かんが)え、現実的(げんじつてき)な計画(けいかく)に直(なお)しました。\n於是我們想了更有效率的方法，修改成更務實可行的計畫。\n\n会議(かいぎ)では数字(すうじ)を見(み)せながら上司(じょうし)を説得(せっとく)して、ようやくOKをもらえました。\n會議中一邊展示數據一邊說服了上司，終於拿到了核准。\n\n仕事(しごと)の後(あと)、同僚(どうりょう)に「本当(ほんとう)はすごく緊張(きんちょう)していた」と素直(すなお)に本音(ほんね)を話(はな)しました。\n下班後，我坦率地向同事說出真心話：「其實我剛才超級緊張的。」\n\n同僚(どうりょう)は「よく頑張(がんば)ったね、今夜(こんや)は無理(むり)しないでゆっくり休(やす)んで」と笑(わら)ってくれました。\n同事笑著對我說：「你做得超棒，今晚別硬撐，好好休息吧。」`,
            clozeTargets: ['代理店', 'コスト', '利益', '効率のいい', '素直', '本音']
        },
        {
            title: '夢が叶う日、ドキドキの冒険',
            tag: '✨ 勵志小故事',
            level: 'N4〜N3',
            vocab: ['夢が叶う', 'ドキドキ', '冒険', '最後尾', '混雑', '入場', '少しずつ', 'むしろ', '〜みたいに', '本当は'],
            content: `ずっと行(い)きたかった日本(にほん)の展示会(てんじかい)に行(い)けることになり、ついに夢が叶う(ゆめがかなう)日(ひ)が来(き)ました。\n終於要去一直很想去的日本展覽，夢想成真的日子到來了。\n\n会場(かいじょう)の前(まえ)はすごい混雑(こんざつ)で、私(わたし)はスタッフに案内(あんない)されて最後尾(さいこうび)に並(なら)びました。\n會場前面人潮非常擁擠，我在工作人員的引導下排到了隊伍最尾端。\n\n順番(じゅんばん)を待(ま)っている間(あいだ)、胸(むね)がドキドキして落(お)ち着(つ)きませんでした。\n排隊等待進場的期間，心跳撲通撲通加速，完全靜不下來。\n\n本当は(ほんとうは)一人(ひとり)で参加(さんか)するのが少(すこ)し不安(ふあん)でしたが、むしろ自由(じゆう)で楽(たの)しかったです。\n其實一個人參加原本有點不安，但反而覺得很自由又開心。\n\nいよいよ入場(にゅうじょう)すると、中(なか)は映画(えいが)みたいにきれいな世界(せかい)で、まるで冒険(ぼうけん)している気分(きぶん)でした。\n終於進場之後，裡面像電影一樣美，簡直就像在冒險一樣。\n\n毎日(まいにち)少しずつ(すこしずつ)日本語(にほんご)を勉強(べんきょう)してきて、本当(ほんとう)によかったと思(おも)います。\n每天一點一點地學日文累積到現在，真的覺得太好了。`,
            clozeTargets: ['混雑', '最後尾', 'ドキドキ', '本当は', 'むしろ', '少しずつ']
        }
    ];

    const state = {
        stories: [],
        loadedFromSheet: false,
        loading: false,
        activeStoryIdx: 0,
        subMode: 'read',       // 'read' | 'cloze'
        showFurigana: true,
        showTranslation: true,
        activeSentenceIdx: -1,
        isAutoPlaying: false,
        autoPlayToken: 0,
        selectedVocab: null,
        // Cloze state
        clozeBlanks: [],       // [{ id, answer, options, chosen }]
        activeBlankId: null,
        clozeSubmitted: false
    };

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function stripFurigana(text) {
        return String(text || '').replace(/([一-龯々〆ヵヶぁ-ゖァ-ヺー]+)[（(]([ぁ-ゖァ-ヺー・\s]+)[）)]/g, '$1');
    }

    // 將「漢字(かな)」轉成日本書籍標準 <ruby>漢字<rt>かな</rt></ruby>，完全消除括號干擾！
    function formatRubyHtml(text, showFurigana) {
        const raw = String(text || '');
        if (!showFurigana) {
            return escapeHtml(stripFurigana(raw));
        }
        // 只匹配「以漢字開頭」的詞（可含中間或結尾的送假名，如 焼きそば、幸せそうに、少しずつ、効率のいい），
        // 絕不會把前面的助詞（の、を、で）或片假名吸進 ruby 裡！
        const re = /([一-龯々〆ヵヶ][一-龯々〆ヵヶぁ-ゖ]{0,8})[（(]([ぁ-ゖァ-ヺー・\s]+)[）)]/g;
        let out = '';
        let lastIdx = 0;
        let m;
        while ((m = re.exec(raw)) !== null) {
            if (m.index > lastIdx) {
                out += escapeHtml(raw.slice(lastIdx, m.index));
            }
            const base = m[1];
            const rt = m[2].trim();
            out += `<ruby class="reading-ruby">${escapeHtml(base)}<rt>${escapeHtml(rt)}</rt></ruby>`;
            lastIdx = re.lastIndex;
        }
        if (lastIdx < raw.length) {
            out += escapeHtml(raw.slice(lastIdx));
        }
        // 若仍有極少數純假名括號，直接去除括號保持閱讀清爽
        return out.replace(/[（(]([ぁ-ゖァ-ヺー・\s]+)[）)]/g, '');
    }

    function parseStorySentences(content) {
        const blocks = String(content || '').trim().split(/\n\s*\n/).filter(Boolean);
        return blocks.map(block => {
            const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
            return {
                jp: lines[0] || '',
                zh: lines.slice(1).join(' ') || ''
            };
        }).filter(s => s.jp);
    }

    function parseStoriesFromCSV(csvText) {
        if (typeof parseCSVText !== 'function') return [];
        const rows = parseCSVText(csvText);
        if (!rows || rows.length < 2) return [];
        const out = [];
        for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r || !r[0] || !r[4]) continue;
            const splitList = (v) => String(v || '').split(/[、,，\n]/).map(s => s.trim()).filter(Boolean);
            out.push({
                title: String(r[0] || '').trim(),
                tag: String(r[1] || '📖 日文短文').trim(),
                level: String(r[2] || 'N4〜N3').trim(),
                vocab: splitList(r[3]),
                content: String(r[4] || '').trim(),
                clozeTargets: splitList(r[5])
            });
        }
        return out;
    }

    async function fetchReadingStories(forceRefresh = false) {
        if (!forceRefresh) {
            try {
                const raw = localStorage.getItem(READING_CACHE_KEY);
                if (raw) {
                    const cached = JSON.parse(raw);
                    if (cached && Array.isArray(cached.stories) && cached.stories.length > 0 && (Date.now() - cached.ts < READING_CACHE_TTL)) {
                        state.stories = cached.stories;
                        state.loadedFromSheet = true;
                        return;
                    }
                }
            } catch (e) {}
        }

        if (typeof READING_SHEET_URL === 'string' && READING_SHEET_URL) {
            state.loading = true;
            try {
                const url = READING_SHEET_URL + (forceRefresh ? `&_t=${Date.now()}` : '');
                const res = await fetch(url);
                if (res.ok) {
                    const text = await res.text();
                    const parsed = parseStoriesFromCSV(text);
                    if (parsed.length > 0) {
                        state.stories = parsed;
                        state.loadedFromSheet = true;
                        try {
                            localStorage.setItem(READING_CACHE_KEY, JSON.stringify({ ts: Date.now(), stories: parsed }));
                        } catch (e) {}
                        state.loading = false;
                        return;
                    }
                }
            } catch (e) {
                console.warn('[Reading] Sheet fetch failed, using fallback:', e);
            }
            state.loading = false;
        }

        if (state.stories.length === 0) {
            state.stories = FALLBACK_STORIES.slice();
        }
    }

    function lookupVocabInUserDeck(term) {
        const cleanTerm = term.replace(/^[〜～]/, '').trim();
        if (!cleanTerm || typeof allCategoriesData === 'undefined') return null;
        for (const key of Object.keys(allCategoriesData)) {
            const list = allCategoriesData[key] || [];
            for (const w of list) {
                if (!w || w.isIntroCard) continue;
                const jp = (w.jp || '').trim();
                const kanji = (w.kanji || '').trim();
                if (jp === term || kanji === term || jp === cleanTerm || kanji === cleanTerm ||
                    (kanji && kanji.includes(cleanTerm) && cleanTerm.length >= 2)) {
                    const zh = typeof getWordZhText === 'function' ? getWordZhText(w) : (w.zh || '');
                    return {
                        jp,
                        kanji,
                        catName: w.catName || '',
                        zh: zh || '（可點擊上方翻卡複習查看完整詳解）'
                    };
                }
            }
        }
        return null;
    }

    function buildClozeForStory(story) {
        const sentences = parseStorySentences(story.content);
        const targets = (story.clozeTargets && story.clozeTargets.length > 0)
            ? story.clozeTargets
            : story.vocab.slice(0, 5);

        const pool = Array.from(new Set([
            ...targets,
            ...(story.vocab || []).filter(v => !v.startsWith('〜') && !v.startsWith('～')),
            '状況', '計画', '気持ち', '笑顔', '準備', '約束', '時間', '場所'
        ]));

        const blanks = [];
        const usedTargetSet = new Set();

        sentences.forEach((s, sIdx) => {
            const plainJp = stripFurigana(s.jp);
            for (const target of targets) {
                if (usedTargetSet.has(target)) continue;
                if (plainJp.includes(target)) {
                    usedTargetSet.add(target);
                    // Build 3 distractors
                    const distractors = pool
                        .filter(p => p !== target && !p.includes(target) && !target.includes(p))
                        .sort(() => Math.random() - 0.5)
                        .slice(0, 3);
                    const options = [target, ...distractors].sort(() => Math.random() - 0.5);
                    blanks.push({
                        id: blanks.length + 1,
                        sentenceIdx: sIdx,
                        answer: target,
                        options,
                        chosen: ''
                    });
                }
            }
        });

        state.clozeBlanks = blanks;
        state.activeBlankId = blanks.length > 0 ? blanks[0].id : null;
        state.clozeSubmitted = false;
    }

    function stopReadingAutoPlay() {
        state.isAutoPlaying = false;
        state.autoPlayToken++;
        try {
            if (typeof globalTTSAudio !== 'undefined') {
                globalTTSAudio.onended = null;
                globalTTSAudio.onerror = null;
                globalTTSAudio.pause();
            }
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        } catch (e) {}
    }

    function playSingleSentence(idx, event) {
        if (event) event.stopPropagation();
        stopReadingAutoPlay();
        const story = state.stories[state.activeStoryIdx];
        if (!story) return;
        const sentences = parseStorySentences(story.content);
        const s = sentences[idx];
        if (!s) return;

        state.activeSentenceIdx = idx;
        renderReadingUI();
        if (typeof speakExampleJP === 'function') {
            speakExampleJP(null, s.jp);
        }
    }

    function toggleAutoPlayAll() {
        if (state.isAutoPlaying) {
            stopReadingAutoPlay();
            renderReadingUI();
            return;
        }
        const story = state.stories[state.activeStoryIdx];
        if (!story) return;
        const sentences = parseStorySentences(story.content);
        if (sentences.length === 0) return;

        state.isAutoPlaying = true;
        const token = ++state.autoPlayToken;

        const playNext = (idx) => {
            if (!state.isAutoPlaying || token !== state.autoPlayToken || idx >= sentences.length) {
                state.isAutoPlaying = false;
                state.activeSentenceIdx = -1;
                renderReadingUI();
                return;
            }
            state.activeSentenceIdx = idx;
            renderReadingUI();

            const raw = sentences[idx].jp;
            const ttsText = typeof normalizeJapaneseReadingForTTS === 'function'
                ? normalizeJapaneseReadingForTTS(raw)
                : stripFurigana(raw);
            const cleaned = typeof cleanTextForSpeech === 'function' ? cleanTextForSpeech(ttsText).trim() : ttsText;

            if (typeof globalTTSAudio !== 'undefined' && cleaned) {
                const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=ja&client=tw-ob&q=${encodeURIComponent(cleaned)}`;
                globalTTSAudio.onended = () => {
                    if (token === state.autoPlayToken && state.isAutoPlaying) {
                        setTimeout(() => playNext(idx + 1), 450);
                    }
                };
                globalTTSAudio.onerror = () => {
                    if (token === state.autoPlayToken && state.isAutoPlaying) {
                        setTimeout(() => playNext(idx + 1), 600);
                    }
                };
                globalTTSAudio.src = ttsUrl;
                const p = globalTTSAudio.play();
                if (p && p.catch) {
                    p.catch(() => {
                        if ('speechSynthesis' in window) {
                            const u = new SpeechSynthesisUtterance(cleaned);
                            u.lang = 'ja-JP';
                            u.rate = 0.95;
                            u.onend = () => {
                                if (token === state.autoPlayToken && state.isAutoPlaying) {
                                    setTimeout(() => playNext(idx + 1), 450);
                                }
                            };
                            window.speechSynthesis.speak(u);
                        }
                    });
                }
            }
        };

        playNext(0);
    }

    function renderSentenceWithBlanks(sentenceJp, sentenceIdx) {
        const sentenceBlanks = state.clozeBlanks.filter(b => b.sentenceIdx === sentenceIdx);
        if (sentenceBlanks.length === 0) return formatRubyHtml(sentenceJp, state.showFurigana);

        // 先把目標詞（含後方可選假名括號）換成唯一占位符，再將剩餘文字轉成 <ruby>，最後替換回填空按鈕
        let working = String(sentenceJp || '');
        const tokenMap = [];
        sentenceBlanks.forEach(blank => {
            const escapedAns = blank.answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            // 允許目標詞內部也可能帶假名括號，或直接緊接假名括號
            const pattern = new RegExp(escapedAns + '(?:[（(][^）)]*[）)])?');
            const token = `@@BLANK_${blank.id}@@`;
            if (pattern.test(working)) {
                working = working.replace(pattern, token);
                tokenMap.push({ token, blank });
            } else {
                // fallback: 剝掉括號再比對
                const plain = stripFurigana(working);
                if (plain.includes(blank.answer)) {
                    working = plain.replace(blank.answer, token);
                    tokenMap.push({ token, blank });
                }
            }
        });

        let html = formatRubyHtml(working, state.showFurigana);
        tokenMap.forEach(({ token, blank }) => {
            let cls = 'reading-blank-btn';
            let label = `①②③④⑤⑥⑦⑧⑨⑩`[blank.id - 1] || `(${blank.id})`;
            let text = `${label} ＿＿＿`;

            if (state.activeBlankId === blank.id && !state.clozeSubmitted) {
                cls += ' is-active';
            }
            if (blank.chosen) {
                text = `${label} ${escapeHtml(blank.chosen)}`;
                cls += ' is-filled';
            }
            if (state.clozeSubmitted) {
                if (blank.chosen === blank.answer) {
                    cls += ' is-correct';
                    text = `✓ ${escapeHtml(blank.chosen)}`;
                } else {
                    cls += ' is-wrong';
                    text = `✗ ${escapeHtml(blank.chosen || '未填')} → ${escapeHtml(blank.answer)}`;
                }
            }

            const btnHtml = `<button type="button" class="${cls}" onclick="window.ReadingApp.selectBlank(${blank.id}, event)">${text}</button>`;
            html = html.replace(token, btnHtml);
        });
        return html;
    }

    function renderReadingUI() {
        const container = document.getElementById('reading-section');
        if (!container) return;

        if (state.stories.length === 0) {
            container.innerHTML = `<div class="reading-card"><p style="text-align:center; padding:24px;">📖 正在載入活版短文...</p></div>`;
            return;
        }

        const story = state.stories[state.activeStoryIdx] || state.stories[0];
        const sentences = parseStorySentences(story.content);

        // Story selector pills
        const selectorHtml = state.stories.map((st, idx) => `
            <button type="button" class="reading-story-tab ${idx === state.activeStoryIdx ? 'is-active' : ''}"
                onclick="window.ReadingApp.selectStory(${idx})">
                <span class="reading-story-tag">${escapeHtml(st.tag)}</span>
                <span class="reading-story-name">${escapeHtml(st.title)}</span>
            </button>
        `).join('');

        // Vocab chips
        const vocabHtml = (story.vocab || []).map(v => `
            <button type="button" class="reading-vocab-chip ${state.selectedVocab && state.selectedVocab.term === v ? 'is-active' : ''}"
                onclick="window.ReadingApp.inspectVocab('${escapeHtml(v).replace(/'/g, "\\'")}')">
                ${escapeHtml(v)}
            </button>
        `).join('');

        const vocabPopoverHtml = state.selectedVocab ? `
            <div class="reading-vocab-popover">
                <div class="reading-vocab-popover-head">
                    <strong>🔖 ${escapeHtml(state.selectedVocab.term)}</strong>
                    ${state.selectedVocab.catName ? `<span class="reading-vocab-pos">${escapeHtml(state.selectedVocab.catName)}</span>` : ''}
                    <button type="button" class="reading-mini-btn" onclick="speakWordDirectly(event, '${escapeHtml(state.selectedVocab.term).replace(/'/g, "\\'")}')">🔊 再聽一次</button>
                    <button type="button" class="reading-close-x" onclick="window.ReadingApp.closeVocab()">✕</button>
                </div>
                <div class="reading-vocab-popover-body">${escapeHtml(state.selectedVocab.zh)}</div>
            </div>
        ` : '';

        // Sentences body
        let bodyHtml = '';
        if (state.subMode === 'read') {
            bodyHtml = sentences.map((s, idx) => {
                const jpHtml = formatRubyHtml(s.jp, state.showFurigana);
                const isActive = state.activeSentenceIdx === idx;
                return `
                    <div class="reading-sentence-item ${isActive ? 'is-speaking' : ''}" onclick="window.ReadingApp.playSentence(${idx}, event)">
                        <div class="reading-sentence-jp">
                            <span class="reading-spk-icon">${isActive ? '🔊' : '🔈'}</span>
                            <span class="reading-sentence-text">${jpHtml}</span>
                        </div>
                        ${state.showTranslation && s.zh ? `<div class="reading-sentence-zh">${escapeHtml(s.zh)}</div>` : ''}
                    </div>
                `;
            }).join('');
        } else {
            // Cloze mode
            bodyHtml = sentences.map((s, idx) => `
                <div class="reading-sentence-item is-cloze">
                    <div class="reading-sentence-jp"><span class="reading-sentence-text">${renderSentenceWithBlanks(s.jp, idx)}</span></div>
                    ${state.showTranslation && s.zh ? `<div class="reading-sentence-zh">${escapeHtml(s.zh)}</div>` : ''}
                </div>
            `).join('');
        }

        // Cloze interaction dock
        let clozeDockHtml = '';
        if (state.subMode === 'cloze') {
            const activeBlank = state.clozeBlanks.find(b => b.id === state.activeBlankId);
            const filledCount = state.clozeBlanks.filter(b => b.chosen).length;
            const totalCount = state.clozeBlanks.length;

            if (!state.clozeSubmitted && activeBlank) {
                const numChar = `①②③④⑤⑥⑦⑧⑨⑩`[activeBlank.id - 1] || `(${activeBlank.id})`;
                clozeDockHtml = `
                    <div class="reading-cloze-dock">
                        <div class="reading-cloze-dock-title">✍️ 請為第 <strong>${numChar}</strong> 格選擇最適合的單字（已填 ${filledCount} / ${totalCount}）</div>
                        <div class="reading-cloze-options">
                            ${activeBlank.options.map(opt => `
                                <button type="button" class="reading-cloze-opt ${activeBlank.chosen === opt ? 'is-selected' : ''}"
                                    onclick="window.ReadingApp.chooseOption(${activeBlank.id}, '${escapeHtml(opt).replace(/'/g, "\\'")}')">
                                    ${escapeHtml(opt)}
                                </button>
                            `).join('')}
                        </div>
                        <div class="reading-cloze-actions">
                            <button type="button" class="reading-submit-btn" onclick="window.ReadingApp.submitCloze()" ${filledCount === 0 ? 'disabled' : ''}>
                                ✅ 送出批改（${filledCount}/${totalCount}）
                            </button>
                            <button type="button" class="reading-reset-btn" onclick="window.ReadingApp.resetCloze()">🔄 重來</button>
                        </div>
                    </div>
                `;
            } else if (state.clozeSubmitted) {
                const correctCount = state.clozeBlanks.filter(b => b.chosen === b.answer).length;
                const allCorrect = correctCount === totalCount && totalCount > 0;
                clozeDockHtml = `
                    <div class="reading-cloze-result ${allCorrect ? 'is-perfect' : ''}">
                        <div class="reading-cloze-score">
                            ${allCorrect ? '🎉 完美全對！' : '📝 批改完成！'} 答對 <strong>${correctCount} / ${totalCount}</strong> 題
                        </div>
                        <div class="reading-cloze-actions">
                            <button type="button" class="reading-submit-btn" onclick="window.ReadingApp.setSubMode('read')">🔊 切回聽讀模式朗讀整篇</button>
                            <button type="button" class="reading-reset-btn" onclick="window.ReadingApp.resetCloze()">🔄 再挑戰一次</button>
                        </div>
                    </div>
                `;
            }
        }

        container.innerHTML = `
            <div class="reading-wrapper">
                <div class="reading-top-bar">
                    <div class="reading-top-title">📚 活版短文閱讀器 <span class="reading-count-pill">共 ${state.stories.length} 篇</span></div>
                    <button type="button" class="reading-sync-btn" onclick="window.ReadingApp.refreshStories()">🔄 同步新文章</button>
                </div>

                <div class="reading-story-selector">${selectorHtml}</div>

                <div class="reading-paper">
                    <div class="reading-paper-header">
                        <div class="reading-meta-badges">
                            <span class="reading-badge-tag">${escapeHtml(story.tag)}</span>
                            <span class="reading-badge-level">${escapeHtml(story.level)}</span>
                        </div>
                        <h2 class="reading-article-title">${escapeHtml(story.title)}</h2>
                    </div>

                    <div class="reading-mode-switch">
                        <button type="button" class="reading-mode-btn ${state.subMode === 'read' ? 'is-active' : ''}" onclick="window.ReadingApp.setSubMode('read')">🔊 點句聽讀</button>
                        <button type="button" class="reading-mode-btn ${state.subMode === 'cloze' ? 'is-active' : ''}" onclick="window.ReadingApp.setSubMode('cloze')">✍️ 文章克漏字</button>
                    </div>

                    <div class="reading-toolbar">
                        ${state.subMode === 'read' ? `
                            <button type="button" class="reading-tool-btn primary" onclick="window.ReadingApp.toggleAutoPlay()">
                                ${state.isAutoPlaying ? '⏹ 停止連播' : '▶ 整篇連播'}
                            </button>
                        ` : ''}
                        <button type="button" class="reading-tool-btn ${state.showFurigana ? 'is-on' : ''}" onclick="window.ReadingApp.toggleFurigana()">
                            あ 假名：${state.showFurigana ? '開' : '關'}
                        </button>
                        <button type="button" class="reading-tool-btn ${state.showTranslation ? 'is-on' : ''}" onclick="window.ReadingApp.toggleTranslation()">
                            譯 中文：${state.showTranslation ? '開' : '關'}
                        </button>
                    </div>

                    <div class="reading-vocab-section">
                        <div class="reading-vocab-label">🏷️ 本篇重點單字（點擊發音＋快查意思）：</div>
                        <div class="reading-vocab-chips">${vocabHtml}</div>
                        ${vocabPopoverHtml}
                    </div>

                    <div class="reading-hint-line">
                        ${state.subMode === 'read'
                            ? '💡 點擊任一句日文即可用自然語音朗讀該句'
                            : '💡 點擊文章內的編號空格，從下方四選一填入正確單字'}
                    </div>

                    <div class="reading-sentences-list">${bodyHtml}</div>
                    ${clozeDockHtml}
                </div>
            </div>
        `;
    }

    window.ReadingApp = {
        async init() {
            renderReadingUI();
            if (state.stories.length === 0) {
                await fetchReadingStories(false);
                if (state.stories.length > 0) {
                    buildClozeForStory(state.stories[state.activeStoryIdx]);
                }
                renderReadingUI();
            }
        },
        stopAudio: stopReadingAutoPlay,
        async refreshStories() {
            stopReadingAutoPlay();
            await fetchReadingStories(true);
            state.activeStoryIdx = 0;
            state.selectedVocab = null;
            if (state.stories.length > 0) buildClozeForStory(state.stories[0]);
            renderReadingUI();
        },
        selectStory(idx) {
            stopReadingAutoPlay();
            state.activeStoryIdx = idx;
            state.activeSentenceIdx = -1;
            state.selectedVocab = null;
            buildClozeForStory(state.stories[idx]);
            renderReadingUI();
        },
        setSubMode(mode) {
            stopReadingAutoPlay();
            state.subMode = mode;
            if (mode === 'cloze' && state.clozeBlanks.length === 0 && state.stories[state.activeStoryIdx]) {
                buildClozeForStory(state.stories[state.activeStoryIdx]);
            }
            renderReadingUI();
        },
        toggleFurigana() {
            state.showFurigana = !state.showFurigana;
            renderReadingUI();
        },
        toggleTranslation() {
            state.showTranslation = !state.showTranslation;
            renderReadingUI();
        },
        playSentence: playSingleSentence,
        toggleAutoPlay: toggleAutoPlayAll,
        inspectVocab(term) {
            if (typeof speakWordDirectly === 'function') {
                speakWordDirectly(null, term);
            }
            const found = lookupVocabInUserDeck(term);
            state.selectedVocab = {
                term,
                catName: found ? found.catName : '',
                zh: found ? found.zh : '本篇重點詞彙（點擊右側「再聽一次」可重複聽發音）'
            };
            renderReadingUI();
        },
        closeVocab() {
            state.selectedVocab = null;
            renderReadingUI();
        },
        selectBlank(id, event) {
            if (event) event.stopPropagation();
            if (state.clozeSubmitted) return;
            state.activeBlankId = id;
            renderReadingUI();
        },
        chooseOption(blankId, opt) {
            if (state.clozeSubmitted) return;
            const b = state.clozeBlanks.find(x => x.id === blankId);
            if (!b) return;
            b.chosen = opt;
            if (typeof playClickSound === 'function') playClickSound();
            // Auto-advance to next unfilled blank
            const nextUnfilled = state.clozeBlanks.find(x => !x.chosen);
            if (nextUnfilled) state.activeBlankId = nextUnfilled.id;
            renderReadingUI();
        },
        submitCloze() {
            if (state.clozeSubmitted) return;
            state.clozeSubmitted = true;
            const correctCount = state.clozeBlanks.filter(b => b.chosen === b.answer).length;
            const total = state.clozeBlanks.length;
            const expGain = (correctCount === total && total > 0) ? 30 : correctCount * 5;
            if (expGain > 0 && typeof addExp === 'function') {
                try { addExp(expGain); } catch (e) {}
            }
            renderReadingUI();
        },
        resetCloze() {
            const story = state.stories[state.activeStoryIdx];
            if (story) buildClozeForStory(story);
            renderReadingUI();
        }
    };
})();
