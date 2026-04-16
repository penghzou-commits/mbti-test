import { internationalQuestions, chinaQuestions, simpleQuestions, versionConfig, personalityTypes, personalityGroups } from './data.js';

// 题库映射
const questionSets = {
    internationalQuestions,
    chinaQuestions,
    simpleQuestions
};

// ========== 随机化工具函数 ==========
// Fisher-Yates 洗牌算法，随机打乱数组
function shuffleArray(arr) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// 随机化题目顺序和选项顺序
function shuffleQuestions(questions) {
    // 1. 深拷贝题目数组，避免修改原始数据
    const cloned = questions.map(q => ({
        ...q,
        optionA: { ...q.optionA },
        optionB: { ...q.optionB }
    }));

    // 2. 随机打乱题目顺序
    const shuffled = shuffleArray(cloned);

    // 3. 随机交换每道题的选项A和选项B
    shuffled.forEach(q => {
        if (Math.random() > 0.5) {
            const tempOption = q.optionA;
            q.optionA = q.optionB;
            q.optionB = tempOption;
        }
    });

    return shuffled;
}

// ========== 状态管理 ==========
const state = {
    currentPage: 'welcome',
    selectedVersion: null,
    questions: [],
    answers: {},
    result: null,
    scores: { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 }
};

// ========== DOM 元素引用 ==========
const elements = {
    welcomePage: document.getElementById('welcomePage'),
    versionPage: document.getElementById('versionPage'),
    testPage: document.getElementById('testPage'),
    resultPage: document.getElementById('resultPage'),
    questionContainer: document.getElementById('questionContainer'),
    progressBar: document.getElementById('progressBar'),
    progressText: document.getElementById('progressText'),
    submitArea: document.getElementById('submitArea'),
    submitBtn: document.getElementById('submitBtn'),
    submitHint: document.getElementById('submitHint'),
    resultContent: document.getElementById('resultContent'),
    personalityGrid: document.getElementById('personalityGrid'),
    personalityDetailPage: document.getElementById('personalityDetailPage'),
    personalityDetailContent: document.getElementById('personalityDetailContent'),
    versionCards: document.getElementById('versionCards'),
    navStart: document.getElementById('navStart'),
    navAbout: document.getElementById('navAbout'),
    navLogo: document.getElementById('navLogo'),
    heroStartBtn: document.getElementById('heroStartBtn'),
    heroLearnBtn: document.getElementById('heroLearnBtn'),
    mainNav: document.getElementById('mainNav'),
    backToHomeBtn: document.getElementById('backToHomeBtn')
};

// ========== 初始化 ==========
function init() {
    renderPersonalityGrid();
    renderVersionCards();
    bindEvents();
    initScrollEffects();
}

// ========== 滚动效果 ==========
function initScrollEffects() {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            elements.mainNav.classList.add('scrolled');
        } else {
            elements.mainNav.classList.remove('scrolled');
        }
    });
}

// ========== 事件绑定 ==========
function bindEvents() {
    elements.heroStartBtn.addEventListener('click', showVersionSelect);
    elements.navStart.addEventListener('click', showVersionSelect);
    elements.navLogo.addEventListener('click', goHome);
    elements.backToHomeBtn.addEventListener('click', goHome);
    elements.navAbout.addEventListener('click', () => {
        if (state.currentPage !== 'welcome') {
            goHome();
        }
        setTimeout(() => {
            document.getElementById('aboutSection').scrollIntoView({ behavior: 'smooth' });
        }, 100);
    });
    elements.heroLearnBtn.addEventListener('click', () => {
        document.getElementById('aboutSection').scrollIntoView({ behavior: 'smooth' });
    });
    elements.submitBtn.addEventListener('click', showResult);
}

// ========== 页面切换 ==========
function showPage(pageName) {
    state.currentPage = pageName;
    elements.welcomePage.classList.add('hidden');
    elements.versionPage.classList.add('hidden');
    elements.testPage.classList.add('hidden');
    elements.resultPage.classList.add('hidden');
    elements.personalityDetailPage.classList.add('hidden');

    const targetPage = elements[pageName + 'Page'];
    targetPage.classList.remove('hidden');
    targetPage.classList.add('page-enter');
    window.scrollTo(0, 0);
}

function goHome() {
    state.answers = {};
    state.result = null;
    state.selectedVersion = null;
    state.questions = [];
    state.scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    showPage('welcome');
}

function showVersionSelect() {
    showPage('version');
}

// ========== 版本选择页面 ==========
function renderVersionCards() {
    const html = Object.entries(versionConfig).map(([key, config]) => {
        return `
            <div class="version-card group relative bg-white/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 border border-gray-100/80 overflow-hidden cursor-pointer" data-version="${key}">
                <div class="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl ${config.color} opacity-5 rounded-bl-full transition-all duration-500 group-hover:opacity-10 group-hover:w-48 group-hover:h-48"></div>
                <div class="relative">
                    <div class="text-center mb-5">
                        <span class="inline-flex w-16 h-16 rounded-2xl bg-gradient-to-r ${config.color} items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300 shadow-lg"><i class="fas ${config.icon} text-white text-2xl"></i></span>
                        <h3 class="text-xl font-black text-gray-800 mb-1">${config.name}</h3>
                        <div class="flex items-center justify-center gap-2 mb-3">
                            <span class="px-3 py-1 bg-gradient-to-r ${config.color} text-white rounded-lg text-xs font-bold">${config.count} 题</span>
                            <span class="px-3 py-1 bg-gray-50 text-gray-500 rounded-lg text-xs font-medium border border-gray-100">${config.time}</span>
                        </div>
                    </div>
                    <p class="text-gray-400 text-sm leading-relaxed mb-5 text-center">${config.description}</p>
                    <div class="space-y-2 mb-6">
                        ${config.features.map(f => `
                            <div class="flex items-center gap-2.5">
                                <div class="w-5 h-5 rounded-full bg-gradient-to-r ${config.color} flex items-center justify-center flex-shrink-0">
                                    <i class="fas fa-check text-white text-[8px]"></i>
                                </div>
                                <span class="text-xs text-gray-500 font-medium">${f}</span>
                            </div>
                        `).join('')}
                    </div>
                    <button class="version-select-btn w-full py-3.5 bg-gradient-to-r ${config.color} text-white rounded-2xl text-sm font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 overflow-hidden relative">
                        <span class="relative z-10 flex items-center justify-center gap-2">
                            <i class="fas fa-play text-xs"></i>
                            选择此版本
                        </span>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    elements.versionCards.innerHTML = html;

    // 绑定版本选择事件
    elements.versionCards.addEventListener('click', (e) => {
        const card = e.target.closest('.version-card');
        if (!card) return;
        const version = card.dataset.version;
        selectVersion(version);
    });
}

function selectVersion(versionKey) {
    const config = versionConfig[versionKey];
    if (!config) return;

    state.selectedVersion = versionKey;
    // 每次测试都随机打乱题目顺序和选项顺序
    state.questions = shuffleQuestions(questionSets[config.questions]);
    state.answers = {};
    state.scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };

    renderQuestions();
    updateProgress();
    showPage('test');
    elements.submitArea.style.display = 'block';
}

// ========== 首页人格类型网格 ==========
function renderPersonalityGrid() {
    const groupColors = {
        '分析家': { bg: 'from-violet-500/5 to-purple-500/5', border: 'border-violet-200/50', iconBg: 'from-violet-500 to-purple-600', badge: 'bg-violet-50 text-violet-600 border-violet-100' },
        '外交家': { bg: 'from-emerald-500/5 to-green-500/5', border: 'border-emerald-200/50', iconBg: 'from-emerald-500 to-green-600', badge: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
        '哨兵': { bg: 'from-blue-500/5 to-cyan-500/5', border: 'border-blue-200/50', iconBg: 'from-blue-500 to-cyan-600', badge: 'bg-blue-50 text-blue-600 border-blue-100' },
        '探险家': { bg: 'from-amber-500/5 to-orange-500/5', border: 'border-amber-200/50', iconBg: 'from-amber-500 to-orange-600', badge: 'bg-amber-50 text-amber-600 border-amber-100' }
    };

    const html = personalityGroups.map(group => {
        const colors = groupColors[group.name] || groupColors['分析家'];
        const typesHtml = group.types.map(typeCode => {
            const type = personalityTypes[typeCode];
            return `
                <div class="personality-card group/card relative bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-gray-100/80 hover:border-gray-200 overflow-hidden" data-type="${typeCode}">
                    <div class="absolute top-0 right-0 w-16 sm:w-20 h-16 sm:h-20 bg-gradient-to-bl ${colors.bg} rounded-bl-full opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
                    <div class="relative">
                        <div class="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                            <span class="personality-icon-wrap relative w-8 h-8 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl overflow-hidden shadow-md group-hover/card:scale-110 group-hover/card:shadow-lg transition-all duration-300 flex-shrink-0">
                                <img src="${type.image}" alt="${type.code}" class="w-full h-full object-cover" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
                                <span class="w-full h-full rounded-xl bg-gradient-to-br ${colors.iconBg} items-center justify-center hidden absolute inset-0"><i class="fas ${type.emoji} text-white text-sm drop-shadow-sm"></i></span>
                            </span>
                            <div>
                                <div class="font-bold text-sm text-gray-800 tracking-wide">${type.code}</div>
                                <div class="text-xs text-gray-400 font-medium">${type.name}</div>
                            </div>
                        </div>
                        <p class="text-[10px] sm:text-xs text-gray-400 leading-relaxed line-clamp-2 mb-2 sm:mb-3">${type.tagline}</p>
                        <div class="flex items-center justify-between">
                            <span class="text-[9px] sm:text-[10px] text-gray-300 font-medium">${type.percentage} 的人口</span>
                            <span class="w-6 h-6 rounded-lg bg-gray-50 flex items-center justify-center group-hover/card:bg-primary-50 transition-colors">
                                <i class="fas fa-arrow-right text-[8px] text-gray-300 group-hover/card:text-primary-500 transition-colors"></i>
                            </span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        return `
            <div class="personality-group-card bg-gradient-to-br ${colors.bg} rounded-2xl sm:rounded-3xl p-4 sm:p-8 border ${colors.border} relative overflow-hidden">
                <div class="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6 relative">
                    <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br ${colors.iconBg} flex items-center justify-center shadow-lg relative">
                        <span class="text-base sm:text-xl"><i class="fas ${group.icon} text-white drop-shadow-sm"></i></span>
                    </div>
                    <div>
                        <div class="flex items-center gap-2 sm:gap-3">
                            <h3 class="font-bold text-gray-800 text-base sm:text-lg">${group.name}</h3>
                            <span class="px-2 py-0.5 sm:px-2.5 sm:py-1 ${colors.badge} rounded-lg text-[9px] sm:text-[10px] font-bold border uppercase tracking-wider">${group.types.length} types</span>
                        </div>
                        <p class="text-xs sm:text-sm text-gray-400 mt-0.5">${group.description}</p>
                    </div>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
                    ${typesHtml}
                </div>
            </div>
        `;
    }).join('');

    elements.personalityGrid.innerHTML = html;

    // 绑定人格卡片点击事件，进入详情页
    elements.personalityGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.personality-card');
        if (!card) return;
        const typeCode = card.dataset.type;
        if (typeCode && personalityTypes[typeCode]) {
            showPersonalityDetail(typeCode);
        }
    });
}

