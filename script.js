// ==========================================
// ARTICLE 6 학습 앱 - 메인 스크립트
// 완전한 키보드 네비게이션 & 접근성 지원
// ==========================================

// 전역 상태
let articleData = null;
let currentExpressionIndex = 0;
let expressionsLearned = new Set();
let speechSynthesis = window.speechSynthesis;
let currentUtterance = null;
let translationVisible = false;

// 진도 추적
let progress = {
    readingComplete: false,
    expressionsLearned: [],
    quizAnswers: {},
    quizSubmitted: false
};

// ==========================================
// 초기화
// ==========================================

document.addEventListener('DOMContentLoaded', async () => {
    await loadArticleData();

    if (articleData) {
        loadProgress();
        initializeTabNavigation();
        initializeReadingPanel();
        initializeExpressionsPanel();
        initializeQuizPanel();
        updateProgressBar();
        setupKeyboardShortcuts();
        announceToScreenReader('Article 6 학습 앱이 로드되었습니다. Tab 키로 이동하세요.');
    }
});

// ==========================================
// 데이터 로딩
// ==========================================

async function loadArticleData() {
    try {
        // article6.js 파일에서 전역 변수로 로드된 데이터 사용 (CORS 문제 해결)
        if (typeof article6Data !== 'undefined') {
            articleData = article6Data;
            console.log('기사 데이터 로드 성공:', articleData);
        } else {
            throw new Error('article6Data를 찾을 수 없습니다. data/article6.js 파일이 올바르게 로드되었는지 확인하세요.');
        }
    } catch (error) {
        console.error('기사 로드 오류:', error);
        alert('기사 데이터를 불러올 수 없습니다. 오류: ' + error.message + '\n\ndata/article6.js 파일이 올바르게 로드되었는지 확인하세요.');
    }
}

// ==========================================
// 탭 내비게이션 (키보드 접근 가능)
// ==========================================

function initializeTabNavigation() {
    const tabs = document.querySelectorAll('[role="tab"]');
    const panels = document.querySelectorAll('[role="tabpanel"]');

    tabs.forEach((tab, index) => {
        // 클릭 이벤트
        tab.addEventListener('click', () => switchTab(index));

        // 키보드 내비게이션: 방향키
        tab.addEventListener('keydown', (e) => {
            let newIndex = index;

            if (e.key === 'ArrowRight') {
                e.preventDefault();
                newIndex = (index + 1) % tabs.length;
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                newIndex = (index - 1 + tabs.length) % tabs.length;
            } else if (e.key === 'Home') {
                e.preventDefault();
                newIndex = 0;
            } else if (e.key === 'End') {
                e.preventDefault();
                newIndex = tabs.length - 1;
            } else {
                return;
            }

            switchTab(newIndex);
            tabs[newIndex].focus();
        });
    });

    function switchTab(index) {
        // 탭 업데이트
        tabs.forEach((t, i) => {
            const isSelected = i === index;
            t.setAttribute('aria-selected', isSelected);
            t.classList.toggle('active', isSelected);
            t.tabIndex = isSelected ? 0 : -1;
        });

        // 패널 업데이트
        panels.forEach((panel, i) => {
            if (i === index) {
                panel.hidden = false;
                panel.classList.add('active');
            } else {
                panel.hidden = true;
                panel.classList.remove('active');
            }
        });

        const tabNames = ['본문 읽기', '재미있는 표현', '퀴즈'];
        announceToScreenReader(`${tabNames[index]} 탭이 선택되었습니다`);
    }
}

// ==========================================
// 본문 읽기 패널
// ==========================================

