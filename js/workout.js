import { workoutTemplates, getIconPath } from './data.js';
import { getRandomExercise } from './utils.js';
import { renderTimerControls } from './timer.js';

export let currentWorkout = {};
export let currentWorkoutType = 'Strength'; // Default

/**
 * Selects a workout type and updates the UI.
 */
export function selectWorkoutType(type) {
    currentWorkoutType = type;
    // Highlight the selected tab
    document.querySelectorAll('.flex > button').forEach(btn => {
        btn.classList.remove('tab-active', 'text-red-500', 'border-red-900/50', 'hover:bg-neutral-800');
        btn.classList.add('bg-neutral-900', 'hover:bg-neutral-800');
    });

    const selectedBtn = document.getElementById(`tab-${type}`);
    if (selectedBtn) {
        selectedBtn.classList.add('tab-active', 'text-red-500', 'border-red-900/50', 'hover:bg-neutral-800');
        selectedBtn.classList.remove('bg-neutral-900', 'hover:bg-neutral-800');
    }

    // 1. Render new timer controls
    renderTimerControls();

    // 2. Generate a workout immediately
    generateWorkout();

    // 3. Toggle Report Button visibility
    const reportBtn = document.getElementById('report-btn');
    if (type === 'Mobility') {
        reportBtn.classList.add('hidden');
    } else {
        reportBtn.classList.remove('hidden');
    }
}

/**
 * Renders the single set input row for an exercise based on the current modality.
 */
function renderSingleSetHtml(category, set) {
    const template = workoutTemplates[currentWorkoutType];

    // For Mobility, we don't need inputs, just the timer
    if (currentWorkoutType === 'Mobility') {
        return '<div class="text-sm text-gray-500 italic text-center p-2">Follow the timer flow</div>';
    }

    const labels = template.inputLabels;

    // For Mobility, enforce a max of 5 for quality
    const input2Max = currentWorkoutType === 'Mobility' ? ' max="5" min="1"' : ' min="0"';

    let extraHtml = '';

    // Add Weight Selector for Endurance
    if (currentWorkoutType === 'Endurance' && template.weights) {
        const weightOptions = template.weights.map(w =>
            `<option value="${w}" ${set.weight === w ? 'selected' : ''}>${w} kg</option>`
        ).join('');

        extraHtml = `
            <div class="mb-4 w-full">
                <label class="text-xs font-semibold text-gray-400 block mb-1">Weight Option</label>
                <select 
                    onchange="window.updateExerciseWeight('${category}', this.value)"
                    class="w-full text-lg font-semibold text-red-500 bg-black border border-red-900/50 rounded-lg p-2 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors cursor-pointer"
                >
                    <option value="">-- Select Weight --</option>
                    ${weightOptions}
                </select>
            </div>
        `;
    }

    return `
        ${extraHtml}
        <div class="flex justify-between items-center text-sm text-gray-300 bg-neutral-800 p-2 rounded-lg">
            <input 
                type="number" 
                min="0" 
                value="${set.input1}" 
                placeholder="${labels.input1}" 
                class="set-input" 
                oninput="window.updateSingleSet('${category}', 'input1', this.value)"
            >
            <span class="text-gray-400 font-bold text-lg">x</span>
            <input 
                type="number" 
                value="${set.input2}" 
                placeholder="${labels.input2}"
                class="set-input" 
                oninput="window.updateSingleSet('${category}', 'input2', this.value)"
                ${input2Max}
            >
        </div>
    `;
}

/** Updates the weight for Endurance. */
export function updateExerciseWeight(category, weight) {
    const setIndex = 0;
    if (currentWorkout[category] && currentWorkout[category].sets && currentWorkout[category].sets[setIndex]) {
        currentWorkout[category].sets[setIndex].weight = weight;
    }
    checkReportButtonStatus();
}

/** Updates the tracked values for the single set. */
export function updateSingleSet(category, field, value) {
    const setIndex = 0;
    if (currentWorkout[category] && currentWorkout[category].sets && currentWorkout[category].sets[setIndex]) {
        currentWorkout[category].sets[setIndex][field] = value;
    }
    checkReportButtonStatus();
}

