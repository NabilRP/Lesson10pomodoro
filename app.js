const timerDisplay = document.getElementById('timer-display');
const timerState = document.getElementById('timer-state');
const startButton = document.getElementById('start-button');
const pauseButton = document.getElementById('pause-button');
const resetButton = document.getElementById('reset-button');
const sessionCount = document.getElementById('session-count');
const progressCircle = document.querySelector('.ring-progress');

let currentMode = 'work';
let remainingTime = 25 * 60;
let isRunning = false;
let isPaused = false;
let timerInterval = null;
let progressFrameId = null;
let sessionStartTime = null;
let sessionDuration = 25 * 60;
let completedSessions = 0;
const workDuration = 25 * 60;
const breakDuration = 5 * 60;
const ringRadius = 54;
const ringCircumference = 2 * Math.PI * ringRadius;

progressCircle?.setAttribute('stroke-dasharray', ringCircumference.toString());
const initialOffset = ringCircumference * (1 - remainingTime / sessionDuration);
progressCircle?.setAttribute('stroke-dashoffset', initialOffset.toString());

function initApp() {
  startButton.addEventListener('click', () => {
    if (!isRunning && !timerInterval && remainingTime !== 0) {
      if (isPaused) {
        resumeTimer();
      } else {
        startTimer(workDuration, 'work');
      }
    }
  });

  pauseButton.addEventListener('click', () => {
    if (isRunning) {
      pauseTimer();
    } else if (isPaused) {
      resumeTimer();
    }
  });

  resetButton.addEventListener('click', resetTimer);

  completedSessions = loadSessionCount();
  sessionCount.textContent = completedSessions;
  updateDisplay();
  updateControls();
}

function startTimer(duration, mode) {
  clearInterval(timerInterval);
  stopProgressAnimation();
  currentMode = mode;
  remainingTime = duration;
  sessionDuration = duration;
  sessionStartTime = Date.now();
  isRunning = true;
  isPaused = false;
  timerState.textContent = currentMode === 'work' ? 'Work session' : 'Break session';
  timerInterval = setInterval(tick, 1000);
  startProgressAnimation();
  updateDisplay();
  updateControls();
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  stopProgressAnimation();
  isRunning = false;
  isPaused = true;
  timerState.textContent = 'Paused';
  updateDisplay();
  updateControls();
}

function resumeTimer() {
  if (isRunning || !isPaused) {
    return;
  }

  isRunning = true;
  isPaused = false;
  sessionStartTime = Date.now() - (sessionDuration - remainingTime) * 1000;
  timerState.textContent = currentMode === 'work' ? 'Work session' : 'Break session';
  timerInterval = setInterval(tick, 1000);
  startProgressAnimation();
  updateControls();
}

function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  stopProgressAnimation();
  currentMode = 'work';
  remainingTime = workDuration;
  sessionDuration = workDuration;
  sessionStartTime = null;
  isRunning = false;
  isPaused = false;
  timerState.textContent = 'Ready to start';
  updateDisplay();
  updateControls();
}

function tick() {
  if (!isRunning) {
    return;
  }

  remainingTime -= 1;
  updateDisplay();

  if (remainingTime <= 0) {
    clearInterval(timerInterval);
    timerInterval = null;
    isRunning = false;
    handleTimerComplete();
  }
}

function handleTimerComplete() {
  playTransitionSound();

  if (currentMode === 'work') {
    completedSessions += 1;
    saveSessionCount(completedSessions);
    sessionCount.textContent = completedSessions;
    startTimer(breakDuration, 'break');
  } else {
    startTimer(workDuration, 'work');
  }
}

function updateDisplay() {
  const minutes = Math.floor(remainingTime / 60);
  const seconds = remainingTime % 60;
  timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  if (!isRunning && !isPaused && currentMode === 'work' && remainingTime === workDuration) {
    timerState.textContent = 'Ready to start';
  } else if (isPaused) {
    timerState.textContent = 'Paused';
  } else if (currentMode === 'work') {
    timerState.textContent = 'Work session';
  } else {
    timerState.textContent = 'Break session';
  }

  updateProgressRing();
}

function updateProgressRing() {
  if (!progressCircle) {
    return;
  }

  const totalTime = sessionDuration;
  let currentRemaining = remainingTime;

  if (isRunning && sessionStartTime !== null) {
    const elapsedSeconds = (Date.now() - sessionStartTime) / 1000;
    currentRemaining = Math.max(0, sessionDuration - elapsedSeconds);
  }

  const progress = Math.max(0, Math.min(1, currentRemaining / totalTime));
  const dashOffset = ringCircumference * (1 - progress);
  progressCircle.setAttribute('stroke-dashoffset', dashOffset.toString());

  if (isRunning) {
    progressFrameId = requestAnimationFrame(updateProgressRing);
  }
}

function startProgressAnimation() {
  if (progressCircle) {
    progressCircle.style.transition = 'none';
  }
  stopProgressAnimation();
  progressFrameId = requestAnimationFrame(updateProgressRing);
}

function stopProgressAnimation() {
  if (progressFrameId !== null) {
    cancelAnimationFrame(progressFrameId);
    progressFrameId = null;
  }
  if (progressCircle) {
    progressCircle.style.transition = '';
  }
}

function updateControls() {
  startButton.disabled = isRunning;
  pauseButton.disabled = !isRunning && !isPaused;
  resetButton.disabled = isRunning === false && isPaused === false && remainingTime === (currentMode === 'work' ? workDuration : breakDuration);
  pauseButton.textContent = isPaused ? 'Resume' : 'Pause';
}

function loadSessionCount() {
  const savedCount = localStorage.getItem('pomodoroCompletedSessions');
  return savedCount ? parseInt(savedCount, 10) || 0 : 0;
}

function saveSessionCount(count) {
  localStorage.setItem('pomodoroCompletedSessions', count.toString());
}

function playTransitionSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = currentMode === 'work' ? 880 : 660;
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    gainNode.gain.setValueAtTime(0.001, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.2, audioContext.currentTime + 0.02);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.18);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.18);
  } catch (error) {
    // Silent fallback if the browser blocks audio playback.
  }
}

document.addEventListener('DOMContentLoaded', initApp);