function initializeReadingPanel() {
    if (!articleData) return;

    // 제목 및 메타데이터 설정
    document.getElementById('article-title').textContent = articleData.title;
    document.getElementById('article-meta').textContent =
        `${articleData.source} | ${articleData.date} | ${articleData.author}`;

    // 단락 렌더링
    const contentDiv = document.getElementById('article-content');
    articleData.paragraphs.forEach((para, index) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'paragraph-wrapper';
        wrapper.id = `para-${index}`;

        const p = document.createElement('p');
        p.className = 'english-text';
        p.textContent = para;

        const pKorean = document.createElement('p');
        pKorean.className = 'korean-text';
        pKorean.textContent = articleData.paragraphsKorean[index];
        pKorean.style.display = 'none'; // 초기에는 숨김

        const audioBtn = document.createElement('button');
        audioBtn.className = 'audio-btn para-audio-btn';
        audioBtn.innerHTML = '<span aria-hidden="true">🔊</span> 이 단락 듣기';
        audioBtn.setAttribute('aria-label', `${index + 1}번 단락 음성으로 읽기`);
        audioBtn.addEventListener('click', () => readText(para));

        wrapper.appendChild(p);
        wrapper.appendChild(pKorean);
        wrapper.appendChild(audioBtn);
        contentDiv.appendChild(wrapper);
    });

    // 전체 듣기 버튼
    document.getElementById('read-all-btn').addEventListener('click', () => {
        const allText = articleData.paragraphs.join(' ');
        readText(allText);
    });

    // 정지 버튼
    document.getElementById('stop-audio-btn').addEventListener('click', stopSpeaking);

    // 번역 토글 버튼
    document.getElementById('toggle-translation-btn').addEventListener('click', toggleTranslation);

    // 읽기 완료 체크박스
    document.getElementById('reading-complete').addEventListener('change', (e) => {
        progress.readingComplete = e.target.checked;
        saveProgress();
        updateProgressBar();
        announceToScreenReader(e.target.checked ?
            '읽기 완료로 표시되었습니다' : '읽기 미완료로 표시되었습니다');
    });

    // 저장된 상태 로드
    document.getElementById('reading-complete').checked = progress.readingComplete;
}

// 번역 토글 기능
function toggleTranslation() {
    translationVisible = !translationVisible;
    const koreanTexts = document.querySelectorAll('.korean-text');
    const toggleBtn = document.getElementById('toggle-translation-btn');

    koreanTexts.forEach(text => {
        text.style.display = translationVisible ? 'block' : 'none';
    });

    toggleBtn.innerHTML = translationVisible ?
        '<span aria-hidden="true">🌐</span> 한글 번역 숨기기' :
        '<span aria-hidden="true">🌐</span> 한글 번역 보기';

    announceToScreenReader(translationVisible ?
        '한글 번역이 표시되었습니다' : '한글 번역이 숨겨졌습니다');
}

// ==========================================
// 재미있는 표현 패널 (플래시카드)
// ==========================================

function initializeExpressionsPanel() {
    if (!articleData) return;

    // 저장된 학습 표현 로드
    expressionsLearned = new Set(progress.expressionsLearned || []);

    renderFlashcard();
    updateExpressionProgress();

    // 내비게이션 버튼
    document.getElementById('prev-card-btn').addEventListener('click', () => {
        if (currentExpressionIndex > 0) {
            currentExpressionIndex--;
            renderFlashcard();
        }
    });

    document.getElementById('next-card-btn').addEventListener('click', () => {
        if (currentExpressionIndex < articleData.funExpressions.length - 1) {
            currentExpressionIndex++;
            renderFlashcard();
        }
    });

    // 섞기 버튼
    document.getElementById('shuffle-btn').addEventListener('click', () => {
        currentExpressionIndex = Math.floor(Math.random() * articleData.funExpressions.length);
        renderFlashcard();
        announceToScreenReader('표현이 섞였습니다');
    });

    // 표현 듣기 버튼
    document.getElementById('read-expression-btn').addEventListener('click', () => {
        const expr = articleData.funExpressions[currentExpressionIndex];
        readText(expr.english);
    });
}

