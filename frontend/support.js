const copyButton = document.getElementById("copy-message");
const copyStatus = document.getElementById("copy-status");

const supportMessage =
    "I've been having a difficult time lately. Could we talk for a little while?";

copyButton.addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(supportMessage);

        copyButton.textContent = "Message copied ✓";
        copyStatus.textContent = "You can now paste it into a message.";

    } catch (error) {
        // Fallback for browsers where clipboard access is unavailable.
        const textArea = document.createElement("textarea");

        textArea.value = supportMessage;
        textArea.setAttribute("readonly", "");
        textArea.style.position = "absolute";
        textArea.style.left = "-9999px";

        document.body.appendChild(textArea);
        textArea.select();

        const copied = document.execCommand("copy");
        textArea.remove();

        if (copied) {
            copyButton.textContent = "Message copied ✓";
            copyStatus.textContent = "You can now paste it into a message.";
        } else {
            copyStatus.textContent =
                "Copy wasn't available. You can select the message manually.";
        }
    }

    setTimeout(() => {
        copyButton.textContent = "Copy this message";
    }, 2500);
});
