function shuffle(array) {
    let currentIndex = array.length, randomIndex;

    // While there remain elements to shuffle.
    while (currentIndex !== 0) {

        // Pick a remaining element.
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;

        // And swap it with the current element.
        [array[currentIndex], array[randomIndex]] = [
            array[randomIndex], array[currentIndex]];
    }

    return array;
}

document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    loadStories();
    loadGrammarExercises();
    loadFlashcards();
});

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.content-section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = link.getAttribute('data-section');

            navLinks.forEach(nav => nav.classList.remove('active'));
            link.classList.add('active');

            sections.forEach(section => {
                if (section.id === sectionId) {
                    section.style.display = 'flex';
                } else {
                    section.style.display = 'none';
                }
            });
        });
    });
}

async function loadStories() {
    try {
        const response = await fetch('data/stories.json');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const stories = await response.json();
        const storiesSection = document.getElementById('stories');
        storiesSection.innerHTML = '';
        stories.forEach((story, index) => {
            storiesSection.appendChild(createStoryCard(story, index));
        });
        setupWordTooltips();
    } catch (error) {
        console.error('Error loading stories:', error);
        document.getElementById('stories').innerHTML = '<p>Error loading stories.</p>';
    }
}

function createStoryCard(story, storyIndex) {
    const card = document.createElement('div');
    card.className = 'card';

    let germanTextWithSpans = story.german_text.split(' ').map(word => {
        const key = word.toLowerCase().replace(/[.,]/g, '');
        const translationData = story.translations[key];
        if (translationData) {
            return `<span class="word" data-translation="${translationData.en}" data-pronunciation="${translationData.pronunciation}">${word}</span>`;
        }
        return word;
    }).join(' ');

    let questionsHtml = story.questions.map((q, qIndex) => {
        if (q.options) {
            // Multiple choice question
            const shuffledOptions = shuffle([...q.options]);
            return `
                <div class="question-block">
                    <p>${qIndex + 1}. ${q.question}</p>
                    <ul>
                        ${shuffledOptions.map(option => `<li><label><input type="radio" name="story${storyIndex}_q${qIndex}" value="${option}"> ${option}</label></li>`).join('')}
                    </ul>
                    <button class="check-btn" onclick="checkAnswer(this, '${q.answer}')">Check</button>
                    <div class="feedback"></div>
                </div>
            `;
        } else {
            // Open-ended question
            return `
                <div class="question-block">
                    <p>${qIndex + 1}. ${q.question}</p>
                    <input type="text" id="story${storyIndex}_q${qIndex}" class="open-ended-input">
                    <button class="check-btn" onclick="checkAnswer(this, '${q.answer}', 'story${storyIndex}_q${qIndex}')">Check</button>
                    <div class="feedback"></div>
                </div>
            `;
        }
    }).join('');

    card.innerHTML = `
        <h3 class="foldable-title">${story.title}</h3>
        <div class="foldable-content" style="display: none;">
            <p>${germanTextWithSpans}</p>
            ${questionsHtml}
        </div>
    `;

    const title = card.querySelector('.foldable-title');
    const content = card.querySelector('.foldable-content');

    title.addEventListener('click', () => {
        const isHidden = content.style.display === 'none';
        content.style.display = isHidden ? 'block' : 'none';
        title.classList.toggle('expanded', isHidden);
    });

    return card;
}

async function loadGrammarExercises() {
    try {
        const response = await fetch('data/grammar.json');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const exercises = await response.json();
        const grammarSection = document.getElementById('grammar');
        grammarSection.innerHTML = '';
        exercises.forEach((exercise, index) => {
            grammarSection.appendChild(createGrammarCard(exercise, index));
        });
    } catch (error) {
        console.error('Error loading grammar exercises:', error);
        document.getElementById('grammar').innerHTML = '<p>Error loading grammar exercises.</p>';
    }
}

function createGrammarCard(exercise, exerciseIndex) {
    const card = document.createElement('div');
    card.className = 'card';

    let exercisesHtml = exercise.exercises.map((ex, exIndex) => {
        let inputHtml;
        if (ex.options) {
            const shuffledOptions = shuffle([...ex.options]);
            inputHtml = `<ul>${shuffledOptions.map(option => `<li><label><input type="radio" name="ex${exerciseIndex}_${exIndex}" value="${option}"> ${option}</label></li>`).join('')}</ul>`;
        } else {
            inputHtml = `<input type="text" id="ex${exerciseIndex}_${exIndex}">`;
        }

        return `
            <div class="exercise-block">
                <p>${exIndex + 1}. ${ex.question.replace('___', inputHtml)}</p>
                <button class="check-btn" onclick="checkGrammarAnswer(this, '${ex.answer}', 'ex${exerciseIndex}_${exIndex}')">Check</button>
                <div class="feedback"></div>
            </div>
        `;
    }).join('');

    card.innerHTML = `
        <h3 class="foldable-title">${exercise.title}</h3>
        <div class="foldable-content" style="display: none;">
            ${exercisesHtml}
        </div>
    `;

    const title = card.querySelector('.foldable-title');
    const content = card.querySelector('.foldable-content');

    title.addEventListener('click', () => {
        const isHidden = content.style.display === 'none';
        content.style.display = isHidden ? 'block' : 'none';
        title.classList.toggle('expanded', isHidden);
    });

    return card;
}

