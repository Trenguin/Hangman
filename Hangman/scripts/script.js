const game = {
  wordList: [],
  word: "",
  hint: "",
  usedLetters: [],
  wrongCount: 0,
  maxWrong: 5,
  gameOver: false,
  picList: [
    "images/start.png",
    "images/one_wrong.png",
    "images/two_wrong.png",
    "images/three_wrong.png",
    "images/four_wrong.png",
    "images/death.png"
  ],
  winPic: "images/win.jpeg"
};


const clickSfx = new Audio("audio/click.mp3");
const hitSfx = new Audio("audio/damage_sound.m4a");
const deathSfx = new Audio("audio/death_sound.mp3");
const winSFX = new Audio("audio/winSOUND.mp3");



const rigbyPic = document.getElementById("rigbyPic");
const wrongCountText = document.getElementById("wrongCount");
const maxWrongText = document.getElementById("maxWrong");
const hintText = document.getElementById("hintText");
const wordArea = document.getElementById("wordArea");
const letterButtons = document.getElementById("letterButtons");
const guessForm = document.getElementById("guessForm");
const letterInput = document.getElementById("letterInput");
const guessBtn = document.getElementById("guessBtn");
const statusMsg = document.getElementById("statusMsg");


const endPopup = document.getElementById("endPopup");
const endTitle = document.getElementById("endTitle");
const endText = document.getElementById("endText");
const answerWord = document.getElementById("answerWord");
const playAgainBtn = document.getElementById("playAgainBtn");


function playSfx(sound) {
  sound.currentTime = 0;
  sound.play();
}


function fadeIn(box) {
  let opacity = 0;
  box.style.opacity = 0;
  box.classList.remove("hidden");

  const timer = setInterval(function () {
    opacity += 0.05;
    box.style.opacity = opacity;

    if (opacity >= 1) {
      clearInterval(timer);
    }
  }, 20);
}


function makeButtons() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  letterButtons.innerHTML = "";

  for (let i = 0; i < letters.length; i++) {
    const letter = letters[i];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "keyBtn";
    btn.textContent = letter;
    btn.dataset.letter = letter;

    btn.addEventListener("click", function () {
      playSfx(clickSfx);
      checkLetter(letter);
    });

    letterButtons.appendChild(btn);
  }
}


function startGame() {
  const randomNum = Math.floor(Math.random() * game.wordList.length);
  const pickedWord = game.wordList[randomNum];

  game.word = pickedWord.word.toUpperCase();
  game.hint = pickedWord.hint;
  game.usedLetters = [];
  game.wrongCount = 0;
  game.gameOver = false;


  hintText.textContent = game.hint;
  wrongCountText.textContent = "0";
  maxWrongText.textContent = game.maxWrong;
  rigbyPic.src = game.picList[0];
  rigbyPic.alt = "Rigby stage 0";
  statusMsg.textContent = "";
  letterInput.disabled = false;
  guessBtn.disabled = false;
  letterInput.value = "";
  endPopup.classList.add("hidden");


  const allBtns = letterButtons.querySelectorAll(".keyBtn");
  for (let i = 0; i < allBtns.length; i++) {
    allBtns[i].disabled = false;
    allBtns[i].classList.remove("rightKey", "wrongKey");
  }

  showWord();
  letterInput.focus();
}


function showWord() {
  wordArea.innerHTML = "";

  for (let i = 0; i < game.word.length; i++) {
    const letter = game.word[i];
    const spot = document.createElement("span");
    spot.className = "letterSpot";

    if (game.usedLetters.includes(letter)) {
      spot.textContent = letter;
    } else {
      spot.textContent = "";
    }

    wordArea.appendChild(spot);
  }
}


function checkLetter(letter) {
  if (game.gameOver) {
    return;
  }

  if (game.usedLetters.includes(letter)) {
    statusMsg.textContent = `You already guessed "${letter}". Try another letter.`;
    return;
  }

  game.usedLetters.push(letter);
  statusMsg.textContent = "";

  const btn = letterButtons.querySelector(`[data-letter="${letter}"]`);
  if (btn) {
    btn.disabled = true;
  }

  if (game.word.includes(letter)) {
    if (btn) {
      btn.classList.add("rightKey");
    }
    showWord();
    checkWin();
  } else {
    game.wrongCount++;
    wrongCountText.textContent = game.wrongCount;
    rigbyPic.src = game.picList[game.wrongCount];
    rigbyPic.alt = `Rigby stage ${game.wrongCount}`;

    if (btn) {
      btn.classList.add("wrongKey");
    }

    if (game.wrongCount >= game.maxWrong) {
      playSfx(deathSfx);
      finishGame(false);
    } else {
      playSfx(hitSfx);
    }
  }
}


function checkWin() {
  let won = true;

  for (let i = 0; i < game.word.length; i++) {
    const letter = game.word[i];
    if (!game.usedLetters.includes(letter)) {
      won = false;
      break;
    }
  }

  if (won) {
    rigbyPic.src = game.winPic;
    rigbyPic.alt = "Rigby wins";
    playSfx(winSFX);
    finishGame(true);
  }
}

function finishGame(didWin) {
  game.gameOver = true;
  letterInput.disabled = true;
  guessBtn.disabled = true;

  const allBtns = letterButtons.querySelectorAll(".keyBtn");
  for (let i = 0; i < allBtns.length; i++) {
    allBtns[i].disabled = true;
  }

  if (didWin) {
    endTitle.textContent = "You Won!";
    endTitle.className = "winColor";
    endText.textContent = "WOW Rrigby actually made it!!!";
  } else {
    endTitle.textContent = "Game Over";
    endTitle.className = "loseColor";
    endText.textContent = "Too many wrong guesses. Rigby is dead!";
  }

  answerWord.textContent = game.word;
  fadeIn(endPopup);
}


guessForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const userLetter = letterInput.value.trim().toUpperCase();
  letterInput.value = "";

  if (userLetter.length !== 1 || !/^[A-Z]$/.test(userLetter)) {
    statusMsg.textContent = "Please enter a single letter (A-Z).";
    return;
  }

  playSfx(clickSfx);
  checkLetter(userLetter);
});


playAgainBtn.addEventListener("click", function () {
  playSfx(clickSfx);
  startGame();
});


fetch("data/words.json")
  .then(function (response) {
    return response.json();
  })
  .then(function (data) {
    game.wordList = data;
    makeButtons();
    startGame();
  })
  .catch(function (error) {
    console.error("Error loading JSON:", error);
    hintText.textContent = "Could not load words";
  });