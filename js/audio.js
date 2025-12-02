// --- Tone.js/Audio Variables ---
let timerSynth = null;
let isAudioInitialized = false;

/**
 * Initializes the Tone.js audio context and synth.
 * Must be called after a user gesture (like clicking Start Timer).
 */
export function initAudio() {
    if (isAudioInitialized) return;
    try {
        // Initialize audio context
        Tone.start();

        // Simple synth for all beeps
        timerSynth = new Tone.Synth({
            oscillator: { type: "sine" },
            envelope: { attack: 0.005, decay: 0.1, sustain: 0, release: 0.1 }
        }).toDestination();

        isAudioInitialized = true;
        console.log("Audio Context initialized with Tone.js");
    } catch (e) {
        console.error("Failed to initialize Tone.js", e);
    }
}

/** Plays a high-pitched double beep for the start of the WORK interval. */
export function playWorkSound() {
    if (timerSynth) {
        timerSynth.triggerAttackRelease("G4", "8n");
        timerSynth.triggerAttackRelease("C5", "8n", Tone.now() + 0.15); // Slightly delayed second beep
    }
}

/** Plays a low-pitched single beep for the start of the REST interval. */
export function playRestSound() {
    if (timerSynth) {
        timerSynth.triggerAttackRelease("C3", "4n");
    }
}

/** Plays a quick beep for the 3-second warning countdown. */
export function playWarningBeep() {
    if (timerSynth) {
        timerSynth.triggerAttackRelease("E4", "16n");
    }
}

/** Plays a fanfare for the FINISHED state. */
export function playFinishSound() {
    if (timerSynth) {
        timerSynth.triggerAttackRelease("C4", "8n");
        timerSynth.triggerAttackRelease("E4", "8n", Tone.now() + 0.15);
        timerSynth.triggerAttackRelease("G4", "8n", Tone.now() + 0.3);
        timerSynth.triggerAttackRelease("C5", "4n", Tone.now() + 0.5);
    }
}
