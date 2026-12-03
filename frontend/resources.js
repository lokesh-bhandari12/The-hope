
 // The Hope — Resources Page
 // Loads resources from FastAPI and MongoDB.
 // Keeps local guides available as a fallback.

const API_URL = "http://127.0.0.1:8000/api/resources";

const resourceSearch = document.getElementById("resource-search");
const filterButtons = document.querySelectorAll(".filter-btn");
const resourceGrid = document.getElementById("resource-grid");

const resourceCount = document.getElementById("resource-count");
const emptyState = document.getElementById("empty-state");
const clearSearchButton = document.getElementById("clear-search");

const resourceModal = document.getElementById("resource-modal");
const modalTitle = document.getElementById("modal-title");
const modalCategory = document.getElementById("modal-category");
const modalContent = document.getElementById("modal-content");

const closeModalButton = document.getElementById("close-modal");
const modalDoneButton = document.getElementById("modal-done");

let activeCategory = "all";
let lastFocusedElement = null;
let resources = [];
let usingFallback = false;

// Local guides are available if the API cannot be reached.

const fallbackResources = [
  {
    title: "When everything feels overwhelming",
    category: "Stress",
    description:
      "Simple ways to pause, organise your thoughts and approach a stressful day.",
    paragraphs: [
      "When several things need your attention at once, it can help to pause before deciding what to do next.",
      "Start by writing down what is on your mind. Choose one small task that feels manageable and give yourself permission to leave the rest for later.",
      "Try taking a few comfortable, unforced breaths. You do not have to solve every problem in one sitting."
    ],
    exercise:
      "What is one small thing I can do in the next ten minutes?"
  },
  {
    title: "Creating a gentler bedtime",
    category: "Sleep",
    description:
      "Build a calming evening routine and give yourself time to unwind.",
    paragraphs: [
      "A consistent, relaxing bedtime routine can help create a clearer boundary between the busy part of your day and rest.",
      "Consider dimming bright lights, putting away stimulating tasks, and choosing a quiet activity before bed.",
      "Sleep can be affected by many factors. If ongoing sleep difficulties are affecting your everyday life, consider speaking with a healthcare professional."
    ],
    exercise:
      "What is one calming change I could try in my evening routine?"
  },
  {
    title: "Making time for yourself",
    category: "Self-care",
    description:
      "Discover small, realistic ways to make space for your own needs.",
    paragraphs: [
      "Self-care does not need to be elaborate or expensive. It can be a short walk, a meal without rushing, or a few quiet minutes away from your screen.",
      "Try choosing an activity that supports your needs rather than one that feels like another obligation.",
      "Rest is a reasonable need, not something you have to earn by finishing every task."
    ],
    exercise:
      "What would feel supportive to me today?"
  },
  {
    title: "Understanding difficult feelings",
    category: "Emotions",
    description:
      "A gentle introduction to noticing emotions without judging yourself.",
    paragraphs: [
      "Feelings can be uncomfortable, confusing, or difficult to name. Noticing them without immediately judging yourself can be a useful first step.",
      "Try describing what you feel using simple words. You might also notice what was happening around you when the feeling appeared.",
      "You do not have to force yourself to feel differently right away. If difficult emotions persist or feel hard to manage, support from a qualified professional may help."
    ],
    exercise:
      "If my feelings could tell me something about what I need, what might they say?"
  },
  {
    title: "Taking a mindful pause",
    category: "Stress",
    description:
      "Use a short pause to notice your surroundings and return to the present.",
    paragraphs: [
      "A mindful pause is a short opportunity to notice the present moment instead of moving automatically from one task to the next.",
      "Notice your feet touching the floor, the sounds around you, and the feeling of your next comfortable breath.",
      "There is no perfect way to do this. If focusing on your breath feels uncomfortable, choose an ordinary object in your surroundings and describe it to yourself."
    ],
    exercise:
      "What can I notice around me right now?"
  },
  {
    title: "Being kinder to yourself",
    category: "Self-care",
    description:
      "Practice a more understanding inner voice, especially on difficult days.",
    paragraphs: [
      "It is easy to speak to yourself harshly when something goes wrong. Try imagining how you would respond to a friend facing the same situation.",
      "You can acknowledge a mistake while still treating yourself with respect. One difficult moment does not define your whole story.",
      "If it feels natural, replace a self-critical thought with a more balanced one. You do not need to pretend everything is perfect."
    ],
    exercise:
      "What would I say to someone I care about in this situation?"
  }
];

