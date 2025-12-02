import { initFirebase } from './firebase.js';
import { generateWorkout, updateSingleSet, updateExerciseName, selectWorkoutType, updateExerciseWeight } from './workout.js';
import { selectProtocol, startStopTimer } from './timer.js';
import { generateWorkoutReport, copyToClipboard } from './report.js';

// Expose functions to window for HTML onclick attributes
window.selectProtocol = selectProtocol;
window.startStopTimer = startStopTimer;
window.generateWorkout = generateWorkout;
window.generateWorkoutReport = generateWorkoutReport;
window.copyToClipboard = copyToClipboard;
window.updateSingleSet = updateSingleSet;
window.updateExerciseName = updateExerciseName;
window.selectWorkoutType = selectWorkoutType;
window.updateExerciseWeight = updateExerciseWeight;

// Initialize on load
window.onload = async function () {
    await initFirebase();
    // Default to Strength
    selectWorkoutType('Strength');
};
