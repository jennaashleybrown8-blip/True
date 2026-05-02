const puzzles = [
  {
    groups: [
      {
        title: "Things with keys",
        words: ["Piano", "Map", "Hotel", "Keyboard"],
      },
      {
        title: "Can be cracked",
        words: ["Code", "Egg", "Joke", "Safe"],
      },
      {
        title: "Followed by roll",
        words: ["Drum", "Honor", "Payroll", "Spring"],
      },
      {
        title: "Start with card games",
        words: ["Bridgeport", "Pokerface", "Rummyfish", "Euchreka"],
      },
    ],
  },
  {
    groups: [
      {
        title: "Tiny amounts",
        words: ["Dash", "Pinch", "Hint", "Trace"],
      },
      {
        title: "Board game pieces",
        words: ["Pawn", "Tile", "Die", "Token"],
      },
      {
        title: "Words after snow",
        words: ["Globe", "Day", "Bank", "Angel"],
      },
      {
        title: "Start with planets",
        words: ["Mercuryglass", "Venusfly", "Marsupial", "Saturnine"],
      },
    ],
  },
  {
    groups: [
      {
        title: "Things that charge",
        words: ["Bull", "Card", "Battery", "Lawyer"],
      },
      {
        title: "Kinds of lines",
        words: ["Punch", "Finish", "Pickup", "Chorus"],
      },
      {
        title: "Words after fire",
        words: ["Drill", "Fly", "Wall", "Works"],
      },
      {
        title: "Contain keyboard keys",
        words: ["Escapee", "Tabloid", "Shifty", "Control"],
      },
    ],
  },
];

const grid = document.querySelector("#grid");
const solvedGroups = document.querySelector("#solved-groups");
const message = document.querySelector("#message");
const submitButton = document.querySelector("#submit-button");
const clearButton = document.querySelector("#clear-button");
const shuffleButton = document.querySelector("#shuffle-button");
const newButton = document.querySelector("#new-button");
const solvedCount = document.querySelector("#solved-count");
const mistakeCount = document.querySelector("#mistake-count");

const colors = ["level-0", "level-1", "level-2", "level-3"];
let puzzleIndex = 0;
let activePuzzle;
let remainingWords = [];
let selected = [];
let solved = [];
let mistakesLeft = 4;

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalized(items) {
  return [...items].sort().join("|");
}

function setMessage(text, tone = "") {
  message.textContent = text;
  message.className = `message ${tone}`.trim();
}

function updateStats() {
  solvedCount.textContent = solved.length;
  mistakeCount.textContent = mistakesLeft;
}

function renderSolved() {
  solvedGroups.innerHTML = "";
  solved.forEach((group) => {
    const element = document.createElement("article");
    element.className = `group ${colors[group.index]}`;
    element.innerHTML = `
      <h2>${group.title}</h2>
      <p>${group.words.join(", ")}</p>
    `;
    solvedGroups.append(element);
  });
}

function renderGrid() {
  grid.innerHTML = "";
  remainingWords.forEach((word) => {
    const tile = document.createElement("button");
    tile.className = "tile";
    tile.type = "button";
    tile.textContent = word;
    tile.dataset.word = word;
    tile.setAttribute("aria-pressed", selected.includes(word));
    if (selected.includes(word)) {
      tile.classList.add("selected");
    }
    tile.addEventListener("click", () => toggleWord(word));
    grid.append(tile);
  });
  submitButton.disabled = selected.length !== 4 || mistakesLeft === 0;
}

function render() {
  renderSolved();
  renderGrid();
  updateStats();
}

function toggleWord(word) {
  if (selected.includes(word)) {
    selected = selected.filter((item) => item !== word);
  } else if (selected.length < 4) {
    selected = [...selected, word];
  } else {
    setMessage("Four at a time. Clear a tile to pick another.", "bad");
  }
  renderGrid();
}

function getMatchingGroup() {
  const guess = normalized(selected);
  return activePuzzle.groups.find((group) => normalized(group.words) === guess);
}

function isOneAway() {
  return activePuzzle.groups.some((group) => {
    const matches = selected.filter((word) => group.words.includes(word));
    return matches.length === 3;
  });
}

function submitGuess() {
  if (selected.length !== 4 || mistakesLeft === 0) {
    return;
  }

  const group = getMatchingGroup();
  if (group) {
    const groupIndex = activePuzzle.groups.indexOf(group);
    solved.push({ ...group, index: groupIndex });
    remainingWords = remainingWords.filter((word) => !group.words.includes(word));
    selected = [];
    setMessage(solved.length === 4 ? "Clean sweep. Everything is true." : "True.", "good");
    render();
    pulseTiles();
    return;
  }

  mistakesLeft -= 1;
  setMessage(isOneAway() ? "False. One away." : "False.", "bad");
  selected = [];
  render();

  if (mistakesLeft === 0) {
    revealAnswers();
  }
}

function pulseTiles() {
  document.querySelectorAll(".tile").forEach((tile) => {
    tile.classList.add("pop");
    tile.addEventListener("animationend", () => tile.classList.remove("pop"), { once: true });
  });
}

function revealAnswers() {
  const unsolved = activePuzzle.groups.filter(
    (group) => !solved.some((done) => done.title === group.title),
  );
  solved = [
    ...solved,
    ...unsolved.map((group) => ({ ...group, index: activePuzzle.groups.indexOf(group) })),
  ];
  remainingWords = [];
  selected = [];
  setMessage("Out of tries. The board told the truth.", "bad");
  render();
}

function clearSelection() {
  selected = [];
  setMessage("Selection cleared.");
  renderGrid();
}

function shuffleRemaining() {
  remainingWords = shuffle(remainingWords);
  selected = [];
  setMessage("Board shuffled.");
  renderGrid();
}

function startPuzzle(nextIndex = puzzleIndex) {
  puzzleIndex = nextIndex % puzzles.length;
  activePuzzle = puzzles[puzzleIndex];
  remainingWords = shuffle(activePuzzle.groups.flatMap((group) => group.words));
  selected = [];
  solved = [];
  mistakesLeft = 4;
  setMessage("Find four groups of four related words.");
  render();
}

submitButton.addEventListener("click", submitGuess);
clearButton.addEventListener("click", clearSelection);
shuffleButton.addEventListener("click", shuffleRemaining);
newButton.addEventListener("click", () => startPuzzle(puzzleIndex + 1));

startPuzzle(0);
