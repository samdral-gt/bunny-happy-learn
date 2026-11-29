// 智慧熟練度引擎、自然語音/音效服務與貼紙冊儲存管理
(function () {
  const STORAGE_KEY = "bunny_happy_learn_v1";

  // 32 款可收集的可愛貼紙（前 3 款致敬原畫中的小火車、小黃鴨、彩色皮球！）
  const STICKER_CATALOG = [
    { id: "stk_train", emoji: "🚂", name: "紅色小火車" },
    { id: "stk_duck", emoji: "🦆", name: "黃色小鴨鴨" },
    { id: "stk_ball", emoji: "🏐", name: "彩色小皮球" },
    { id: "stk_cake", emoji: "🍰", name: "草莓小蛋糕" },
    { id: "stk_bear", emoji: "🧸", name: "抱抱小熊" },
    { id: "stk_rainbow", emoji: "🌈", name: "七彩彩虹" },
    { id: "stk_carousel", emoji: "🎠", name: "旋轉小木馬" },
    { id: "stk_icecream", emoji: "🍦", name: "甜筒冰淇淋" },
    { id: "stk_balloon", emoji: "🎈", name: "紅紅氣球" },
    { id: "stk_unicorn", emoji: "🦄", name: "夢幻獨角獸" },
    { id: "stk_crown", emoji: "👑", name: "閃亮小皇冠" },
    { id: "stk_ribbon", emoji: "🎀", name: "粉紅蝴蝶結" },
    { id: "stk_cookie", emoji: "🍪", name: "巧克力餅乾" },
    { id: "stk_strawberry", emoji: "🍓", name: "甜甜大草莓" },
    { id: "stk_donut", emoji: "🍩", name: "糖霜甜甜圈" },
    { id: "stk_flower", emoji: "🌸", name: "粉紅櫻花" },
    { id: "stk_sunflower", emoji: "🌻", name: "太陽花朵" },
    { id: "stk_butterfly", emoji: "🦋", name: "藍色蝴蝶" },
    { id: "stk_cat", emoji: "🐱", name: "喵喵小貓" },
    { id: "stk_dog", emoji: "🐶", name: "汪汪小狗" },
    { id: "stk_chick", emoji: "🐥", name: "啾啾小雞" },
    { id: "stk_star", emoji: "🌟", name: "閃亮大星星" },
    { id: "stk_moon", emoji: "🌙", name: "彎彎月亮" },
    { id: "stk_piano", emoji: "🎹", name: "小小鋼琴" },
    { id: "stk_palette", emoji: "🎨", name: "彩色畫盤" },
    { id: "stk_gift", emoji: "🎁", name: "驚喜禮物盒" },
    { id: "stk_lollipop", emoji: "🍭", name: "彩虹棒棒糖" },
    { id: "stk_pudding", emoji: "🍮", name: "雞蛋布丁" },
    { id: "stk_castle", emoji: "🏰", name: "童話小城堡" },
    { id: "stk_kite", emoji: "🪁", name: "高飛小風箏" },
    { id: "stk_ferris", emoji: "🎡", name: "摩天輪" },
    { id: "stk_heart", emoji: "💖", name: "閃亮愛心" }
  ];

  const BUNNIES = {
    blue: {
      id: "blue",
      name: "藍色兔兔姊姊",
      shortName: "兔兔姊姊",
      img: "./assets/characters/blue-sister.png",
      themeColor: "#6EB5FF",
      pitch: 1.15,
      greeting: "嗨，我是藍色兔兔姊姊，今天我們一起開心地認字吧",
      cheers: [
        "哇，妳答對了耶，兔兔姊姊好開心，送給妳一張新貼紙喔",
        "太棒了吧，妳的眼睛好亮喔，送給妳一張新貼紙喔",
        "耶，完全正確，給妳拍拍手，送給妳一張新貼紙喔",
        "好厲害喔，這個字妳記起來了耶，送給妳一張新貼紙喔"
      ]
    },
    yellow: {
      id: "yellow",
      name: "黃色兔兔妹妹",
      shortName: "兔兔妹妹",
      img: "./assets/characters/yellow-sister.png",
      themeColor: "#FFB84D",
      pitch: 1.25,
      greeting: "耶，我是黃色兔兔妹妹，快來跟我一起玩遊戲吧",
      cheers: [
        "好耶好耶，答對囉，妳超棒的，送給妳一張新貼紙喔",
        "哇，好厲害，兔兔妹妹跳高高，送給妳一張新貼紙喔",
        "賓果，就是這個字，給妳一個大抱抱，送給妳一張新貼紙喔",
        "太強了啦，我們繼續往前衝，送給妳一張新貼紙喔"
      ]
    }
  };

  function createDefaultState() {
    return {
      selectedBunny: "blue",
      settings: {
        showBopomofo: true,
        speechRate: 0.88,
        questionsPerRound: 6,
        langMode: "zh" // 'zh' | 'en' | 'mix'
      },
      totalRoundsCleared: 0,
      wordStats: {},
      unlockedStickers: ["stk_train", "stk_duck"],
      placedStickers: [
        { uid: "char_blue", type: "character", img: "./assets/characters/blue-sister.png", name: "藍色兔兔姊姊", x: 30, y: 66, scale: 1.0 },
        { uid: "char_yellow", type: "character", img: "./assets/characters/yellow-sister.png", name: "黃色兔兔妹妹", x: 70, y: 68, scale: 0.92 },
        { uid: "init_1", type: "sticker", stickerId: "stk_train", emoji: "🚂", name: "紅色小火車", x: 45, y: 83, scale: 1.0 },
        { uid: "init_2", type: "sticker", stickerId: "stk_duck", emoji: "🦆", name: "黃色小鴨鴨", x: 60, y: 84, scale: 1.0 }
      ]
    };
  }

  class Store {
    constructor() {
      this.state = createDefaultState();
      this.load();
    }

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          this.state = {
            ...createDefaultState(),
            ...parsed,
            settings: { ...createDefaultState().settings, ...(parsed.settings || {}) },
            wordStats: parsed.wordStats || {}
          };
        }
      } catch (e) {
        console.warn("讀取紀錄失敗，使用預設狀態", e);
      }
    }

    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (e) {
        console.warn("儲存紀錄失敗", e);
      }
    }

    getWordStat(id) {
      if (!this.state.wordStats[id]) {
        this.state.wordStats[id] = { level: 0, correct: 0, attempts: 0, lastSeen: 0, disabled: false };
      }
      return this.state.wordStats[id];
    }

    recordAnswer(id, isCorrectFirstTry) {
      const st = this.getWordStat(id);
      st.attempts += 1;
      st.lastSeen = Date.now();
      if (isCorrectFirstTry) {
        st.correct += 1;
        if (st.correct >= 6) st.level = 3;
        else if (st.correct >= 3) st.level = 2;
        else if (st.correct >= 1) st.level = Math.max(st.level, 1);
      } else {
        if (st.level >= 2) st.level = st.level - 1;
      }
      this.save();
    }

    toggleWordDisabled(id) {
      const st = this.getWordStat(id);
      st.disabled = !st.disabled;
      this.save();
      return st.disabled;
    }

    setAllWordsEnabled(ids) {
      ids.forEach((id) => {
        this.getWordStat(id).disabled = false;
      });
      this.save();
    }

    resetProgress() {
      const keepBunny = this.state.selectedBunny;
      this.state = createDefaultState();
      this.state.selectedBunny = keepBunny;
      this.save();
    }

    unlockNextSticker() {
      const owned = new Set(this.state.unlockedStickers);
      const locked = STICKER_CATALOG.filter((s) => !owned.has(s.id));
      let chosen;
      if (locked.length > 0) {
        chosen = locked[Math.floor(Math.random() * Math.min(4, locked.length))];
        this.state.unlockedStickers.push(chosen.id);
      } else {
        chosen = STICKER_CATALOG[Math.floor(Math.random() * STICKER_CATALOG.length)];
      }
      this.state.totalRoundsCleared += 1;
      this.save();
      return chosen;
    }
  }

  // 智慧選字算法：約 70% 已接觸熟字 + 30% 滾動新字視窗（避免 56 字一開始全隨機太發散）
  function pickSmartWords(store, content, count) {
    const mode = store.state.settings.langMode;
    let pool = [];
    if (mode === "en" && content.enWords.length >= 2) {
      pool = content.enWords;
    } else if (mode === "mix" && content.enWords.length > 0) {
      pool = [...content.zhWords, ...content.enWords];
    } else {
      pool = content.zhWords;
    }

    let active = pool.filter((w) => !store.getWordStat(w.id).disabled);
    if (active.length < 2) active = pool; // 保底至少有字可玩

    const familiar = [];
    const unseen = [];
    active.forEach((w) => {
      const st = store.getWordStat(w.id);
      if (st.level >= 1 || st.attempts >= 1) familiar.push({ w, st });
      else unseen.push({ w, st });
    });

    // 對熟字依「較久沒複習」與「熟練度較低」加權排序
    familiar.sort((a, b) => (a.st.level - b.st.level) * 0.6 + (a.st.lastSeen - b.st.lastSeen) * 0.00001 + (Math.random() - 0.5));

    // 新字維持前 10 個活躍學習視窗，隨熟字增加自動往後推進
    const activeWindowUnseen = unseen.slice(0, 10).sort(() => Math.random() - 0.5);

    const targetFamiliarCount = familiar.length === 0 ? 0 : Math.min(familiar.length, Math.max(1, Math.round(count * 0.68)));
    const selected = [];

    for (let i = 0; i < targetFamiliarCount && i < familiar.length; i++) {
      selected.push(familiar[i].w);
    }
    for (let i = 0; selected.length < count && i < activeWindowUnseen.length; i++) {
      selected.push(activeWindowUnseen[i].w);
    }
    // 若還不足題數，從剩餘池補足
    const selectedIds = new Set(selected.map((x) => x.id));
    for (const item of [...familiar, ...unseen]) {
      if (selected.length >= count) break;
      if (!selectedIds.has(item.w.id)) {
        selected.push(item.w);
        selectedIds.add(item.w.id);
      }
    }

    return selected.sort(() => Math.random() - 0.5);
  }

  // 抽取雙字詞（小火車模式）
  function pickSmartCompounds(store, content, count) {
    const mode = store.state.settings.langMode;
    // 若切換到英文且有英文單字，回傳英文拼字題目
    if (mode === "en" && content.enWords.length >= 2) {
      return pickSmartWords(store, content, count).map((w) => ({
        mode: "en_spell",
        wordObj: w
      }));
    }

    const activeChars = new Set(
      content.zhWords.filter((w) => !store.getWordStat(w.id).disabled).map((w) => w.text)
    );
    let validCompounds = content.zhCompounds.filter(
      (c) => activeChars.has(c.word[0]) && activeChars.has(c.word[1])
    );
    if (validCompounds.length < 3) validCompounds = content.zhCompounds;

    // 計算詞組中兩字的平均熟練度，優先挑選「其中一字已認識或正在學」的詞組
    const scored = validCompounds.map((c) => {
      const s0 = store.getWordStat("zh_" + c.word[0]);
      const s1 = store.getWordStat("zh_" + c.word[1]);
      const score = (s0.attempts > 0 ? 2 : 0) + (s1.attempts > 0 ? 2 : 0) - (s0.level + s1.level) * 0.4 + Math.random() * 2.5;
      return { c, score };
    });
    scored.sort((a, b) => b.score - a.score);

    return scored.slice(0, count).map((x) => ({
      mode: "zh_compound",
      compound: x.c
    }));
  }

  // 音效與語音管理服務
  class AudioService {
    constructor(store) {
      this.store = store;
      this.ctx = null;
      this.currentAudio = null;
      this.voices = [];
      if ("speechSynthesis" in window) {
        const loadVoices = () => {
          this.voices = window.speechSynthesis.getVoices();
        };
        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }

    stopSpeech() {
      if (this.currentAudio) {
        try {
          this.currentAudio.onended = null;
          this.currentAudio.onerror = null;
          this.currentAudio.pause();
          this.currentAudio.currentTime = 0;
        } catch (_e) {}
        this.currentAudio = null;
      }
      if ("speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch (_e) {}
      }
    }

    cleanSpokenKey(text) {
      return String(text || "")
        .replace(/[^\u4e00-\u9fffA-Za-z0-9，。]/g, "")
        .replace(/^[，。]+|[，。]+$/g, "");
    }

    ensureCtx() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return this.ctx;
    }

    playTone(freq, duration = 0.14, type = "sine", gainVal = 0.16, delay = 0) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    sfxTap() {
      this.playTone(580, 0.08, "triangle", 0.12, 0);
    }

    sfxCorrect() {
      this.playTone(523.25, 0.12, "triangle", 0.18, 0);
      this.playTone(659.25, 0.12, "triangle", 0.18, 0.09);
      this.playTone(783.99, 0.22, "triangle", 0.20, 0.18);
    }

    sfxGentleRetry() {
      this.playTone(350, 0.14, "sine", 0.12, 0);
      this.playTone(310, 0.18, "sine", 0.10, 0.1);
    }

    sfxTrainWhistle() {
      this.playTone(587.33, 0.22, "triangle", 0.15, 0);
      this.playTone(783.99, 0.22, "triangle", 0.13, 0);
      this.playTone(587.33, 0.30, "triangle", 0.16, 0.26);
      this.playTone(783.99, 0.30, "triangle", 0.14, 0.26);
    }

    sfxFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this.playTone(n, 0.22, "triangle", 0.18, i * 0.11));
    }

    pickVoice(lang) {
      if (!this.voices || !this.voices.length) {
        this.voices = ("speechSynthesis" in window) ? window.speechSynthesis.getVoices() : [];
      }
      if (lang === "en") {
        return (
          this.voices.find((v) => /en[-_]US/i.test(v.lang) && /Google|Natural|Samantha|Aria|Jenny/i.test(v.name)) ||
          this.voices.find((v) => /^en/i.test(v.lang)) ||
          null
        );
      }
      return (
        this.voices.find((v) => /zh[-_]TW/i.test(v.lang) && /HsiaoChen|HsiaoYu|Google|Natural|Meijia/i.test(v.name)) ||
        this.voices.find((v) => /zh[-_]TW/i.test(v.lang)) ||
        this.voices.find((v) => /^zh/i.test(v.lang)) ||
        null
      );
    }

    speak(text, lang = "zh", onEnd = null) {
      this.stopSpeech();
      const bunnyId = this.store.state.selectedBunny || "blue";
      const ttsMap = (window.BUNNY_GAME_CONTENT && window.BUNNY_GAME_CONTENT.ttsMap) || {};
      const cleaned = lang === "en" ? String(text || "").trim().toLowerCase() : this.cleanSpokenKey(text);
      if (!cleaned) {
        if (onEnd) setTimeout(onEnd, 150);
        return;
      }

      const mapKey = lang === "en" ? `en|${cleaned}` : `${bunnyId}|${cleaned}`;
      const pregenUrl = ttsMap[mapKey];

      // 優先播放預先合成的「藍色兔兔姊姊 / 黃色兔兔妹妹」專屬台灣童音 MP3！
      if (pregenUrl) {
        const player = new Audio(pregenUrl);
        this.currentAudio = player;
        // 對應家長專區的慢速(0.78) / 適中(0.88) / 一般(1.0) 設定，且維持童音音高不變形
        const userRate = Number(this.store.state.settings.speechRate) || 0.88;
        const rateRatio = userRate <= 0.8 ? 0.88 : userRate >= 0.98 ? 1.12 : 1.0;
        player.playbackRate = rateRatio;
        if ("preservesPitch" in player) player.preservesPitch = true;
        if ("webkitPreservesPitch" in player) player.webkitPreservesPitch = true;

        let finished = false;
        const done = () => {
          if (finished) return;
          finished = true;
          if (this.currentAudio === player) this.currentAudio = null;
          if (onEnd) onEnd();
        };
        player.onended = done;
        player.onerror = () => this.fallbackWebSpeech(cleaned, lang, onEnd);
        player.play().catch(() => this.fallbackWebSpeech(cleaned, lang, onEnd));
        return;
      }

      this.fallbackWebSpeech(cleaned, lang, onEnd);
    }

    fallbackWebSpeech(cleanedText, lang = "zh", onEnd = null) {
      if (!("speechSynthesis" in window)) {
        if (onEnd) setTimeout(onEnd, 350);
        return;
      }
      try {
        const utter = new SpeechSynthesisUtterance(cleanedText);
        const bunny = BUNNIES[this.store.state.selectedBunny] || BUNNIES.blue;
        utter.lang = lang === "en" ? "en-US" : "zh-TW";
        const voice = this.pickVoice(lang);
        if (voice) utter.voice = voice;
        utter.rate = this.store.state.settings.speechRate || 0.88;
        utter.pitch = lang === "en" ? 1.1 : bunny.pitch;
        if (onEnd) {
          utter.onend = () => onEnd();
          utter.onerror = () => onEnd();
        }
        window.speechSynthesis.speak(utter);
      } catch (_e) {
        if (onEnd) setTimeout(onEnd, 350);
      }
    }

    // 播放答對／過關獎勵：若「音效庫/獎勵語音」有放入爸媽或女兒的錄音檔，優先隨機播放真實錄音；否則播放兔兔童音歡呼！
    playRewardPraise(fallbackText) {
      const rewards = (window.BUNNY_GAME_CONTENT && window.BUNNY_GAME_CONTENT.rewardAudios) || [];
      if (rewards.length > 0) {
        this.stopSpeech();
        const url = rewards[Math.floor(Math.random() * rewards.length)];
        const player = new Audio(url);
        this.currentAudio = player;
        player.play().catch(() => this.speak(fallbackText, "zh"));
      } else {
        this.speak(fallbackText, "zh");
      }
    }
  }

  window.BunnyEngine = {
    STICKER_CATALOG,
    BUNNIES,
    Store,
    AudioService,
    pickSmartWords,
    pickSmartCompounds
  };
})();