/** Updates the exercise name when the user changes the dropdown. */
export function updateExerciseName(category, newName) {
    if (currentWorkout[category]) {
        currentWorkout[category].name = newName;
    }
}

/** Checks if any logged exercise has non-zero input and updates the report button state. */
function checkReportButtonStatus() {
    const reportBtn = document.getElementById('report-btn');
    const hasData = Object.values(currentWorkout).some(exercise => {
        const set = exercise.sets[0];
        const input1 = parseFloat(set.input1) || 0;
        const input2 = parseFloat(set.input2) || 0;
        const hasWeight = currentWorkoutType === 'Endurance' && set.weight;

        return set && (input1 > 0 || input2 > 0 || hasWeight);
    });
    reportBtn.disabled = !hasData;
}

// --- Main Logic: Generate and Render Workout ---
export function generateWorkout() {
    const template = workoutTemplates[currentWorkoutType];
    const categories = template.categories;
    const categoryExercises = template.exercises;
    let htmlContent = '';
    // Reset currentWorkout
    for (const key in currentWorkout) delete currentWorkout[key];

    document.getElementById('report-area').classList.add('hidden');
    document.getElementById('report-result').classList.add('hidden');
    document.getElementById('report-btn').disabled = true;

    // For Mobility, we only need the timer, no exercise grid
    if (currentWorkoutType === 'Mobility') {
        document.getElementById('workout-grid').innerHTML = '';
        return;
    }

    categories.forEach(category => {
        const availableExercises = categoryExercises[category];
        const selectedExercise = getRandomExercise(availableExercises);
        const iconPath = getIconPath(category);

        // Initialize input values
        const singleSet = { input1: '', input2: '', weight: template.weights ? template.weights[0] : '' };
        currentWorkout[category] = {
            name: selectedExercise,
            sets: [singleSet]
        };

        // Create options HTML for the dropdown (only visible if more than 1 option)
        const isFixedExercise = availableExercises.length === 1;
        let exerciseDisplayHtml;
        if (isFixedExercise) {
            exerciseDisplayHtml = `<p class="text-2xl font-extrabold text-red-400 min-h-[30px] flex items-center">${selectedExercise}</p>`;
        } else {
            const optionsHtml = availableExercises.map(ex =>
                `<option value="${ex}" ${ex === selectedExercise ? 'selected' : ''}>${ex}</option>`
            ).join('');
            exerciseDisplayHtml = `
                <select 
                    id="exercise-select-${category}"
                    onchange="window.updateExerciseName('${category}', this.value)"
                    class="w-full text-xl md:text-2xl font-extrabold text-red-400 bg-black border border-red-900/50 rounded-lg p-2 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors cursor-pointer"
                >
                    ${optionsHtml}
                </select>
            `;
        }

        // Add protocol note for Power
        let protocolNote = '';
        if (currentWorkoutType === 'Power') {
            protocolNote = `
                <p class="text-sm text-red-400 mb-2 font-mono">
                    Target Effort: ${template.powerProtocols[0].exercise} (Set ${template.powerProtocols[0].totalSets} Protocol)
                </p>
            `;
        }


        htmlContent += `
            <div class="
                bg-black p-6 rounded-2xl shadow-xl transition-transform duration-200 hover:shadow-red-500/20
                border border-red-900/30 flex flex-col justify-between
            ">
                <!-- Card Header (Category) -->
                <div class="flex items-center mb-4">
                    <div class="p-3 bg-red-700 rounded-full mr-4">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white">
                            <path d="${iconPath}" />
                        </svg>
                    </div>
                    <h2 class="text-2xl font-bold text-gray-200">${category}</h2>
                </div>

                <!-- Exercise Selector -->
                <div class="min-h-[30px] flex items-center mb-4">
                    ${exerciseDisplayHtml}
                </div>
                
                ${protocolNote}

                <!-- Single Set Tracker -->
                <div id="sets-container-${category}" class="pb-3 border-t border-red-900/30 pt-3">
                    ${renderSingleSetHtml(category, singleSet)}
                </div>
            </div>
        `;
    });

    document.getElementById('workout-grid').innerHTML = htmlContent;
    checkReportButtonStatus();
}