async function loadFlashcards() {
    try {
        const response = await fetch('data/flashcards.json');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const flashcards = await response.json();
        const flashcardsSection = document.getElementById('flashcards');
        flashcardsSection.innerHTML = '';
        flashcards.forEach(flashcard => {
            flashcardsSection.appendChild(createFlashcard(flashcard));
        });
    } catch (error) {
        console.error('Error loading flashcards:', error);
        document.getElementById('flashcards').innerHTML = '<p>Error loading flashcards.</p>';
    }
}

function createFlashcard(flashcardData) {
    const container = document.createElement('div');
    container.className = 'flashcard-container';

    const card = document.createElement('div');
    card.className = 'flashcard';
    card.onclick = (e) => {
        // Prevent flipping when the speaker icon is clicked
        if (!e.target.classList.contains('pronunciation') && !e.target.parentElement.classList.contains('pronunciation')) {
            card.classList.toggle('is-flipped');
        }
    };

    card.innerHTML = `
        <div class="flashcard-face flashcard-front">
            ${flashcardData.word}
        </div>
        <div class="flashcard-face flashcard-back">
            <div class="translation">${flashcardData.translation}</div>
            <div class="pronunciation" onclick="speak('${flashcardData.word}')">/${flashcardData.pronunciation}/ <i class="fas fa-volume-up"></i></div>
            <div class="flashcard-hint">Hint: ${flashcardData.hint}</div>
        </div>
    `;
    container.appendChild(card);
    return container;
}

function checkAnswer(button, correctAnswer, inputId) {
    const questionBlock = button.closest('.question-block');
    const feedback = questionBlock.querySelector('.feedback');
    let userAnswer;

    if (inputId) { // Open-ended question
        const textInput = questionBlock.querySelector(`#${inputId}`);
        if (textInput) {
            userAnswer = textInput.value.trim();
        }
    } else { // Multiple choice
        const selectedOption = questionBlock.querySelector('input[type="radio"]:checked');
        if (selectedOption) {
            userAnswer = selectedOption.value;
        }
    }

    if (userAnswer) {
        if (userAnswer.toLowerCase() === correctAnswer.toLowerCase()) {
            feedback.textContent = 'Correct!';
            feedback.className = 'feedback correct';
        } else {
            feedback.textContent = `Incorrect. The correct answer is ${correctAnswer}.`;
            feedback.className = 'feedback incorrect';
        }
    } else {
        feedback.textContent = 'Please select an answer.';
        feedback.className = 'feedback incorrect';
    }
}

function checkGrammarAnswer(button, correctAnswer, inputName) {
    const exerciseBlock = button.closest('.exercise-block');
    const feedback = exerciseBlock.querySelector('.feedback');
    let userAnswer;

    const radio = exerciseBlock.querySelector(`input[type="radio"][name="${inputName}"]:checked`);
    const textInput = exerciseBlock.querySelector(`#${inputName}`);

    if (radio) {
        userAnswer = radio.value;
    } else if (textInput) {
        userAnswer = textInput.value.trim();
    }

    if (userAnswer) {
        if (userAnswer.toLowerCase() === correctAnswer.toLowerCase()) {
            feedback.textContent = 'Correct!';
            feedback.className = 'feedback correct';
        } else {
            feedback.textContent = `Incorrect. The correct answer is ${correctAnswer}.`;
            feedback.className = 'feedback incorrect';
        }
    } else {
        feedback.textContent = 'Please provide an answer.';
        feedback.className = 'feedback incorrect';
    }
}

function speak(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE';
    speechSynthesis.speak(utterance);
}

function setupWordTooltips() {
    const words = document.querySelectorAll('.word');
    const tooltip = document.querySelector('.tooltip');

    words.forEach(word => {
        word.addEventListener('mouseenter', (e) => {
            const translation = e.target.dataset.translation;
            const pronunciation = e.target.dataset.pronunciation;
            tooltip.innerHTML = `Translation: ${translation}<br>Pronunciation: /${pronunciation}/`;
            tooltip.style.display = 'block';
            
            const rect = e.target.getBoundingClientRect();
            tooltip.style.left = `${rect.left}px`;
            tooltip.style.top = `${rect.bottom + window.scrollY + 5}px`;
        });

        word.addEventListener('mouseleave', () => {
            tooltip.style.display = 'none';
        });

        word.addEventListener('click', (e) => {
            const text = e.target.textContent;
            if (text) {
                speak(text);
            }
        });
    });
}