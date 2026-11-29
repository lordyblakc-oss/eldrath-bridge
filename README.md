# Eldrath Bridge

PWA mobile-first GPT → Claude → GPT.

Render Static Site: branch `main`, build command empty, publish directory `.`.

This static version stores provider keys in sessionStorage and sends requests directly to OpenAI and Anthropic APIs. API use is billed separately. It cannot access internal ChatGPT/Claude chats or memories. For stronger secret protection, move API calls to a private backend with provider keys stored as Render secrets.