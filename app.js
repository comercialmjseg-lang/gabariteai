const STORAGE_KEY = "gabarita-ai-progress";

const questions = [
  {
    id: 1,
    subject: "Português",
    difficulty: "easy",
    text: "Na frase 'Os candidatos estudaram bastante para a prova', a palavra 'bastante' exerce função de:",
    options: ["substantivo", "advérbio", "preposição", "conjunção"],
    correctIndex: 1,
    explanation: "Nessa frase, 'bastante' modifica o verbo 'estudaram', funcionando como advérbio de intensidade."
  },
  {
    id: 2,
    subject: "Português",
    difficulty: "medium",
    text: "Assinale a alternativa em que o uso da crase está correto.",
    options: [
      "O servidor foi à repartição cedo.",
      "O candidato entregou o recurso à prazo.",
      "A banca respondeu à todos os pedidos.",
      "Chegamos à uma conclusão objetiva."
    ],
    correctIndex: 0,
    explanation: "Há crase em 'à repartição' porque ocorre a fusão da preposição 'a' com o artigo feminino 'a'."
  },
  {
    id: 3,
    subject: "Matemática",
    difficulty: "easy",
    text: "Uma prova tem 40 questões. Se um candidato acertou 30, qual foi seu percentual de acertos?",
    options: ["60%", "70%", "75%", "80%"],
    correctIndex: 2,
    explanation: "30 dividido por 40 é igual a 0,75, ou seja, 75%."
  },
  {
    id: 4,
    subject: "Matemática",
    difficulty: "hard",
    text: "O valor de x na equação 3x - 5 = 16 é:",
    options: ["5", "6", "7", "8"],
    correctIndex: 2,
    explanation: "Somando 5 aos dois lados: 3x = 21. Dividindo por 3: x = 7."
  },
  {
    id: 5,
    subject: "Direito Constitucional",
    difficulty: "medium",
    text: "A Constituição Federal de 1988 estabelece que todo o poder emana:",
    options: [
      "da União",
      "do Presidente da República",
      "do povo",
      "do Congresso Nacional"
    ],
    correctIndex: 2,
    explanation: "O parágrafo único do art. 1º da Constituição prevê que todo o poder emana do povo."
  },
  {
    id: 6,
    subject: "Direito Administrativo",
    difficulty: "medium",
    text: "O princípio da legalidade na Administração Pública significa que o agente público:",
    options: [
      "pode fazer tudo o que a lei não proíbe",
      "só pode agir quando houver previsão legal",
      "atua livremente em casos urgentes",
      "sempre decide com base em costume administrativo"
    ],
    correctIndex: 1,
    explanation: "Na Administração Pública, o princípio da legalidade exige autorização legal para agir."
  },
  {
    id: 7,
    subject: "Informática",
    difficulty: "easy",
    text: "Qual alternativa descreve corretamente a função de um navegador de internet?",
    options: [
      "Editar planilhas eletrônicas",
      "Acessar e exibir páginas web",
      "Criar apresentações de slides",
      "Gerenciar arquivos do sistema operacional"
    ],
    correctIndex: 1,
    explanation: "Navegadores como Chrome, Edge e Firefox servem para acessar páginas web."
  },
  {
    id: 8,
    subject: "Raciocínio Lógico",
    difficulty: "hard",
    text: "Se todo aprovado estudou e alguns que estudaram fizeram revisão, então é correto concluir que:",
    options: [
      "todo aprovado fez revisão",
      "alguns aprovados certamente fizeram revisão",
      "nenhum aprovado fez revisão",
      "não se pode afirmar que algum aprovado fez revisão"
    ],
    correctIndex: 3,
    explanation: "Saber que alguns que estudaram revisaram não permite concluir que esses alguns sejam aprovados."
  }
];

const state = {
  sessionQuestions: [],
  currentIndex: 0,
  selectedOption: null,
  answeredCurrent: false,
  progress: loadProgress()
};