// ========== 测试页面 ==========
function renderQuestions() {
    const questions = state.questions;
    const dimensions = [
        { key: 'EI', label: '精力来源', sublabel: '外向 (E) vs 内向 (I)', icon: 'fa-users', color: 'blue', gradient: 'from-blue-400 to-blue-600' },
        { key: 'SN', label: '认知方式', sublabel: '感觉 (S) vs 直觉 (N)', icon: 'fa-eye', color: 'emerald', gradient: 'from-emerald-400 to-emerald-600' },
        { key: 'TF', label: '决策方式', sublabel: '思考 (T) vs 情感 (F)', icon: 'fa-scale-balanced', color: 'orange', gradient: 'from-orange-400 to-orange-600' },
        { key: 'JP', label: '生活方式', sublabel: '判断 (J) vs 感知 (P)', icon: 'fa-calendar-check', color: 'purple', gradient: 'from-purple-400 to-purple-600' }
    ];

    // 检查是否有词对题（id >= 79 的题目文本包含"词"或"合你心意"）
    const hasWordPairs = questions.some(q => q.text.includes('哪个词更合你心意'));

    let html = '';
    let globalIndex = 0;

    dimensions.forEach((dim, dimIndex) => {
        const dimQuestions = questions.filter(q => q.dimension === dim.key && !q.text.includes('哪个词更合你心意'));
        if (dimQuestions.length === 0) return;

        html += `
            <div class="mb-6 sm:mb-10">
                <div class="dimension-header dim-${dim.color} flex items-center gap-2 sm:gap-4 mb-4 sm:mb-6 sticky top-32 sm:top-40 z-30 glass-card py-3 px-4 sm:py-4 sm:px-6 rounded-xl sm:rounded-2xl shadow-sm">
                    <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br ${dim.gradient} flex items-center justify-center shadow-lg shadow-${dim.color}-500/20">
                        <i class="fas ${dim.icon} text-white text-xs sm:text-sm"></i>
                    </div>
                    <div class="flex-1">
                        <div class="flex items-center gap-3">
                            <h3 class="font-bold text-gray-800 text-sm">第 ${dimIndex + 1} 部分</h3>
                            <span class="px-2 py-0.5 bg-${dim.color}-50 text-${dim.color}-600 rounded-md text-[10px] font-bold border border-${dim.color}-100">${dimQuestions.length} 题</span>
                        </div>
                        <p class="text-xs text-gray-400 mt-0.5">${dim.sublabel}</p>
                    </div>
                    <div class="text-xs text-gray-300 font-medium dim-progress" data-dim="${dim.key}">0/${dimQuestions.length}</div>
                </div>
                <div class="space-y-4">
        `;

        dimQuestions.forEach((q) => {
            globalIndex++;
            html += renderQuestionCard(q, globalIndex, dim);
        });

        html += `
                </div>
            </div>
        `;
    });

    // 词对题部分
    const wordPairQuestions = questions.filter(q => q.text.includes('哪个词更合你心意'));
    if (wordPairQuestions.length > 0) {
        html += `
            <div class="mb-6 sm:mb-10">
                <div class="dimension-header dim-pink flex items-center gap-2 sm:gap-4 mb-4 sm:mb-6 sticky top-32 sm:top-40 z-30 glass-card py-3 px-4 sm:py-4 sm:px-6 rounded-xl sm:rounded-2xl shadow-sm">
                    <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-pink-400 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/20">
                        <i class="fas fa-font text-white text-xs sm:text-sm"></i>
                    </div>
                    <div class="flex-1">
                        <div class="flex items-center gap-3">
                            <h3 class="font-bold text-gray-800 text-sm">词对选择</h3>
                            <span class="px-2 py-0.5 bg-pink-50 text-pink-600 rounded-md text-[10px] font-bold border border-pink-100">${wordPairQuestions.length} 题</span>
                        </div>
                        <p class="text-xs text-gray-400 mt-0.5">选择更合你心意的词语</p>
                    </div>
                    <div class="text-xs text-gray-300 font-medium dim-progress" data-dim="wordpair">0/${wordPairQuestions.length}</div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        `;

        wordPairQuestions.forEach((q) => {
            globalIndex++;
            html += `
                <div class="question-card word-pair-card relative bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-5 shadow-sm border border-gray-100/80 hover:shadow-md transition-all duration-300" data-question-id="${q.id}">
                    <div class="text-center mb-2 sm:mb-3">
                        <span class="text-[9px] sm:text-[10px] text-gray-300 font-bold">#${globalIndex}</span>
                    </div>
                    <div class="flex gap-2 sm:gap-3">
                        <button class="option-btn word-option flex-1 py-3 sm:py-4 px-2 sm:px-3 rounded-lg sm:rounded-xl border-2 border-gray-100 hover:border-primary-200 text-center group/opt bg-white/50" data-question="${q.id}" data-option="A">
                            <span class="option-text text-xs sm:text-sm font-semibold text-gray-600">${q.optionA.text}</span>
                        </button>
                        <div class="flex items-center">
                            <span class="text-gray-200 text-xs font-bold">VS</span>
                        </div>
                        <button class="option-btn word-option flex-1 py-3 sm:py-4 px-2 sm:px-3 rounded-lg sm:rounded-xl border-2 border-gray-100 hover:border-primary-200 text-center group/opt bg-white/50" data-question="${q.id}" data-option="B">
                            <span class="option-text text-xs sm:text-sm font-semibold text-gray-600">${q.optionB.text}</span>
                        </button>
                    </div>
                </div>
            `;
        });

        html += `
                </div>
            </div>
        `;
    }

    elements.questionContainer.innerHTML = html;
    elements.questionContainer.addEventListener('click', handleOptionClick);
}

