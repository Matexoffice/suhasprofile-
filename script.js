// =====================================================
// ELEMENTS
// =====================================================

const messages = document.getElementById("messages");
const input = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const newChatButton = document.getElementById("newChat");
const chatHistory = document.getElementById("chatHistory");


// =====================================================
// CHAT STORAGE
// =====================================================

let chats = JSON.parse(
    localStorage.getItem("chats") || "{}"
);

let currentChatId =
    localStorage.getItem("currentChatId");


// =====================================================
// GLOBAL USER MEMORY
// =====================================================
//
// This memory is NOT tied to one conversation.
// It is available to every chat.
//

let userMemory = JSON.parse(
    localStorage.getItem("userMemory") || "{}"
);


// =====================================================
// SAVE EVERYTHING
// =====================================================

function saveChats() {

    localStorage.setItem(
        "chats",
        JSON.stringify(chats)
    );

    localStorage.setItem(
        "currentChatId",
        currentChatId
    );

    localStorage.setItem(
        "userMemory",
        JSON.stringify(userMemory)
    );
}


// =====================================================
// MEMORY EXTRACTION
// =====================================================

function extractMemory(text) {

    const cleanText = text.trim();

    // -----------------------------
    // NAME
    // -----------------------------

    let match = cleanText.match(
        /^my name is\s+([A-Za-z][A-Za-z .'-]{1,40})[.!?]?$/i
    );

    if (!match) {

        match = cleanText.match(
            /^i['’]?m\s+([A-Za-z][A-Za-z .'-]{1,40})[.!?]?$/i
        );

    }

    if (!match) {

        match = cleanText.match(
            /^i am\s+([A-Za-z][A-Za-z .'-]{1,40})[.!?]?$/i
        );

    }

    if (match) {

        userMemory.name =
            match[1].trim();

    }


    // -----------------------------
    // FAVORITE COLOR
    // -----------------------------

    match = cleanText.match(
        /my favorite color is\s+(.+)/i
    );

    if (match) {

        userMemory.favorite_color =
            cleanValue(match[1]);

    }


    // -----------------------------
    // FAVORITE FOOD
    // -----------------------------

    match = cleanText.match(
        /my favorite food is\s+(.+)/i
    );

    if (match) {

        userMemory.favorite_food =
            cleanValue(match[1]);

    }


    // -----------------------------
    // LIKES
    // -----------------------------

    match = cleanText.match(
        /^i like\s+(.+)/i
    );

    if (match) {

        if (!userMemory.likes) {

            userMemory.likes = [];

        }

        const value =
            cleanValue(match[1]);

        if (
            value &&
            !userMemory.likes.includes(value)
        ) {

            userMemory.likes.push(value);

        }

    }


    // -----------------------------
    // LEARNING
    // -----------------------------

    match = cleanText.match(
        /^i am learning\s+(.+)/i
    );

    if (match) {

        if (!userMemory.learning) {

            userMemory.learning = [];

        }

        const value =
            cleanValue(match[1]);

        if (
            value &&
            !userMemory.learning.includes(value)
        ) {

            userMemory.learning.push(value);

        }

    }


    saveChats();
}


// =====================================================
// CLEAN MEMORY VALUE
// =====================================================

function cleanValue(value) {

    return value
        .replace(/[.!?]+$/, "")
        .trim()
        .substring(0, 100);

}


// =====================================================
// RECOVER MEMORY FROM OLD CHATS
// =====================================================

function rebuildMemoryFromChats() {

    Object.values(chats).forEach(chat => {

        if (!chat.messages) return;

        chat.messages.forEach(message => {

            if (
                message.role === "user"
            ) {

                extractMemoryWithoutSave(
                    message.content
                );

            }

        });

    });

    localStorage.setItem(
        "userMemory",
        JSON.stringify(userMemory)
    );
}


// Same extraction logic without
// repeatedly saving to localStorage.

function extractMemoryWithoutSave(text) {

    const cleanText = text.trim();

    // NAME

    let match = cleanText.match(
        /^my name is\s+([A-Za-z][A-Za-z .'-]{1,40})[.!?]?$/i
    );

    if (!match) {

        match = cleanText.match(
            /^i['’]?m\s+([A-Za-z][A-Za-z .'-]{1,40})[.!?]?$/i
        );

    }

    if (!match) {

        match = cleanText.match(
            /^i am\s+([A-Za-z][A-Za-z .'-]{1,40})[.!?]?$/i
        );

    }

    if (match) {

        userMemory.name =
            match[1].trim();

    }


    // FAVORITE COLOR

    match = cleanText.match(
        /my favorite color is\s+(.+)/i
    );

    if (match) {

        userMemory.favorite_color =
            cleanValue(match[1]);

    }


    // FAVORITE FOOD

    match = cleanText.match(
        /my favorite food is\s+(.+)/i
    );

    if (match) {

        userMemory.favorite_food =
            cleanValue(match[1]);

    }


    // LIKES

    match = cleanText.match(
        /^i like\s+(.+)/i
    );

    if (match) {

        if (!userMemory.likes) {

            userMemory.likes = [];

        }

        const value =
            cleanValue(match[1]);

        if (
            value &&
            !userMemory.likes.includes(value)
        ) {

            userMemory.likes.push(value);

        }

    }


    // LEARNING

    match = cleanText.match(
        /^i am learning\s+(.+)/i
    );

    if (match) {

        if (!userMemory.learning) {

            userMemory.learning = [];

        }

        const value =
            cleanValue(match[1]);

        if (
            value &&
            !userMemory.learning.includes(value)
        ) {

            userMemory.learning.push(value);

        }

    }

}


// =====================================================
// CREATE MEMORY INSTRUCTION
// =====================================================

function buildMemoryInstruction() {

    const memoryParts = [];

    if (userMemory.name) {

        memoryParts.push(
            `The user's name is ${userMemory.name}.`
        );

    }

    if (userMemory.favorite_color) {

        memoryParts.push(
            `The user's favorite color is ${userMemory.favorite_color}.`
        );

    }

    if (userMemory.favorite_food) {

        memoryParts.push(
            `The user's favorite food is ${userMemory.favorite_food}.`
        );

    }

    if (
        userMemory.likes &&
        userMemory.likes.length > 0
    ) {

        memoryParts.push(
            `The user likes: ${userMemory.likes.join(", ")}.`
        );

    }

    if (
        userMemory.learning &&
        userMemory.learning.length > 0
    ) {

        memoryParts.push(
            `The user is learning: ${userMemory.learning.join(", ")}.`
        );

    }


    if (memoryParts.length === 0) {

        return null;

    }


    return `
You have access to persistent user memory.

Use this information naturally when it is relevant.

Do not mention this memory system unless the user asks about it.

If the user asks about something contained in the memory,
answer using the remembered information.

User memory:

${memoryParts.join("\n")}
`;
}


// =====================================================
// BUILD AI MESSAGE LIST
// =====================================================

function buildMessagesForAI() {

    const chat =
        chats[currentChatId];

    const result = [];


    // Global memory first

    const memoryInstruction =
        buildMemoryInstruction();

    if (memoryInstruction) {

        result.push({

            role: "system",

            content: memoryInstruction

        });

    }


    // Current chat history

    if (chat && chat.messages) {

        chat.messages.forEach(message => {

            result.push({

                role: message.role,

                content: message.content

            });

        });

    }


    return result;
}


// =====================================================
// INITIALIZE
// =====================================================

function initializeChat() {

    // Recover facts from previous chats

    rebuildMemoryFromChats();


    if (
        !currentChatId ||
        !chats[currentChatId]
    ) {

        createNewChat();

    }

    else {

        renderChatHistory();

        renderMessages();

    }

}


// =====================================================
// CREATE NEW CHAT
// =====================================================

function createNewChat() {

    const id =
        "chat_" + Date.now();


    chats[id] = {

        title: "New Chat",

        messages: []

    };


    currentChatId = id;


    saveChats();

    renderChatHistory();

    renderMessages();

}


// =====================================================
// LOAD CHAT
// =====================================================

function loadChat(id) {

    if (!chats[id]) return;


    currentChatId = id;


    saveChats();

    renderChatHistory();

    renderMessages();

}


// =====================================================
// CHAT HISTORY
// =====================================================

function renderChatHistory() {

    chatHistory.innerHTML = "";


    const title =
        document.createElement("p");

    title.className =
        "history-title";

    title.textContent =
        "Recent Chats";

    chatHistory.appendChild(title);


    Object.keys(chats)
        .reverse()
        .forEach(id => {

            const chat =
                chats[id];


            const button =
                document.createElement("button");


            button.className =
                "chat-history-item";


            button.textContent =
                chat.title;


            button.title =
                chat.title;


            button.onclick = () => {

                loadChat(id);

            };


            if (
                id === currentChatId
            ) {

                button.classList.add(
                    "active"
                );

            }


            chatHistory.appendChild(
                button
            );

        });

}


// =====================================================
// RENDER CURRENT CHAT
// =====================================================

function renderMessages() {

    messages.innerHTML = "";


    const chat =
        chats[currentChatId];


    if (
        !chat ||
        chat.messages.length === 0
    ) {

        messages.innerHTML = `

            <div class="welcome">

                <h1>
                    How can I help you?
                </h1>

                <p>
                    Ask me anything.
                </p>

            </div>

        `;

        return;

    }


    chat.messages.forEach(
        message => {

            if (
                message.role === "user"
            ) {

                addMessageToScreen(
                    message.content,
                    "user-message"
                );

            }

            else if (
                message.role === "assistant"
            ) {

                addAIMessageToScreen(
                    message.content
                );

            }

        }
    );

}


// =====================================================
// SEND MESSAGE
// =====================================================

async function sendMessage() {

    const text =
        input.value.trim();


    if (!text) return;


    const chat =
        chats[currentChatId];


    removeWelcome();


    // -----------------------------
    // SAVE USER MEMORY
    // -----------------------------

    extractMemory(text);


    // -----------------------------
    // ADD USER MESSAGE
    // -----------------------------

    chat.messages.push({

        role: "user",

        content: text

    });


    addMessageToScreen(
        text,
        "user-message"
    );


    // -----------------------------
    // CHAT TITLE
    // -----------------------------

    if (
        chat.title === "New Chat" &&
        chat.messages.length === 1
    ) {

        chat.title =
            text.substring(0, 35);


        renderChatHistory();

    }


    input.value = "";

    saveChats();

    showThinking();


    try {

        // -------------------------
        // BUILD FULL AI CONTEXT
        // -------------------------

        const aiMessages =
            buildMessagesForAI();


        const response =
            await fetch(
                "/chat",
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({

                        messages:
                            aiMessages

                    })

                }
            );


        const data =
            await response.json();


        removeThinking();


        if (!response.ok) {

            addAIMessageToScreen(

                "Error: " +
                (
                    data.error ||
                    "Something went wrong."
                )

            );

            return;

        }


        // -------------------------
        // SAVE AI RESPONSE
        // -------------------------

        chat.messages.push({

            role: "assistant",

            content: data.response

        });


        addAIMessageToScreen(
            data.response
        );


        saveChats();

    }

    catch (error) {

        removeThinking();


        addAIMessageToScreen(
            "Could not connect to the local AI model."
        );


        console.error(error);

    }

}


// =====================================================
// USER MESSAGE DISPLAY
// =====================================================

function addMessageToScreen(
    text,
    className
) {

    const message =
        document.createElement("div");


    message.className =
        `message ${className}`;


    message.innerHTML = `

        <div class="message-content">

            ${escapeHTML(text)}

        </div>

    `;


    messages.appendChild(
        message
    );


    scrollToBottom();

}


// =====================================================
// AI MESSAGE DISPLAY
// =====================================================

function addAIMessageToScreen(text) {

    const wrapper =
        document.createElement("div");


    wrapper.className =
        "message ai-message";


    wrapper.innerHTML = `

        <div class="message-header">

            <strong>AI</strong>

        </div>


        <div class="message-content">

            ${escapeHTML(text)}

        </div>


        <div class="message-actions">

            <button
                onclick="copyMessage(this)"
            >
                Copy
            </button>


            <button
                onclick="regenerateMessage()"
            >
                Regenerate
            </button>

        </div>

    `;


    messages.appendChild(
        wrapper
    );


    scrollToBottom();

}


// =====================================================
// THINKING
// =====================================================

function showThinking() {

    const thinking =
        document.createElement("div");


    thinking.id =
        "thinking";


    thinking.className =
        "message ai-message";


    thinking.innerHTML = `

        <div class="message-header">

            <strong>AI</strong>

        </div>


        <div class="thinking-dots">

            <span></span>
            <span></span>
            <span></span>

        </div>

    `;


    messages.appendChild(
        thinking
    );


    scrollToBottom();

}


function removeThinking() {

    const thinking =
        document.getElementById(
            "thinking"
        );


    if (thinking) {

        thinking.remove();

    }

}


// =====================================================
// COPY MESSAGE
// =====================================================

function copyMessage(button) {

    const message =
        button
            .closest(".message")
            .querySelector(
                ".message-content"
            )
            .innerText;


    navigator.clipboard.writeText(
        message
    );


    button.innerText =
        "Copied!";


    setTimeout(() => {

        button.innerText =
            "Copy";

    }, 1500);

}


// =====================================================
// REGENERATE
// =====================================================

async function regenerateMessage() {

    const chat =
        chats[currentChatId];


    if (
        !chat ||
        chat.messages.length === 0
    ) {

        return;

    }


    // Remove latest AI response

    if (
        chat.messages[
            chat.messages.length - 1
        ].role === "assistant"
    ) {

        chat.messages.pop();

    }


    renderMessages();

    showThinking();


    try {

        const aiMessages =
            buildMessagesForAI();


        const response =
            await fetch(
                "/chat",
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({

                        messages:
                            aiMessages

                    })

                }
            );


        const data =
            await response.json();


        removeThinking();


        if (!response.ok) {

            addAIMessageToScreen(
                "Error: " +
                (
                    data.error ||
                    "Regeneration failed."
                )
            );

            return;

        }


        chat.messages.push({

            role: "assistant",

            content: data.response

        });


        addAIMessageToScreen(
            data.response
        );


        saveChats();

    }

    catch (error) {

        removeThinking();

        addAIMessageToScreen(
            "Could not connect to the local AI model."
        );

        console.error(error);

    }

}


// =====================================================
// NEW CHAT
// =====================================================

newChatButton.addEventListener(
    "click",
    createNewChat
);


// =====================================================
// SEND BUTTON
// =====================================================

sendButton.addEventListener(
    "click",
    sendMessage
);


// =====================================================
// ENTER KEY
// =====================================================

input.addEventListener(
    "keydown",
    function(event) {

        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {

            event.preventDefault();

            sendMessage();

        }

    }
);


// =====================================================
// REMOVE WELCOME
// =====================================================

function removeWelcome() {

    const welcome =
        document.querySelector(
            ".welcome"
        );


    if (welcome) {

        welcome.remove();

    }

}


// =====================================================
// SCROLL
// =====================================================

function scrollToBottom() {

    messages.scrollTop =
        messages.scrollHeight;

}


// =====================================================
// HTML SECURITY
// =====================================================

function escapeHTML(text) {

    const div =
        document.createElement("div");


    div.textContent =
        text;


    return div.innerHTML;

}


// =====================================================
// START
// =====================================================

initializeChat();