const subjectFilter = document.querySelector("#subjectFilter");
const difficultyFilter = document.querySelector("#difficultyFilter");
const wrongOnlyToggle = document.querySelector("#wrongOnlyToggle");
const newSessionButton = document.querySelector("#newSessionButton");
const checkAnswerButton = document.querySelector("#checkAnswerButton");
const nextQuestionButton = document.querySelector("#nextQuestionButton");
const questionSubject = document.querySelector("#questionSubject");
const questionDifficulty = document.querySelector("#questionDifficulty");
const questionOrder = document.querySelector("#questionOrder");
const questionText = document.querySelector("#questionText");
const questionOptions = document.querySelector("#questionOptions");
const feedbackBox = document.querySelector("#feedbackBox");
const currentStreak = document.querySelector("#currentStreak");
const topSubject = document.querySelector("#topSubject");
const wrongCount = document.querySelector("#wrongCount");
const heroAccuracy = document.querySelector("#heroAccuracy");
const heroAnswered = document.querySelector("#heroAnswered");
const subjectPerformance = document.querySelector("#subjectPerformance");
const sessionCount = document.querySelector("#sessionCount");
const sessionProgress = document.querySelector("#sessionProgress");

function loadProgress() {
  const initial = {
    answered: 0,
    correct: 0,
    currentStreak: 0,
    perSubject: {},
    wrongQuestionIds: []
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...initial, ...saved } : initial;
  } catch {
    return initial;
  }
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
}

function difficultyLabel(level) {
  return {
    easy: "Fácil",
    medium: "Média",
    hard: "Difícil"
  }[level] || level;
}

function initializeFilters() {
  const subjects = ["all", ...new Set(questions.map((question) => question.subject))];
  subjectFilter.innerHTML = subjects
    .map((subject) => `<option value="${subject}">${subject === "all" ? "Todas" : subject}</option>`)
    .join("");
}

function buildSession() {
  const subject = subjectFilter.value;
  const difficulty = difficultyFilter.value;
  const wrongOnly = wrongOnlyToggle.checked;

  let filtered = questions.filter((question) => {
    const matchesSubject = subject === "all" || question.subject === subject;
    const matchesDifficulty = difficulty === "all" || question.difficulty === difficulty;
    const matchesWrongOnly = !wrongOnly || state.progress.wrongQuestionIds.includes(question.id);
    return matchesSubject && matchesDifficulty && matchesWrongOnly;
  });

  filtered = shuffleArray(filtered);

  state.sessionQuestions = filtered;
  state.currentIndex = 0;
  state.selectedOption = null;
  state.answeredCurrent = false;
  feedbackBox.className = "feedback hidden";
  feedbackBox.textContent = "";

  renderQuestion();
  renderStats();
}

function shuffleArray(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
  }
  return copy;
}

function renderQuestion() {
  const total = state.sessionQuestions.length;
  sessionCount.textContent = total;
  sessionProgress.textContent = total ? `${state.currentIndex + 1}/${total}` : "0/0";

  if (!total) {
    questionSubject.textContent = "Sem questões";
    questionDifficulty.textContent = "Ajuste os filtros";
    questionOrder.textContent = "Questão 0 de 0";
    questionText.textContent = "Nenhuma questão encontrada com esse filtro. Tente outra combinação.";
    questionOptions.innerHTML = "";
    checkAnswerButton.disabled = true;
    nextQuestionButton.disabled = true;
    return;
  }

  const currentQuestion = state.sessionQuestions[state.currentIndex];
  questionSubject.textContent = currentQuestion.subject;
  questionDifficulty.textContent = difficultyLabel(currentQuestion.difficulty);
  questionOrder.textContent = `Questão ${state.currentIndex + 1} de ${total}`;
  questionText.textContent = currentQuestion.text;
  checkAnswerButton.disabled = state.selectedOption === null || state.answeredCurrent;
  nextQuestionButton.disabled = !state.answeredCurrent;

  questionOptions.innerHTML = currentQuestion.options
    .map((option, index) => {
      const optionLabel = String.fromCharCode(65 + index);
      return `
        <button class="option ${state.selectedOption === index ? "selected" : ""}" data-index="${index}">
          <span class="option-index">${optionLabel}</span>
          <span>${option}</span>
        </button>
      `;
    })
    .join("");

  document.querySelectorAll(".option").forEach((button) => {
    button.addEventListener("click", () => handleOptionSelect(Number(button.dataset.index)));
  });
}

