import { initAudio, playWorkSound, playRestSound, playWarningBeep, playFinishSound } from './audio.js';
import { currentWorkoutType } from './workout.js';
import { workoutTemplates } from './data.js';

// --- Timer Variables ---
let timerInterval = null;
let isTimerRunning = false;
let currentSet = 0;
let maxSets = 5; // Dynamic max sets
let currentState = 'IDLE';
let timeRemaining = 0;
let workDuration = 0;
let restDuration = 0;
const prepDuration = 15; // Reduced prep for quicker starts

/** Formats seconds into MM:SS string. */
function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** Updates the visual display elements of the timer. */
export function updateTimerDisplay() {
    const timeDisplay = document.getElementById('time-display');
    const stateDisplay = document.getElementById('state-display');
    const setDisplay = document.getElementById('set-display');
    const card = document.getElementById('timer-display-card');
    const controlBtn = document.getElementById('timer-control-btn');

    if (!timeDisplay || !stateDisplay || !setDisplay || !card || !controlBtn) return;


    timeDisplay.textContent = formatTime(timeRemaining);

    let totalSetText = '';
    if (currentWorkoutType === 'Mobility') {
        totalSetText = `Segment: ${currentState === 'WORK' ? 'LOWER BODY' : currentState === 'REST' ? 'UPPER BODY' : 'FLOW'}`;
    } else if (currentWorkoutType === 'Endurance' && currentState !== 'IDLE') {
        totalSetText = `Total Time Target: ${formatTime(workDuration)}`;
    } else {
        totalSetText = `Set: ${currentSet} / ${maxSets}`;
    }
    setDisplay.textContent = totalSetText;

    // Update state text and color
    let stateText = '';
    let colorClass = 'text-red-500';

    card.className = 'p-6 rounded-xl text-center transition-all duration-500 shadow-inner';

    switch (currentState) {
        case 'IDLE':
            stateText = 'Select Protocol to Start';
            colorClass = 'text-gray-400';
            card.classList.add('bg-neutral-900');
            controlBtn.textContent = 'Start Timer';
            break;
        case 'PREP':
            stateText = 'GET READY (Prep)';
            colorClass = 'text-red-400';
            card.classList.add('bg-red-900/20');
            controlBtn.textContent = 'Pause Timer';
            break;
        case 'WORK':
            if (currentWorkoutType === 'Mobility') {
                stateText = 'LOWER BODY FLOW';
                colorClass = 'text-red-500';
                card.classList.add('bg-red-900/30');
            } else if (currentWorkoutType === 'Endurance') {
                stateText = 'TIME UNDER TENSION';
                colorClass = 'text-red-500';
                card.classList.add('bg-red-900/30');
            } else {
                stateText = 'WORK (Set ' + currentSet + ')';
                colorClass = 'text-red-500';
                card.classList.add('bg-red-900/30');
            }
            controlBtn.textContent = 'Pause Timer';
            break;
        case 'REST':
            if (currentWorkoutType === 'Mobility') {
                stateText = 'UPPER BODY FLOW';
                colorClass = 'text-gray-400';
                card.classList.add('bg-neutral-800');
            } else {
                stateText = 'REST';
                colorClass = 'text-gray-400';
                card.classList.add('bg-neutral-800');
            }
            controlBtn.textContent = 'Pause Timer';
            break;
        case 'FINISHED':
            stateText = 'WORKOUT COMPLETE!';
            colorClass = 'text-red-500';
            card.classList.add('bg-red-900/50');
            controlBtn.textContent = 'Start Over';
            break;
    }
    stateDisplay.textContent = stateText;
    timeDisplay.className = `text-7xl md:text-8xl font-extrabold mb-2 ${colorClass}`;
}