// Normalise categories so existing filters still work.
// For example, "Self-Care" becomes "self-care".

function normaliseCategory(category = "") {
  return category.trim().toLowerCase();
}

function getCategoryClass(category) {
  const key = normaliseCategory(category);

  const styles = {
    stress: "bg-[#edf1e8] text-[#61745c]",
    sleep: "bg-[#eeeaf6] text-[#786b99]",
    "self-care": "bg-[#f8eee3] text-[#a17c55]",
    emotions: "bg-[#f6e9e8] text-[#a36e6a]",
    "mental health": "bg-[#edf1e8] text-[#61745c]",
    "get support": "bg-[#f6e9e8] text-[#a36e6a]"
  };

  return styles[key] || "bg-[#edf1e8] text-[#61745c]";
}

function getCategoryIcon(category) {
  const icons = {
    stress: "○",
    sleep: "☾",
    "self-care": "✳",
    emotions: "♡",
    "mental health": "✳",
    "get support": "♡"
  };

  return icons[normaliseCategory(category)] || "↗";
}

// Safely create resource cards using DOM methods and textContent.

function createResourceCard(resource, index) {
  const card = document.createElement("article");

  card.className =
    "resource-card group rounded-3xl border border-[#eeeee7] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg";

  card.dataset.category = normaliseCategory(resource.category);
  card.dataset.title = resource.title || "";
  card.dataset.description = resource.description || "";

  const top = document.createElement("div");
  top.className = "mb-7 flex items-center justify-between";

  const category = document.createElement("span");
  category.className =
    `rounded-full px-3 py-1.5 text-xs font-medium ${getCategoryClass(resource.category)}`;
  category.textContent = resource.category || "Wellness";

  const icon = document.createElement("span");
  icon.className = "text-xl text-[#9ba995]";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = getCategoryIcon(resource.category);

  top.append(category, icon);

  const title = document.createElement("h3");
  title.className = "text-lg font-semibold leading-7";
  title.textContent = resource.title || "Wellness resource";

  const description = document.createElement("p");
  description.className = "mt-3 text-sm leading-6 text-muted";
  description.textContent =
    resource.description || "Explore this wellness resource at your own pace.";

  const footer = document.createElement("div");
  footer.className =
    "mt-6 flex items-center justify-between gap-3 border-t border-[#f0f0e9] pt-4";

  const readingTime = document.createElement("span");
  readingTime.className = "text-xs text-muted";
  readingTime.textContent = resource.source
    ? `Source: ${resource.source}`
    : "A gentle guide";

  const readButton = document.createElement("button");
  readButton.type = "button";
  readButton.className =
    "read-resource shrink-0 text-sm font-semibold text-[#536b52] transition group-hover:translate-x-1";
  readButton.textContent = "Read guide →";
  readButton.dataset.resource = String(index);

  readButton.addEventListener("click", () => {
    openResource(index, readButton);
  });

  footer.append(readingTime, readButton);
  card.append(top, title, description, footer);

  return card;
}

// Render all current resources into the existing grid.

function renderResources() {
  resourceGrid.replaceChildren();

  resources.forEach((resource, index) => {
    resourceGrid.appendChild(createResourceCard(resource, index));
  });

  filterResources();
}

// Apply the selected category and search query.

function filterResources() {
  const query = resourceSearch.value.trim().toLowerCase();
  let visibleCount = 0;

  const cards = resourceGrid.querySelectorAll(".resource-card");

  cards.forEach((card) => {
    const category = card.dataset.category || "";
    const title = (card.dataset.title || "").toLowerCase();
    const description = (card.dataset.description || "").toLowerCase();

    const matchesCategory =
      activeCategory === "all" || category === activeCategory;

    const matchesSearch =
      title.includes(query) ||
      description.toLowerCase().includes(query) ||
      category.includes(query);

    const isVisible = matchesCategory && matchesSearch;

    card.classList.toggle("hidden", !isVisible);

    if (isVisible) visibleCount++;
  });

  resourceCount.textContent =
    `${visibleCount} ${visibleCount === 1 ? "resource" : "resources"}`;

  emptyState.classList.toggle("hidden", visibleCount !== 0);
}

// Keep category button styling and accessibility state in sync.

