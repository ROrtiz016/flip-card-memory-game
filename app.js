const TOPICS = {
  animals: {
    label: "Animals",
    subtitle: "Find all the wild pairs!",
    symbols: ["🐶", "🐱", "🦊", "🐸", "🐼", "🐧", "🦁", "🐯", "🐨", "🦉"],
    facts: [
      "A group of flamingos is called a flamboyance.",
      "Dolphins have names for each other using unique whistles.",
      "Owls can turn their heads up to 270 degrees.",
      "Koalas sleep up to 20 hours a day.",
      "A tiger's stripes are unique, like fingerprints.",
      "Frogs absorb water through their skin.",
      "Sea otters hold hands while sleeping so they do not drift apart.",
      "Elephants can recognize themselves in mirrors.",
      "A fox can hear tiny animals moving under snow.",
      "Penguins use pebbles to build their nests.",
    ],
  },
  fruits: {
    label: "Fruits",
    subtitle: "Match the yummy fruit pairs!",
    symbols: ["🍎", "🍓", "🍌", "🍇", "🍉", "🍍", "🥝", "🍑", "🍒", "🍊"],
    facts: [
      "Strawberries are the only fruit with seeds on the outside.",
      "Bananas are berries, but strawberries are not.",
      "Watermelons are about 92 percent water.",
      "Apples float because they are mostly water.",
      "Pineapples take around two years to grow.",
      "Kiwis have more vitamin C than many oranges.",
      "Grapes can be turned into raisins by drying them.",
      "Peaches and almonds are close plant cousins.",
      "Cherries belong to the rose family.",
      "Oranges can vary from sweet to tart depending on type.",
    ],
  },
  space: {
    label: "Space",
    subtitle: "Spot all the galaxy pairs!",
    symbols: ["🚀", "🌙", "🪐", "🌟", "☄️", "👨‍🚀", "🛰️", "🌎", "👽", "🌌"],
    facts: [
      "The Sun contains more than 99 percent of our solar system's mass.",
      "A day on Venus is longer than a year on Venus.",
      "Neutron stars can spin hundreds of times each second.",
      "Saturn could float in water because it is very low density.",
      "There are more stars in space than grains of sand on many beaches.",
      "Footprints on the Moon can last a very long time.",
      "Jupiter has a giant storm called the Great Red Spot.",
      "Light from the Sun takes about 8 minutes to reach Earth.",
      "Comets grow tails when they get closer to the Sun.",
      "Astronauts train underwater to practice spacewalks.",
    ],
  },
  sports: {
    label: "Sports",
    subtitle: "Score big with every match!",
    symbols: ["⚽", "🏀", "🏈", "⚾", "🎾", "🏐", "🏉", "🏓", "🥊", "⛳"],
    facts: [
      "Basketball was first played using a soccer ball.",
      "The first modern Olympics took place in 1896.",
      "A tennis match can technically continue forever without a tiebreak.",
      "Soccer is the most popular sport in the world.",
      "Table tennis balls can spin extremely fast during pro rallies.",
      "Golf balls have dimples to help them fly farther.",
      "Volleyball was originally called mintonette.",
      "Baseball gloves were not always used in early games.",
      "Boxing has been part of human history for thousands of years.",
      "Rugby and American football share common roots.",
    ],
  },
};

const homeScreen = document.getElementById("home-screen");
const gameScreen = document.getElementById("game-screen");
const gameBoard = document.getElementById("game-board");
const gameTitle = document.getElementById("game-title");
const gameSubtitle = document.getElementById("game-subtitle");
const gameTopicChip = document.getElementById("game-topic-chip");
const moveCountEl = document.getElementById("move-count");
const timerCountEl = document.getElementById("timer-count");
const matchCountEl = document.getElementById("match-count");
const winMessage = document.getElementById("win-message");
const restartButton = document.getElementById("restart-button");
const backButton = document.getElementById("back-button");
const factModal = document.getElementById("fact-modal");
const factText = document.getElementById("fact-text");
const factOkButton = document.getElementById("fact-ok-button");
const winModal = document.getElementById("win-modal");
const winStats = document.getElementById("win-stats");
const playAgainButton = document.getElementById("play-again-button");
const goHomeButton = document.getElementById("go-home-button");

let activeTopicKey = "";
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matches = 0;
let modalOpen = false;
let pendingWinModal = false;
let nextFactIndex = 0;
let timerIntervalId = null;
let elapsedMs = 0;
let timerStartedAt = 0;
const totalPairs = 10;

function shuffle(items) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function updateStats() {
  moveCountEl.textContent = `Moves: ${moves}`;
  matchCountEl.textContent = `Matches: ${matches}/${totalPairs}`;
}

