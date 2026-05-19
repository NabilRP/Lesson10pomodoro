## Pomodoro App Plan

TL;DR - Build a simple browser-only Pomodoro timer across three files: `index.html`, `style.css`, and `app.js`. Keep UI structure, styling, and timer logic separated. Use localStorage for persistent session count and support start/pause/resume/reset, circular progress, and sound on transitions.

**Files and responsibilities**
- `index.html` — app structure and accessibility.
  - Contain timer display, control buttons, session counter, and progress ring markup.
  - Provide semantic HTML for work/break state and screen reader support.
  - Link `style.css` and `app.js`.

- `style.css` — visual layout and progress animation.
  - Style the timer display, buttons, counter, and responsive layout.
  - Implement the circular progress ring and transition states.
  - Include active/paused styling and accessible button focus states.

- `app.js` — timer state, controls, persistence, and sound.
  - Manage the Pomodoro countdown, break cycle, pause/resume/reset, and audio playback.
  - Persist completed session count to `localStorage` and restore it on load.
  - Update UI elements and progress ring in response to state changes.

**Function signatures**
- `initApp()` — initialize the app on page load.
  - Attach event listeners.
  - Restore state and session count from localStorage.
  - Render initial UI.

- `startTimer(duration, mode)` — begin a countdown for the given duration and mode.
  - Set internal state for `remainingTime`, `currentMode`, and `isRunning`.
  - Start the interval tick.

- `pauseTimer()` — pause the active timer.
  - Stop the interval while preserving remaining time.

- `resumeTimer()` — resume a paused timer.
  - Restart interval from preserved remaining time.

- `resetTimer()` — reset the timer to the default work session state.
  - Clear current interval, reset mode to work, set remaining time to 25 minutes, and update UI.

- `tick()` — run once per second to decrement the timer.
  - Decrease `remainingTime`, update the display, and detect completion.

- `handleTimerComplete()` — switch between work and break sessions.
  - Play sound, increment session counter if a work session finished, persist count, and start the next mode.

- `updateDisplay()` — refresh the numeric timer and mode label.
  - Render minutes/seconds and active state text.

- `updateProgressRing()` — update circular progress based on elapsed time.
  - Calculate percentage and adjust SVG/CSS progress styling.

- `updateControls()` — refresh button states and labels based on current app state.
  - Enable/disable start, pause, resume, reset controls correctly.

- `loadSessionCount()` — read completed session count from localStorage.
  - Return a numeric count or default to zero.

- `saveSessionCount(count)` — write the session count to localStorage.

- `playTransitionSound()` — play the sound when a mode changes.

**Build order**
1. Create `index.html` with the timer structure, buttons, progress ring placeholder, and session counter.
2. Add `style.css` to layout the app and define the circular progress visual.
3. Wire `app.js` with `initApp()` plus DOM selections and event listeners.
4. Implement timer state, `startTimer()`, `tick()`, and `updateDisplay()`.
5. Add pause/resume/reset behavior and `updateControls()`.
6. Implement `handleTimerComplete()`, sound playback, and session count persistence.
7. Test full flow: work session, break transition, pause/resume/reset, and page reload persistence.

**Verification**
1. Confirm the three files exist and load in the browser.
2. Verify the timer starts at 25:00, counts down, and switches to 5:00 break.
3. Confirm pause/resume/reset behavior works.
4. Check the circular progress changes with time.
5. Reload the page and verify completed sessions remain in localStorage.