function renderFlashcard() {
    const container = document.getElementById('flashcard-container');
    const expr = articleData.funExpressions[currentExpressionIndex];
    const isLearned = expressionsLearned.has(expr.id);

    container.innerHTML = `
        <div class="flashcard" id="flashcard" tabindex="0" role="button"
             aria-label="${articleData.funExpressions.length}개 중 ${currentExpressionIndex + 1}번째 플래시카드. Enter 또는 Space로 뒤집기">
            <div class="card-face card-front">
                <span class="label">영어 표현</span>
                <p class="expression">${expr.english}</p>
                <span class="hint">(클릭하거나 Enter/Space를 눌러 한국어 보기)</span>
            </div>
            <div class="card-face card-back">
                <span class="label">한국어 뜻</span>
                <p class="expression">${expr.korean}</p>
                <span class="hint">(클릭하거나 Enter/Space를 눌러 다시 뒤집기)</span>
            </div>
        </div>
        <div class="card-check">
            <label>
                <input type="checkbox" id="learned-check" ${isLearned ? 'checked' : ''}
                       aria-label="${currentExpressionIndex + 1}번 표현을 학습 완료로 표시">
                <span>이 표현을 학습했습니다</span>
            </label>
        </div>
    `;

    const flashcard = document.getElementById('flashcard');

    // 클릭으로 뒤집기
    flashcard.addEventListener('click', flipCard);

    // 키보드: Enter 또는 Space로 뒤집기
    flashcard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            flipCard();
        }
    });

    // 학습 완료 체크박스
    document.getElementById('learned-check').addEventListener('change', (e) => {
        if (e.target.checked) {
            expressionsLearned.add(expr.id);
            announceToScreenReader('표현을 학습 완료로 표시했습니다');
        } else {
            expressionsLearned.delete(expr.id);
            announceToScreenReader('표현을 미학습으로 표시했습니다');
        }
        progress.expressionsLearned = Array.from(expressionsLearned);
        saveProgress();
        updateProgressBar();
        updateExpressionProgress();
    });

    // 내비게이션 버튼 업데이트
    document.getElementById('prev-card-btn').disabled = currentExpressionIndex === 0;
    document.getElementById('next-card-btn').disabled =
        currentExpressionIndex === articleData.funExpressions.length - 1;

    updateExpressionProgress();
}

function flipCard() {
    const flashcard = document.getElementById('flashcard');
    const isFlipped = flashcard.classList.toggle('flipped');
    announceToScreenReader(isFlipped ?
        '카드가 한국어로 뒤집혔습니다' : '카드가 영어로 뒤집혔습니다');
}

function updateExpressionProgress() {
    const total = articleData.funExpressions.length;
    const learned = expressionsLearned.size;
    document.getElementById('expression-progress-text').textContent =
        `진도: ${learned} / ${total} 표현 학습 완료`;
}

// ==========================================
// 퀴즈 패널
// ==========================================

function initializeQuizPanel() {
    if (!articleData) return;

    const form = document.getElementById('quiz-form');

    articleData.quiz.forEach((q, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'quiz-question';
        questionDiv.id = `question-${q.id}`;

        const heading = document.createElement('h3');
        heading.textContent = `Q${index + 1}. ${q.questionKorean || q.question}`;
        questionDiv.appendChild(heading);

        if (q.type === 'multiple-choice') {
            const optionsList = document.createElement('ul');
            optionsList.className = 'quiz-options';
            optionsList.setAttribute('role', 'radiogroup');

            const optionsToUse = q.optionsKorean || q.options;
            optionsToUse.forEach((option, optIndex) => {
                const li = document.createElement('li');
                li.className = 'quiz-option';
                li.id = `${q.id}-option-${optIndex}`;

                const label = document.createElement('label');
                const radio = document.createElement('input');
                radio.type = 'radio';
                radio.name = q.id;
                radio.value = optIndex;
                radio.id = `${q.id}-${optIndex}`;

                label.appendChild(radio);
                label.appendChild(document.createTextNode(` ${option}`));
                li.appendChild(label);
                optionsList.appendChild(li);
            });

            questionDiv.appendChild(optionsList);
        } else if (q.type === 'essay') {
            const textarea = document.createElement('textarea');
            textarea.id = q.id;
            textarea.name = q.id;
            textarea.placeholder = '여기에 답을 작성하세요...';
            textarea.setAttribute('aria-label', `${index + 1}번 문제 답안`);

            const essayDiv = document.createElement('div');
            essayDiv.className = 'essay-question';
            essayDiv.appendChild(textarea);
            questionDiv.appendChild(essayDiv);

            // 모범 답안 (초기에는 숨김)
            const modelAnswerDiv = document.createElement('div');
            modelAnswerDiv.className = 'model-answer';
            modelAnswerDiv.style.display = 'none';
            modelAnswerDiv.innerHTML = `
                <h4>모범 답안:</h4>
                <p>${q.modelAnswerKorean || q.modelAnswer}</p>
            `;
            questionDiv.appendChild(modelAnswerDiv);
        }

        form.appendChild(questionDiv);
    });

    // 제출 버튼
    document.getElementById('submit-quiz-btn').addEventListener('click', submitQuiz);

    // 다시 풀기 버튼
    document.getElementById('reset-quiz-btn').addEventListener('click', resetQuiz);

    // 저장된 답변 로드
    if (progress.quizAnswers) {
        Object.keys(progress.quizAnswers).forEach(qId => {
            const input = document.querySelector(`input[name="${qId}"][value="${progress.quizAnswers[qId]}"]`);
            if (input) input.checked = true;

            const textarea = document.getElementById(qId);
            if (textarea && progress.quizAnswers[qId]) {
                textarea.value = progress.quizAnswers[qId];
            }
        });
    }
}

