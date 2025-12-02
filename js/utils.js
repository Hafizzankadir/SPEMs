// --- Utility: Exponential Backoff for API Calls ---
export async function fetchWithBackoff(url, options, maxRetries = 5) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            const response = await fetch(url, options);
            if (response.ok) {
                return response;
            }
            if (i === maxRetries - 1) throw new Error(`Fetch failed after ${maxRetries} attempts with status ${response.status}.`);
        } catch (error) {
            if (i === maxRetries - 1) {
                throw error;
            }
        }
        const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
    }
}

// --- Utility Function: Get a random element from an array ---
export function getRandomExercise(array) {
    const randomIndex = Math.floor(Math.random() * array.length);
    return array[randomIndex];
}
