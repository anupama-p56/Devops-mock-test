// Quiz Application Logic
let selectedLevel = null;
let selectedCount = null;
let quizQuestions = [];
let currentQuestionIndex = 0;
let userAnswers = [];

const welcomeScreen = document.getElementById('welcome-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultsScreen = document.getElementById('results-screen');
const reviewScreen = document.getElementById('review-screen');

document.addEventListener('DOMContentLoaded', () => {
    initializeWelcomeScreen();
});

function initializeWelcomeScreen() {
    const levelButtons = document.querySelectorAll('[data-level]');
    const countButtons = document.querySelectorAll('[data-count]');
    const startButton = document.getElementById('start-quiz-btn');

    levelButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            levelButtons.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedLevel = btn.dataset.level;
            checkStartButtonState();
        });
    });

    countButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            countButtons.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedCount = parseInt(btn.dataset.count);
            checkStartButtonState();
        });
    });

    startButton.addEventListener('click', startQuiz);
}

function checkStartButtonState() {
    const startButton = document.getElementById('start-quiz-btn');
    startButton.disabled = !(selectedLevel && selectedCount);
}

function generateQuestions() {
    const technologies = ['linux', 'terraform', 'aws', 'ansible', 'docker', 'kubernetes', 'git'];
    const levelQuestions = questionBank[selectedLevel];
    const allQuestions = [];

    technologies.forEach(tech => {
        if (levelQuestions[tech]) {
            levelQuestions[tech].forEach((q, index) => {
                allQuestions.push({
                    ...q,
                    tech: tech,
                    id: `${tech}-${index}`
                });
            });
        }
    });

    const shuffled = allQuestions.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, selectedCount);
}

function startQuiz() {
    quizQuestions = generateQuestions();
    userAnswers = new Array(quizQuestions.length).fill(null);
    currentQuestionIndex = 0;

    welcomeScreen.classList.remove('active');
    quizScreen.classList.add('active');

    document.getElementById('total-questions').textContent = quizQuestions.length;
    document.getElementById('difficulty-badge').textContent = 
        selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1);

    initializeQuizControls();
    displayQuestion();
}

function initializeQuizControls() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    prevBtn.replaceWith(prevBtn.cloneNode(true));
    nextBtn.replaceWith(nextBtn.cloneNode(true));

    document.getElementById('prev-btn').addEventListener('click', () => {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            displayQuestion();
        }
    });

    document.getElementById('next-btn').addEventListener('click', () => {
        if (currentQuestionIndex < quizQuestions.length - 1) {
            currentQuestionIndex++;
            displayQuestion();
        } else {
            finishQuiz();
        }
    });
}

function displayQuestion() {
    if (quizQuestions.length === 0) return;
    const question = quizQuestions[currentQuestionIndex];
    
    document.getElementById('current-question').textContent = currentQuestionIndex + 1;
    document.getElementById('question-text').textContent = question.question;
    document.getElementById('tech-tag').textContent = 
        question.tech.charAt(0).toUpperCase() + question.tech.slice(1);

    const progress = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;
    document.getElementById('progress-fill').style.width = progress + '%';

    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';

    question.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'option-btn';
        button.textContent = option;
        
        if (userAnswers[currentQuestionIndex] === index) {
            button.classList.add('selected');
        }

        button.addEventListener('click', () => {
            selectOption(index);
        });

        optionsContainer.appendChild(button);
    });

    document.getElementById('prev-btn').disabled = currentQuestionIndex === 0;
    document.getElementById('next-btn').textContent = 
        currentQuestionIndex === quizQuestions.length - 1 ? 'Finish' : 'Next →';
}

function selectOption(optionIndex) {
    userAnswers[currentQuestionIndex] = optionIndex;
    
    const optionButtons = document.querySelectorAll('.option-btn');
    optionButtons.forEach((btn, idx) => {
        btn.classList.toggle('selected', idx === optionIndex);
    });
}

function finishQuiz() {
    const score = calculateScore();
    const techBreakdown = calculateTechBreakdown();

    quizScreen.classList.remove('active');
    resultsScreen.classList.add('active');

    displayResults(score, techBreakdown);
    initializeResultsControls();
}

