// Seva Sathi - Enhanced AI Assistant Component
// Designed for UI Stability, Persistence, and Better UX

const SevaSathiAI = {
    isOpen: false,
    initialized: false,

    init() {
        if (this.initialized) return;
        this.initialized = true;

        // Check persistence
        this.isOpen = sessionStorage.getItem('ss_chat_open') === 'true';

        this.injectStyles();
        this.injectHTML();
        this.setupListeners();

        if (this.isOpen) {
            this.showWindow();
        }
    },

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = `
            .ss-widget { position: fixed; bottom: 30px; right: 30px; z-index: 10000; font-family: 'Outfit', sans-serif; }
            .ss-toggle { 
                width: 65px; height: 65px; background: linear-gradient(135deg, #1A73E8 0%, #1557B0 100%); 
                border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white;
                box-shadow: 0 10px 40px rgba(26, 115, 232, 0.4); cursor: pointer;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            }
            .ss-toggle:hover { transform: scale(1.08); box-shadow: 0 12px 50px rgba(26, 115, 232, 0.5); }
            .ss-window {
                position: absolute; bottom: 85px; right: 0; width: 400px; height: 600px;
                background: white; border-radius: 24px; box-shadow: 0 20px 60px rgba(0,0,0,0.15);
                display: none; flex-direction: column; overflow: hidden; border: 1px solid #E3E8EE;
                animation: ssFadeIn 0.3s ease-out; transform-origin: bottom right;
            }
            @keyframes ssFadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
            .ss-header { 
                background: linear-gradient(135deg, #1A73E8 0%, #1557B0 100%); 
                color: white; padding: 1.5rem; display: flex; justify-content: space-between; align-items: center; 
            }
            .ss-messages { 
                flex: 1; padding: 1.5rem; overflow-y: auto; background: #F8FAFC; 
                display: flex; flex-direction: column; gap: 12px; 
            }
            .ss-msg { 
                max-width: 85%; padding: 12px 16px; border-radius: 18px; 
                font-size: 0.95rem; line-height: 1.5; animation: msgSlideIn 0.3s ease-out;
            }
            @keyframes msgSlideIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            .ss-msg.bot { 
                background: white; color: #1e293b; align-self: flex-start; 
                border-bottom-left-radius: 4px; box-shadow: 0 4px 10px rgba(0,0,0,0.05); 
            }
            .ss-msg.user { 
                background: linear-gradient(135deg, #1A73E8 0%, #1557B0 100%); 
                color: white; align-self: flex-end; border-bottom-right-radius: 4px; 
            }
            .ss-typing {
                display: flex; gap: 4px; padding: 12px 16px; background: white;
                border-radius: 18px; align-self: flex-start; width: fit-content;
                box-shadow: 0 4px 10px rgba(0,0,0,0.05);
            }
            .ss-typing span {
                width: 8px; height: 8px; background: #94A3B8; border-radius: 50%;
                animation: typingDot 1.4s infinite;
            }
            .ss-typing span:nth-child(2) { animation-delay: 0.2s; }
            .ss-typing span:nth-child(3) { animation-delay: 0.4s; }
            @keyframes typingDot { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-10px); } }
            .ss-quick-actions {
                display: flex; flex-wrap: wrap; gap: 8px; padding: 0 1.5rem 1rem 1.5rem; background: #F8FAFC;
            }
            .ss-quick-btn {
                background: white; border: 1.5px solid #E3E8EE; padding: 8px 14px; border-radius: 50px;
                font-size: 0.85rem; cursor: pointer; transition: all 0.2s; color: #1e293b;
                font-weight: 500;
            }
            .ss-quick-btn:hover {
                background: #E8F0FE; border-color: #1A73E8; color: #1A73E8;
            }
            .ss-input-area { 
                padding: 1.25rem; background: white; border-top: 1px solid #E3E8EE; 
                display: flex; gap: 10px; 
            }
            .ss-input { 
                flex: 1; border: 1.5px solid #E3E8EE; padding: 12px 18px; 
                border-radius: 50px; outline: none; font-family: inherit; font-size: 0.95rem;
                transition: border-color 0.2s;
            }
            .ss-input:focus { border-color: #1A73E8; }
            .ss-send { 
                background: linear-gradient(135deg, #1A73E8 0%, #1557B0 100%); 
                color: white; border: none; width: 45px; height: 45px; border-radius: 50%; 
                cursor: pointer; display: flex; align-items: center; justify-content: center; 
                transition: transform 0.2s;
            }
            .ss-send:hover { transform: scale(1.05); }
            .ss-badge { 
                background: rgba(255,255,255,0.2); padding: 6px 12px; border-radius: 50px; 
                font-size: 0.75rem; font-weight: 500; 
            }
        `;
        document.head.appendChild(style);
    },

    injectHTML() {
        const container = document.createElement('div');
        container.className = 'ss-widget';
        container.id = 'ss-ai-widget';
        container.innerHTML = `
            <div class="ss-window" id="ssWindow">
                <div class="ss-header">
                    <div>
                        <div style="font-weight: 800; font-size: 1.1rem; margin-bottom: 4px;">💬 Seva Sathi AI</div>
                        <div class="ss-badge">Your Government Schemes Assistant</div>
                    </div>
                    <span class="material-icons" style="cursor:pointer" id="ssClose">close</span>
                </div>
                <div class="ss-messages" id="ssList">
                    <div class="ss-msg bot">Namaste! 👋 I'm your AI guide for government schemes. How can I help you today?</div>
                </div>
                <div class="ss-quick-actions" id="ssQuickActions">
                    <button class="ss-quick-btn" data-msg="What schemes am I eligible for?">🎯 Check Eligibility</button>
                    <button class="ss-quick-btn" data-msg="What documents do I need?">📄 Required Documents</button>
                    <button class="ss-quick-btn" data-msg="How do I apply?">✍️ How to Apply</button>
                    <button class="ss-quick-btn" data-msg="Show me education schemes">🎓 Education Schemes</button>
                </div>
                <div class="ss-input-area">
                    <input type="text" class="ss-input" id="ssInput" placeholder="Ask anything...">
                    <button type="button" class="ss-send" id="ssSend"><span class="material-icons">send</span></button>
                </div>
            </div>
            <div class="ss-toggle" id="ssToggle">
                <span class="material-icons" id="ssToggleIcon">${this.isOpen ? 'close' : 'chat'}</span>
            </div>
        `;
        document.body.appendChild(container);
    },

    setupListeners() {
        const toggle = document.getElementById('ssToggle');
        const close = document.getElementById('ssClose');
        const win = document.getElementById('ssWindow');
        const input = document.getElementById('ssInput');
        const send = document.getElementById('ssSend');

        // Toggle Listener - Shielded
        toggle.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.toggleState();
        });

        // Close Listener - Shielded
        close.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.toggleState(false);
        });

        // Prevent window clicks from bubbling up (critical for stability)
        win.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        // Send logic
        send.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.sendMessage();
        });

        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                this.sendMessage();
            }
        });

        // Quick action buttons
        document.getElementById('ssQuickActions').addEventListener('click', (e) => {
            if (e.target.classList.contains('ss-quick-btn')) {
                const msg = e.target.getAttribute('data-msg');
                if (msg) {
                    document.getElementById('ssInput').value = msg;
                    this.sendMessage();
                }
            }
        });
    },

    toggleState(force) {
        this.isOpen = (force !== undefined) ? force : !this.isOpen;
        sessionStorage.setItem('ss_chat_open', this.isOpen);

        if (this.isOpen) {
            this.showWindow();
        } else {
            this.hideWindow();
        }
    },

    showWindow() {
        const win = document.getElementById('ssWindow');
        const icon = document.getElementById('ssToggleIcon');
        if (win) win.style.display = 'flex';
        if (icon) icon.innerText = 'close';
    },

    hideWindow() {
        const win = document.getElementById('ssWindow');
        const icon = document.getElementById('ssToggleIcon');
        if (win) win.style.display = 'none';
        if (icon) icon.innerText = 'chat';
    },

    showTypingIndicator() {
        const list = document.getElementById('ssList');
        const typing = document.createElement('div');
        typing.className = 'ss-typing';
        typing.id = 'ssTyping';
        typing.innerHTML = '<span></span><span></span><span></span>';
        list.appendChild(typing);
        list.scrollTop = list.scrollHeight;
        return typing;
    },

    removeTypingIndicator() {
        const typing = document.getElementById('ssTyping');
        if (typing && typing.parentNode) {
            typing.remove();
        }
    },

    async sendMessage() {
        const input = document.getElementById('ssInput');
        const text = input.value.trim();
        if (!text) return;

        this.addMessage(text, 'user');
        input.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        try {
            const profile = JSON.parse(localStorage.getItem('userProfile')) || {};
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text, userProfile: profile })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error(`AI Assistant Error (${response.status}):`, errorData);
                this.removeTypingIndicator();

                let errorMsg = `System Error (${response.status}): ${errorData.error || "Something went wrong"}`;
                if (errorData.details) errorMsg += `<br><small>Details: ${errorData.details}</small>`;
                if (errorData.step) errorMsg += `<br><small>Phase: ${errorData.step}</small>`;

                this.addMessage(errorMsg + "<br><small>Please share these details with support.</small>", 'bot');
                return;
            }

            const data = await response.json();
            this.removeTypingIndicator();

            if (data.response) {
                this.addMessage(data.response, 'bot');
            } else {
                this.addMessage("Sorry, I couldn't process that. Please try again or rephrase your question.", 'bot');
            }
        } catch (e) {
            console.error("Chat Connection Error:", e);
            this.removeTypingIndicator();
            this.addMessage("I'm having trouble connecting right now. Please check your internet connection and try again.", 'bot');
        }
    },

    addMessage(text, type) {
        const list = document.getElementById('ssList');
        const div = document.createElement('div');
        div.className = `ss-msg ${type}`;
        div.innerHTML = text; // allow HTML for italics/links
        list.appendChild(div);
        list.scrollTop = list.scrollHeight;
        return div;
    }
};

// Auto-init
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => SevaSathiAI.init());
} else {
    SevaSathiAI.init();
}