function formatTime(totalMilliseconds) {
  const totalSeconds = Math.floor(totalMilliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getElapsedTime() {
  if (!timerStartedAt) {
    return elapsedMs;
  }
  return elapsedMs + (Date.now() - timerStartedAt);
}

function updateTimerDisplay() {
  timerCountEl.textContent = `Time: ${formatTime(getElapsedTime())}`;
}

function stopTimer() {
  if (timerStartedAt) {
    elapsedMs += Date.now() - timerStartedAt;
    timerStartedAt = 0;
  }
  if (timerIntervalId) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
  }
  updateTimerDisplay();
}

function startTimer() {
  stopTimer();
  elapsedMs = 0;
  timerStartedAt = Date.now();
  updateTimerDisplay();
  timerIntervalId = setInterval(updateTimerDisplay, 250);
}

function pauseTimer() {
  stopTimer();
}

function resumeTimer() {
  if (timerStartedAt || timerIntervalId || pendingWinModal) {
    return;
  }
  timerStartedAt = Date.now();
  updateTimerDisplay();
  timerIntervalId = setInterval(updateTimerDisplay, 250);
}

function showHome() {
  stopTimer();
  closeFactModal();
  closeWinModal();
  homeScreen.classList.add("active");
  gameScreen.classList.remove("active");
}

function showGame() {
  homeScreen.classList.remove("active");
  gameScreen.classList.add("active");
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = modalOpen;
}

function openFactModal(fact) {
  pauseTimer();
  modalOpen = true;
  lockBoard = true;
  factText.textContent = fact;
  factModal.hidden = false;
}

function closeFactModal() {
  factModal.hidden = true;
  modalOpen = false;
}

function openWinModal() {
  modalOpen = true;
  lockBoard = true;
  winStats.textContent = `Moves: ${moves} • Time: ${formatTime(elapsedMs)}`;
  winModal.hidden = false;
}

function closeWinModal() {
  winModal.hidden = true;
  modalOpen = false;
}

function onCardClick(event) {
  const card = event.currentTarget;
  if (lockBoard || card.classList.contains("matched") || card === firstCard) {
    return;
  }

  card.classList.add("flipped");

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  lockBoard = true;
  moves += 1;
  updateStats();

  const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;
  if (isMatch) {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");
    matches += 1;
    updateStats();
    const currentTopic = TOPICS[activeTopicKey];
    const fact = currentTopic.facts[nextFactIndex] || "Great match!";
    nextFactIndex += 1;
    pendingWinModal = matches === totalPairs;
    if (pendingWinModal) {
      stopTimer();
    }
    openFactModal(fact);
    resetTurn();
    return;
  }

  setTimeout(() => {
    firstCard.classList.remove("flipped");
    secondCard.classList.remove("flipped");
    resetTurn();
  }, 700);
}

function createCard(symbol) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "memory-card";
  button.dataset.symbol = symbol;

  const front = document.createElement("span");
  front.className = "card-face card-front";
  front.textContent = "✨";

  const back = document.createElement("span");
  back.className = "card-face card-back";
  back.textContent = symbol;

  button.append(front, back);
  button.addEventListener("click", onCardClick);
  return button;
}

function startGame(topicKey) {
  const topic = TOPICS[topicKey];
  if (!topic) return;

  activeTopicKey = topicKey;
  gameTitle.textContent = "Memory Match Time!";
  gameSubtitle.textContent = topic.subtitle;
  gameTopicChip.textContent = `Topic: ${topic.label}`;
  moves = 0;
  matches = 0;
  nextFactIndex = 0;
  pendingWinModal = false;
  modalOpen = false;
  closeFactModal();
  closeWinModal();
  winMessage.hidden = true;
  resetTurn();
  updateStats();
  startTimer();

  const deck = shuffle([...topic.symbols, ...topic.symbols]);
  gameBoard.innerHTML = "";

  deck.forEach((symbol) => {
    gameBoard.append(createCard(symbol));
  });

  showGame();
}

document.querySelectorAll(".topic-card").forEach((card) => {
  card.addEventListener("click", () => {
    const topic = card.dataset.topic;
    startGame(topic);
  });
});

restartButton.addEventListener("click", () => {
  if (activeTopicKey) {
    startGame(activeTopicKey);
  }
});

backButton.addEventListener("click", showHome);
factOkButton.addEventListener("click", () => {
  closeFactModal();
  if (pendingWinModal) {
    pendingWinModal = false;
    openWinModal();
    return;
  }
  resumeTimer();
  resetTurn();
});
playAgainButton.addEventListener("click", () => {
  closeWinModal();
  if (activeTopicKey) {
    startGame(activeTopicKey);
  }
});
goHomeButton.addEventListener("click", () => {
  closeWinModal();
  showHome();
});

showHome();
