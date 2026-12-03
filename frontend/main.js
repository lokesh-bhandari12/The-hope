// ===========================
// THE HOPE — JAVASCRIPT
// ===========================


// MOBILE NAVIGATION


const menuButton = document.getElementById("menu-toggle");
const mobileMenu = document.getElementById("nav-menu");

if (menuButton && mobileMenu) {
  menuButton.addEventListener("click", () => {
    const isOpen =
      menuButton.getAttribute("aria-expanded") === "true";

    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute(
      "aria-label",
      isOpen ? "Open menu" : "Close menu"
    );

    mobileMenu.classList.toggle("hidden", isOpen);
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.add("hidden");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open menu");
    });
  });
}



// CURRENT YEAR IN FOOTER

const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


// SCROLL REVEAL ANIMATION

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12
    }
  );

  revealElements.forEach((element) => {
    observer.observe(element);
  });
} else {
  revealElements.forEach((element) => {
    element.classList.add("is-visible");
  });
}


// MOOD CHECK-IN
// This demo does not save or send mood selections.

const moodMessages = {
  Calm:
    "Let yourself enjoy this moment. You don't need to turn calm into a task.",

  Okay:
    "Okay is a place to be, too. Take today one small step at a time.",

  Tired:
    "You deserve rest without having to earn it. Is there one thing you can make gentler today?",

  Overwhelmed:
    "You don't have to solve everything right now. Try choosing just the next small thing."
};

const moodButtons = document.querySelectorAll(".mood-option");
const moodResponse = document.getElementById("moodResponse");

moodButtons.forEach((button) => {
  button.addEventListener("click", () => {
    moodButtons.forEach((item) => {
      item.setAttribute("aria-pressed", "false");
    });

    button.setAttribute("aria-pressed", "true");

    const selectedMood = button.dataset.mood;

    moodResponse.textContent = moodMessages[selectedMood];

    moodResponse.classList.remove("response-pop");

    // Restart the response animation.
    void moodResponse.offsetWidth;

    moodResponse.classList.add("response-pop");
  });
});


// WELLNESS ACTIVITY POPUPS

const activityContent = {
  breathe: {
    title: "Let your breath slow down.",
    description:
      "Relax your jaw and lower your shoulders if that feels comfortable. Breathe in gently, then let your breath out slowly. There is no need to force a deep breath. Repeat at your own pace.",
    showBreathing: true
  },

  journal: {
    title: "A few words just for you.",
    description:
      "Try this prompt: “Right now, what I wish someone understood is…” Write a little or a lot. You do not need to share it or make it sound a certain way.",
    showBreathing: false
  },

  ground: {
    title: "Come back to this moment.",
    description:
      "Notice one thing you can see. One thing you can hear. One thing your body can feel, like your feet touching the floor. Take your time; there is no perfect way to do this.",
    showBreathing: false
  }
};

const activityModal = document.getElementById("activityModal");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const modalBreathing = document.getElementById("modalBreathing");
const closeModalButton = document.getElementById("closeModal");
const doneButton = document.getElementById("doneButton");

function openActivity(activityName) {
  const activity = activityContent[activityName];

  if (!activity) return;

  modalTitle.textContent = activity.title;
  modalDescription.textContent = activity.description;

  modalBreathing.classList.toggle(
    "hidden",
    !activity.showBreathing
  );

  activityModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  closeModalButton.focus();
}

function closeActivity() {
  activityModal.classList.add("hidden");
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-activity]").forEach((button) => {
  button.addEventListener("click", () => {
    openActivity(button.dataset.activity);
  });
});

closeModalButton.addEventListener("click", closeActivity);
doneButton.addEventListener("click", closeActivity);

activityModal.addEventListener("click", (event) => {
  if (event.target === activityModal) {
    closeActivity();
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    !activityModal.classList.contains("hidden")
  ) {
    closeActivity();
  }
});