function renderQuestionCard(q, index, dim) {
    return `
        <div class="question-card relative bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-6 shadow-sm border border-gray-100/80 hover:shadow-md transition-all duration-300" data-question-id="${q.id}">
            <div class="flex items-start gap-2 sm:gap-4 mb-3 sm:mb-5">
                <span class="flex-shrink-0 w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gradient-to-br ${dim.gradient} text-white text-[10px] sm:text-xs font-bold flex items-center justify-center shadow-md shadow-${dim.color}-500/20">${index}</span>
                <h4 class="font-semibold text-gray-700 leading-relaxed pt-0.5 sm:pt-1.5 text-[13px] sm:text-[15px]">${q.text}</h4>
            </div>
            <div class="space-y-2 sm:space-y-3 ml-0 sm:ml-[36px]">
                <button class="option-btn w-full text-left p-2.5 sm:p-4 rounded-lg sm:rounded-xl border-2 border-gray-100 hover:border-primary-200 flex items-center gap-2 sm:gap-4 group/opt bg-white/50" data-question="${q.id}" data-option="A">
                    <span class="option-icon flex-shrink-0 w-6 h-6 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gray-50 text-gray-400 text-[10px] sm:text-xs font-bold flex items-center justify-center border border-gray-100 group-hover/opt:bg-primary-50 group-hover/opt:text-primary-500 group-hover/opt:border-primary-200 transition-all duration-300">A</span>
                    <span class="option-text text-xs sm:text-sm text-gray-600 leading-relaxed">${q.optionA.text}</span>
                </button>
                <button class="option-btn w-full text-left p-2.5 sm:p-4 rounded-lg sm:rounded-xl border-2 border-gray-100 hover:border-primary-200 flex items-center gap-2 sm:gap-4 group/opt bg-white/50" data-question="${q.id}" data-option="B">
                    <span class="option-icon flex-shrink-0 w-6 h-6 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gray-50 text-gray-400 text-[10px] sm:text-xs font-bold flex items-center justify-center border border-gray-100 group-hover/opt:bg-primary-50 group-hover/opt:text-primary-500 group-hover/opt:border-primary-200 transition-all duration-300">B</span>
                    <span class="option-text text-xs sm:text-sm text-gray-600 leading-relaxed">${q.optionB.text}</span>
                </button>
            </div>
        </div>
    `;
}

function handleOptionClick(e) {
    const btn = e.target.closest('.option-btn');
    if (!btn) return;

    const questionId = parseInt(btn.dataset.question);
    const option = btn.dataset.option;

    state.answers[questionId] = option;

    const card = btn.closest('.question-card');
    card.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    card.classList.add('answered');

    updateProgress();
}

function updateProgress() {
    const total = state.questions.length;
    const answered = Object.keys(state.answers).length;
    const percentage = (answered / total) * 100;

    elements.progressBar.style.width = percentage + '%';
    elements.progressText.textContent = `${answered} / ${total}`;

    // 更新各维度进度
    const dims = ['EI', 'SN', 'TF', 'JP'];
    dims.forEach(dim => {
        const dimQuestions = state.questions.filter(q => q.dimension === dim && !q.text.includes('哪个词更合你心意'));
        const dimAnswered = dimQuestions.filter(q => state.answers[q.id]).length;
        const el = document.querySelector(`.dim-progress[data-dim="${dim}"]`);
        if (el) {
            el.textContent = `${dimAnswered}/${dimQuestions.length}`;
            if (dimAnswered === dimQuestions.length) {
                el.classList.add('text-primary-500', 'font-bold');
                el.classList.remove('text-gray-300');
            }
        }
    });

    // 词对题进度
    const wordPairQuestions = state.questions.filter(q => q.text.includes('哪个词更合你心意'));
    if (wordPairQuestions.length > 0) {
        const wpAnswered = wordPairQuestions.filter(q => state.answers[q.id]).length;
        const wpEl = document.querySelector('.dim-progress[data-dim="wordpair"]');
        if (wpEl) {
            wpEl.textContent = `${wpAnswered}/${wordPairQuestions.length}`;
            if (wpAnswered === wordPairQuestions.length) {
                wpEl.classList.add('text-primary-500', 'font-bold');
                wpEl.classList.remove('text-gray-300');
            }
        }
    }

    if (answered === total) {
        elements.submitBtn.disabled = false;
        elements.submitBtn.classList.add('animate-pulse-glow');
        elements.submitHint.innerHTML = '<i class="fas fa-check-circle mr-1"></i> 所有题目已完成，点击查看结果！';
        elements.submitHint.classList.add('text-primary-500', 'font-semibold');
        elements.submitHint.classList.remove('text-gray-400');
    } else {
        elements.submitBtn.disabled = true;
        elements.submitBtn.classList.remove('animate-pulse-glow');
        elements.submitHint.textContent = `还剩 ${total - answered} 道题目未回答`;
        elements.submitHint.classList.remove('text-primary-500', 'font-semibold');
        elements.submitHint.classList.add('text-gray-400');
    }
}

// ========== 计算结果 ==========
function calculateResult() {
    state.scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };

    state.questions.forEach(q => {
        const answer = state.answers[q.id];
        if (answer === 'A') {
            state.scores[q.optionA.score]++;
        } else if (answer === 'B') {
            state.scores[q.optionB.score]++;
        }
    });

    const ei = state.scores.E >= state.scores.I ? 'E' : 'I';
    const sn = state.scores.S >= state.scores.N ? 'S' : 'N';
    const tf = state.scores.T >= state.scores.F ? 'T' : 'F';
    const jp = state.scores.J >= state.scores.P ? 'J' : 'P';

    state.result = ei + sn + tf + jp;
    return state.result;
}

