document.addEventListener('DOMContentLoaded', function() {
    // ================ الثوابت والمتغيرات ================
    const ELEMENTS = {
        cardsGrid: document.getElementById('cardsGrid'),
        startBtn: document.getElementById('startBtn'),
        resetBtn: document.getElementById('resetBtn'),
        backBtn: document.getElementById('backBtn'),
        playAgainBtn: document.getElementById('playAgainBtn'),
        returnToGamesBtn: document.getElementById('returnToGamesBtn'),
        gameCompleted: document.getElementById('gameCompleted'),
        timerElement: document.getElementById('timer'),
        attemptsElement: document.getElementById('attempts'),
        matchedCardsElement: document.getElementById('matchedCards'),
        totalCardsElement: document.getElementById('totalCards'),
        earnedPointsElement: document.getElementById('earnedPoints'),
        challengeStatus: document.getElementById('challengeStatus'),
        setChallengeBtn: document.getElementById('setChallengeBtn'),
        challengeSettingsModal: document.getElementById('challengeSettingsModal'),
        challengeStat: document.getElementById('challengeStat'),
        timeLimitInput: document.getElementById('timeLimit'),
        currentPoints: document.getElementById('currentPoints')
    };

    // إعدادات اللعبة
    const GAME_SETTINGS = {
        namesPerLevel: 8, // 8 أسماء لكل مستوى (16 بطاقة)
        cardsPerLevel: 16, // 8 أزواج (16 بطاقة)
        maxCardsPerLevel: 20,
        minCardsPerLevel: 8,
        enableProgressiveDifficulty: true,
        currentLevel: 1,
        totalLevels: 0 // سيتم حسابها بعد تحميل البيانات
    };

    // البيانات الافتراضية للأسماء
    const DEFAULT_NAMES = [
        { name: "الرحمن", meaning: "ذو الرحمة الواسعة التي وسعت كل شيء", icon: "fas fa-heart" },
        { name: "الرحيم", meaning: "الذي يرحم المؤمنين خاصة يوم القيامة", icon: "fas fa-hands-helping" },
        { name: "الملك", meaning: "المالك لكل شيء المتصرف فيه", icon: "fas fa-crown" },
        { name: "القدوس", meaning: "المنزه عن كل عيب ونقص", icon: "fas fa-star" },
        { name: "السلام", meaning: "ذو السلام من كل عيب، المسلم على عباده", icon: "fas fa-dove" },
        { name: "المؤمن", meaning: "المصدق المؤمن لعباده يوم القيامة", icon: "fas fa-shield-alt" },
        { name: "المهيمن", meaning: "الشاهد على خلقه، الرقيب الحفيظ", icon: "fas fa-eye" },
        { name: "العزيز", meaning: "المنيع الذي لا يغلب، القوي الشديد", icon: "fas fa-fist-raised" },
        { name: "اللطيف", meaning: "الذي يعلم دقائق وتفاصيل كل شيء", icon: "fas fa-feather-alt" },
        { name: "الشكور", meaning: "الذي يشكر القليل من الطاعة", icon: "fas fa-hands" },
        { name: "الحفيظ", meaning: "الذي يحفظ السماوات والأرض وما فيهن", icon: "fas fa-shield-alt" },
        { name: "السميع", meaning: "الذي يسمع كل الأصوات بجميع لغاتها", icon: "fas fa-ear" },
        { name: "الحليم", meaning: "الذي لا يعجل على العاصين بالعقوبة", icon: "fas fa-hourglass-half" },
        { name: "الفتاح", meaning: "الذي يفتح أبواب الرزق والمغفرة", icon: "fas fa-door-open" },
        { name: "البصير", meaning: "الذي يرى كل شيء مهما دق وصغر", icon: "fas fa-eye" },
        { name: "الحكيم", meaning: "الذي يضع الأشياء في مواضعها", icon: "fas fa-brain" }
    ];

    // حالة اللعبة
    const STATE = {
        gameStarted: false,
        gameCompleted: false,
        challengeActive: false,
        flippedCards: [],
        matchedPairs: 0,
        totalPairs: 0,
        attempts: 0,
        timer: 0,
        totalEarnedPoints: 0,
        timeLimit: 0,
        timerInterval: null,
        allahNames: [],
        currentLevelNames: [] // الأسماء الخاصة بالمستوى الحالي
    };

    // عناصر التحدي الديناميكية
    let challengeTimerElement = null;
    let challengeFailedElement = null;

    // ================ دوال المساعدة ================
    function $(selector) {
        return document.querySelector(selector);
    }

    function $$(selector) {
        return document.querySelectorAll(selector);
    }

    // ================ تحميل البيانات ================
    async function loadAsmaa() {
        try {
            const response = await fetch('tawheed.json');
            if (!response.ok) throw new Error('فشل في تحميل البيانات');
            
            const data = await response.json();
            const namesSection = data.names?.find(section => section.title === "أسماء الله ومعانيها");
            
            if (namesSection?.questions) {
                STATE.allahNames = namesSection.questions;
                console.log(`تم تحميل ${STATE.allahNames.length} سؤال عن أسماء الله`);
                
                // حساب عدد المستويات المتاحة
                GAME_SETTINGS.totalLevels = Math.ceil(STATE.allahNames.length / GAME_SETTINGS.namesPerLevel);
                console.log(`عدد المستويات المتاحة: ${GAME_SETTINGS.totalLevels} (${GAME_SETTINGS.namesPerLevel} أسماء لكل مستوى)`);
                
                // تحميل أسماء المستوى الحالي
                loadCurrentLevelNames();
                
                return true;
            }
            
            console.warn('لم يتم العثور على قسم "أسماء الله ومعانيها"');
            STATE.allahNames = [];
            
            // حساب عدد المستويات المتاحة من الأسماء الافتراضية
            GAME_SETTINGS.totalLevels = Math.ceil(DEFAULT_NAMES.length / GAME_SETTINGS.namesPerLevel);
            console.log(`عدد المستويات المتاحة من الأسماء الافتراضية: ${GAME_SETTINGS.totalLevels}`);
            
            loadCurrentLevelNames();
            return false;
            
        } catch (error) {
            console.error('خطأ في تحميل ملف JSON:', error);
            STATE.allahNames = [];
            GAME_SETTINGS.totalLevels = Math.ceil(DEFAULT_NAMES.length / GAME_SETTINGS.namesPerLevel);
            loadCurrentLevelNames();
            return false;
        }
    }

    // ================ تحميل أسماء المستوى الحالي ================
    function loadCurrentLevelNames() {
        if (STATE.allahNames.length > 0) {
            // استخراج الأسماء من الأسئلة للمستوى الحالي
            const startIndex = (GAME_SETTINGS.currentLevel - 1) * GAME_SETTINGS.namesPerLevel;
            const endIndex = startIndex + GAME_SETTINGS.namesPerLevel;
            
            const levelQuestions = STATE.allahNames.slice(startIndex, endIndex);
            STATE.currentLevelNames = [];
            
            levelQuestions.forEach((question, index) => {
                const nameMatch = question.question.match(/اسم الله '([^']+)'/);
                const name = nameMatch ? nameMatch[1] : `اسم ${startIndex + index + 1}`;
                const meaning = question.explanation ? question.explanation.split('.')[0].trim() : "المعنى غير متوفر";
                
                STATE.currentLevelNames.push({
                    name: name,
                    meaning: meaning,
                    icon: getIconForName(name),
                    level: GAME_SETTINGS.currentLevel,
                    indexInLevel: index
                });
            });
            
            console.log(`المستوى ${GAME_SETTINGS.currentLevel}: ${STATE.currentLevelNames.length} اسم (من ${startIndex + 1} إلى ${Math.min(endIndex, STATE.allahNames.length)})`);
        } else {
            // استخدام الأسماء الافتراضية للمستوى الحالي
            const startIndex = (GAME_SETTINGS.currentLevel - 1) * GAME_SETTINGS.namesPerLevel;
            const endIndex = startIndex + GAME_SETTINGS.namesPerLevel;
            
            STATE.currentLevelNames = DEFAULT_NAMES.slice(startIndex, endIndex).map((nameData, index) => ({
                ...nameData,
                level: GAME_SETTINGS.currentLevel,
                indexInLevel: index
            }));
            
            console.log(`المستوى ${GAME_SETTINGS.currentLevel} (افتراضي): ${STATE.currentLevelNames.length} اسم`);
        }
        
        STATE.totalPairs = STATE.currentLevelNames.length;
        
        // إذا لم يكن هناك أسماء كافية للمستوى الحالي، عد للمستوى الأول
        if (STATE.currentLevelNames.length === 0) {
            GAME_SETTINGS.currentLevel = 1;
            loadCurrentLevelNames();
            console.log('تم العودة للمستوى الأول لعدم وجود أسماء كافية');
        }
    }

    // ================ إدارة اللعبة ================
    function getCardsCountForLevel(level) {
        if (!GAME_SETTINGS.enableProgressiveDifficulty) {
            return GAME_SETTINGS.cardsPerLevel;
        }
        
        // زيادة الصعوبة مع المستويات
        let count = GAME_SETTINGS.cardsPerLevel;
        if (level > 3) count = Math.min(20, count + 4); // 10 أزواج
        if (level > 6) count = Math.min(24, count + 4); // 12 أزواج
        
        return Math.max(GAME_SETTINGS.minCardsPerLevel, count);
    }

    function getIconForName(name) {
        const iconMap = {
            'الرحمن': 'fas fa-heart',
            'الرحيم': 'fas fa-hands-helping',
            'الملك': 'fas fa-crown',
            'القدوس': 'fas fa-star',
            'السلام': 'fas fa-dove',
            'المؤمن': 'fas fa-shield-alt',
            'المهيمن': 'fas fa-eye',
            'العزيز': 'fas fa-fist-raised',
            'اللطيف': 'fas fa-feather-alt',
            'الشكور': 'fas fa-hands',
            'الحفيظ': 'fas fa-shield-alt',
            'السميع': 'fas fa-ear',
            'الحليم': 'fas fa-hourglass-half',
            'الفتاح': 'fas fa-door-open',
            'البصير': 'fas fa-eye',
            'الحكيم': 'fas fa-brain',
            'الحميد': 'fas fa-award',
            'الغني': 'fas fa-gem',
            'الهادي': 'fas fa-road',
            'المجيب': 'fas fa-phone-alt',
            'الأحد': 'fas fa-1',
            'الودود': 'fas fa-heart',
            'الشافي': 'fas fa-heartbeat',
            'الباسط': 'fas fa-expand-alt',
            'الحي': 'fas fa-heartbeat',
            'العليم': 'fas fa-graduation-cap',
            'النصير': 'fas fa-handshake',
            'الواسع': 'fas fa-expand',
            'المصور': 'fas fa-paint-brush',
            'البارئ': 'fas fa-hammer',
            'السبوح': 'fas fa-star',
            'الرزاق': 'fas fa-wheat',
            'الحق': 'fas fa-check-circle',
            'الكبير': 'fas fa-mountain',
            'الرؤوف': 'fas fa-hands-helping',
            'القوي': 'fas fa-dumbbell',
            'القدير': 'fas fa-bolt',
            'الأول': 'fas fa-step-backward',
            'الأخر': 'fas fa-step-forward',
            'الظاهر': 'fas fa-sun',
            'الباطن': 'fas fa-moon',
            'الرب': 'fas fa-hands-helping'
        };
        
        return iconMap[name] || 'fas fa-star-and-crescent';
    }

    function shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }

    // ================ إدارة النقاط ================
    function calculatePairPoints() {
        // زيادة النقاط مع زيادة المستوى
        return 100 + (GAME_SETTINGS.currentLevel * 10);
    }

    function calculateBonusPoints() {
        let bonus = 0;
        
        // مكافأة السرعة
        const timeBonus = Math.max(0, 300 - STATE.timer);
        bonus += Math.floor(timeBonus / 10);
        
        // مكافأة المحاولات القليلة
        const attemptBonus = Math.max(0, 50 - STATE.attempts);
        bonus += attemptBonus * 2;
        
        // مكافأة إكمال جميع البطاقات
        bonus += 50;
        
        // مكافأة المستوى
        bonus += GAME_SETTINGS.currentLevel * 20;
        
        return bonus;
    }

    function updateCurrentPointsDisplay() {
        if (ELEMENTS.currentPoints) {
            ELEMENTS.currentPoints.textContent = STATE.totalEarnedPoints;
        }
    }

    function updatePlayerPoints(pointsEarned) {
        try {
            let playerPoints = parseInt(localStorage.getItem('playerPoints')) || 100;
            playerPoints += pointsEarned;
            localStorage.setItem('playerPoints', playerPoints);
            console.log(`تم إضافة ${pointsEarned} نقطة. النقاط الإجمالية: ${playerPoints}`);
        } catch (error) {
            console.error("خطأ في تحديث نقاط اللاعب:", error);
        }
    }

    // ================ إنشاء البطاقات ================
    function createCards() {
        ELEMENTS.cardsGrid.innerHTML = "";
        
        const cardsCount = getCardsCountForLevel(GAME_SETTINGS.currentLevel);
        const availablePairs = Math.min(cardsCount / 2, STATE.currentLevelNames.length);
        STATE.totalPairs = availablePairs;
        
        let cards = [];
        
        // استخدام أسماء المستوى الحالي
        STATE.currentLevelNames.slice(0, availablePairs).forEach((nameData, index) => {
            cards.push({
                id: index * 2,
                type: "name",
                content: nameData.name,
                meaning: nameData.meaning,
                pairId: index,
                icon: nameData.icon,
                points: calculatePairPoints(),
                level: nameData.level,
                indexInLevel: nameData.indexInLevel
            });
            
            cards.push({
                id: index * 2 + 1,
                type: "meaning",
                content: nameData.meaning,
                name: nameData.name,
                pairId: index,
                icon: nameData.icon,
                points: calculatePairPoints(),
                level: nameData.level,
                indexInLevel: nameData.indexInLevel
            });
        });
        
        ELEMENTS.totalCardsElement.textContent = cards.length;
        ELEMENTS.matchedCardsElement.textContent = STATE.matchedPairs;
        
        // خلط البطاقات عشوائياً
        cards = shuffleArray(cards);
        updateGridLayout(cards.length);
        
        // تحديث عنوان المستوى
        updateLevelTitle();
        
        cards.forEach((card, index) => {
            const cardElement = document.createElement("div");
            cardElement.className = "card";
            cardElement.dataset.index = index;
            cardElement.dataset.pairId = card.pairId;
            cardElement.dataset.type = card.type;
            cardElement.dataset.level = card.level;
            
            const isName = card.type === "name";
            const frontContent = `
                <i class="fas fa-question-circle"></i>
                <h3>${isName ? 'اسم' : 'معنى'}</h3>
                <div class="level-badge">م ${GAME_SETTINGS.currentLevel}</div>
            `;
            
            const backContent = isName 
                ? `<div class="card-name">${card.content}</div><i class="${card.icon}"></i>`
                : `<div class="card-meaning">${card.content}</div><i class="fas fa-lightbulb"></i>`;
            
            cardElement.innerHTML = `
                <div class="card-inner">
                    <div class="card-front">${frontContent}</div>
                    <div class="card-back">${backContent}</div>
                </div>
            `;
            
            cardElement.addEventListener("click", () => flipCard(cardElement));
            ELEMENTS.cardsGrid.appendChild(cardElement);
        });
    }

    // تحديث عنوان المستوى
    function updateLevelTitle() {
        $('.game-title').innerHTML = `
            <i class="fas fa-layer-group"></i>
            أسماء الله الحسنى - المستوى ${GAME_SETTINGS.currentLevel}
            <span class="level-info">(${STATE.currentLevelNames.length} أسماء جديدة)</span>
            <i class="fas fa-layer-group"></i>
        `;
    }

    // ================ تقليب البطاقات ================
    function flipCard(card) {
        if (STATE.challengeActive && STATE.timeLimit - STATE.timer <= 0) return;
        if (!STATE.gameStarted || STATE.gameCompleted) return;
        if (card.classList.contains("flipped") || card.classList.contains("matched")) return;
        
        card.classList.add("flipped");
        STATE.flippedCards.push(card);
        
        if (STATE.flippedCards.length === 2) {
            STATE.attempts++;
            ELEMENTS.attemptsElement.textContent = STATE.attempts;
            
            const [card1, card2] = STATE.flippedCards;
            const isMatch = card1.dataset.pairId === card2.dataset.pairId;
            
            setTimeout(() => {
                if (isMatch) {
                    card1.classList.add("matched");
                    card2.classList.add("matched");
                    STATE.flippedCards = [];
                    
                    STATE.matchedPairs++;
                    ELEMENTS.matchedCardsElement.textContent = STATE.matchedPairs;
                    
                    STATE.totalEarnedPoints += calculatePairPoints();
                    updateCurrentPointsDisplay();
                    
                    if (ELEMENTS.earnedPointsElement) {
                        ELEMENTS.earnedPointsElement.textContent = STATE.totalEarnedPoints;
                    }
                    
                    if (STATE.matchedPairs === STATE.totalPairs) {
                        STATE.totalEarnedPoints += (1200 * GAME_SETTINGS.currentLevel);
                        updateCurrentPointsDisplay();
                        completeGame();
                    }
                } else {
                    card1.classList.remove("flipped");
                    card2.classList.remove("flipped");
                    STATE.flippedCards = [];
                }
            }, isMatch ? 500 : 1000);
        }
    }

    // ================ المؤقت ================
    function startTimer() {
        STATE.timer = 0;
        updateTimerDisplay();
        
        STATE.timerInterval = setInterval(() => {
            STATE.timer++;
            updateTimerDisplay();
            
            if (STATE.challengeActive && challengeTimerElement) {
                updateChallengeTimerDisplay();
            }
        }, 1000);
    }

    function updateTimerDisplay() {
        const minutes = Math.floor(STATE.timer / 60).toString().padStart(2, '0');
        const seconds = (STATE.timer % 60).toString().padStart(2, '0');
        ELEMENTS.timerElement.textContent = `${minutes}:${seconds}`;
    }

    // ================ إكمال اللعبة ================
    function completeGame() {
        STATE.gameCompleted = true;
        clearInterval(STATE.timerInterval);

        const finalPoints = STATE.totalEarnedPoints + calculateBonusPoints();
        ELEMENTS.earnedPointsElement.textContent = finalPoints;
        STATE.totalEarnedPoints = finalPoints;
        updateCurrentPointsDisplay();
        
        updatePlayerPoints(finalPoints);
        showCompletionModal(finalPoints);
    }

    function showCompletionModal(finalPoints) {
        const canGoNext = GAME_SETTINGS.currentLevel < GAME_SETTINGS.totalLevels;
        const nextLevel = GAME_SETTINGS.currentLevel + 1;
        
        $('.completion-modal').innerHTML = `
            <div class="completion-icon"><i class="fas fa-trophy"></i></div>
            <h2>أحسنت!</h2>
            <p>لقد أكملت المستوى ${GAME_SETTINGS.currentLevel} بنجاح</p>
            
            <div class="level-progress">
                <div class="progress-bar">
                    <div class="progress" style="width: ${(GAME_SETTINGS.currentLevel / GAME_SETTINGS.totalLevels) * 100}%"></div>
                </div>
                <div class="progress-text">المستوى ${GAME_SETTINGS.currentLevel} من ${GAME_SETTINGS.totalLevels}</div>
            </div>
            
            <div class="points-earned">
                <i class="fas fa-coins"></i>
                <span>كسبت <strong>${finalPoints}</strong> نقطة</span>
            </div>
            
            <div class="level-stats">
                <div class="stat-item">
                    <i class="fas fa-clock"></i>
                    <span>الوقت: ${Math.floor(STATE.timer/60)}:${(STATE.timer%60).toString().padStart(2,'0')}</span>
                </div>
                <div class="stat-item">
                    <i class="fas fa-sync-alt"></i>
                    <span>المحاولات: ${STATE.attempts}</span>
                </div>
                <div class="stat-item">
                    <i class="fas fa-layer-group"></i>
                    <span>الأسماء: ${STATE.totalPairs} / ${STATE.currentLevelNames.length}</span>
                </div>
            </div>
            
            <div class="level-names-summary">
                <h4>الأسماء التي تعلمتها في هذا المستوى:</h4>
                <div class="names-preview">
                    ${STATE.currentLevelNames.slice(0, 4).map(name => 
                        `<span class="name-tag"><i class="${name.icon}"></i> ${name.name}</span>`
                    ).join('')}
                    ${STATE.currentLevelNames.length > 4 ? '<span class="more-names">+ ' + (STATE.currentLevelNames.length - 4) + ' أكثر</span>' : ''}
                </div>
            </div>
            
            <div class="completion-btns">
                ${canGoNext 
                    ? `<button class="btn btn-primary" id="nextLevelBtn">
                        <i class="fas fa-arrow-right"></i> المستوى ${nextLevel}
                       </button>`
                    : `<button class="btn btn-success" id="completeGameBtn">
                        <i class="fas fa-flag-checkered"></i> إكمال جميع المستويات
                        <small>مبروك! لقد تعلمت جميع الأسماء</small>
                       </button>`
                }
                <button class="btn btn-secondary" id="retryLevelBtn">
                    <i class="fas fa-redo"></i> إعادة المستوى
                </button>
            </div>
        `;
        
        ELEMENTS.gameCompleted.style.display = "flex";
        
        setTimeout(() => {
            $('#nextLevelBtn')?.addEventListener('click', () => {
                GAME_SETTINGS.currentLevel++;
                ELEMENTS.gameCompleted.style.display = "none";
                initGame();
            });
            
            $('#completeGameBtn')?.addEventListener('click', () => {
                alert(`مبروك! لقد أكملت جميع المستويات!\n\nتعلمت ${STATE.allahNames.length || DEFAULT_NAMES.length} اسم من أسماء الله الحسنى.`);
                ELEMENTS.gameCompleted.style.display = "none";
                GAME_SETTINGS.currentLevel = 1;
                initGame();
            });
            
            $('#retryLevelBtn')?.addEventListener('click', () => {
                ELEMENTS.gameCompleted.style.display = "none";
                initGame();
            });
            
            $('#returnToGamesBtn2')?.addEventListener('click', () => {
                window.location.href = "../index.html";
            });
        }, 100);
    }

    // ================ التحدي ================
    function createChallengeElements() {
        // مؤقت التحدي
        challengeTimerElement = document.createElement('div');
        challengeTimerElement.className = 'challenge-timer';
        challengeTimerElement.id = 'challengeTimer';
        challengeTimerElement.innerHTML = `
            <i class="fas fa-stopwatch"></i>
            <span id="challengeTimeRemaining">00:00</span>
            <span> - التحدي</span>
        `;
        document.body.appendChild(challengeTimerElement);
        
        // نافذة فشل التحدي
        challengeFailedElement = document.createElement('div');
        challengeFailedElement.className = 'challenge-failed';
        challengeFailedElement.id = 'challengeFailed';
        challengeFailedElement.innerHTML = `
            <div class="challenge-failed-content">
                <div class="challenge-failed-icon"><i class="fas fa-hourglass-end"></i></div>
                <h2>انتهى الوقت!</h2>
                <p>لقد انتهى وقت التحدي الذي حددته لنفسك</p>
                
                <div class="challenge-stats">
                    <div class="stat-item">
                        <i class="fas fa-clock"></i>
                        <span>الوقت المحدد: <strong id="challengeSetTime">0</strong> دقيقة</span>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-check-circle"></i>
                        <span>البطاقات المطابقة: <strong id="challengeMatched">0</strong>/${STATE.totalPairs}</span>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-coins"></i>
                        <span>النقاط المكتسبة: <strong id="challengePoints">0</strong> نقطة</span>
                    </div>
                </div>
                
                <div class="challenge-btns">
                    <button class="btn btn-primary" id="retryChallengeBtn">
                        <i class="fas fa-redo"></i> حاول مرة أخرى
                    </button>
                    <button class="btn btn-secondary" id="backToGameBtn">
                        <i class="fas fa-home"></i> العودة للعبة
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(challengeFailedElement);
        
        // مستمعو الأحداث
        $('#retryChallengeBtn')?.addEventListener('click', () => {
            challengeFailedElement.style.display = 'none';
            startChallenge();
        });
        
        $('#backToGameBtn')?.addEventListener('click', () => {
            challengeFailedElement.style.display = 'none';
            STATE.challengeActive = false;
            challengeTimerElement.style.display = 'none';
        });
    }

    function updateChallengeTimerDisplay() {
        if (!STATE.challengeActive || !challengeTimerElement) return;
        
        const remaining = Math.max(0, STATE.timeLimit - STATE.timer);
        
        // تحديث الوقت المتبقي
        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;
        
        const timeDisplay = document.getElementById('challengeTimeRemaining');
        if (timeDisplay) {
            timeDisplay.textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        
        // تغيير الألوان عند الاقتراب من النهاية
        if (remaining <= 30) {
            challengeTimerElement.style.background = 'linear-gradient(135deg, #ff0000, #ff4b2b)';
            challengeTimerElement.style.animation = 'pulse 1s infinite';
        } else if (remaining <= 60) {
            challengeTimerElement.style.background = 'linear-gradient(135deg, #ff8800, #ff4b2b)';
            challengeTimerElement.style.animation = '';
        } else {
            challengeTimerElement.style.background = 'linear-gradient(135deg, #ff416c, #ff4b2b)';
            challengeTimerElement.style.animation = '';
        }
        
        // فحص انتهاء الوقت
        if (remaining <= 0) {
            challengeFailed();
        }
    }

    function challengeFailed() {
        STATE.challengeActive = false;
        STATE.gameCompleted = true;
        STATE.gameStarted = false;
        
        if (STATE.timerInterval) {
            clearInterval(STATE.timerInterval);
            STATE.timerInterval = null;
        }
        
        if (challengeFailedElement) {
            const minutes = Math.floor(STATE.timeLimit / 60);
            const timeDisplay = document.getElementById('challengeSetTime');
            const matchedDisplay = document.getElementById('challengeMatched');
            const pointsDisplay = document.getElementById('challengePoints');
            
            if (timeDisplay) timeDisplay.textContent = minutes;
            if (matchedDisplay) matchedDisplay.textContent = STATE.matchedPairs;
            if (pointsDisplay) pointsDisplay.textContent = STATE.totalEarnedPoints;
            
            challengeFailedElement.style.display = 'flex';
            
            // إعادة ربط الأزرار (مهم)
            setTimeout(() => {
                const retryBtn = document.getElementById('retryChallengeBtn');
                const backBtn = document.getElementById('backToGameBtn');
                
                if (retryBtn) {
                    retryBtn.onclick = function() {
                        challengeFailedElement.style.display = 'none';
                        startChallenge(); // سيبدأ تحدياً جديداً
                    };
                }
                
                if (backBtn) {
                    backBtn.onclick = function() {
                        challengeFailedElement.style.display = 'none';
                        STATE.challengeActive = false;
                        if (challengeTimerElement) {
                            challengeTimerElement.style.display = 'none';
                        }
                    };
                }
            }, 100);
        }
        
        if (challengeTimerElement) {
            challengeTimerElement.style.display = 'none';
        }
    }

    function startChallenge() {
        const minutes = parseInt(ELEMENTS.timeLimitInput?.value) || 5;
        
        if (minutes < 1 || minutes > 60) {
            alert('الرجاء إدخال وقت بين 1 و 60 دقيقة');
            return false;
        }
        
        // حفظ إعدادات التحدي أولاً
        STATE.timeLimit = minutes * 60;
        STATE.challengeActive = true;
        
        // تحديث عرض حالة التحدي مباشرة
        setChallengeUI(true);
        
        // إعادة تعيين اللعبة مع الحفاظ على إعدادات التحدي
        initGame(true); // true = preserveChallenge
        
        // إظهار مؤقت التحدي وتحديثه
        if (challengeTimerElement) {
            challengeTimerElement.style.display = 'block';
            setTimeout(() => {
                updateChallengeTimerDisplay(); // تحديث العرض بعد تهيئة اللعبة
            }, 100);
        }
        
        updateCurrentPointsDisplay();
        
        // عرض رسالة تأكيد مع إضافة نافذة صغيرة
        const confirmation = confirm(`تم تعيين تحدٍ لمدة ${minutes} دقيقة!\n\nعليك إنهاء اللعبة قبل انتهاء الوقت.\n\nاضغط "موافق" للبدء الآن.`);
        
        if (confirmation) {
            hideChallengeModal();
            
            // بدء اللعبة تلقائياً بعد تأكيد
            setTimeout(() => {
                startGame();
            }, 500);
        } else {
            // إذا ألغى المستخدم
            STATE.challengeActive = false;
            setChallengeUI(false);
            if (challengeTimerElement) {
                challengeTimerElement.style.display = 'none';
            }
        }
        
        return true;
    }

    // ================ إدارة نافذة التحدي ================
    function setChallengeUI(active) {
        if (!ELEMENTS.challengeStatus) return;
        
        ELEMENTS.challengeStatus.textContent = active ? 'مفعل' : 'غير مفعل';
        ELEMENTS.challengeStatus.style.color = active ? 'green' : 'red';
    }

    function toggleChallengeModal() {
        const modal = ELEMENTS.challengeSettingsModal;
        if (!modal) return;
        
        modal.style.display = modal.style.display === 'block' ? 'none' : 'block';
    }

    function hideChallengeModal() {
        if (ELEMENTS.challengeSettingsModal) {
            ELEMENTS.challengeSettingsModal.style.display = 'none';
        }
    }

    function handleChallengeToggle() {
        if (STATE.challengeActive) {
            STATE.challengeActive = false;
            STATE.timeLimit = 0;
            
            if (challengeTimerElement) {
                challengeTimerElement.style.display = 'none';
            }
            
            setChallengeUI(false);
            alert("تم تعطيل وضع التحدي");
            hideChallengeModal();
        } else {
            toggleChallengeModal();
        }
    }

    // ================ تخطيط الشبكة ================
    function updateGridLayout(cardsCount) {
        let columns = 4;
        
        if (cardsCount <= 8) columns = 4;
        else if (cardsCount <= 12) columns = 4;
        else if (cardsCount <= 16) columns = 4;
        else if (cardsCount <= 20) columns = 5;
        else columns = 6;
        
        ELEMENTS.cardsGrid.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
        
        const cards = $$('.card');
        cards.forEach(card => {
            if (cardsCount > 16) card.style.height = '180px';
            else if (cardsCount > 12) card.style.height = '200px';
            else card.style.height = '220px';
        });
    }

 // ================ تهيئة اللعبة ================
    async function initGame(preserveChallenge = false) {
        // إعادة تعيين الحالة
        STATE.gameStarted = false;
        STATE.gameCompleted = false;
        STATE.flippedCards = [];
        STATE.matchedPairs = 0;
        STATE.attempts = 0;
        STATE.timer = 0;
        STATE.totalEarnedPoints = 0;
        
        if (!preserveChallenge) {
            STATE.challengeActive = false;
            STATE.timeLimit = 0;
        }
        
        // تحديث العروض
        ELEMENTS.attemptsElement.textContent = STATE.attempts;
        ELEMENTS.matchedCardsElement.textContent = STATE.matchedPairs;
        ELEMENTS.timerElement.textContent = "00:00";
        updateCurrentPointsDisplay();
        setChallengeUI(STATE.challengeActive);
        
        // تعطيل الأزرار
        ELEMENTS.resetBtn.disabled = true;
        ELEMENTS.startBtn.disabled = false;
        ELEMENTS.startBtn.innerHTML = '<i class="fas fa-play"></i> ابدأ المستوى';
        
        // إيقاف المؤقت
        if (STATE.timerInterval) {
            clearInterval(STATE.timerInterval);
            STATE.timerInterval = null;
        }
        
        // إخفاء النوافذ
        ELEMENTS.gameCompleted.style.display = "none";
        hideChallengeModal();
        
        if (challengeTimerElement) {
            challengeTimerElement.style.display = STATE.challengeActive ? 'block' : 'none';
        }
        if (challengeFailedElement) challengeFailedElement.style.display = 'none';
        
        // تحميل البيانات وإنشاء البطاقات للمستوى الحالي
        await loadAsmaa(); // ستحمل أسماء المستوى الحالي
        createCards();
    }

    function startGame() {
        if (STATE.gameStarted) return;
        
        STATE.gameStarted = true;
        ELEMENTS.startBtn.disabled = true;
        ELEMENTS.startBtn.innerHTML = '<i class="fas fa-play"></i> قيد اللعب...';
        ELEMENTS.resetBtn.disabled = false;
        startTimer();
    }

    function resetGame() {
        console.log("إعادة تعيين اللعبة...");
        
        if (STATE.timerInterval) {
            clearInterval(STATE.timerInterval);
            STATE.timerInterval = null;
        }
        
        // إعادة تعيين الحالة
        STATE.gameStarted = false;
        STATE.gameCompleted = false;
        STATE.flippedCards = [];
        STATE.matchedPairs = 0;
        STATE.attempts = 0;
        STATE.timer = 0;
        STATE.totalEarnedPoints = 0;
        
        // تحديث العروض
        ELEMENTS.attemptsElement.textContent = STATE.attempts;
        ELEMENTS.matchedCardsElement.textContent = STATE.matchedPairs;
        ELEMENTS.timerElement.textContent = "00:00";
        updateCurrentPointsDisplay();
        
        // تعطيل الأزرار
        ELEMENTS.startBtn.disabled = false;
        ELEMENTS.startBtn.innerHTML = '<i class="fas fa-play"></i> ابدأ المستوى';
        ELEMENTS.resetBtn.disabled = true;
        
        // إعادة إنشاء البطاقات (بنفس أسماء المستوى)
        createCards();
    }
      // ================ إعداد الأحداث ================
    function setupEventListeners() {
        // أزرار اللعبة
        ELEMENTS.startBtn.addEventListener("click", startGame);
        ELEMENTS.resetBtn.addEventListener("click", resetGame);
        ELEMENTS.backBtn.addEventListener("click", () => window.location.href = "../index.html");
        ELEMENTS.playAgainBtn.addEventListener("click", initGame);
        ELEMENTS.returnToGamesBtn.addEventListener("click", () => window.location.href = "../index.html");
        
        // إغلاق نافذة الإكمال بالنقر خارجها
        ELEMENTS.gameCompleted.addEventListener("click", (e) => {
            if (e.target === ELEMENTS.gameCompleted) {
                ELEMENTS.gameCompleted.style.display = "none";
            }
        });
        
        // التحدي
        if (ELEMENTS.challengeStat) {
            ELEMENTS.challengeStat.style.cursor = 'pointer';
            ELEMENTS.challengeStat.addEventListener('click', handleChallengeToggle);
        }
        
        if (ELEMENTS.setChallengeBtn) {
            ELEMENTS.setChallengeBtn.addEventListener('click', startChallenge);
        }
        
        if (ELEMENTS.timeLimitInput) {
            ELEMENTS.timeLimitInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') startChallenge();
            });
        }
        
        // إغلاق نافذة التحدي بالنقر خارجها
        ELEMENTS.challengeSettingsModal?.addEventListener('click', (e) => {
            if (e.target === ELEMENTS.challengeSettingsModal) {
                hideChallengeModal();
            }
        });
        
        // إخفاء نافذة التحدي افتراضيًا
        if (ELEMENTS.challengeSettingsModal) {
            ELEMENTS.challengeSettingsModal.style.display = 'none';
        }
    }

    // ================ إصلاح العرض الأولي ================
    function initializeChallengeTimer() {
        if (!challengeTimerElement) {
            createChallengeElements();
        }
        
        if (challengeTimerElement) {
            challengeTimerElement.style.display = STATE.challengeActive ? 'block' : 'none';
            if (STATE.challengeActive) {
                updateChallengeTimerDisplay();
            }
        }
    }

    // ================ التأكد من تهيئة كل شيء ================
    function initializeEverything() {
        createChallengeElements();
        setupEventListeners();
        initializeChallengeTimer();
        initGame();
    }

    // ================ التهيئة ================
    initializeEverything();
});