function submitQuiz() {
    if (progress.quizSubmitted) {
        announceToScreenReader('퀴즈를 이미 제출했습니다. 다시 풀기를 클릭하여 초기화하세요.');
        return;
    }

    let score = 0;
    let totalQuestions = 0;

    articleData.quiz.forEach((q) => {
        if (q.type === 'multiple-choice') {
            totalQuestions++;
            const selected = document.querySelector(`input[name="${q.id}"]:checked`);

            if (selected) {
                const answerValue = parseInt(selected.value);
                progress.quizAnswers[q.id] = answerValue;

                const questionDiv = document.getElementById(`question-${q.id}`);
                const allOptions = questionDiv.querySelectorAll('.quiz-option');

                allOptions.forEach((opt, idx) => {
                    opt.classList.remove('correct', 'incorrect');
                    if (idx === q.correctAnswer) {
                        opt.classList.add('correct');
                    }
                });

                if (answerValue === q.correctAnswer) {
                    score++;
                    selected.closest('.quiz-option').classList.add('correct');
                } else {
                    selected.closest('.quiz-option').classList.add('incorrect');
                }
            }
        } else if (q.type === 'essay') {
            const textarea = document.getElementById(q.id);
            progress.quizAnswers[q.id] = textarea.value;

            // 모범 답안 표시
            const modelAnswerDiv = textarea.parentElement.nextElementSibling;
            if (modelAnswerDiv && modelAnswerDiv.classList.contains('model-answer')) {
                modelAnswerDiv.style.display = 'block';
            }
        }
    });

    const percentage = Math.round((score / totalQuestions) * 100);

    const resultsDiv = document.getElementById('quiz-results');
    resultsDiv.innerHTML = `
        <h3>퀴즈 결과</h3>
        <div class="score">${score} / ${totalQuestions}</div>
        <p class="message">${getScoreMessage(percentage)}</p>
    `;
    resultsDiv.classList.remove('hidden');

    document.getElementById('submit-quiz-btn').style.display = 'none';
    document.getElementById('reset-quiz-btn').style.display = 'inline-block';

    progress.quizSubmitted = true;
    saveProgress();
    updateProgressBar();

    announceToScreenReader(`퀴즈를 제출했습니다. ${totalQuestions}개 중 ${score}개 정답. ${getScoreMessage(percentage)}`);

    // 결과로 스크롤
    resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetQuiz() {
    // 모든 선택 해제
    const radios = document.querySelectorAll('input[type="radio"]');
    radios.forEach(r => r.checked = false);

    const textareas = document.querySelectorAll('textarea');
    textareas.forEach(t => t.value = '');

    // 스타일 제거
    const options = document.querySelectorAll('.quiz-option');
    options.forEach(opt => opt.classList.remove('correct', 'incorrect'));

    // 모범 답안 숨기기
    const modelAnswers = document.querySelectorAll('.model-answer');
    modelAnswers.forEach(ma => ma.style.display = 'none');

    // 결과 숨기기
    document.getElementById('quiz-results').classList.add('hidden');

    // 제출 버튼 표시, 다시 풀기 버튼 숨기기
    document.getElementById('submit-quiz-btn').style.display = 'inline-block';
    document.getElementById('reset-quiz-btn').style.display = 'none';

    // 진도 초기화
    progress.quizAnswers = {};
    progress.quizSubmitted = false;
    saveProgress();
    updateProgressBar();

    announceToScreenReader('퀴즈가 초기화되었습니다. 다시 풀 수 있습니다.');
}

function getScoreMessage(percentage) {
    if (percentage === 100) return '완벽합니다! 훌륭해요! 🎉';
    if (percentage >= 80) return '잘했어요! 기사를 잘 이해했습니다! 👍';
    if (percentage >= 60) return '좋은 노력입니다! 기사를 다시 읽어보세요.';
    return '계속 연습하세요! 기사를 한 번 더 읽어보세요.';
}

// ==========================================
// 음성 읽기 (Web Speech API)
// ==========================================

function readText(text) {
    // 진행 중인 음성 정지
    if (speechSynthesis.speaking) {
        stopSpeaking();
    }

    currentUtterance = new SpeechSynthesisUtterance(text);
    currentUtterance.lang = 'en-US';
    currentUtterance.rate = 0.9; // 학습을 위해 약간 느리게
    currentUtterance.pitch = 1;

    currentUtterance.onstart = () => {
        document.getElementById('read-all-btn').disabled = true;
        document.getElementById('stop-audio-btn').style.display = 'inline-block';
        announceToScreenReader('음성 읽기가 시작되었습니다');
    };

    currentUtterance.onend = () => {
        document.getElementById('read-all-btn').disabled = false;
        document.getElementById('stop-audio-btn').style.display = 'none';
        announceToScreenReader('음성 읽기가 종료되었습니다');
    };

    currentUtterance.onerror = (event) => {
        console.error('음성 합성 오류:', event);
        document.getElementById('read-all-btn').disabled = false;
        document.getElementById('stop-audio-btn').style.display = 'none';
        announceToScreenReader('음성 읽기 오류가 발생했습니다');
    };

    speechSynthesis.speak(currentUtterance);
}

function stopSpeaking() {
    if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
        document.getElementById('read-all-btn').disabled = false;
        document.getElementById('stop-audio-btn').style.display = 'none';
        announceToScreenReader('음성 읽기가 중단되었습니다');
    }
}

