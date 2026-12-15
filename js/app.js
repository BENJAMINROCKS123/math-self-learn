// Math Self-Learn - shared JS

const STORAGE_KEY = 'mathSelfLearnProgress';

const defaultProgress = {
  units: {
    functions: { lessonDone: false, quizScore: null, quizTotal: null },
    exponents: { lessonDone: false, quizScore: null, quizTotal: null },
    factoring: { lessonDone: false, quizScore: null, quizTotal: null },
    quadratics: { lessonDone: false, quizScore: null, quizTotal: null },
    'perfect-squares': { lessonDone: false, quizScore: null, quizTotal: null },
    systems: { lessonDone: false, quizScore: null, quizTotal: null },
    geometry: { lessonDone: false, quizScore: null, quizTotal: null },
    trig: { lessonDone: false, quizScore: null, quizTotal: null },
    percentages: { lessonDone: false, quizScore: null, quizTotal: null }
  },
  weeklyQuizzes: []
};

function getProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultProgress);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultProgress),
      ...parsed,
      units: { ...defaultProgress.units, ...parsed.units }
    };
  } catch {
    return structuredClone(defaultProgress);
  }
}

function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function markLessonDone(unitId) {
  const p = getProgress();
  if (p.units[unitId]) {
    p.units[unitId].lessonDone = true;
    saveProgress(p);
  }
}

function saveQuizResult(unitId, score, total) {
  const p = getProgress();
  if (p.units[unitId]) {
    p.units[unitId].quizScore = score;
    p.units[unitId].quizTotal = total;
    p.units[unitId].lessonDone = true;
    saveProgress(p);
  }
}

function getUnitStatus(unitId) {
  const u = getProgress().units[unitId];
  if (!u) return 'not-started';
  if (u.quizScore !== null && u.quizTotal !== null) {
    const pct = (u.quizScore / u.quizTotal) * 100;
    if (pct >= 80) return 'mastered';
    return 'practiced';
  }
  if (u.lessonDone) return 'lesson-done';
  return 'not-started';
}

function createQuiz(containerId, questions, unitId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let currentAnswers = {};
  let submitted = false;

  function render() {
    container.innerHTML = '';

    questions.forEach((q, idx) => {
      const div = document.createElement('div');
      div.className = 'quiz-question';
      div.innerHTML = `
        <h3>Question ${idx + 1}</h3>
        <div class="question-text">${q.question}</div>
        <div class="options" id="options-${idx}"></div>
        <div class="feedback" id="feedback-${idx}" style="display:none;"></div>
      `;
      container.appendChild(div);

      const optionsEl = div.querySelector(`#options-${idx}`);
      q.options.forEach((opt, optIdx) => {
        const label = document.createElement('label');
        label.className = 'option';
        label.innerHTML = `
          <input type="radio" name="q${idx}" value="${optIdx}">
          <span>${opt}</span>
        `;
        label.addEventListener('click', () => {
          if (submitted) return;
          optionsEl.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
          label.classList.add('selected');
          currentAnswers[idx] = optIdx;
        });
        optionsEl.appendChild(label);
      });
    });

    const actions = document.createElement('div');
    actions.className = 'quiz-actions';
    actions.innerHTML = `
      <button class="btn" id="submit-quiz">Check Answers</button>
      <button class="btn btn-outline" id="retry-quiz" style="display:none;">Try Again</button>
      <a href="../index.html" class="btn btn-outline">Back to Home</a>
    `;
    container.appendChild(actions);

    document.getElementById('submit-quiz').addEventListener('click', submit);
    document.getElementById('retry-quiz').addEventListener('click', () => {
      submitted = false;
      currentAnswers = {};
      render();
    });
  }

  function submit() {
    if (submitted) return;
    submitted = true;

    let score = 0;
    questions.forEach((q, idx) => {
      const feedback = document.getElementById(`feedback-${idx}`);
      const optionsEl = document.getElementById(`options-${idx}`);
      const chosen = currentAnswers[idx];

      optionsEl.querySelectorAll('.option').forEach((optEl, optIdx) => {
        optEl.classList.remove('selected');
        if (optIdx === q.correct) optEl.classList.add('correct');
        else if (optIdx === chosen) optEl.classList.add('wrong');
      });

      if (chosen === q.correct) {
        score++;
        feedback.style.display = 'block';
        feedback.className = 'feedback correct';
        feedback.textContent = '✓ Correct! ' + (q.explanation || '');
      } else {
        feedback.style.display = 'block';
        feedback.className = 'feedback wrong';
        feedback.textContent = '✗ Not quite. ' + (q.explanation || `The correct answer is: ${q.options[q.correct]}`);
      }
    });

    const scoreDiv = document.createElement('div');
    scoreDiv.className = 'score-display';
    scoreDiv.innerHTML = `Score: ${score} / ${questions.length}`;
    container.insertBefore(scoreDiv, container.querySelector('.quiz-actions'));

    if (unitId) saveQuizResult(unitId, score, questions.length);

    document.getElementById('submit-quiz').style.display = 'none';
    document.getElementById('retry-quiz').style.display = 'inline-block';

    if (window.renderMathInElement) {
      renderMathInElement(container, {
        delimiters: [
          {left: '$$', right: '$$', display: true},
          {left: '$', right: '$', display: false}
        ]
      });
    }
  }

  render();

  if (window.renderMathInElement) {
    renderMathInElement(container, {
      delimiters: [
        {left: '$$', right: '$$', display: true},
        {left: '$', right: '$', display: false}
      ]
    });
  }
}

function updateHomeProgress() {
  const units = ['functions', 'exponents', 'factoring', 'quadratics', 'perfect-squares', 'systems', 'geometry', 'trig', 'percentages'];
  units.forEach(id => {
    const status = getUnitStatus(id);
    const badge = document.getElementById(`badge-${id}`);
    const bar = document.getElementById(`bar-${id}`);
    const text = document.getElementById(`text-${id}`);

    if (!badge || !bar || !text) return;

    let pct = 0;
    let label = 'Not started';

    if (status === 'mastered') {
      pct = 100;
      label = 'Mastered';
      badge.textContent = 'Mastered';
      badge.className = 'badge done';
    } else if (status === 'practiced') {
      const u = getProgress().units[id];
      pct = Math.round((u.quizScore / u.quizTotal) * 100);
      label = `${u.quizScore}/${u.quizTotal} on quiz`;
      badge.textContent = 'Practiced';
      badge.className = 'badge';
    } else if (status === 'lesson-done') {
      pct = 40;
      label = 'Lesson done – take the quiz!';
      badge.textContent = 'Lesson done';
      badge.className = 'badge';
    } else {
      badge.textContent = 'Not started';
      badge.className = 'badge';
    }

    bar.style.width = pct + '%';
    text.textContent = label;
  });
}
