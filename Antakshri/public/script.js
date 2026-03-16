const displayWord = document.getElementById('current-word')
const inputField = document.getElementById('word-input')
const checkButton = document.getElementById('submit-word')
const resetButton = document.getElementById('reset-button');
const feedbackMessage = document.getElementById('message')
const resetMessage = document.getElementById('reset-message')
const pointsDisplay = document.getElementById('score')
const playerTurnDisplay = document.getElementById('player-turn')
const timerDisplay = document.getElementById('timer')

let player1Points = 0
let player2Points = 0
let currentPlayer = 1
let lastWord = ''
let enteredWords = new Set()
let timeLeft = 10
let timerInterval = null

async function initializeGame() {
    const response = await fetch('http://localhost:5000/api/start')
    const data = await response.json()
    displayWord.textContent = data.word
    lastWord = data.word
    updateScoreDisplay()
    updatePlayerTurnDisplay()
    startTimer()
    inputField.focus()
}

function updateScoreDisplay() {
    pointsDisplay.textContent = `Player 1: ${player1Points} | Player 2: ${player2Points}`
}

function updatePlayerTurnDisplay() {
    playerTurnDisplay.textContent = `Player ${currentPlayer}'s Turn`
}

function startTimer() {
    clearInterval(timerInterval)
    timeLeft = 10
    timerDisplay.textContent = timeLeft

    timerInterval = setInterval(() => {
        timeLeft--
        timerDisplay.textContent = timeLeft

        if (timeLeft <= 0) {
            clearInterval(timerInterval)

            if (player1Points === 0 && player2Points === 0) {
                if (currentPlayer === 1) {
                    feedbackMessage.textContent = "Player 1 missed the first move. Turn goes to Player 2."
                    switchPlayer()
                    return
                } else {
                    feedbackMessage.textContent = "Player 2 missed as well. Game Tied!"
                    inputField.disabled = true
                    checkButton.disabled = true
                    playerTurnDisplay.textContent = "Game Over"
                    return
                }
            }

            feedbackMessage.textContent = `Time's up! Player ${currentPlayer} missed the turn.`
            switchPlayer()
        }
    }, 1000)
}

function switchPlayer() {
    currentPlayer = currentPlayer === 1 ? 2 : 1
    updatePlayerTurnDisplay()
    startTimer()
    inputField.value = ''
    inputField.focus()
}

async function checkWordValidity(word) {
    const response = await fetch('http://localhost:5000/api/validate', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ word: word, previousWord: lastWord })
    })

    if (!response.ok) {
        const error = await response.json()
        feedbackMessage.textContent = error.error || 'Something went wrong'
        return
    }

    const data = await response.json()
    return data
}

checkButton.addEventListener('click', async () => {
    const word = inputField.value.trim().toLowerCase()

    if (!word) {
        feedbackMessage.textContent = 'Enter a word first!'
        return
    }

    if (!/^[a-zA-Z]{2,}$/.test(word)) {
        feedbackMessage.textContent = 'Enter a valid word (letters only, at least 2 characters)'
        return
    }

    if (enteredWords.has(word)) {
        feedbackMessage.textContent = 'This word has already been used!'
        return
    }

    const result = await checkWordValidity(word)

    if (result && result.valid) {
        feedbackMessage.textContent = `Well done Player ${currentPlayer}!`
        if (currentPlayer === 1) player1Points++
        else player2Points++
        updateScoreDisplay()
        displayWord.textContent = result.nextWord
        lastWord = result.nextWord
        enteredWords.add(word)
    } else if (result) {
        feedbackMessage.textContent = result.message
    }

    switchPlayer()
})

inputField.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        checkButton.click()
    }
})

resetButton.addEventListener('click', () => {
    resetGame(currentPlayer)
})

function resetGame(byPlayer = null) {
    player1Points = 0
    player2Points = 0
    currentPlayer = 1
    enteredWords.clear()
    inputField.disabled = false
    checkButton.disabled = false
    feedbackMessage.textContent = ''
    resetMessage.textContent = byPlayer ? `Game was reset by Player ${byPlayer}` : ''
    initializeGame()
}

initializeGame()