function calculateScore() {
    let correct = 0;
    let incorrect = 0;

    quizQuestions.forEach((question, index) => {
        if (userAnswers[index] === question.correct) {
            correct++;
        } else if (userAnswers[index] !== null) {
            incorrect++;
        }
    });

    return {
        correct,
        incorrect,
        total: quizQuestions.length,
        percentage: quizQuestions.length > 0 ? Math.round((correct / quizQuestions.length) * 100) : 0
    };
}

function calculateTechBreakdown() {
    const breakdown = {};

    quizQuestions.forEach((question, index) => {
        if (!breakdown[question.tech]) {
            breakdown[question.tech] = { correct: 0, total: 0 };
        }
        breakdown[question.tech].total++;
        if (userAnswers[index] === question.correct) {
            breakdown[question.tech].correct++;
        }
    });

    return breakdown;
}

function displayResults(score, techBreakdown) {
    document.getElementById('score-percentage').textContent = score.percentage + '%';
    document.getElementById('correct-count').textContent = score.correct;
    document.getElementById('incorrect-count').textContent = score.incorrect;
    document.getElementById('total-answered').textContent = score.total;

    const breakdownContainer = document.getElementById('tech-breakdown');
    breakdownContainer.innerHTML = '';

    Object.entries(techBreakdown).forEach(([tech, stats]) => {
        const percentage = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
        const div = document.createElement('div');
        div.className = 'tech-stat';
        div.innerHTML = `
            <span class="tech-stat-name">${tech.charAt(0).toUpperCase() + tech.slice(1)}</span>
            <span class="tech-stat-score">${stats.correct}/${stats.total} (${percentage}%)</span>
        `;
        breakdownContainer.appendChild(div);
    });
}

function initializeResultsControls() {
    document.getElementById('review-btn').replaceWith(document.getElementById('review-btn').cloneNode(true));
    document.getElementById('restart-btn').replaceWith(document.getElementById('restart-btn').cloneNode(true));
    
    document.getElementById('review-btn').addEventListener('click', showReview);
    document.getElementById('restart-btn').addEventListener('click', restart);
}

function showReview() {
    resultsScreen.classList.remove('active');
    reviewScreen.classList.add('active');

    const reviewContainer = document.getElementById('review-container');
    reviewContainer.innerHTML = '';

    quizQuestions.forEach((question, index) => {
        const userAnswer = userAnswers[index];
        const isCorrect = userAnswer === question.correct;

        const reviewItem = document.createElement('div');
        reviewItem.className = `review-item ${isCorrect ? 'correct' : 'incorrect'}`;
        
        reviewItem.innerHTML = `
            <div class="review-header">
                <div class="tech-tag">${question.tech.charAt(0).toUpperCase() + question.tech.slice(1)}</div>
                <div class="review-status ${isCorrect ? 'correct' : 'incorrect'}">
                    ${isCorrect ? '✓ Correct' : '✗ Incorrect'}
                </div>
            </div>
            <div class="review-question">
                <strong>Q${index + 1}:</strong> ${question.question}
            </div>
            <div class="review-options">
                ${question.options.map((option, optIdx) => {
                    let className = 'review-option';
                    if (optIdx === question.correct) {
                        className += ' correct-answer';
                    }
                    if (optIdx === userAnswer && userAnswer !== question.correct) {
                        className += ' wrong-answer';
                    }
                    if (optIdx === userAnswer) {
                        className += ' user-answer';
                    }
                    
                    let prefix = '';
                    if (optIdx === question.correct) prefix = '✓ ';
                    if (optIdx === userAnswer && userAnswer !== question.correct) prefix = '✗ ';
                    
                    return `<div class="${className}">${prefix}${option}</div>`;
                }).join('')}
            </div>
        `;

        reviewContainer.appendChild(reviewItem);
    });

    document.getElementById('back-to-results').replaceWith(document.getElementById('back-to-results').cloneNode(true));
    document.getElementById('back-to-results').addEventListener('click', () => {
        reviewScreen.classList.remove('active');
        resultsScreen.classList.add('active');
    });
}

function restart() {
    selectedLevel = null;
    selectedCount = null;
    quizQuestions = [];
    currentQuestionIndex = 0;
    userAnswers = [];

    document.querySelectorAll('.selection-btn').forEach(btn => {
        btn.classList.remove('selected');
    });

    resultsScreen.classList.remove('active');
    reviewScreen.classList.remove('active');
    welcomeScreen.classList.add('active');

    checkStartButtonState();
}