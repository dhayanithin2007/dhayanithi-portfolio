(() => {
  "use strict";

  const endpoint = "https://qorgtmvilvvvrlukzlhl.supabase.co/functions/v1/vexoriant-chat";
  if (document.getElementById("vx-chat-launch")) return;

  const style = document.createElement("style");
  style.textContent = `
    #vx-chat-launch{position:fixed;right:24px;bottom:24px;z-index:9998;width:62px;height:62px;display:grid;place-items:center;border:1px solid #9af7ff;border-radius:50%;padding:0;background:linear-gradient(135deg,#12d9ed,#087cff 58%,#8175ff);color:#04101b;font:900 27px Manrope,system-ui,sans-serif;box-shadow:0 0 0 5px #087cff18,0 10px 35px #087cff77;cursor:pointer;transition:transform .2s,box-shadow .2s}#vx-chat-launch:hover{transform:translateY(-3px) scale(1.04);box-shadow:0 0 0 7px #087cff22,0 14px 42px #087cff99}
    #vx-chat-panel{position:fixed;right:24px;bottom:88px;width:min(390px,calc(100vw - 28px));height:min(590px,calc(100dvh - 120px));z-index:9999;display:none;flex-direction:column;overflow:hidden;border:1px solid #24516c;border-radius:18px;background:#06101f;color:#eef7ff;box-shadow:0 24px 80px #000b;font-family:Manrope,system-ui,sans-serif}
    #vx-chat-panel.vx-open{display:flex}#vx-chat-head{padding:17px 18px;background:linear-gradient(120deg,#0b263b,#111b39);border-bottom:1px solid #1e3c56;display:flex;align-items:center;justify-content:space-between}
    #vx-chat-head strong{font-size:14px;letter-spacing:.08em}#vx-chat-head small{display:block;color:#93acc5;font-size:10px;margin-top:4px}#vx-chat-close{background:#10243a;border:1px solid #2a4b68;color:#dff8ff;border-radius:8px;padding:7px 10px;cursor:pointer}
    #vx-chat-messages{padding:16px;overflow:auto;flex:1;display:flex;flex-direction:column;gap:11px;scroll-behavior:smooth}
    .vx-msg{max-width:88%;padding:11px 13px;border-radius:13px;font-size:12px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere}
    .vx-bot{align-self:flex-start;background:#0e2034;border:1px solid #1d3b56;color:#dceafa;border-bottom-left-radius:4px}
    .vx-user{align-self:flex-end;background:linear-gradient(120deg,#0d8da8,#2864b7);color:white;border-bottom-right-radius:4px}
    .vx-quick{display:flex;gap:7px;flex-wrap:wrap;padding:0 14px 12px}.vx-quick button{border:1px solid #28506a;background:#091a2b;color:#9deefa;border-radius:20px;padding:7px 10px;font-size:10px;cursor:pointer}
    #vx-chat-form{display:flex;gap:8px;padding:12px;border-top:1px solid #1e3c56;background:#081526}
    #vx-chat-input{min-width:0;flex:1;background:#030b15;border:1px solid #29445f;border-radius:10px;color:#f5fbff;padding:12px;font:12px Manrope,system-ui,sans-serif;outline:none}
    #vx-chat-input:focus{border-color:#12d9ed}#vx-chat-send{border:0;border-radius:10px;padding:0 15px;background:#12d9ed;color:#03101a;font-weight:900;cursor:pointer}
    #vx-chat-send:disabled{opacity:.5;cursor:wait}#vx-chat-note{padding:0 14px 10px;color:#718ba5;font-size:9px;background:#081526}
    #vx-chat-launch:focus-visible,#vx-chat-panel button:focus-visible,#vx-chat-input:focus-visible{outline:2px solid #fff;outline-offset:3px}
    @media(max-width:520px){#vx-chat-launch{right:15px;bottom:15px}#vx-chat-panel{right:10px;bottom:75px;width:calc(100vw - 20px);height:min(590px,calc(100dvh - 95px))}}
    @media(prefers-reduced-motion:reduce){#vx-chat-messages{scroll-behavior:auto}}
  `;
  document.head.appendChild(style);

  const launch = document.createElement("button");
  launch.id = "vx-chat-launch";
  launch.type = "button";
  launch.textContent = "✦";
  launch.setAttribute("aria-label", "Open VEXORIANT AI assistant");
  launch.setAttribute("aria-expanded", "false");

  const panel = document.createElement("section");
  panel.id = "vx-chat-panel";
  panel.setAttribute("aria-label", "VEXORIANT AI chat");
  panel.innerHTML = '<div id="vx-chat-head"><div><strong>VEXORIANT AI</strong><small>AI assistant · Ask anything</small></div><div style="display:flex;gap:7px"><button id="vx-chat-new" type="button" aria-label="New chat" title="New chat" style="background:#10243a;border:1px solid #2a4b68;color:#dff8ff;border-radius:8px;padding:7px 10px;cursor:pointer">＋</button><button id="vx-chat-close" type="button" aria-label="Close chat">✕</button></div></div><div id="vx-chat-messages" role="log" aria-live="polite" aria-relevant="additions"></div><div class="vx-quick"><button type="button">What is VEXORIANT?</button><button type="button">Tell me about your products</button><button type="button">How can I contact you?</button></div><form id="vx-chat-form"><input id="vx-chat-input" maxlength="1000" autocomplete="off" placeholder="Ask anything…" aria-label="Your message" required><button id="vx-chat-send" type="submit">Send</button></form><div id="vx-chat-note">Please do not share passwords, verification codes or sensitive information.</div>';

  document.body.append(launch, panel);

  const messages = panel.querySelector("#vx-chat-messages");
  const input = panel.querySelector("#vx-chat-input");
  const send = panel.querySelector("#vx-chat-send");
  const form = panel.querySelector("#vx-chat-form");
  const history = [];
  panel.querySelector("#vx-chat-new").addEventListener("click", () => { history.length = 0; messages.replaceChildren(); addMessage("New chat started. Ask me anything!", "assistant"); input.focus(); });

  const addMessage = (text, role) => {
    const element = document.createElement("div");
    element.className = "vx-msg " + (role === "user" ? "vx-user" : "vx-bot");
    element.textContent = text;
    messages.appendChild(element);
    messages.scrollTop = messages.scrollHeight;
    return element;
  };

  addMessage("Hello! I'm the VEXORIANT AI assistant. I can explain our company, products and public project information. Ask me anything!", "assistant");

  const openChat = () => {
    panel.classList.add("vx-open");
    launch.style.display = "none";
    launch.setAttribute("aria-expanded", "true");
    input.focus();
  };
  const closeChat = () => {
    panel.classList.remove("vx-open");
    launch.style.display = "block";
    launch.setAttribute("aria-expanded", "false");
    launch.focus();
  };

  launch.addEventListener("click", openChat);
  panel.querySelector("#vx-chat-close").addEventListener("click", closeChat);
  panel.querySelectorAll(".vx-quick button").forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.textContent.trim();
      form.requestSubmit();
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || send.disabled) return;

    addMessage(question, "user");
    history.push({ role: "user", content: question });
    while (history.length > 10) history.shift();
    input.value = "";
    send.disabled = true;
    send.textContent = "…";
    input.disabled = true;

    const waiting = addMessage("Thinking…", "assistant");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: AbortSignal.timeout(30000),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "The assistant is temporarily unavailable. Please try again.");
      if (typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("I couldn't prepare a response. Please try again.");
      }
      waiting.remove();
      const answer = data.reply.trim();
      addMessage(answer, "assistant");
      history.push({ role: "assistant", content: answer });
      while (history.length > 10) history.shift();
    } catch (error) {
      waiting.remove();
      const message = error && error.name === "TimeoutError"
        ? "That is taking longer than expected. Please try again."
        : (error && error.message) || "Connection issue. Please try again or email dhayanithi.n2007@gmail.com.";
      addMessage(message, "assistant");
    } finally {
      send.disabled = false;
      send.textContent = "Send";
      input.disabled = false;
      input.focus();
    }
  });
})();