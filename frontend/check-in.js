
const checkinForm = document.getElementById("checkin-form");
const resultsSection = document.getElementById("results");
const editButton = document.getElementById("edit-checkin");

const submitButton = document.getElementById("submit-button");
const formError = document.getElementById("form-error");

const wellnessScore = document.getElementById("wellness-score");
const rawScore = document.getElementById("raw-score");
const scoreProgress = document.getElementById("score-progress");
const scoreTitle = document.getElementById("score-title");
const scoreDescription = document.getElementById("score-description");

// FastAPI endpoint
const API_URL = "http://127.0.0.1:8000/api/assessments/who5";


// Read one selected answer from a question
function getAnswer(questionName) {
    const selected = checkinForm.querySelector(
        `input[name="${questionName}"]:checked`
    );

    return selected ? Number(selected.value) : null;
}


// Display an error safely
function showError(message) {
    formError.textContent = message;
    formError.classList.remove("hidden");
}


// Hide any previous error
function clearError() {
    formError.textContent = "";
    formError.classList.add("hidden");
}


// Display the result returned by FastAPI
function displayWellnessResult(result) {
    const score = result.percentage_score;

    wellnessScore.textContent = score;
    rawScore.textContent = `Raw score: ${result.raw_score} / 25`;

    scoreProgress.style.width = "0%";

    if (result.needs_follow_up) {
        scoreTitle.textContent = "Consider giving your well-being attention";
    } else {
        scoreTitle.textContent = "Thank you for checking in 🌿";
    }

    scoreDescription.textContent = result.message;

    resultsSection.classList.remove("hidden");

    // Animate the progress bar
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            scoreProgress.style.width = `${score}%`;
        });
    });

    resultsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// Submit answers to FastAPI
checkinForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    clearError();

    // Collect exactly five answers in question order
    const answers = [
        getAnswer("q1"),
        getAnswer("q2"),
        getAnswer("q3"),
        getAnswer("q4"),
        getAnswer("q5")
    ];

    // Frontend validation for a helpful user experience.
    // FastAPI also validates the submitted data.
    if (answers.some(answer => answer === null)) {
        checkinForm.reportValidity();
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Calculating your result...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                answers: answers
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.detail || "The assessment could not be processed."
            );
        }

        displayWellnessResult(result);

    } catch (error) {
        console.error("WHO-5 assessment error:", error);

        showError(
            "We couldn't connect to the assessment service. " +
            "Please make sure the FastAPI backend is running, " +
            "then try again. Your answers have not been saved."
        );

    } finally {
        submitButton.disabled = false;
        submitButton.innerHTML =
            'Calculate my well-being score <span>↗</span>';
    }
});


// Allow users to return to their answers
editButton.addEventListener("click", function () {
    checkinForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});


// Hide old results when an answer changes
checkinForm.addEventListener("change", function () {
    resultsSection.classList.add("hidden");
    clearError();
});