// ========== 结果页面 ==========
function showResult() {
    const typeCode = calculateResult();
    const type = personalityTypes[typeCode];
    if (!type) return;

    createConfetti();

    const scores = state.scores;
    const eiTotal = scores.E + scores.I;
    const snTotal = scores.S + scores.N;
    const tfTotal = scores.T + scores.F;
    const jpTotal = scores.J + scores.P;

    const eiPercent = Math.round((scores.E / eiTotal) * 100);
    const snPercent = Math.round((scores.S / snTotal) * 100);
    const tfPercent = Math.round((scores.T / tfTotal) * 100);
    const jpPercent = Math.round((scores.J / jpTotal) * 100);

    const versionName = versionConfig[state.selectedVersion]?.name || '标准版';

    // 找到该类型所属的分组
    const resultGroup = personalityGroups.find(g => g.types.includes(typeCode));
    const resultGroupName = resultGroup ? resultGroup.name : '';

    const html = `
        <!-- 结果头部 - 极简沉浸式 -->
        <div class="result-hero-v3 mb-10 animate-fade-in-up">
            <!-- 主卡片 -->
            <div class="result-main-card-v3 relative rounded-[2.5rem] overflow-hidden">
                <!-- 渐变背景 -->
                <div class="absolute inset-0 bg-gradient-to-br ${type.color}"></div>
                <!-- 噪点纹理 -->
                <div class="absolute inset-0 opacity-[0.03]" style="background-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNhKSIgb3BhY2l0eT0iMC4xNSIvPjwvc3ZnPg==');"></div>
                <!-- 大型装饰光斑 -->
                <div class="absolute -top-32 -right-32 w-96 h-96 bg-white/[0.07] rounded-full blur-3xl result-orb-float"></div>
                <div class="absolute -bottom-24 -left-24 w-72 h-72 bg-white/[0.05] rounded-full blur-3xl" style="animation: orb-float-v2 10s ease-in-out infinite 2s;"></div>
                <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/[0.03] rounded-full blur-3xl"></div>

                <!-- 内容区 -->
                <div class="relative px-4 sm:px-8 md:px-12 py-8 sm:py-12 md:py-16">
                    <!-- 顶部标签行 -->
                    <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-6 sm:mb-10">
                        <div class="inline-flex items-center gap-2 px-4 py-2 bg-white/[0.12] backdrop-blur-sm rounded-full border border-white/[0.15] result-badge-enter" style="animation-delay:0.1s">
                            <div class="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                                <i class="fas fa-trophy text-white/90 text-[9px]"></i>
                            </div>
                            <span class="text-xs font-semibold text-white/85">测试完成</span>
                        </div>
                        <div class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/[0.08] backdrop-blur-sm rounded-full border border-white/[0.1] result-badge-enter" style="animation-delay:0.18s">
                            <i class="fas fa-clipboard-check text-white/50 text-[10px]"></i>
                            <span class="text-[11px] font-medium text-white/60">${versionName} · ${state.questions.length}题</span>
                        </div>
                        <div class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/[0.08] backdrop-blur-sm rounded-full border border-white/[0.1] result-badge-enter" style="animation-delay:0.26s">
                            <i class="fas fa-layer-group text-white/50 text-[10px]"></i>
                            <span class="text-[11px] font-medium text-white/60">${resultGroupName}</span>
                        </div>
                    </div>

                    <!-- 核心展示区：头像 + 类型信息 -->
                    <div class="flex flex-col items-center text-center">
                        <!-- 头像区域 -->
                        <div class="relative mb-6 sm:mb-8 result-avatar-entrance">
                            <!-- 外圈装饰环 -->
                            <div class="absolute -inset-4 rounded-full border border-white/[0.12] border-dashed result-avatar-ring"></div>
                            <div class="absolute -inset-8 rounded-full border border-white/[0.06]" style="animation: ring-rotate 50s linear infinite reverse;"></div>
                            <!-- 光晕 -->
                            <div class="result-avatar-glow absolute -inset-3 rounded-full bg-white/20 blur-2xl"></div>
                            <!-- 头像主体 -->
                            <div class="relative w-24 h-24 sm:w-36 sm:h-36 md:w-44 md:h-44 rounded-full overflow-hidden shadow-2xl border-[3px] border-white/30 result-avatar-float" style="box-shadow: 0 20px 60px rgba(0,0,0,0.2), 0 0 0 1px rgba(255,255,255,0.1);">
                                <img src="${type.image}" alt="${type.code}" class="w-full h-full object-cover" onerror="this.parentElement.innerHTML='<div class=\\'w-full h-full bg-white/20 flex items-center justify-center\\'><i class=\\'fas ${type.emoji} text-white text-5xl\\'></i></div>'" />
                            </div>
                        </div>

                        <!-- 类型代码 -->
                        <h1 class="text-[3rem] sm:text-[4.5rem] md:text-[6rem] lg:text-[7rem] font-black text-white tracking-tight leading-none mb-2 result-type-code-v2" style="text-shadow: 0 4px 40px rgba(0,0,0,0.15);">
                            ${type.code.split('').map((c, i) => `<span class="result-letter-pop" style="animation-delay:${0.3 + i * 0.08}s">${c}</span>`).join('')}
                        </h1>

                        <!-- 分隔装饰线 -->
                        <div class="flex items-center gap-3 mb-4 result-name-slide">
                            <div class="w-8 h-[1px] bg-white/20"></div>
                            <span class="text-white/40 text-xs tracking-[0.3em] uppercase font-medium">${resultGroupName}</span>
                            <div class="w-8 h-[1px] bg-white/20"></div>
                        </div>

                        <!-- 类型名称 -->
                        <h2 class="text-xl sm:text-2xl md:text-3xl font-bold text-white/90 mb-3 sm:mb-4 result-name-slide">${type.name}型人格</h2>

                        <!-- 标语 -->
                        <p class="text-white/55 text-xs sm:text-sm md:text-base max-w-lg leading-relaxed mb-5 sm:mb-8 result-tagline-fade">${type.tagline}</p>

                        <!-- 底部信息行 -->
                        <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-4 result-pct-enter">
                            <div class="flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 bg-white/[0.1] backdrop-blur-sm rounded-xl sm:rounded-2xl border border-white/[0.12]">
                                <i class="fas fa-globe-asia text-white/40 text-[10px] sm:text-xs"></i>
                                <span class="text-[10px] sm:text-xs text-white/65 font-medium">约占全球人口 <strong class="text-white/90 font-bold">${type.percentage}</strong></span>
                            </div>
                            <div class="flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 bg-white/[0.1] backdrop-blur-sm rounded-xl sm:rounded-2xl border border-white/[0.12]">
                                <i class="fas fa-heart text-white/40 text-[10px] sm:text-xs"></i>
                                <span class="text-[10px] sm:text-xs text-white/65 font-medium">${type.compatibility}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 维度分析 -->
        <div class="glass-card rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-lg mb-6 sm:mb-8 animate-fade-in-up" style="animation-delay: 0.15s; opacity: 0;">
            <div class="flex items-center gap-2 sm:gap-3 mb-5 sm:mb-8">
                <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-primary-500 to-accent-400 flex items-center justify-center shadow-lg">
                    <i class="fas fa-chart-bar text-white text-xs sm:text-sm"></i>
                </div>
                <div>
                    <h3 class="text-lg font-bold text-gray-800">维度分析</h3>
                    <p class="text-xs text-gray-400">你在每个维度上的倾向程度</p>
                </div>
            </div>
            <div class="space-y-7">
                ${renderDimensionBar('E 外向', 'I 内向', eiPercent, 'blue')}
                ${renderDimensionBar('S 感觉', 'N 直觉', snPercent, 'emerald')}
                ${renderDimensionBar('T 思考', 'F 情感', tfPercent, 'orange')}
                ${renderDimensionBar('J 判断', 'P 感知', jpPercent, 'purple')}
            </div>
        </div>

        <!-- 详细描述 -->
        <div class="grid md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div class="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-lg animate-fade-in-up" style="animation-delay: 0.25s; opacity: 0;">
                <div class="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
                    <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-lg">
                        <i class="fas fa-user-circle text-white text-xs sm:text-sm"></i>
                    </div>
                    <h3 class="text-lg font-bold text-gray-800">人格描述</h3>
                </div>
                <p class="text-gray-500 leading-relaxed text-sm sm:text-[15px]">${type.description}</p>
                <div class="mt-5 p-4 bg-gradient-to-r from-primary-50/50 to-accent-50/50 rounded-2xl border border-primary-100/50">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm">
                            <i class="fas fa-users text-primary-500 text-xs"></i>
                        </div>
                        <p class="text-sm text-gray-500">约占全球人口的 <strong class="text-primary-600 font-bold">${type.percentage}</strong></p>
                    </div>
                </div>
            </div>
            <div class="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-lg animate-fade-in-up" style="animation-delay: 0.35s; opacity: 0;">
                <div class="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
                    <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-pink-400 to-rose-600 flex items-center justify-center shadow-lg">
                        <i class="fas fa-heart text-white text-xs sm:text-sm"></i>
                    </div>
                    <h3 class="text-lg font-bold text-gray-800">人际关系</h3>
                </div>
                <p class="text-gray-500 leading-relaxed mb-5 text-[15px]">${type.compatibility}</p>
                <div>
                    <h4 class="font-semibold text-gray-700 mb-3 text-sm flex items-center gap-2">
                        <i class="fas fa-star text-amber-400 text-xs"></i>
                        知名人物
                    </h4>
                    <div class="flex flex-wrap gap-2">
                        ${type.famous.map(f => `<span class="px-3 py-1.5 bg-gradient-to-r from-purple-50 to-pink-50 text-purple-600 rounded-xl text-xs font-semibold border border-purple-100/50">${f}</span>`).join('')}
                    </div>
                </div>
            </div>
        </div>

        <!-- 优势与劣势 -->
        <div class="grid md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div class="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-lg animate-fade-in-up" style="animation-delay: 0.45s; opacity: 0;">
                <div class="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
                    <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-lg">
                        <i class="fas fa-star text-white text-xs sm:text-sm"></i>
                    </div>
                    <h3 class="text-lg font-bold text-gray-800">核心优势</h3>
                </div>
                <div class="space-y-3">
                    ${type.strengths.map(s => `
                        <div class="flex items-center gap-3 p-3 rounded-xl hover:bg-emerald-50/50 transition-colors group/str">
                            <div class="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0 group-hover/str:bg-emerald-100 transition-colors">
                                <i class="fas fa-check text-emerald-500 text-xs"></i>
                            </div>
                            <span class="text-gray-600 text-sm font-medium">${s}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-lg animate-fade-in-up" style="animation-delay: 0.55s; opacity: 0;">
                <div class="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
                    <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg">
                        <i class="fas fa-lightbulb text-white text-xs sm:text-sm"></i>
                    </div>
                    <h3 class="text-lg font-bold text-gray-800">成长空间</h3>
                </div>
                <div class="space-y-3">
                    ${type.weaknesses.map(w => `
                        <div class="flex items-center gap-3 p-3 rounded-xl hover:bg-amber-50/50 transition-colors group/wk">
                            <div class="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0 group-hover/wk:bg-amber-100 transition-colors">
                                <i class="fas fa-arrow-up text-amber-500 text-xs"></i>
                            </div>
                            <span class="text-gray-600 text-sm font-medium">${w}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- 推荐职业 -->
        <div class="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-lg mb-6 sm:mb-8 animate-fade-in-up" style="animation-delay: 0.65s; opacity: 0;">
            <div class="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-primary-500 to-accent-400 flex items-center justify-center shadow-lg">
                    <i class="fas fa-briefcase text-white text-xs sm:text-sm"></i>
                </div>
                <div>
                    <h3 class="text-lg font-bold text-gray-800">推荐职业方向</h3>
                    <p class="text-xs text-gray-400">适合你人格特质的职业领域</p>
                </div>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-4">
                ${type.careers.map(c => `
                    <div class="group/career flex flex-col items-center justify-center text-center p-3 sm:p-5 bg-gradient-to-br from-gray-50/80 to-white rounded-xl sm:rounded-2xl border border-gray-100/80 hover:border-primary-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1" style="min-height:80px;">
                        <div class="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary-50 to-accent-50 flex items-center justify-center group-hover/career:from-primary-100 group-hover/career:to-accent-100 transition-colors flex-shrink-0">
                            <i class="fas fa-briefcase text-primary-500 text-xs sm:text-sm"></i>
                        </div>
                        <span class="text-xs sm:text-sm font-semibold text-gray-700 mt-2 sm:mt-3 w-full text-center">${c}</span>
                    </div>
                `).join('')}
            </div>
        </div>

        <!-- 操作按钮 -->
        <div class="text-center space-y-3 sm:space-y-4 animate-fade-in-up pb-6 sm:pb-8" style="animation-delay: 0.75s; opacity: 0;">
            <div class="flex flex-wrap justify-center gap-3 sm:gap-4">
                <button id="retestBtn" class="group relative px-6 py-3 sm:px-9 sm:py-4 bg-gradient-to-r from-primary-500 to-accent-400 text-white rounded-xl sm:rounded-2xl text-sm sm:text-lg font-bold shadow-xl shadow-primary-500/25 hover:shadow-2xl hover:shadow-primary-500/30 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                    <span class="relative z-10 flex items-center gap-2">
                        <i class="fas fa-redo group-hover:rotate-180 transition-transform duration-500"></i>
                        重新测试
                    </span>
                    <div class="absolute inset-0 bg-gradient-to-r from-accent-400 to-primary-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </button>
                <button id="shareBtn" class="group relative px-6 py-3 sm:px-9 sm:py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl sm:rounded-2xl text-sm sm:text-lg font-bold shadow-xl shadow-emerald-500/25 hover:shadow-2xl hover:shadow-emerald-500/30 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                    <span class="relative z-10 flex items-center gap-2">
                        <i class="fas fa-share-alt group-hover:scale-110 transition-transform"></i>
                        分享结果
                    </span>
                    <div class="absolute inset-0 bg-gradient-to-r from-teal-500 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </button>
                <button id="homeBtn" class="group px-6 py-3 sm:px-9 sm:py-4 border-2 border-gray-200 text-gray-500 rounded-xl sm:rounded-2xl text-sm sm:text-lg font-bold hover:bg-gray-50 hover:border-gray-300 transition-all duration-300">
                    <i class="fas fa-home mr-2 group-hover:scale-110 transition-transform"></i>
                    返回首页
                </button>
            </div>
        </div>
    `;

    elements.resultContent.innerHTML = html;

    document.getElementById('retestBtn').addEventListener('click', showVersionSelect);
    document.getElementById('homeBtn').addEventListener('click', goHome);
    document.getElementById('shareBtn').addEventListener('click', shareResult);

    showPage('result');

    setTimeout(() => {
        document.querySelectorAll('.dimension-bar').forEach(bar => {
            const width = bar.dataset.width;
            bar.style.width = width + '%';
        });
    }, 300);
}

function renderDimensionBar(leftLabel, rightLabel, leftPercent, color) {
    const rightPercent = 100 - leftPercent;
    const isLeftDominant = leftPercent >= 50;
    const colorMap = {
        blue: { left: 'from-blue-400 to-blue-600', bg: 'bg-blue-50', text: 'text-blue-600', light: 'text-blue-400' },
        emerald: { left: 'from-emerald-400 to-emerald-600', bg: 'bg-emerald-50', text: 'text-emerald-600', light: 'text-emerald-400' },
        orange: { left: 'from-orange-400 to-orange-600', bg: 'bg-orange-50', text: 'text-orange-600', light: 'text-orange-400' },
        purple: { left: 'from-purple-400 to-purple-600', bg: 'bg-purple-50', text: 'text-purple-600', light: 'text-purple-400' }
    };
    const c = colorMap[color];

    return `
        <div>
            <div class="flex justify-between items-center mb-2 sm:mb-3">
                <div class="flex items-center gap-1 sm:gap-2">
                    <span class="w-2 h-2 rounded-full bg-gradient-to-r ${c.left}"></span>
                    <span class="text-xs sm:text-sm font-bold ${isLeftDominant ? c.text : 'text-gray-400'}">${leftLabel}</span>
                    <span class="text-sm sm:text-lg font-black ${isLeftDominant ? c.text : 'text-gray-300'} stat-number">${leftPercent}%</span>
                </div>
                <div class="flex items-center gap-1 sm:gap-2">
                    <span class="text-sm sm:text-lg font-black ${!isLeftDominant ? c.text : 'text-gray-300'} stat-number">${rightPercent}%</span>
                    <span class="text-xs sm:text-sm font-bold ${!isLeftDominant ? c.text : 'text-gray-400'}">${rightLabel}</span>
                    <span class="w-2 h-2 rounded-full bg-gradient-to-r ${c.left}"></span>
                </div>
            </div>
            <div class="relative h-2.5 sm:h-3 ${c.bg} rounded-full overflow-hidden">
                <div class="dimension-bar absolute left-0 top-0 h-full bg-gradient-to-r ${c.left} rounded-full" data-width="${leftPercent}" style="width: 0%"></div>
            </div>
        </div>
    `;
}

function renderImageBar(leftLabel, rightLabel, leftPercent, color) {
    const rightPercent = 100 - leftPercent;
    const isLeft = leftPercent >= 50;
    return `
        <div style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <span style="font-size:12px;font-weight:${isLeft ? '700' : '500'};color:${isLeft ? color : '#9ca3af'};">${leftLabel} ${leftPercent}%</span>
                <span style="font-size:12px;font-weight:${!isLeft ? '700' : '500'};color:${!isLeft ? color : '#9ca3af'};">${rightPercent}% ${rightLabel}</span>
            </div>
            <div style="height:10px;background:#f3f4f6;border-radius:5px;overflow:hidden;">
                <div style="height:100%;width:${leftPercent}%;background:${color};border-radius:5px;"></div>
            </div>
        </div>
    `;
}

function generateFallbackCanvas(type, eiPercent, snPercent, tfPercent, jpPercent, versionName) {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1600;
    const ctx = canvas.getContext('2d');

    // 背景渐变
    const bgGrad = ctx.createLinearGradient(0, 0, 1200, 1600);
    bgGrad.addColorStop(0, '#f8f0ff');
    bgGrad.addColorStop(0.5, '#fff0f6');
    bgGrad.addColorStop(1, '#f0f8ff');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1200, 1600);

    // 标题
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8b5cf6';
    ctx.font = '600 28px "Noto Sans SC", sans-serif';
    ctx.fillText('MBTI 人格测试结果', 600, 80);

    ctx.fillStyle = '#9ca3af';
    ctx.font = '400 22px "Noto Sans SC", sans-serif';
    ctx.fillText(`${versionName} · ${state.questions.length}题`, 600, 120);

    // 尝试绘制人格画像图片
    const drawRest = () => {
        // 类型代码
        ctx.textAlign = 'center';
        ctx.font = '900 120px "Noto Sans SC", sans-serif';
        const typeGrad = ctx.createLinearGradient(300, 260, 900, 260);
        typeGrad.addColorStop(0, '#6C5CE7');
        typeGrad.addColorStop(1, '#FD79A8');
        ctx.fillStyle = typeGrad;
        ctx.fillText(type.code, 600, 380);

        // 类型名称
        ctx.fillStyle = '#1a1a2e';
        ctx.font = '700 44px "Noto Sans SC", sans-serif';
        ctx.fillText(type.name, 600, 440);

        // Tagline
        ctx.fillStyle = '#6b7280';
        ctx.font = '400 24px "Noto Sans SC", sans-serif';
        const tagWords = type.tagline;
        if (tagWords.length > 25) {
            ctx.fillText(tagWords.substring(0, 25), 600, 500);
            ctx.fillText(tagWords.substring(25), 600, 535);
        } else {
            ctx.fillText(tagWords, 600, 500);
        }

        // 维度条
        const dims = [
            { left: 'E 外向', right: 'I 内向', pct: eiPercent, color: '#3b82f6' },
            { left: 'S 感觉', right: 'N 直觉', pct: snPercent, color: '#10b981' },
            { left: 'T 思考', right: 'F 情感', pct: tfPercent, color: '#f97316' },
            { left: 'J 判断', right: 'P 感知', pct: jpPercent, color: '#8b5cf6' }
        ];

        let y = 610;
        ctx.textAlign = 'left';
        dims.forEach(d => {
            ctx.fillStyle = d.pct >= 50 ? d.color : '#9ca3af';
            ctx.font = `${d.pct >= 50 ? '700' : '400'} 24px "Noto Sans SC", sans-serif`;
            ctx.fillText(`${d.left} ${d.pct}%`, 80, y);

            ctx.textAlign = 'right';
            ctx.fillStyle = d.pct < 50 ? d.color : '#9ca3af';
            ctx.font = `${d.pct < 50 ? '700' : '400'} 24px "Noto Sans SC", sans-serif`;
            ctx.fillText(`${100 - d.pct}% ${d.right}`, 1120, y);

            // 进度条背景
            ctx.fillStyle = '#f3f4f6';
            ctx.beginPath();
            ctx.roundRect(80, y + 12, 1040, 20, 10);
            ctx.fill();

            // 进度条
            ctx.fillStyle = d.color;
            ctx.beginPath();
            ctx.roundRect(80, y + 12, 1040 * d.pct / 100, 20, 10);
            ctx.fill();

            ctx.textAlign = 'left';
            y += 80;
        });

        // 底部信息
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9ca3af';
        ctx.font = '400 20px "Noto Sans SC", sans-serif';
        ctx.fillText(`约占全球人口的 ${type.percentage}`, 600, 1500);
        ctx.fillStyle = '#d1d5db';
        ctx.font = '400 18px "Noto Sans SC", sans-serif';
    };

    // 加载并绘制人格画像图片
    if (type.image) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            // 绘制圆角矩形图片
            const imgSize = 120;
            const imgX = 600 - imgSize / 2;
            const imgY = 140;
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(imgX, imgY, imgSize, imgSize, 20);
            ctx.clip();
            ctx.drawImage(img, imgX, imgY, imgSize, imgSize);
            ctx.restore();
            // 图片边框
            ctx.strokeStyle = 'rgba(255,255,255,0.8)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.roundRect(imgX, imgY, imgSize, imgSize, 20);
            ctx.stroke();
            drawRest();
        };
        img.onerror = () => {
            drawRest();
        };
        img.src = type.image;
    } else {
        drawRest();
    }

    return canvas;
}

