import { fetchWithBackoff } from './utils.js';
import { currentWorkout, currentWorkoutType } from './workout.js';
import { workoutTemplates } from './data.js';

const apiKey = ""; // Leave as empty string for the Canvas environment

const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;


/**
 * Generates a copy-paste summary of the completed workout using the Gemini API.
 */
export async function generateWorkoutReport() {
    const reportBtn = document.getElementById('report-btn');
    const spinner = document.getElementById('loading-spinner');
    const reportArea = document.getElementById('report-area');
    const resultDiv = document.getElementById('report-result');
    const reportTextEl = document.getElementById('report-text');

    reportArea.classList.remove('hidden');

    // 1. Compile logged data into a clear string
    const labels = workoutTemplates[currentWorkoutType].inputLabels;
    let loggedDataString = `Completed ${currentWorkoutType} Workout. Modality Inputs: ${labels.input1} and ${labels.input2}.\n`;
    let foundData = false;

    Object.keys(currentWorkout).forEach(category => {
        const exercise = currentWorkout[category];
        const singleSet = exercise.sets[0];

        const input1 = singleSet.input1;
        const input2 = singleSet.input2;
        const weight = singleSet.weight;

        if (input1 || input2 || (currentWorkoutType === 'Endurance' && weight)) {
            foundData = true;
            let setsString = '';
            if (currentWorkoutType === 'Endurance') {
                setsString = `Weight: ${weight ? weight + 'kg' : 'N/A'}, Time: ${input1 || 0} min, Reps: ${input2 || 0}`;
            } else if (currentWorkoutType === 'Power') {
                setsString = `Reps: ${input1 || 0}, Stopped on Set: ${input2 || 0}`;
            } else if (currentWorkoutType === 'Mobility') {
                setsString = `Time per side: ${input1 || 0}s, Quality: ${input2 || 0}/5`;
            } else {
                setsString = `${labels.input1}: ${input1 || 0} x ${labels.input2}: ${input2 || 0}`;
            }

            loggedDataString += `${exercise.name} (${category}): ${setsString}.\n`;
        }
    });

    if (!foundData) {
        reportTextEl.textContent = "Please log at least one exercise with inputs before generating a report.";
        resultDiv.classList.remove('hidden');
        return;
    }

    // 2. Prepare UI for loading
    reportBtn.disabled = true;
    reportBtn.innerHTML = 'Generating Report...';
    spinner.classList.remove('hidden');
    resultDiv.classList.add('hidden');
    reportTextEl.textContent = '';
    document.getElementById('copy-message').classList.add('hidden');

    const systemPrompt = `You are a concise workout logger. Your task is to take the raw workout data provided and condense it into a single, clean paragraph, formatted for easy copy-pasting into a personal fitness log. The current modality is ${currentWorkoutType}. Do not use bullet points or line breaks. The format should be: [Exercise Name] [All logged metrics]; [Exercise Name] [All logged metrics]. Only output the final paragraph, no pre-amble or extra text.`;
    const userQuery = `Condense the following single-set workout data into a single paragraph summary: \n\n${loggedDataString}`;



    const payload = {
        contents: [{ parts: [{ text: userQuery }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
    };

    try {
        const response = await fetchWithBackoff(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
        const result = await response.json();
        const text = result.candidates?.[0]?.content?.parts?.[0]?.text;

        if (text) {
            reportTextEl.textContent = text.trim();
            resultDiv.classList.remove('hidden');
        } else {
            reportTextEl.textContent = `Error: Could not retrieve report. (Raw data: ${loggedDataString.replace(/\n/g, ' | ')})`;
            resultDiv.classList.remove('hidden');
        }

    } catch (error) {
        console.error("Gemini API call failed:", error);
        reportTextEl.textContent = `An unexpected error occurred: ${error.message}. (Raw data: ${loggedDataString.replace(/\n/g, ' | ')})`;
        resultDiv.classList.remove('hidden');
    } finally {
        reportBtn.disabled = false;
        reportBtn.innerHTML = '📄 Generate Copy-Paste Report';
        spinner.classList.add('hidden');
        // checkReportButtonStatus(); // Not exported, but button is re-enabled anyway.
    }
}

// --- Clipboard Function ---
export function copyToClipboard() {
    const textToCopy = document.getElementById('report-text').textContent;

    const textArea = document.createElement("textarea");
    textArea.value = textToCopy;
    document.body.appendChild(textArea);
    textArea.select();

    try {
        document.execCommand('copy');
        const copyMessage = document.getElementById('copy-message');
        copyMessage.classList.remove('hidden');
        setTimeout(() => copyMessage.classList.add('hidden'), 2000);
    } catch (err) {
        console.error('Copy failed:', err);
    }
    document.body.removeChild(textArea);
}
