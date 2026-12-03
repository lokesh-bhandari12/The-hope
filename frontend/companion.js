
/* ========================================
   THE HOPE — AI COMPANION
   Connected to FastAPI + Gemini
======================================== */

const API_URL = "http://127.0.0.1:8000/api/companion/chat";

const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");
const clearChatButton = document.getElementById("clear-chat");
const suggestionButtons = document.querySelectorAll(".suggestion-btn");

const welcomeMessage = `
    Hi there. ♡<br><br>
    I'm glad you're here. You don't need to have everything figured out.
    We can take things one step at a time.<br><br>
    What's been on your mind lately?
`;

// Display a message in the chat
function addMessage(message, sender) {
    const wrapper = document.createElement("div");

    wrapper.className = sender === "user"
        ? "flex justify-end"
        : "flex items-start gap-3";

    if (sender === "assistant") {
        const avatar = document.createElement("div");

        avatar.className =
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E5EBDD] text-sm";
        avatar.textContent = "✳";

        wrapper.appendChild(avatar);
    }

    const bubble = document.createElement("div");

    bubble.className = sender === "user"
        ? "max-w-[85%] rounded-2xl rounded-tr-sm bg-[#253D32] px-4 py-3.5 text-sm leading-7 text-white sm:max-w-[75%]"
        : "max-w-[85%] rounded-2xl rounded-tl-sm bg-[#F3F4EE] px-4 py-3.5 text-sm leading-7 text-[#253D32] sm:max-w-[75%]";

    // Display AI and user messages as plain text.
    // This prevents returned text from being treated as HTML.
    bubble.textContent = message;

    wrapper.appendChild(bubble);
    chatMessages.appendChild(wrapper);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Show a typing indicator while Gemini responds
function showTypingIndicator() {
    const indicator = document.createElement("div");

    indicator.id = "typing-indicator";
    indicator.className =
        "ml-11 w-fit rounded-2xl bg-[#F3F4EE] px-4 py-3 text-sm text-[#858a80]";

    indicator.textContent = "The Hope is listening...";

    chatMessages.appendChild(indicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return indicator;
}

// Send the message to the FastAPI backend
async function sendMessage(message) {
    addMessage(message, "user");

    chatInput.value = "";
    chatInput.style.height = "auto";

    chatInput.disabled = true;
    const submitButton = chatForm.querySelector(
        'button[type="submit"], button:not([type])'
    );

    if (submitButton) {
        submitButton.disabled = true;
    }

    const typingIndicator = showTypingIndicator();

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                data.detail || `Request failed (${response.status})`
            );
        }

        if (typeof data.reply !== "string" || !data.reply.trim()) {
            throw new Error("The Companion returned an empty response.");
        }

        addMessage(data.reply, "assistant");

    } catch (error) {
        console.error("Companion API error:", error);

        addMessage(
            "I'm sorry, I couldn't connect just now. Please check that the backend is running and try again.",
            "assistant"
        );

    } finally {
        typingIndicator.remove();
        chatInput.disabled = false;

        if (submitButton) {
            submitButton.disabled = false;
        }

        chatInput.focus();
    }
}

// Handle chat submission
chatForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const message = chatInput.value.trim();

    if (!message) {
        chatInput.focus();
        return;
    }

    await sendMessage(message);
});

// Suggested prompts
suggestionButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        chatInput.value = button.dataset.prompt || "";
        chatInput.focus();
    });
});

// Reset the visible conversation
clearChatButton.addEventListener("click", function () {
    chatMessages.replaceChildren();

    const welcome = document.createElement("div");
    welcome.className = "flex items-start gap-3";

    const avatar = document.createElement("div");
    avatar.className =
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E5EBDD] text-sm";
    avatar.textContent = "✳";

    const bubble = document.createElement("div");
    bubble.className =
        "max-w-[85%] rounded-2xl rounded-tl-sm bg-[#F3F4EE] px-4 py-3.5 text-sm leading-7 text-[#253D32] sm:max-w-[75%]";

    bubble.innerHTML = welcomeMessage;

    welcome.append(avatar, bubble);
    chatMessages.appendChild(welcome);

    chatInput.value = "";
    chatInput.style.height = "auto";
    chatInput.focus();
});

// Automatically adjust textarea height
chatInput.addEventListener("input", function () {
    chatInput.style.height = "auto";
    chatInput.style.height =
        Math.min(chatInput.scrollHeight, 128) + "px";
});