// ========== 彩纸效果 ==========
function createConfetti() {
    const colors = ['#6C5CE7', '#FD79A8', '#FDCB6E', '#00CEC9', '#A29BFE', '#FF6B6B', '#48DBFB', '#FF9FF3', '#54A0FF'];
    const shapes = ['circle', 'square', 'triangle'];
    const container = document.body;
    // 移动端减少彩纸数量以提升性能
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 30 : 60;

    for (let i = 0; i < count; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 8 + 4;
        confetti.style.width = size + 'px';
        confetti.style.height = size + 'px';

        const shape = shapes[Math.floor(Math.random() * shapes.length)];
        if (shape === 'circle') confetti.style.borderRadius = '50%';
        else if (shape === 'triangle') {
            confetti.style.width = '0';
            confetti.style.height = '0';
            confetti.style.borderLeft = size/2 + 'px solid transparent';
            confetti.style.borderRight = size/2 + 'px solid transparent';
            confetti.style.borderBottom = size + 'px solid ' + colors[Math.floor(Math.random() * colors.length)];
            confetti.style.backgroundColor = 'transparent';
        } else {
            confetti.style.borderRadius = '2px';
        }

        confetti.style.animationDuration = Math.random() * 3 + 2 + 's';
        confetti.style.animationDelay = Math.random() * 2 + 's';
        container.appendChild(confetti);
        setTimeout(() => confetti.remove(), 7000);
    }
}

