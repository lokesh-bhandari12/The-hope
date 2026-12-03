
 // ========================================
 // THE HOPE — WELLNESS ACTIVITIES
 // Breathing Exercise
 // ========================================

const breathingCircle = document.getElementById("breathing-circle");
const breathingPhase = document.getElementById("breathing-phase");
const breathingCount = document.getElementById("breathing-count");
const breathingMessage = document.getElementById("breathing-message");

const breathingStart = document.getElementById("breathing-start");
const breathingReset = document.getElementById("breathing-reset");

const SESSION_DURATION = 60;
const BREATH_CYCLE = 8;
const INHALE_DURATION = 4;

let breathingTimer = null;
let remainingSeconds = SESSION_DURATION;
let breathingElapsed = 0;
let breathingRunning = false;
let sessionEndTime = null;

// Update the breathing display.

function updateBreathingDisplay() {
    breathingCount.textContent = remainingSeconds;

    if (remainingSeconds <= 0) {
        finishBreathing();
        return;
    }

    const phasePosition = breathingElapsed % BREATH_CYCLE;

    if (phasePosition < INHALE_DURATION) {
        breathingPhase.textContent = "Breathe in";
        breathingMessage.textContent =
            "Breathe in gently, only as comfortably as you can.";

        breathingCircle.classList.add("breathing-in");
        breathingCircle.classList.remove("breathing-out");
    } else {
        breathingPhase.textContent = "Breathe out";
        breathingMessage.textContent =
            "Let your breath out slowly, without forcing it.";

        breathingCircle.classList.add("breathing-out");
        breathingCircle.classList.remove("breathing-in");
    }
}

// Stop the timer and show the completion state.

function finishBreathing() {
    clearInterval(breathingTimer);
    breathingTimer = null;

    breathingRunning = false;
    remainingSeconds = 0;

    breathingCount.textContent = "0";
    breathingPhase.textContent = "Complete";
    breathingMessage.textContent =
        "Your minute is complete. Notice how you feel.";

    breathingCircle.classList.remove("breathing-in", "breathing-out");
    breathingStart.textContent = "Start again";
}

// Update the timer using the actual elapsed time.

function tickBreathing() {
    if (!breathingRunning || sessionEndTime === null) return;

    const now = Date.now();
    const elapsed = Math.floor((SESSION_DURATION * 1000 -
        (sessionEndTime - now)) / 1000);

    remainingSeconds = Math.max(
        0,
        Math.ceil((sessionEndTime - now) / 1000)
    );

    breathingElapsed = Math.max(0, elapsed);

    if (remainingSeconds <= 0) {
        finishBreathing();
        return;
    }

    updateBreathingDisplay();
}

// Start or pause the breathing session.

breathingStart.addEventListener("click", function () {
    if (breathingRunning) {
        clearInterval(breathingTimer);
        breathingTimer = null;

        breathingRunning = false;
        sessionEndTime = null;

        breathingStart.textContent = "Resume";
        breathingPhase.textContent = "Paused";
        breathingMessage.textContent =
            "Take your time. Resume whenever you're ready.";

        breathingCircle.classList.remove("breathing-in", "breathing-out");
        return;
    }

    if (remainingSeconds <= 0) {
        remainingSeconds = SESSION_DURATION;
        breathingElapsed = 0;
    }

    breathingRunning = true;
    sessionEndTime = Date.now() + remainingSeconds * 1000;

    breathingStart.textContent = "Pause";

    tickBreathing();

    breathingTimer = setInterval(tickBreathing, 250);
});

// Reset the breathing session.

breathingReset.addEventListener("click", function () {
    clearInterval(breathingTimer);
    breathingTimer = null;

    breathingRunning = false;
    sessionEndTime = null;

    remainingSeconds = SESSION_DURATION;
    breathingElapsed = 0;

    breathingPhase.textContent = "Ready?";
    breathingCount.textContent = String(SESSION_DURATION);
    breathingMessage.textContent =
        "Find a comfortable position.";

    breathingStart.textContent = "Start breathing";

    breathingCircle.classList.remove("breathing-in", "breathing-out");
});
