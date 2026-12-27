(() => {
  const endpoint = "https://qorgtmvilvvvrlukzlhl.supabase.co/functions/v1/vexoriant-chat";
  const style = document.createElement("style");
  style.textContent = `
  #vx-chat-launch{position:fixed;right:24px;bottom:24px;z-index:9998;border:0;border-radius:999px;padding:15px 20px;background:linear-gradient(115deg,#12d9ed,#087cff 58%,#8175ff);color:#04101b;font:800 13px Manrope,system-ui,sans-serif;letter-spacing:.02em;box-shadow:0 10px 35px #087cff55;cursor:pointer}
  #vx-chat-panel{position:fixed;right:24px;bottom:88px;width:min(390px,calc(100vw - 28px));height:min(590px,calc(100dvh - 120px));z-index:9999;display:none;flex-direction:column;overflow:hidden;border:1px solid #24516c;border-radius:18px;background:#06101f;color:#eef7ff;box-shadow:0 24px 80px #000b;font-family:Manrope,system-ui,sans-serif}
  #vx-chat-panel.vx-open{display:flex}#vx-chat-head{padding:17px 18px;background:linear-gradient(120deg,#0b263b,#111b39);border-bottom:1px solid #1e3c56;display:flex;align-items:center;justify-content:space-between}
  #vx-chat-head strong{font-size:14px;letter-spacing:.08em}#vx-chat-head small{display:block;color:#93acc5;font-size:10px;margin-top:4px}#vx-chat-close{background:#10243a;border:1px solid #2a4b68;color:#dff8ff;border-radius:8px;padding:7px 10px;cursor:pointer}
  #vx-chat-messages{padding:16px;overflow:auto;flex:1;display:flex;flex-direction:column;gap:11px;scroll-behavior:smooth}
  .vx-msg{max-width:88%;padding:11px 13px;border-radius:13px;font-size:12px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere}
  .vx-bot{align-self:flex-start;background:#0e2034;border:1px solid #1d3b56;color:#dceafa;border-bottom-left-radius:4px}
  .vx-user{align-self:flex-end;background:linear-gradient(120deg,#0d8da8,#2864b7);color:white;border-bottom-right-radius:4px}
  .vx-quick{display:flex;gap:7px;flex-wrap:wrap;padding:0 14px 12px}.vx-quick button{border:1px solid #28506a;background:#091a2b;color:#9deefa;border-radius:20px;padding:7px 10px;font-size:10px;cursor:pointer}
  #vx-chat-form{display:flex;gap:8px;padding:12px;border-top:1px solid #1e3c56;background:#081526}#vx-chat-input{min-width:0;flex:1;background:#030b15;border:1px solid #29445f;border-radius:10px;color:#f5fbff;padding:12px;font:12px Manrope,system-ui,sans-serif;outline:none}#vx-chat-input:focus{border-color:#12d9ed}
  #vx-chat-send{border:0;border-radius:10px;padding:0 15px;background:#12d9ed;color:#03101a;font-weight:900;cursor:pointer}#vx-chat-send:disabled{opacity:.5;cursor:wait}
  #vx-chat-note{padding:0 14px 10px;color:#718ba5;font-size:9px;background:#081526}
  @media(max-width:520px){#vx-chat-launch{right:15px;bottom:15px}#vx-chat-panel{right:10px;bottom:75px;width:calc(100vw - 20px);height:min(590px,calc(100dvh - 95px))}}
  `;
  document.head.appendChild(style);
  const launch = document.createElement("button");
  launch.id = "vx-chat-launch"; launch.type = "button"; launch.textContent = "✦ Chat with VEXORIANT AI";
  launch.setAttribute("aria-label","Open VEXORIANT AI assistant");
  const panel = document.createElement("section");
  panel.id = "vx-chat-panel"; panel.setAttribute("aria-label","VEXORIANT AI chat");
  panel.innerHTML = '<div id="vx-chat-head"><div><strong>VEXORIANT AI</strong><small>Company assistant · Online</small></div><button id="vx-chat-close" type="button" aria-label="Close chat">✕</button></div><div id="vx-chat-messages" aria-live="polite"></div><div class="vx-quick"><button type="button">What is VEXORIANT?</button><button type="button">Our products</button><button type="button">Contact the founder</button></div><form id="vx-chat-form"><input id="vx-chat-input" maxlength="1000" autocomplete="off" placeholder="Ask us anything..." aria-label="Your message"><button id="vx-chat-send" type="submit">Send</button></form><div id="vx-chat-note">AI responses may be imperfect. Do not share passwords or sensitive information.</div>';
  document.body.append(launch,panel);
  const messages = panel.querySelector("#vx-chat-messages"), input = panel.querySelector("#vx-chat-input"), send = panel.querySelector("#vx-chat-send");
  const history = [];
  const add = (text, who) => { const el=document.createElement("div"); el.className="vx-msg "+(who==="user"?"vx-user":"vx-bot"); el.textContent=text; messages.appendChild(el); messages.scrollTop=messages.scrollHeight; };
  add("Hello! I'm the VEXORIANT AI Assistant. I can help you explore our company, products and technology projects. What would you like to know?","bot");
  const open = () => { panel.classList.add("vx-open"); launch.style.display="none"; input.focus(); };
  const close = () => { panel.classList.remove("vx-open"); launch.style.display="block"; launch.focus(); };
  launch.addEventListener("click",open); panel.querySelector("#vx-chat-close").addEventListener("click",close);
  panel.querySelectorAll(".vx-quick button").forEach(b=>b.addEventListener("click",()=>{input.value=b.textContent;panel.querySelector("#vx-chat-form").requestSubmit()}));
  panel.querySelector("#vx-chat-form").addEventListener("submit",async e=>{
    e.preventDefault(); const text=input.value.trim(); if(!text||send.disabled)return;
    add(text,"user"); history.push({role:"user",content:text}); input.value=""; send.disabled=true; send.textContent="…";
    const waiting=document.createElement("div"); waiting.className="vx-msg vx-bot"; waiting.textContent="Thinking…"; messages.appendChild(waiting); messages.scrollTop=messages.scrollHeight;
    try {
      const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history.slice(-10)})});
      const data=await response.json(); waiting.remove();
      if(!response.ok) throw new Error(data.error||"The assistant is temporarily unavailable.");
      const answer=String(data.reply||"I couldn't prepare a response. Please try again.");
      add(answer,"bot"); history.push({role:"assistant",content:answer});
    } catch(err) { waiting.remove(); add(err.message||"Sorry, I'm having trouble connecting. Please email dhayanithi.n2007@gmail.com for help.","bot"); }
    finally {send.disabled=false;send.textContent="Send";input.focus();}
  });
})();