function updateFilterButtons() {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.category === activeCategory;

    button.setAttribute("aria-pressed", String(isActive));

    button.classList.toggle("bg-forest", isActive);
    button.classList.toggle("text-white", isActive);
    button.classList.toggle("border", !isActive);
    button.classList.toggle("border-[#e5e6dc]", !isActive);
    button.classList.toggle("bg-white", !isActive);
    button.classList.toggle("text-[#697064]", !isActive);
  });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category || "all";
    updateFilterButtons();
    filterResources();
  });
});

resourceSearch.addEventListener("input", filterResources);

clearSearchButton.addEventListener("click", () => {
  resourceSearch.value = "";
  activeCategory = "all";

  updateFilterButtons();
  filterResources();
});

// Open a resource in the reading modal.

function openResource(index, triggerElement = document.activeElement) {
  const resource = resources[index];

  if (!resource) return;

  lastFocusedElement = triggerElement;

  modalTitle.textContent = resource.title || "Wellness resource";
  modalCategory.textContent = resource.category || "Wellness";
  modalContent.replaceChildren();

  if (Array.isArray(resource.paragraphs) && resource.paragraphs.length) {
    resource.paragraphs.forEach((paragraph) => {
      const p = document.createElement("p");
      p.textContent = paragraph;
      modalContent.appendChild(p);
    });
  } else {
    const description = document.createElement("p");
    description.textContent =
      resource.description || "Explore this resource at your own pace.";
    modalContent.appendChild(description);

    if (resource.source) {
      const source = document.createElement("p");
      source.textContent = `Provided by: ${resource.source}`;
      modalContent.appendChild(source);
    }

    if (resource.url) {
      try {
        const parsedUrl = new URL(resource.url);

        if (parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:") {
          const link = document.createElement("a");
          link.href = parsedUrl.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.className =
            "inline-flex items-center gap-2 font-semibold text-[#536b52] underline underline-offset-4";
          link.textContent = "Visit the original resource ↗";
          modalContent.appendChild(link);
        }
      } catch {
        // Ignore invalid resource URLs.
      }
    }
  }

  if (resource.exercise) {
    const reflection = document.createElement("div");
    reflection.className = "mt-5 rounded-2xl bg-[#EDF0E7] p-4";

    const reflectionLabel = document.createElement("p");
    reflectionLabel.className =
      "mb-2 text-xs font-bold uppercase tracking-wider text-[#61745c]";
    reflectionLabel.textContent = "A moment to reflect";

    const reflectionText = document.createElement("p");
    reflectionText.className = "text-sm leading-6 text-forest";
    reflectionText.textContent = resource.exercise;

    reflection.append(reflectionLabel, reflectionText);
    modalContent.appendChild(reflection);
  }

  resourceModal.classList.remove("hidden");
  resourceModal.classList.add("flex");
  document.body.classList.add("overflow-hidden");

  closeModalButton.focus();
}

function closeResourceModal() {
  resourceModal.classList.add("hidden");
  resourceModal.classList.remove("flex");
  document.body.classList.remove("overflow-hidden");

  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

closeModalButton.addEventListener("click", closeResourceModal);
modalDoneButton.addEventListener("click", closeResourceModal);

resourceModal.addEventListener("click", (event) => {
  if (event.target === resourceModal) {
    closeResourceModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    !resourceModal.classList.contains("hidden")
  ) {
    closeResourceModal();
  }
});

// Fetch the resources stored in MongoDB through the FastAPI endpoint.

async function loadResources() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Resources API returned HTTP ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data.resources)) {
      throw new Error("The API response does not contain a resources list.");
    }

    // Use the API's resources when available.
    // Fall back to local guides if the collection is empty.
    if (data.resources.length > 0) {
      resources = data.resources.map((resource) => ({
        ...resource,
        category: resource.category || "Wellness"
      }));

      usingFallback = false;
    } else {
      resources = fallbackResources;
      usingFallback = true;
    }

    renderResources();
  } catch (error) {
    console.error("Could not load resources from the API:", error);

    resources = fallbackResources;
    usingFallback = true;
    renderResources();
  }

  // Show a small status message without changing the page design.
  let status = document.getElementById("resource-api-status");

  if (!status) {
    status = document.createElement("p");
    status.id = "resource-api-status";
    status.className = "mt-4 text-xs text-muted";
    status.setAttribute("role", "status");
    resourceGrid.insertAdjacentElement("afterend", status);
  }

  status.textContent = usingFallback
    ? "Showing saved guides. Live resources are temporarily unavailable."
    : "Resources loaded successfully.";
}

updateFilterButtons();
loadResources();