// ==========================================
// 진도 추적 (localStorage)
// ==========================================

function saveProgress() {
    localStorage.setItem('article6-progress', JSON.stringify(progress));
}

function loadProgress() {
    const saved = localStorage.getItem('article6-progress');
    if (saved) {
        progress = JSON.parse(saved);
    }
}

function updateProgressBar() {
    let totalTasks = 3; // 읽기, 표현, 퀴즈
    let completedTasks = 0;

    if (progress.readingComplete) completedTasks++;
    if (expressionsLearned.size === articleData.funExpressions.length) completedTasks++;
    if (progress.quizSubmitted) completedTasks++;

    const percentage = Math.round((completedTasks / totalTasks) * 100);

    const progressBar = document.getElementById('progress-bar');
    progressBar.style.width = `${percentage}%`;
    progressBar.setAttribute('aria-valuenow', percentage);

    document.getElementById('progress-text').textContent = `${percentage}% 완료`;
}

// ==========================================
// 키보드 단축키
// ==========================================

function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // 입력 중일 때는 단축키 비활성화
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }

        // Ctrl/Cmd + 숫자 키로 탭 전환
        if ((e.ctrlKey || e.metaKey) && e.key >= '1' && e.key <= '3') {
            e.preventDefault();
            const tabIndex = parseInt(e.key) - 1;
            const tab = document.querySelectorAll('[role="tab"]')[tabIndex];
            if (tab) tab.click();
        }
    });
}

// ==========================================
// 스크린 리더 안내
// ==========================================

function announceToScreenReader(message) {
    const announcer = document.getElementById('sr-announcements');
    announcer.textContent = message;

    // 안내 후 초기화
    setTimeout(() => {
        announcer.textContent = '';
    }, 1000);
}

// ==========================================
// 유틸리티 함수
// ==========================================

// 페이지 언로드 시 정리
window.addEventListener('beforeunload', () => {
    stopSpeaking();
});