function handleOptionSelect(index) {
  if (state.answeredCurrent) {
    return;
  }

  state.selectedOption = index;
  renderQuestion();
}

function checkAnswer() {
  const currentQuestion = state.sessionQuestions[state.currentIndex];
  if (!currentQuestion || state.selectedOption === null) {
    return;
  }

  state.answeredCurrent = true;
  const isCorrect = state.selectedOption === currentQuestion.correctIndex;
  const subjectStats = state.progress.perSubject[currentQuestion.subject] || { answered: 0, correct: 0 };

  state.progress.answered += 1;
  subjectStats.answered += 1;

  if (isCorrect) {
    state.progress.correct += 1;
    state.progress.currentStreak += 1;
    subjectStats.correct += 1;
    state.progress.wrongQuestionIds = state.progress.wrongQuestionIds.filter((id) => id !== currentQuestion.id);
    feedbackBox.className = "feedback success";
    feedbackBox.innerHTML = `<strong>Resposta correta.</strong><p>${currentQuestion.explanation}</p>`;
  } else {
    state.progress.currentStreak = 0;
    if (!state.progress.wrongQuestionIds.includes(currentQuestion.id)) {
      state.progress.wrongQuestionIds.push(currentQuestion.id);
    }
    feedbackBox.className = "feedback error";
    feedbackBox.innerHTML = `<strong>Resposta incorreta.</strong><p>${currentQuestion.explanation}</p>`;
  }

  state.progress.perSubject[currentQuestion.subject] = subjectStats;

  paintAnswerState(currentQuestion.correctIndex, state.selectedOption);
  checkAnswerButton.disabled = true;
  nextQuestionButton.disabled = false;

  saveProgress();
  renderStats();
}

function paintAnswerState(correctIndex, selectedIndex) {
  document.querySelectorAll(".option").forEach((button) => {
    const optionIndex = Number(button.dataset.index);
    button.classList.remove("selected");

    if (optionIndex === correctIndex) {
      button.classList.add("correct");
    } else if (optionIndex === selectedIndex) {
      button.classList.add("wrong");
    }
  });
}

function goToNextQuestion() {
  if (!state.answeredCurrent) {
    return;
  }

  if (state.currentIndex >= state.sessionQuestions.length - 1) {
    buildSession();
    return;
  }

  state.currentIndex += 1;
  state.selectedOption = null;
  state.answeredCurrent = false;
  feedbackBox.className = "feedback hidden";
  feedbackBox.textContent = "";
  renderQuestion();
}

function renderStats() {
  const answered = state.progress.answered;
  const accuracy = answered ? Math.round((state.progress.correct / answered) * 100) : 0;
  const perSubjectEntries = Object.entries(state.progress.perSubject);

  heroAccuracy.textContent = `${accuracy}%`;
  heroAnswered.textContent = answered;
  currentStreak.textContent = state.progress.currentStreak;
  wrongCount.textContent = state.progress.wrongQuestionIds.length;

  if (perSubjectEntries.length) {
    const rankedSubjects = [...perSubjectEntries].sort((a, b) => b[1].answered - a[1].answered);
    topSubject.textContent = rankedSubjects[0][0];
  } else {
    topSubject.textContent = "-";
  }

  subjectPerformance.innerHTML = perSubjectEntries.length
    ? perSubjectEntries.map(([subject, stats]) => {
      const score = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 0;
      return `
        <div class="performance-row">
          <strong>${subject}</strong>
          <div class="progress-track"><div class="progress-bar" style="width: ${score}%"></div></div>
          <span>${score}%</span>
        </div>
      `;
    }).join("")
    : "<p>Seu desempenho por matéria vai aparecer aqui depois das primeiras respostas.</p>";
}

newSessionButton.addEventListener("click", buildSession);
checkAnswerButton.addEventListener("click", checkAnswer);
nextQuestionButton.addEventListener("click", goToNextQuestion);

initializeFilters();
renderStats();
renderQuestion();