// ========== 分享功能 ==========
function shareResult() {
    const type = personalityTypes[state.result];
    if (!type) return;

    const scores = state.scores;
    const eiTotal = scores.E + scores.I;
    const snTotal = scores.S + scores.N;
    const tfTotal = scores.T + scores.F;
    const jpTotal = scores.J + scores.P;
    const eiPercent = Math.round((scores.E / eiTotal) * 100);
    const snPercent = Math.round((scores.S / snTotal) * 100);
    const tfPercent = Math.round((scores.T / tfTotal) * 100);
    const jpPercent = Math.round((scores.J / jpTotal) * 100);
    const versionName = versionConfig[state.selectedVersion]?.name || '标准版';

    // 创建离屏容器用于 html2canvas
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;left:-9999px;top:0;width:600px;z-index:-1;';
    container.innerHTML = `
        <div id="shareImageContent" style="width:600px;padding:40px;background:linear-gradient(135deg,#f8f0ff,#fff0f6,#f0f8ff);font-family:'Noto Sans SC',system-ui,sans-serif;">
            <div style="text-align:center;margin-bottom:30px;">
                <div style="font-size:14px;color:#8b5cf6;font-weight:600;margin-bottom:8px;">MBTI 人格测试结果</div>
                <div style="font-size:11px;color:#9ca3af;margin-bottom:20px;">${versionName} · ${state.questions.length}题</div>
                <div style="font-size:48px;margin-bottom:10px;color:#6C5CE7;position:relative;display:inline-block;"><img src="${type.image}" style="width:80px;height:80px;border-radius:16px;object-fit:cover;box-shadow:0 4px 12px rgba(0,0,0,0.15);" crossorigin="anonymous" /></div>
                <div style="font-size:48px;font-weight:900;background:linear-gradient(135deg,#6C5CE7,#FD79A8);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:6px;">${type.code}</div>
                <div style="font-size:22px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">${type.name}</div>
                <div style="font-size:13px;color:#6b7280;max-width:400px;margin:0 auto;line-height:1.6;">${type.tagline}</div>
            </div>
            <div style="background:rgba(255,255,255,0.8);border-radius:20px;padding:24px;margin-bottom:20px;border:1px solid rgba(255,255,255,0.9);">
                <div style="font-size:14px;font-weight:700;color:#1a1a2e;margin-bottom:16px;">维度分析</div>
                ${renderImageBar('E 外向', 'I 内向', eiPercent, '#3b82f6')}
                ${renderImageBar('S 感觉', 'N 直觉', snPercent, '#10b981')}
                ${renderImageBar('T 思考', 'F 情感', tfPercent, '#f97316')}
                ${renderImageBar('J 判断', 'P 感知', jpPercent, '#8b5cf6')}
            </div>
            <div style="display:flex;gap:12px;margin-bottom:20px;">
                <div style="flex:1;background:rgba(255,255,255,0.8);border-radius:16px;padding:18px;border:1px solid rgba(255,255,255,0.9);">
                    <div style="font-size:13px;font-weight:700;color:#10b981;margin-bottom:10px;">核心优势</div>
                    ${type.strengths.map(s => `<div style="font-size:12px;color:#4b5563;padding:4px 0;">· ${s}</div>`).join('')}
                </div>
                <div style="flex:1;background:rgba(255,255,255,0.8);border-radius:16px;padding:18px;border:1px solid rgba(255,255,255,0.9);">
                    <div style="font-size:13px;font-weight:700;color:#f59e0b;margin-bottom:10px;">成长空间</div>
                    ${type.weaknesses.map(w => `<div style="font-size:12px;color:#4b5563;padding:4px 0;">· ${w}</div>`).join('')}
                </div>
            </div>
            <div style="background:rgba(255,255,255,0.8);border-radius:16px;padding:18px;margin-bottom:20px;border:1px solid rgba(255,255,255,0.9);">
                <div style="font-size:13px;font-weight:700;color:#6C5CE7;margin-bottom:10px;text-align:center;">推荐职业</div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;">
                    ${type.careers.map(c => `<div style="padding:7px 14px;background:linear-gradient(135deg,#f0edff,#fff0f6);border-radius:12px;box-sizing:border-box;display:flex;justify-content:center;align-items:center;"><span style="font-size: 12px; font-weight: 600;color: #6C5CE7;line-height: 1;display: inline-block;">${c}</span></div>`).join('')}
                </div>
            </div>
            <div style="text-align:center;padding-top:10px;border-top:1px solid rgba(0,0,0,0.05);">
                <div style="font-size:11px;color:#9ca3af;">约占全球人口的 ${type.percentage} · ${type.compatibility}</div>
            </div>
        </div>
    `;
    document.body.appendChild(container);

    showToast('正在生成分享图片...');

    setTimeout(() => {
        const target = document.getElementById('shareImageContent');
        html2canvas(target, {
            scale: 2,
            useCORS: true,
            backgroundColor: null,
            logging: false
        }).then(canvas => {
            container.remove();
            showShareModal(canvas.toDataURL('image/png'), type);
        }).catch(err => {
            container.remove();
            console.error('生成图片失败:', err);
            // 降级：用 Canvas API 手动绘制
            const fallbackCanvas = generateFallbackCanvas(type, eiPercent, snPercent, tfPercent, jpPercent, versionName);
            showShareModal(fallbackCanvas.toDataURL('image/png'), type);
        });
    }, 300);
}