/** Main countdown logic, called every second. */
function countdown() {
    if (timeRemaining > 0) {
        timeRemaining--;

        if (timeRemaining > 0 && timeRemaining <= 3) {
            playWarningBeep();
        }

        updateTimerDisplay();
        return;
    }

    // Time is zero, transition state
    switch (currentState) {
        case 'PREP':
            // Transition: PREP -> WORK (Set 1 or Segment 1)
            currentSet = 1;
            currentState = 'WORK';
            timeRemaining = workDuration;
            playWorkSound();
            break;
        case 'WORK':
            if (currentWorkoutType === 'Endurance') {
                // Total time countdown reached zero
                clearInterval(timerInterval);
                isTimerRunning = false;
                currentState = 'FINISHED';
                playFinishSound();
            } else if (currentWorkoutType === 'Mobility') {
                // Transition: LOWER BODY (WORK) -> UPPER BODY (REST)
                currentState = 'REST';
                timeRemaining = restDuration; // This is the upper body time (600s)
                playRestSound();
            } else if (currentSet < maxSets) {
                // Strength/Power Interval: WORK -> REST
                currentState = 'REST';
                timeRemaining = restDuration;
                playRestSound();
            } else {
                // Strength/Power: WORK (Last Set) -> FINISHED
                clearInterval(timerInterval);
                isTimerRunning = false;
                currentState = 'FINISHED';
                timeRemaining = 0;
                playFinishSound();
            }
            break;
        case 'REST':
            if (currentWorkoutType === 'Mobility') {
                // Transition: UPPER BODY (REST) -> FINISHED
                clearInterval(timerInterval);
                isTimerRunning = false;
                currentState = 'FINISHED';
                timeRemaining = 0;
                playFinishSound();
            } else if (currentSet < maxSets) {
                // Strength/Power Interval: REST -> WORK
                currentSet++;
                currentState = 'WORK';
                timeRemaining = workDuration;
                playWorkSound();
            }
            break;
    }
    updateTimerDisplay();
}

/** Selects a workout protocol and resets the timer state. */
export function selectProtocol(newWorkDuration, newRestDuration, newMaxSets = 5) {
    // Stop any running timer first
    if (isTimerRunning) {
        clearInterval(timerInterval);
        isTimerRunning = false;
    }

    // Reset state
    workDuration = newWorkDuration;
    restDuration = newRestDuration;
    maxSets = newMaxSets;
    currentSet = 0;
    currentState = 'IDLE';
    timeRemaining = newWorkDuration;

    // Update button styles to show selection
    document.querySelectorAll('#workout-timer-container button').forEach(btn => {
        btn.classList.remove('bg-red-700', 'ring-2', 'ring-red-500');
    });

    const selectedBtnId = (currentWorkoutType === 'Strength' || currentWorkoutType === 'Power')
        ? `protocol-${maxSets}`
        : `protocol-${newWorkDuration}`;

    const selectedBtn = document.getElementById(selectedBtnId);
    if (selectedBtn) {
        selectedBtn.classList.add('bg-red-700', 'ring-2', 'ring-red-500');
    }


    // Enable control button and update display
    document.getElementById('timer-control-btn').disabled = false;
    document.getElementById('time-display').textContent = formatTime(workDuration);
    document.getElementById('set-display').textContent = (currentWorkoutType === 'Endurance' || currentWorkoutType === 'Mobility')
        ? `Total Duration: ${formatTime(workDuration + restDuration)}`
        : `Set: 0 / ${maxSets} (Ready)`;

    document.getElementById('state-display').textContent = currentWorkoutType === 'Endurance'
        ? `Ready: ${formatTime(workDuration)} Countdown`
        : currentWorkoutType === 'Mobility'
            ? `Ready: 10M Lower / 10M Upper`
            : `Ready: ${formatTime(workDuration)} Work / ${formatTime(restDuration)} Rest`;

    document.getElementById('timer-control-btn').textContent = 'Start Timer';
}

/** Starts, pauses, or restarts the timer. */
export function startStopTimer() {
    if (currentState === 'FINISHED') {
        // Restart logic
        if (currentWorkoutType === 'Mobility') {
            selectProtocol(600, 600, 2); // Mobility fixed protocol
        } else if (currentWorkoutType === 'Endurance') {
            selectProtocol(workDuration, 0, 1); // Endurance fixed protocol (uses last duration)
        } else {
            selectProtocol(workDuration, restDuration, maxSets); // Re-selects the last protocol
        }
        return;
    }

    if (isTimerRunning) {
        // Pause timer
        clearInterval(timerInterval);
        isTimerRunning = false;
        const controlBtn = document.getElementById('timer-control-btn');
        if (controlBtn) controlBtn.textContent = 'Resume Timer';
        document.getElementById('state-display').textContent += ' (PAUSED)';
    } else {
        // Start or Resume timer
        if (currentState === 'IDLE') {
            // Initial start -> go to PREP phase
            currentState = 'PREP';
            timeRemaining = prepDuration;
        }

        // Initialize Audio Context on first user click (if not already)
        initAudio();

        timerInterval = setInterval(countdown, 1000);
        isTimerRunning = true;
        const controlBtn = document.getElementById('timer-control-btn');
        if (controlBtn) controlBtn.textContent = 'Stop Timer'; // Changed to STOP for more clarity when running
        updateTimerDisplay(); // Update immediately to show new state/time
    }
}

