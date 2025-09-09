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
                    section.classList.add('active');
                } else {
                    section.classList.remove('active');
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
        card.classList.toggle('expanded-story', isHidden);

        if (isHidden) {
            // Close other stories
            const allStoryCards = document.querySelectorAll('#stories .card');
            allStoryCards.forEach(otherCard => {
                if (otherCard !== card) {
                    otherCard.querySelector('.foldable-content').style.display = 'none';
                    otherCard.querySelector('.foldable-title').classList.remove('expanded');
                    otherCard.classList.remove('expanded-story');
                }
            });
        }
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



function speak(text) {
    // Log available voices to the console for debugging
    console.log(speechSynthesis.getVoices());

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE';

    // Try to find a German voice
    const voices = speechSynthesis.getVoices();
    const germanVoice = voices.find(voice => voice.lang === 'de-DE');

    if (germanVoice) {
        utterance.voice = germanVoice;
    } else {
        console.warn('No German voice found. Using default voice.');
    }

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