// ========== 分享弹窗 ==========
function showShareModal(imageDataUrl, type) {
    // 移除已有弹窗
    const existing = document.getElementById('shareModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'shareModal';
    modal.className = 'fixed inset-0 z-[9999] flex items-center justify-center';
    modal.innerHTML = `
        <div class="share-modal-backdrop absolute inset-0 bg-black/60 backdrop-blur-sm" id="shareModalBackdrop"></div>
        <div class="share-modal-content relative w-[92vw] max-w-md max-h-[88vh] flex flex-col bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden" style="animation: scaleIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;">
            <div class="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-400 flex items-center justify-center">
                        <i class="fas fa-share-alt text-white text-xs"></i>
                    </div>
                    <span class="font-bold text-gray-800">分享结果</span>
                </div>
                <button id="shareModalClose" class="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                    <i class="fas fa-times text-gray-400 text-sm"></i>
                </button>
            </div>
            <div class="flex-1 overflow-auto p-3 sm:p-4">
                <img src="${imageDataUrl}" alt="MBTI结果" class="w-full rounded-xl sm:rounded-2xl shadow-lg" style="user-select:none;-webkit-user-select:none;-webkit-touch-callout:default;" />
            </div>
            <div class="px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-100 bg-gray-50/50">
                <p class="text-center text-xs text-gray-400 mb-3">
                    <i class="fas fa-hand-pointer mr-1"></i>
                    长按图片可保存到相册
                </p>
                <button id="shareModalDownload" class="w-full py-3 bg-gradient-to-r from-primary-500 to-accent-400 text-white rounded-xl text-sm font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
                    <i class="fas fa-download mr-2"></i>
                    保存图片
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    // 禁止背景滚动
    document.body.style.overflow = 'hidden';

    // 关闭弹窗
    const closeModal = () => {
        modal.querySelector('.share-modal-content').style.animation = 'fadeOut 0.25s ease forwards';
        modal.querySelector('.share-modal-backdrop').style.opacity = '0';
        modal.querySelector('.share-modal-backdrop').style.transition = 'opacity 0.25s ease';
        setTimeout(() => {
            modal.remove();
            document.body.style.overflow = '';
        }, 250);
    };

    document.getElementById('shareModalClose').addEventListener('click', closeModal);
    document.getElementById('shareModalBackdrop').addEventListener('click', closeModal);

    // 下载按钮
    document.getElementById('shareModalDownload').addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = `MBTI_${type.code}_${type.name}_结果.png`;
        link.href = imageDataUrl;
        link.click();
        showToast('图片已保存！');
    });
}

// ========== Toast 提示 ==========
function showToast(message) {
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notification fixed top-20 sm:top-24 left-1/2 z-[9999]';
    toast.style.transform = 'translateX(-50%) translateY(-20px)';
    toast.style.opacity = '0';
    toast.style.transition = 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
    toast.style.maxWidth = '90vw';
    toast.innerHTML = `
        <div class="flex items-center gap-2 sm:gap-3 px-4 py-3 sm:px-6 sm:py-4 rounded-xl sm:rounded-2xl shadow-2xl border border-white/80" 
             style="background: linear-gradient(135deg, rgba(108,92,231,0.95), rgba(139,111,255,0.95)); backdrop-filter: blur(20px); min-width: 200px;">
            <div class="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <i class="fas fa-check text-white text-xs sm:text-sm"></i>
            </div>
            <span class="text-xs sm:text-sm font-semibold text-white">${message}</span>
        </div>
    `;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(-20px)';
        setTimeout(() => toast.remove(), 400);
    }, 2800);
}

// ========== 人格详情页 ==========
function showPersonalityDetail(typeCode) {
    const type = personalityTypes[typeCode];
    if (!type) return;

    // 找到该类型所属的分组
    const group = personalityGroups.find(g => g.types.includes(typeCode));
    const groupName = group ? group.name : '';

    const groupColorMap = {
        '分析家': { gradient: 'from-violet-500 to-purple-600', bg: 'bg-violet-50', text: 'text-violet-600', border: 'border-violet-200', light: 'from-violet-100/50 to-purple-100/50' },
        '外交家': { gradient: 'from-emerald-500 to-green-600', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', light: 'from-emerald-100/50 to-green-100/50' },
        '哨兵': { gradient: 'from-blue-500 to-cyan-600', bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200', light: 'from-blue-100/50 to-cyan-100/50' },
        '探险家': { gradient: 'from-amber-500 to-orange-600', bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200', light: 'from-amber-100/50 to-orange-100/50' }
    };
    const gc = groupColorMap[groupName] || groupColorMap['分析家'];

    const html = `
        <!-- 返回按钮 -->
        <div class="mb-6 animate-fade-in-up">
            <button id="detailBackBtn" class="group flex items-center gap-2 px-5 py-2.5 bg-white/80 backdrop-blur-sm border border-gray-100 rounded-2xl text-gray-500 hover:text-primary-600 hover:border-primary-200 hover:bg-primary-50/50 transition-all duration-300 shadow-sm hover:shadow-md">
                <i class="fas fa-arrow-left text-xs group-hover:-translate-x-1 transition-transform"></i>
                <span class="text-sm font-medium">返回首页</span>
            </button>
        </div>

        <!-- 顶部横幅 -->
        <div class="detail-banner relative rounded-2xl sm:rounded-3xl overflow-hidden mb-6 sm:mb-8 animate-fade-in-up" style="animation-delay: 0.05s; opacity: 0;">
            <div class="absolute inset-0 bg-gradient-to-r ${type.color} opacity-90"></div>
            <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-60"></div>
            <div class="relative px-5 py-8 sm:px-8 sm:py-10 md:py-14 flex flex-col items-center md:flex-row md:items-center gap-5 sm:gap-8">
                <div class="w-20 h-20 sm:w-28 sm:h-28 md:w-36 md:h-36 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border-4 border-white/30 flex-shrink-0 animate-bounce-in">
                    <img src="${type.image}" alt="${type.code}" class="w-full h-full object-cover" onerror="this.parentElement.innerHTML='<div class=\\'w-full h-full bg-white/20 flex items-center justify-center\\'><i class=\\'fas ${type.emoji} text-white text-5xl\\'></i></div>'" />
                </div>
                <div class="text-center md:text-left">
                    <div class="flex items-center justify-center md:justify-start gap-2 sm:gap-3 mb-2">
                        <span class="px-2.5 py-1 sm:px-3 bg-white/20 backdrop-blur-sm rounded-lg text-white/90 text-[10px] sm:text-xs font-semibold">${groupName}</span>
                        <span class="px-2.5 py-1 sm:px-3 bg-white/20 backdrop-blur-sm rounded-lg text-white/90 text-[10px] sm:text-xs font-semibold">${type.percentage} 人口</span>
                    </div>
                    <h1 class="text-3xl sm:text-5xl md:text-6xl font-black text-white mb-1 sm:mb-2 tracking-tight">${type.code}</h1>
                    <h2 class="text-lg sm:text-2xl font-bold text-white/90 mb-2 sm:mb-3">${type.name}型人格</h2>
                    <p class="text-white/75 text-xs sm:text-sm md:text-base max-w-lg leading-relaxed">${type.tagline}</p>
                </div>
            </div>
        </div>

        <!-- 类型介绍卡片 -->
        <div class="detail-section glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-lg mb-6 sm:mb-8 animate-fade-in-up" style="animation-delay: 0.1s; opacity: 0;">
            <div class="flex items-center gap-3 mb-6">
                <div class="detail-section-icon w-1 h-8 rounded-full bg-gradient-to-b ${type.color}"></div>
                <h3 class="text-xl font-bold text-gray-800">${type.code}类型介绍</h3>
            </div>
            <div class="flex flex-col md:flex-row gap-8">
                <div class="md:w-1/3 flex-shrink-0">
                    <div class="detail-intro-card relative rounded-2xl overflow-hidden border border-gray-100/80 p-5 bg-gradient-to-br ${gc.light}">
                        <div class="flex items-center gap-4 mb-4">
                            <div class="w-16 h-16 rounded-2xl overflow-hidden shadow-lg flex-shrink-0">
                                <img src="${type.image}" alt="${type.code}" class="w-full h-full object-cover" />
                            </div>
                            <div>
                                <div class="text-2xl font-black bg-gradient-to-r ${type.color} bg-clip-text text-transparent">${type.code}</div>
                                <div class="text-sm font-semibold text-gray-600">${type.name}型人格</div>
                            </div>
                        </div>
                        <p class="text-sm text-gray-500 leading-relaxed">${type.description}</p>
                    </div>
                </div>
                <div class="md:w-2/3">
                    <p class="text-gray-600 leading-[1.9] text-[15px] indent-8">${type.fullDescription || type.description}</p>
                </div>
            </div>
        </div>

        <!-- 性格优点 -->
        <div class="detail-section glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-lg mb-6 sm:mb-8 animate-fade-in-up" style="animation-delay: 0.2s; opacity: 0;">
            <div class="flex items-center gap-3 mb-6">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-lg">
                    <i class="fas fa-star text-white text-sm"></i>
                </div>
                <h3 class="text-xl font-bold text-emerald-600">性格优点</h3>
            </div>
            <div class="space-y-5">
                ${(type.strengthsDetail || type.strengths.map(s => s + '。')).map((detail, i) => `
                    <div class="detail-trait-item flex gap-4 p-4 rounded-2xl bg-gradient-to-r from-emerald-50/60 to-green-50/40 border border-emerald-100/50 hover:shadow-md transition-all duration-300">
                        <div class="flex-shrink-0 mt-0.5">
                            <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center shadow-sm">
                                <i class="fas fa-check text-white text-xs"></i>
                            </div>
                        </div>
                        <p class="text-gray-600 leading-relaxed text-[15px]">${detail}</p>
                    </div>
                `).join('')}
            </div>
        </div>

        <!-- 性格缺点 -->
        <div class="detail-section glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-lg mb-6 sm:mb-8 animate-fade-in-up" style="animation-delay: 0.3s; opacity: 0;">
            <div class="flex items-center gap-3 mb-6">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg">
                    <i class="fas fa-lightbulb text-white text-sm"></i>
                </div>
                <h3 class="text-xl font-bold text-amber-600">性格缺点</h3>
            </div>
            <div class="space-y-5">
                ${(type.weaknessesDetail || type.weaknesses.map(w => w + '。')).map((detail, i) => `
                    <div class="detail-trait-item flex gap-4 p-4 rounded-2xl bg-gradient-to-r from-amber-50/60 to-orange-50/40 border border-amber-100/50 hover:shadow-md transition-all duration-300">
                        <div class="flex-shrink-0 mt-0.5">
                            <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-sm">
                                <i class="fas fa-arrow-up text-white text-xs"></i>
                            </div>
                        </div>
                        <p class="text-gray-600 leading-relaxed text-[15px]">${detail}</p>
                    </div>
                `).join('')}
            </div>
        </div>

        <!-- 推荐职业与知名人物 -->
        <div class="grid md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div class="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-lg animate-fade-in-up" style="animation-delay: 0.4s; opacity: 0;">
                <div class="flex items-center gap-3 mb-6">
                    <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-400 flex items-center justify-center shadow-lg">
                        <i class="fas fa-briefcase text-white text-sm"></i>
                    </div>
                    <h3 class="text-lg font-bold text-gray-800">推荐职业</h3>
                </div>
                <div class="flex flex-wrap gap-3">
                    ${type.careers.map(c => `
                        <span class="detail-career-tag px-5 py-2.5 bg-gradient-to-r from-primary-50 to-accent-50 text-primary-600 rounded-2xl text-sm font-semibold border border-primary-100/50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default">${c}</span>
                    `).join('')}
                </div>
            </div>
            <div class="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-lg animate-fade-in-up" style="animation-delay: 0.45s; opacity: 0;">
                <div class="flex items-center gap-3 mb-6">
                    <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 to-rose-600 flex items-center justify-center shadow-lg">
                        <i class="fas fa-users text-white text-sm"></i>
                    </div>
                    <h3 class="text-lg font-bold text-gray-800">知名人物</h3>
                </div>
                <div class="space-y-3">
                    ${type.famous.map(f => `
                        <div class="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-pink-50/60 to-rose-50/40 border border-pink-100/50">
                            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center shadow-sm flex-shrink-0">
                                <i class="fas fa-user text-white text-xs"></i>
                            </div>
                            <span class="text-gray-700 font-medium text-sm">${f}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- 人际关系 -->
        <div class="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-lg mb-6 sm:mb-8 animate-fade-in-up" style="animation-delay: 0.5s; opacity: 0;">
            <div class="flex items-center gap-3 mb-5">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center shadow-lg">
                    <i class="fas fa-heart text-white text-sm"></i>
                </div>
                <h3 class="text-lg font-bold text-gray-800">人际关系</h3>
            </div>
            <div class="p-5 bg-gradient-to-r from-rose-50/60 to-pink-50/40 rounded-2xl border border-rose-100/50">
                <p class="text-gray-600 text-[15px] leading-relaxed">
                    <i class="fas fa-link text-rose-400 mr-2"></i>
                    ${type.compatibility}
                </p>
            </div>
        </div>

        <!-- 底部操作 -->
        <div class="text-center space-y-3 sm:space-y-4 animate-fade-in-up pb-6 sm:pb-8" style="animation-delay: 0.55s; opacity: 0;">
            <div class="flex flex-wrap justify-center gap-3 sm:gap-4">
                <button id="detailStartTestBtn" class="group relative px-6 py-3 sm:px-9 sm:py-4 bg-gradient-to-r from-primary-500 to-accent-400 text-white rounded-xl sm:rounded-2xl text-sm sm:text-lg font-bold shadow-xl shadow-primary-500/25 hover:shadow-2xl hover:shadow-primary-500/30 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                    <span class="relative z-10 flex items-center gap-2">
                        <i class="fas fa-rocket group-hover:animate-bounce"></i>
                        开始测试
                    </span>
                    <div class="absolute inset-0 bg-gradient-to-r from-accent-400 to-primary-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </button>
                <button id="detailBackHomeBtn" class="group px-6 py-3 sm:px-9 sm:py-4 border-2 border-gray-200 text-gray-500 rounded-xl sm:rounded-2xl text-sm sm:text-lg font-bold hover:bg-gray-50 hover:border-gray-300 transition-all duration-300">
                    <i class="fas fa-home mr-2 group-hover:scale-110 transition-transform"></i>
                    返回首页
                </button>
            </div>
        </div>
    `;

    elements.personalityDetailContent.innerHTML = html;

    // 绑定事件
    document.getElementById('detailBackBtn').addEventListener('click', goHome);
    document.getElementById('detailBackHomeBtn').addEventListener('click', goHome);
    document.getElementById('detailStartTestBtn').addEventListener('click', showVersionSelect);

    showPage('personalityDetail');
}

// ========== 启动应用 ==========
document.addEventListener('DOMContentLoaded', init);