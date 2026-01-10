// --- Core Data: The Exercise Catalog & Templates ---
export const workoutTemplates = {
    Strength: {
        categories: ['Squat', 'Hinge', 'Push', 'Pull', 'Core'],
        inputLabels: { input1: 'Weight (kg)', input2: 'Reps' },
        exercises: {
            Squat: ['SB Goblet Squat', 'SB Shoulder Squat', 'SB Goblet Lunge', 'SB Shoulder Lunge', 'KB Goblet Squat', 'KB Shoulder Squat', 'KB Goblet Lunge', 'KB Shoulder Lunge', 'KB Split Squat', 'KB Step Up'],
            Hinge: ['SB Clean', 'SB Hip Thrust', 'SB Hip Bridge', 'KB Single Swing', 'KB Double Swing', 'SB DL', 'KB Double DL', 'KB Single DL', 'Sumo Hinge', 'SB Single DL', 'KB Kneeling Squat'],
            Push: ['SB Floor Press', 'SB Incline Press', 'SB OHP', 'KB OHP', 'Ring Push Up', 'Ring Dip', 'One Arm Push Up'],
            Pull: ['SB Row', 'KB Row', 'Pull Up', 'Chin Up', 'Ring Row'],
            Core: ['KB Get Up', 'SB Get Up', 'KB WindMill', 'KB Marches', 'Roll Over', 'SB Carry', 'KB Carry', 'KB Roll Over']
        },
        timerProtocol: { name: 'Generic Intervals (5 Sets)', work: [300, 180], rest: [60, 60] }
    },
    Endurance: {
        categories: ['Complex'],
        inputLabels: { input1: 'Total Time (min)', input2: 'Reps Achieved' },
        exercises: {
            Complex: ['Iron Cardio: Clean + Press + Squat + Snatch'],
        },
        weights: [20, 32], // Specific weights for selector
        timerProtocol: { name: 'Total Time Flow', durations: [10, 20, 30] }
    },
    Power: {
        categories: ['Power'],
        inputLabels: { input1: 'Reps Achieved', input2: 'Set Stopped On' },
        exercises: {
            'Power': ['Viking Conditioning: Snatch'],
        },
        powerProtocols: [
            { id: '80SET', totalSets: 80, work: 15, rest: 15, exercise: '7 Snatch @ 20kg' },
            { id: '35SET', totalSets: 35, work: 32, rest: 32, exercise: '17 Snatch @ 20kg' }
        ],
        timerProtocol: { name: 'Viking Conditioning Intervals' }
    },
    Mobility: {
        categories: ['Lower Body', 'Upper Body'],
        inputLabels: { input1: 'Time (s) per side', input2: 'Quality (1-5)' },
        exercises: {
            'Lower Body': ['Pigeon Pose (Active)', '90/90 Internal Rotation', 'Adductor Rockback'],
            'Upper Body': ['Thoracic Rotation (Side Lying)', 'Arm Circles (Internal/External)', 'Wall Slides']
        },
        timerProtocol: { name: '20 Min Flow', lowerTime: 600, upperTime: 600 } // 10 minutes each
    }
};

// --- Utility Function: Get icon SVG based on category ---
export function getIconPath(category) {
    switch (category) {
        case 'Squat': return 'M3 14H6V21H18V14H21M13 3H11V6H13M12 21V16M8 12V14H16V12';
        case 'Hinge': return 'M5 19V17H19V19M12 3V17M17 17H7V15H17';
        case 'Push': return 'M21 8V16M3 8V16M16 12H8M16 8H8V16H16Z';
        case 'Pull': return 'M4 6H20M12 6V18M15 15L12 18L9 15';
        case 'Core': return 'M12 2C6.477 2 2 6.477 2 12C2 17.523 6.477 22 12 22C17.523 22 22 17.523 22 12C22 6.477 17.523 2 12 2ZM12 4V20M12 4C14.21 4 16 5.79 16 8V16C16 18.21 14.21 20 12 20';
        case 'Complex': return 'M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18a8 8 0 110-16 8 8 0 010 16zm1-13h-2v4H9l3 4 3-4h-2V7z'; // Kettlebell icon
        case 'Power': return 'M15 3C10.0294 3 6 7.02944 6 12C6 16.9706 10.0294 21 15 21M9 12C9 9.23858 11.2386 7 14 7V17C11.2386 17 9 14.7614 9 12Z'; // Heavy Lift/Snatch
        case 'Lower Body': return 'M12 12L12 16M12 16L9 19M12 16L15 19'; // Hip joint
        case 'Upper Body': return 'M12 12L16 8M12 12L8 8M12 12V4M12 12H20M12 12H4'; // Shoulder mobility
        default: return 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14l-4-4 4-4 4 4-4 4z'; // Default
    }
}