// --- Timer UI Renderer ---
export function renderTimerControls() {
    const container = document.getElementById('workout-timer-container');
    const template = workoutTemplates[currentWorkoutType];
    let html = `<h2 class="text-2xl font-bold text-gray-300 mb-4 text-center">${template.timerProtocol.name}</h2>`;

    // Protocol Selection Buttons
    html += '<div class="flex justify-center flex-wrap gap-4 mb-6">';

    if (currentWorkoutType === 'Strength') {
        html += `
            <button onclick="window.selectProtocol(300, 60, 5)" id="protocol-5"
                    class="control-button text-sm font-semibold text-white bg-neutral-800 hover:bg-neutral-700 border border-red-900/30 hover:border-red-500 transition-colors duration-200">
                5 Sets (5:00 ON / 1:00 OFF)
            </button>
            <button onclick="window.selectProtocol(180, 60, 5)" id="protocol-5"
                    class="control-button text-sm font-semibold text-white bg-neutral-800 hover:bg-neutral-700 border border-red-900/30 hover:border-red-500 transition-colors duration-200">
                5 Sets (3:00 ON / 1:00 OFF)
            </button>
        `;
    } else if (currentWorkoutType === 'Endurance') {
        template.timerProtocol.durations.forEach(min => {
            const sec = min * 60;
            html += `
                <button onclick="window.selectProtocol(${sec}, 0, 1)" id="protocol-${sec}"
                        class="control-button text-sm font-semibold text-white bg-neutral-800 hover:bg-neutral-700 border border-red-900/30 hover:border-red-500 transition-colors duration-200">
                    ${min} Minutes Total
                </button>
            `;
        });
    } else if (currentWorkoutType === 'Power') {
        template.powerProtocols.forEach(p => {
            const setTime = p.work + p.rest;
            html += `
                <button onclick="window.selectProtocol(${p.work}, ${p.rest}, ${p.totalSets})" id="protocol-${p.totalSets}"
                        class="control-button text-sm font-semibold text-white bg-neutral-800 hover:bg-neutral-700 border border-red-900/30 hover:border-red-500 transition-colors duration-200">
                    ${p.totalSets} Sets (${p.work}s ON / ${p.rest}s OFF)
                </button>
            `;
        });
    } else if (currentWorkoutType === 'Mobility') {
        const totalTime = (template.timerProtocol.lowerTime + template.timerProtocol.upperTime) / 60;
        html += `
            <button onclick="window.selectProtocol(${template.timerProtocol.lowerTime}, ${template.timerProtocol.upperTime}, 2)" id="protocol-${template.timerProtocol.lowerTime + template.timerProtocol.upperTime}"
                    class="control-button text-sm font-semibold text-white bg-neutral-800 hover:bg-neutral-700 border border-red-900/30 hover:border-red-500 transition-colors duration-200">
                ${totalTime} Minutes Fixed Flow
            </button>
        `;
    }

    html += '</div>';

    // Timer Display
    html += `
        <div id="timer-display-card" class="p-6 rounded-xl text-center transition-all duration-500 bg-neutral-900 shadow-inner">
            <p id="state-display" class="text-2xl font-semibold text-gray-400 mb-2">
                Select a Protocol to Start
            </p>
            <p id="time-display" class="text-7xl md:text-8xl font-extrabold text-red-500 mb-2">
                --:--
            </p>
            <p id="set-display" class="text-xl font-medium text-gray-500">
                Set: 0 / ${maxSets}
            </p>
        </div>
        
        <!-- Control Button -->
        <div class="mt-6 flex justify-center">
            <button onclick="startStopTimer()" id="timer-control-btn" disabled
                    class="control-button bg-red-800 text-white hover:bg-red-700">
                Start Timer
            </button>
        </div>
    `;
    container.innerHTML = html;
}
