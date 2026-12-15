import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

function createElementStub(tagName = "div", id = "") {
  const listeners = new Map();
  const children = [];
  const attrs = new Map();
  const classSet = new Set();

  const el = {
    tagName: tagName.toUpperCase(),
    id,
    type: "",
    value: "",
    defaultValue: "",
    textContent: "",
    _innerHTML: "",
    disabled: false,
    readOnly: false,
    tabIndex: 0,
    scrollTop: 0,
    scrollHeight: 40,
    clientHeight: 400,
    offsetWidth: 100,
    title: "",
    options: [],
    style: {},
    parentNode: null,
    attributes: attrs,
    reset() {},
    classList: {
      add(...names) {
        for (const n of names) classSet.add(n);
      },
      remove(...names) {
        for (const n of names) classSet.delete(n);
      },
      toggle(name, force) {
        if (force === true) {
          classSet.add(name);
          return true;
        }
        if (force === false) {
          classSet.delete(name);
          return false;
        }
        if (classSet.has(name)) {
          classSet.delete(name);
          return false;
        }
        classSet.add(name);
        return true;
      },
      contains(name) {
        return classSet.has(name);
      },
    },
    get className() {
      return [...classSet].join(" ");
    },
    set className(val) {
      classSet.clear();
      for (const token of String(val || "").split(/\s+/).filter(Boolean)) {
        classSet.add(token);
      }
    },
    get children() {
      return children;
    },
    get innerHTML() {
      return this._innerHTML;
    },
    set innerHTML(val) {
      this._innerHTML = String(val ?? "");
      if (this._innerHTML === "") {
        children.length = 0;
      }
    },
    appendChild(child) {
      if (!child) return child;
      if (child.__isFragment) {
        for (const c of child.children) {
          c.parentNode = el;
          children.push(c);
        }
        child.children.length = 0;
        return child;
      }
      child.parentNode = el;
      children.push(child);
      return child;
    },
    remove() {
      if (el.parentNode && Array.isArray(el.parentNode.children)) {
        const idx = el.parentNode.children.indexOf(el);
        if (idx !== -1) el.parentNode.children.splice(idx, 1);
      }
      el.parentNode = null;
    },
    setAttribute(k, v) {
      attrs.set(String(k), String(v));
    },
    getAttribute(k) {
      return attrs.has(String(k)) ? attrs.get(String(k)) : null;
    },
    removeAttribute(k) {
      attrs.delete(String(k));
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      ev.target = ev.target || el;
      ev.currentTarget = el;
      if (typeof ev.preventDefault !== "function") {
        ev.defaultPrevented = false;
        ev.preventDefault = () => {
          ev.defaultPrevented = true;
        };
      }
      if (typeof ev.stopPropagation !== "function") {
        ev.stopPropagation = () => {};
      }
      const list = listeners.get(ev.type) || [];
      for (const fn of list) {
        fn(ev);
      }
      return !ev.defaultPrevented;
    },
    click() {
      return el.dispatchEvent({ type: "click" });
    },
    focus() {},
    contains(target) {
      if (target === el) return true;
      return children.some((c) => c.contains && c.contains(target));
    },
    querySelectorAll(selector) {
      const results = [];
      const walk = (node) => {
        for (const child of node.children || []) {
          if (matchesSelector(child, selector)) {
            results.push(child);
          }
          walk(child);
        }
      };
      walk(el);
      return results;
    },
    querySelector(selector) {
      return el.querySelectorAll(selector)[0] || null;
    },
  };
  return el;
}

function matchesSelector(node, selector) {
  if (!node) return false;
  if (selector.startsWith("#")) return node.id === selector.slice(1);
  if (selector.startsWith(".")) return node.classList.contains(selector.slice(1));
  return node.tagName === selector.toUpperCase();
}

function buildSandbox({
  clipboardImpl,
  mode = "mock",
  authenticated = true,
  initialConversations = [],
  initialMessagesByConv = {},
  loginHandler = null,
  streamMode = "sse",
  speechRecognitionMode = "supported",
} = {}) {
  const html = fs.readFileSync("frontend/index.html", "utf8");
  const tagMatches = [...html.matchAll(/<([a-zA-Z0-9-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)];
  const elementsById = new Map();
  const rootBody = createElementStub("body", "__body");

  for (const m of tagMatches) {
    const htmlTag = m[1];
    const attrsStr = m[2];
    const id = m[3];
    const stub = createElementStub(htmlTag, id);
    const classMatch = attrsStr.match(/\bclass="([^"]*)"/);
    if (classMatch && classMatch[1]) {
      stub.className = classMatch[1];
    }
    const typeMatch = attrsStr.match(/\btype="([^"]*)"/);
    if (typeMatch && typeMatch[1]) {
      stub.type = typeMatch[1];
    }
    for (const am of attrsStr.matchAll(/\b(aria-[a-z-]+|autocomplete|role)="([^"]*)"/g)) {
      stub.setAttribute(am[1], am[2]);
    }
    if (htmlTag === "input") {
      stub.files = [];
    }
    elementsById.set(id, stub);
    rootBody.appendChild(stub);
  }
  const submitLabelStub = elementsById.get("loginSubmitLabel");
  if (submitLabelStub) submitLabelStub.textContent = "Sign in";
  const toggleBtnStub = elementsById.get("togglePasswordBtn");
  if (toggleBtnStub) toggleBtnStub.textContent = "Show";
  const typingTextStub = elementsById.get("typingIndicatorText");
  if (typingTextStub) typingTextStub.textContent = "MARIS is thinking...";
  const loginFormStub = elementsById.get("infaLoginForm");
  if (loginFormStub) {
    loginFormStub.reset = () => {
      const idEl = elementsById.get("loginCustomerId");
      const pwEl = elementsById.get("loginPassword");
      if (idEl) idEl.value = "";
      if (pwEl) pwEl.value = "";
    };
  }

  const chatCalls = [];
  const feedbackCalls = [];
  const loginCalls = [];
  const fetchUrls = [];
  let holdChatResolve = null;
  let streamControllerRef = null;
  let streamResponseData = null;
  let lastRecognitionInstance = null;
  let clipboardSelectionCount = 0;
  let feedbackShouldFail = false;
  let isAuthed = mode === "informatica" && authenticated;
  let focusedEl = null;
  let serverConvs = initialConversations.map((c) => ({ ...c }));
  const serverMsgs = new Map(
    Object.entries(initialMessagesByConv).map(([k, v]) => [k, v.map((m) => ({ ...m }))])
  );
  for (const [k, s] of elementsById) {
    s.focus = () => {
      focusedEl = s;
    };
  }

  const docListeners = new Map();
  const documentStub = {
    documentElement: {
      attrs: new Map(),
      style: {},
      setAttribute(k, v) {
        this.attrs.set(k, v);
      },
      getAttribute(k) {
        return this.attrs.get(k) || null;
      },
    },
    body: rootBody,
    getElementById(id) {
      if (elementsById.has(id)) return elementsById.get(id);
      const findInTree = (node) => {
        for (const c of node.children || []) {
          if (c.id === id) return c;
          const found = findInTree(c);
          if (found) return found;
        }
        return null;
      };
      return findInTree(rootBody);
    },
    createElement(tag) {
      const node = createElementStub(tag);
      node.focus = () => {
        focusedEl = node;
      };
      return node;
    },
    createElementNS(_ns, tag) {
      return createElementStub(tag);
    },
    createDocumentFragment() {
      return {
        __isFragment: true,
        children: [],
        appendChild(child) {
          if (child && child.__isFragment) {
            this.children.push(...child.children);
            child.children.length = 0;
          } else if (child) {
            this.children.push(child);
          }
          return child;
        },
      };
    },
    createTextNode(text) {
      return createElementStub("#text");
    },
    createRange() {
      return {
        node: null,
        selectNodeContents(n) {
          this.node = n;
        },
      };
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      ev.target = ev.target || rootBody;
      if (typeof ev.preventDefault !== "function") {
        ev.defaultPrevented = false;
        ev.preventDefault = () => {
          ev.defaultPrevented = true;
        };
      }
      if (typeof ev.stopPropagation !== "function") {
        ev.stopPropagation = () => {};
      }
      const list = docListeners.get(ev.type) || [];
      for (const fn of list) {
        fn(ev);
      }
      return !ev.defaultPrevented;
    },
  };

  const storageMap = new Map();
  const sessionMap = new Map();
  if (isAuthed) {
    sessionMap.set("maris_session_token:v1", "test.token.sig");
  }

  const windowStub = {
    innerWidth: 1280,
    localStorage: {
      get length() {
        return storageMap.size;
      },
      key: (i) => [...storageMap.keys()][i] ?? null,
      getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => storageMap.set(k, String(v)),
      removeItem: (k) => storageMap.delete(k),
    },
    sessionStorage: {
      get length() {
        return sessionMap.size;
      },
      key: (i) => [...sessionMap.keys()][i] ?? null,
      getItem: (k) => (sessionMap.has(k) ? sessionMap.get(k) : null),
      setItem: (k, v) => sessionMap.set(k, String(v)),
      removeItem: (k) => sessionMap.delete(k),
    },
    getComputedStyle: () => ({
      lineHeight: "20px",
      paddingTop: "0px",
      paddingBottom: "0px",
    }),
    getSelection: () => ({
      removeAllRanges() {},
      addRange(r) {
        if (r && r.node) clipboardSelectionCount += 1;
      },
    }),
    addEventListener() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
  };

  if (speechRecognitionMode !== "unsupported") {
    class FakeSpeechRecognition {
      constructor() {
        this.continuous = false;
        this.interimResults = false;
        this.maxAlternatives = 1;
        this.lang = "";
        this.started = false;
        this.stopped = false;
        this.aborted = false;
        this.onstart = null;
        this.onresult = null;
        this.onerror = null;
        this.onend = null;
        lastRecognitionInstance = this;
      }
      start() {
        this.started = true;
        if (typeof this.onstart === "function") this.onstart();
      }
      stop() {
        this.stopped = true;
        if (typeof this.onend === "function") this.onend();
      }
      abort() {
        this.aborted = true;
        if (typeof this.onend === "function") this.onend();
      }
      emitResults(resultsList) {
        if (typeof this.onresult === "function") {
          this.onresult({ results: resultsList });
        }
      }
      emitError(error) {
        if (typeof this.onerror === "function") {
          this.onerror({ error });
        }
      }
    }
    if (speechRecognitionMode === "webkit") {
      windowStub.webkitSpeechRecognition = FakeSpeechRecognition;
    } else {
      windowStub.SpeechRecognition = FakeSpeechRecognition;
    }
  }

  class FakeFileReader {
    constructor() {
      this.result = null;
      this.onload = null;
      this.onerror = null;
    }
    readAsDataURL(file) {
      const b64 = file && file._base64 ? file._base64 : Buffer.from("Hello MARIS", "utf8").toString("base64");
      const mime = (file && file.type) || "text/plain";
      this.result = `data:${mime};base64,${b64}`;
      if (typeof this.onload === "function") {
        this.onload();
      }
    }
  }

  async function fakeFetch(url, options = {}) {
    fetchUrls.push({ url, method: options.method || "GET" });
    if (url === "/api/health") {
      return { ok: true, status: 200, json: async () => ({ data_provider: mode }) };
    }
    if (url === "/api/session") {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          authenticated: isAuthed,
          role: isAuthed ? "guest" : null,
          data_provider: mode,
        }),
      };
    }
    if (url === "/api/login") {
      const loginBody = JSON.parse(options.body || "{}");
      loginCalls.push(loginBody);
      if (typeof loginHandler === "function") {
        const customResp = await loginHandler(loginBody, options);
        if (customResp && customResp.ok) isAuthed = true;
        return customResp;
      }
      isAuthed = true;
      return { ok: true, status: 200, json: async () => ({ authenticated: true, token: "test.token.sig" }) };
    }
    if (url === "/api/me") {
      if (!isAuthed) {
        return { ok: false, status: 401, json: async () => ({ detail: "Not authenticated" }) };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          customer_id: "1000000092615",
          first_name: "Dennis",
          last_name: "Woods",
          full_name: "Dennis Woods",
          personalization_consent: true,
          consent_configured: true,
          bookings: [],
        }),
      };
    }
    if (url === "/api/logout") {
      isAuthed = false;
      return { ok: true, status: 200, json: async () => ({ authenticated: false }) };
    }
    if (url === "/api/conversations" || url.startsWith("/api/conversations?q=")) {
      const qRaw = url.includes("?q=") ? decodeURIComponent(url.split("?q=")[1]) : "";
      const qLow = qRaw.trim().toLowerCase();
      const filtered = qLow
        ? serverConvs.filter(
            (c) =>
              c.title.toLowerCase().includes(qLow) ||
              (serverMsgs.get(c.id) || []).some((m) => String(m.text || "").toLowerCase().includes(qLow))
          )
        : serverConvs;
      return { ok: true, status: 200, json: async () => ({ conversations: filtered }) };
    }
    if (url.startsWith("/api/conversations/") && url !== "/api/conversations/title") {
      const cid = decodeURIComponent(url.slice("/api/conversations/".length));
      const method = (options.method || "GET").toUpperCase();
      const target = serverConvs.find((c) => c.id === cid);
      if (!target) {
        return { ok: false, status: 404, json: async () => ({ detail: "Conversation not found" }) };
      }
      if (method === "PATCH") {
        const patchBody = JSON.parse(options.body || "{}");
        target.title = String(patchBody.title || "").trim();
        return { ok: true, status: 200, json: async () => target };
      }
      if (method === "DELETE") {
        serverConvs = serverConvs.filter((c) => c.id !== cid);
        serverMsgs.delete(cid);
        return { ok: true, status: 200, json: async () => ({ deleted: true, id: cid }) };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          ...target,
          messages: serverMsgs.get(cid) || [],
        }),
      };
    }
    if (url === "/api/feedback") {
      const fbBody = JSON.parse(options.body || "{}");
      feedbackCalls.push(fbBody);
      if (feedbackShouldFail) {
        return { ok: false, status: 500, json: async () => ({ detail: "Server unavailable" }) };
      }
      return { ok: true, status: 200, json: async () => fbBody };
    }
    if (url === "/api/guests") {
      return {
        ok: true,
        status: 200,
        json: async () => [
          {
            rcyc_id: "RCYC-1001",
            full_name: "Eleanor Vance",
            loyalty_tier: "Gold",
            past_voyages: 3,
            open_complaint_status: false,
            personalization_consent: true,
            profile_label: "Gold Member",
            guest_status: "returning",
          },
        ],
      };
    }
    if (url.startsWith("/api/guests/")) {
      const id = decodeURIComponent(url.split("/").pop());
      return {
        ok: true,
        status: 200,
        json: async () => ({
          status: "found",
          profile: {
            rcyc_id: id,
            first_name: id === "ANONYMOUS" ? "Visitor" : "Eleanor",
            last_name: id === "ANONYMOUS" ? "" : "Vance",
            loyalty_tier: "Gold",
            past_voyages: 3,
            previous_voyage_region: "Mediterranean",
            sailed_regions: ["Mediterranean"],
            preferred_suite: "Grand Suite",
            interest_focus: ["Culinary"],
            ancillary_purchase_preferences: ["Spa"],
            preferred_destinations: ["Northern Europe"],
            open_complaint_status: false,
            personalization_consent: id !== "ANONYMOUS",
            guest_status: id === "ANONYMOUS" ? "anonymous" : "returning",
          },
          bookings: [],
          escalation: false,
        }),
      };
    }
    if (url === "/api/conversations/title") {
      return { ok: true, status: 200, json: async () => ({ title: "Dining inquiry" }) };
    }
    if (url === "/api/chat/stream") {
      if (streamMode === "fallback_404") {
        return { ok: false, status: 404, json: async () => ({ detail: "Not Found" }) };
      }
      const body = JSON.parse(options.body || "{}");
      chatCalls.push(body);
      const encoder = new TextEncoder();
      const formatSse = (event, data) => `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
      const isGreet = /^\s*(hi|hello|hey|good morning)/i.test(body.message) && !body.attachment;
      const nowIso = new Date().toISOString();
      const convId = body.conversation_id || `conv_${chatCalls.length}`;
      const replyText = isGreet
        ? "Hello, Eleanor. What would you like to explore today?"
        : `Reply for **${body.message}**`;
      const userMsgId = `msg_u_${chatCalls.length}`;
      const asstMsgId = `msg_a_${chatCalls.length}`;

      const buildFinalResponse = (overrideReply = replyText) => ({
        reply: overrideReply,
        guest_profile: {
          rcyc_id: "RCYC-1001",
          first_name: "Eleanor",
          last_name: "Vance",
          loyalty_tier: "Gold",
          guest_status: "returning",
          personalization_consent: true,
        },
        bookings: [],
        recommendations: [],
        referenced_voyages: [],
        suggested_replies: ["Best voyage for me", "My bookings"],
        escalation: { escalated: false },
        llm_provider_used: "rule_based",
        ...(mode === "informatica"
          ? {
              conversation_id: convId,
              conversation_title: body.message.split(/\s+/).slice(0, 6).join(" "),
              user_message_id: userMsgId,
              assistant_message_id: asstMsgId,
              user_created_at: nowIso,
              assistant_created_at: nowIso,
            }
          : {}),
      });

      if (body.message === "HOLD_REPLY") {
        return new Promise((resolve) => {
          holdChatResolve = () => {
            const respObj = buildFinalResponse("Held reply");
            const sseText =
              formatSse("status", { status: "thinking" }) +
              formatSse("delta", { text: "Held " }) +
              formatSse("delta", { text: "reply" }) +
              formatSse("done", respObj);
            resolve({
              ok: true,
              status: 200,
              headers: new Headers({ "Content-Type": "text/event-stream" }),
              body: new ReadableStream({
                start(controller) {
                  controller.enqueue(encoder.encode(sseText));
                  controller.close();
                },
              }),
            });
          };
        });
      }

      if (body.message === "CONTROLLED_STREAM") {
        streamResponseData = buildFinalResponse("Evrima offers **The Dining Room**.");
        const stream = new ReadableStream({
          start(controller) {
            streamControllerRef = {
              pushStatus: (status = "thinking") =>
                controller.enqueue(encoder.encode(formatSse("status", { status }))),
              pushDelta: (text) =>
                controller.enqueue(encoder.encode(formatSse("delta", { text }))),
              pushDone: (extra = {}) => {
                controller.enqueue(
                  encoder.encode(formatSse("done", { ...streamResponseData, ...extra }))
                );
                controller.close();
              },
              pushError: (errPayload) => {
                controller.enqueue(encoder.encode(formatSse("error", errPayload)));
                controller.close();
              },
            };
            streamControllerRef.pushStatus("thinking");
          },
        });
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "Content-Type": "text/event-stream" }),
          body: stream,
        };
      }

      if (mode === "informatica") {
        if (!serverConvs.some((c) => c.id === convId)) {
          serverConvs.unshift({
            id: convId,
            title: body.message.split(/\s+/).slice(0, 6).join(" "),
            created_at: nowIso,
            updated_at: nowIso,
          });
        }
        const arr = serverMsgs.get(convId) || [];
        arr.push({ id: userMsgId, role: "user", text: body.message, created_at: nowIso, vote: null });
        arr.push({ id: asstMsgId, role: "assistant", text: replyText, created_at: nowIso, vote: null });
        serverMsgs.set(convId, arr);
      }

      const doneData = buildFinalResponse(replyText);
      const mid = Math.max(1, Math.floor(replyText.length / 2));
      const sseStream = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(formatSse("status", { status: "thinking" })));
          controller.enqueue(encoder.encode(formatSse("delta", { text: replyText.slice(0, mid) })));
          controller.enqueue(encoder.encode(formatSse("delta", { text: replyText.slice(mid) })));
          controller.enqueue(encoder.encode(formatSse("done", doneData)));
          controller.close();
        },
      });
      return {
        ok: true,
        status: 200,
        headers: new Headers({ "Content-Type": "text/event-stream" }),
        body: sseStream,
      };
    }
    if (url === "/api/chat") {
      const body = JSON.parse(options.body || "{}");
      chatCalls.push(body);
      if (body.message === "HOLD_REPLY") {
        return new Promise((resolve) => {
          holdChatResolve = () =>
            resolve({
              ok: true,
              status: 200,
              json: async () => ({
                reply: "Held reply",
                guest_profile: { rcyc_id: "RCYC-1001", first_name: "Eleanor", last_name: "Vance", loyalty_tier: "Gold", guest_status: "returning", personalization_consent: true },
                bookings: [],
                recommendations: [],
                referenced_voyages: [],
                suggested_replies: ["Best voyage for me"],
                escalation: { escalated: false },
                llm_provider_used: "rule_based",
              }),
            });
        });
      }
      const isGreet = /^\s*(hi|hello|hey|good morning)/i.test(body.message) && !body.attachment;
      const nowIso = new Date().toISOString();
      const convId = body.conversation_id || `conv_${chatCalls.length}`;
      const replyText = isGreet
        ? "Hello, Eleanor. What would you like to explore today?"
        : `Reply for **${body.message}**`;
      const userMsgId = `msg_u_${chatCalls.length}`;
      const asstMsgId = `msg_a_${chatCalls.length}`;
      if (mode === "informatica") {
        if (!serverConvs.some((c) => c.id === convId)) {
          serverConvs.unshift({
            id: convId,
            title: body.message.split(/\s+/).slice(0, 6).join(" "),
            created_at: nowIso,
            updated_at: nowIso,
          });
        }
        const arr = serverMsgs.get(convId) || [];
        arr.push({ id: userMsgId, role: "user", text: body.message, created_at: nowIso, vote: null });
        arr.push({ id: asstMsgId, role: "assistant", text: replyText, created_at: nowIso, vote: null });
        serverMsgs.set(convId, arr);
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          reply: replyText,
          guest_profile: { rcyc_id: "RCYC-1001", first_name: "Eleanor", last_name: "Vance", loyalty_tier: "Gold", guest_status: "returning", personalization_consent: true },
          bookings: [],
          recommendations: [],
          referenced_voyages: [],
          suggested_replies: ["Best voyage for me", "My bookings"],
          escalation: { escalated: false },
          llm_provider_used: "rule_based",
          ...(mode === "informatica"
            ? {
                conversation_id: convId,
                conversation_title: body.message.split(/\s+/).slice(0, 6).join(" "),
                user_message_id: userMsgId,
                assistant_message_id: asstMsgId,
                user_created_at: nowIso,
                assistant_created_at: nowIso,
              }
            : {}),
        }),
      };
    }
    return { ok: true, status: 200, json: async () => ({}) };
  }

  const scheduledTimeouts = [];
  const wrappedSetTimeout = (fn, ms, ...args) => {
    const id = setTimeout(fn, ms, ...args);
    scheduledTimeouts.push({ id, ms, fn });
    return id;
  };
  const wrappedClearTimeout = (id) => {
    clearTimeout(id);
  };

  const context = {
    window: windowStub,
    document: documentStub,
    navigator: { clipboard: clipboardImpl },
    FileReader: FakeFileReader,
    fetch: fakeFetch,
    AbortController,
    Headers,
    URLSearchParams,
    TextDecoder,
    TextEncoder,
    ReadableStream,
    console,
    setTimeout: wrappedSetTimeout,
    clearTimeout: wrappedClearTimeout,
    Map,
    Set,
    Date,
    Math,
    Promise,
  };
  const code = fs.readFileSync("frontend/app.js", "utf8");
  vm.runInNewContext(code, context, { filename: "frontend/app.js" });

  return {
    html,
    elementsById,
    documentStub,
    windowStub,
    storageMap,
    sessionMap,
    chatCalls,
    feedbackCalls,
    loginCalls,
    fetchUrls,
    scheduledTimeouts,
    setFeedbackShouldFail: (v) => {
      feedbackShouldFail = Boolean(v);
    },
    getFocusedEl: () => focusedEl,
    releaseHold: () => holdChatResolve && holdChatResolve(),
    getStreamController: () => streamControllerRef,
    getLastRecognition: () => lastRecognitionInstance,
    getSelectionCount: () => clipboardSelectionCount,
  };
}

async function flush() {
  for (let i = 0; i < 8; i++) {
    await new Promise((r) => setTimeout(r, 15));
  }
}

async function run() {
  // 1. Welcome section, sidebar profile & collapse/open persistence, theme toggle, cards, greeting chips, Enter/Shift+Enter/IME/busy, Copy, Attachments
  let copiedText = "";
  const sb1 = buildSandbox({
    clipboardImpl: {
      writeText: async (text) => {
        copiedText = text;
      },
    },
  });
  await flush();

  const welcomeSection = sb1.documentStub.getElementById("welcomeSection");
  assert.ok(welcomeSection, "Empty chat should render #welcomeSection");
  assert.equal(welcomeSection.querySelector("img"), null, "Welcome section should not render logo image");
  const heading = welcomeSection.querySelector(".welcome-heading");
  assert.equal(heading.textContent, "How can I help you today, Eleanor?");
  const cards = welcomeSection.querySelectorAll(".welcome-action-card");
  assert.equal(cards.length, 4, "Should render 4 welcome cards");
  assert.deepEqual(
    cards.map((c) => c.getAttribute("data-focus")),
    ["voyages", "culinary", "wellness", "adventure_cultural"]
  );
  const quickPrompts = sb1.elementsById.get("quickPrompts");
  assert.ok(quickPrompts.classList.contains("is-chips-hidden"), "Starting chips should be hidden while welcome cards are shown");

  // Sidebar profile row shows initials & first name
  assert.equal(sb1.elementsById.get("sidebarProfileAvatar").textContent, "EV");
  assert.equal(sb1.elementsById.get("sidebarProfileName").textContent, "Eleanor");

  // Sidebar collapse & open persists in sessionStorage
  const workspaceMain = sb1.elementsById.get("workspaceMain");
  const sidebarToggleBtn = sb1.elementsById.get("sidebarToggleBtn");
  const openSidebarBtn = sb1.elementsById.get("openSidebarBtn");
  assert.equal(workspaceMain.classList.contains("is-sidebar-collapsed"), false);
  assert.equal(openSidebarBtn.classList.contains("hidden"), true);
  sidebarToggleBtn.click();
  assert.equal(workspaceMain.classList.contains("is-sidebar-collapsed"), true);
  assert.equal(openSidebarBtn.classList.contains("hidden"), false);
  assert.equal(sb1.sessionMap.get("maris_history_sidebar_open:v1:desktop"), "false");
  openSidebarBtn.click();
  assert.equal(workspaceMain.classList.contains("is-sidebar-collapsed"), false);
  assert.equal(openSidebarBtn.classList.contains("hidden"), true);
  assert.equal(sb1.sessionMap.get("maris_history_sidebar_open:v1:desktop"), "true");

  // Theme toggle is only in the top-right header (removed from sidebar popover) and switches light <-> dark
  assert.equal(sb1.elementsById.get("themeToggleBtn"), undefined);
  const topbarThemeToggleBtn = sb1.elementsById.get("topbarThemeToggleBtn");
  const topbarThemeIconMoon = sb1.elementsById.get("topbarThemeIconMoon");
  const topbarThemeIconSun = sb1.elementsById.get("topbarThemeIconSun");
  assert.equal(topbarThemeToggleBtn.getAttribute("aria-pressed"), "false");
  assert.equal(topbarThemeIconMoon.classList.contains("hidden"), false);
  assert.equal(topbarThemeIconSun.classList.contains("hidden"), true);
  topbarThemeToggleBtn.click();
  assert.equal(sb1.documentStub.documentElement.getAttribute("data-theme"), "dark");
  assert.equal(topbarThemeToggleBtn.getAttribute("aria-pressed"), "true");
  assert.equal(topbarThemeIconMoon.classList.contains("hidden"), true);
  assert.equal(topbarThemeIconSun.classList.contains("hidden"), false);
  topbarThemeToggleBtn.click();
  assert.equal(sb1.documentStub.documentElement.getAttribute("data-theme"), "light");
  assert.equal(topbarThemeToggleBtn.getAttribute("aria-pressed"), "false");
  assert.equal(topbarThemeIconMoon.classList.contains("hidden"), false);
  assert.equal(topbarThemeIconSun.classList.contains("hidden"), true);

  // Click card 2 ("Dining & culinary" -> focus: "culinary")
  cards[1].click();
  await flush();
  assert.equal(sb1.documentStub.getElementById("welcomeSection"), null, "Welcome section must disappear after sending");
  assert.equal(sb1.chatCalls[0].message, "Dining & culinary");
  assert.equal(sb1.chatCalls[0].focus, "culinary");

  // Copy button exists only on assistant messages, copies plain text (no markdown **)
  const chatMessages = sb1.elementsById.get("chatMessages");
  const userRows = chatMessages.querySelectorAll(".user");
  const assistantRows = chatMessages.querySelectorAll(".assistant");
  assert.equal(userRows.length, 1);
  assert.equal(assistantRows.length, 1);
  assert.equal(userRows[0].querySelector(".copy-reply-btn"), null, "No copy button on user messages");
  const copyBtn = assistantRows[0].querySelector(".copy-reply-btn");
  assert.ok(copyBtn, "Copy button must exist on MARIS replies");
  assert.equal(copyBtn.getAttribute("aria-label"), "Copy reply");
  copyBtn.click();
  await flush();
  assert.equal(copiedText, "Reply for Dining & culinary");
  const copyLabel = copyBtn.querySelector(".copy-reply-label");
  assert.equal(copyLabel.textContent, "Copied");

  // Multi-line composer checks
  const input = sb1.elementsById.get("messageInput");

  // Whitespace-only + Enter should preventDefault and NOT send
  const prevCalls = sb1.chatCalls.length;
  input.value = "   \n  ";
  const wsEv = { type: "keydown", key: "Enter", shiftKey: false, isComposing: false, keyCode: 13 };
  input.dispatchEvent(wsEv);
  await flush();
  assert.equal(wsEv.defaultPrevented, true);
  assert.equal(sb1.chatCalls.length, prevCalls, "Whitespace-only must not send");

  // Shift+Enter should NOT preventDefault and must NOT send
  input.value = "Line 1";
  const shiftEv = { type: "keydown", key: "Enter", shiftKey: true, isComposing: false, keyCode: 13 };
  input.dispatchEvent(shiftEv);
  await flush();
  assert.equal(shiftEv.defaultPrevented, false);
  assert.equal(sb1.chatCalls.length, prevCalls, "Shift+Enter must not send");

  // IME composition active must NOT send or preventDefault
  const imeEv = { type: "keydown", key: "Enter", shiftKey: false, isComposing: true, keyCode: 229 };
  input.dispatchEvent(imeEv);
  await flush();
  assert.equal(imeEv.defaultPrevented, false);
  assert.equal(sb1.chatCalls.length, prevCalls, "IME composing must not send");

  // Enter sends trimmed greeting and reveals starting chips immediately
  input.value = "hi";
  const enterEv = { type: "keydown", key: "Enter", shiftKey: false, isComposing: false, keyCode: 13 };
  input.dispatchEvent(enterEv);
  await flush();
  assert.equal(enterEv.defaultPrevented, true);
  assert.equal(sb1.chatCalls.length, prevCalls + 1);
  assert.equal(sb1.chatCalls[prevCalls].message, "hi");
  assert.equal(input.value, "");
  assert.equal(quickPrompts.classList.contains("is-chips-hidden"), false, "Starting chips should show after greeting reply");

  // Attachment validation & send check (wrong type, > 10 MB, valid .txt, never persisted in localStorage)
  const fileInput = sb1.elementsById.get("fileAttachInput");
  const attachError = sb1.elementsById.get("attachmentError");
  const attachChipWrap = sb1.elementsById.get("attachmentChipWrap");

  fileInput.files = [{ name: "bad.exe", type: "application/x-msdownload", size: 512 }];
  fileInput.dispatchEvent({ type: "change" });
  assert.equal(attachError.classList.contains("hidden"), false, "Unsupported file type must show error");
  assert.ok(attachError.textContent.toLowerCase().includes("unsupported"));

  fileInput.files = [{ name: "huge.pdf", type: "application/pdf", size: 11 * 1024 * 1024 }];
  fileInput.dispatchEvent({ type: "change" });
  assert.equal(attachError.classList.contains("hidden"), false, "Over 10MB file must show error");
  assert.ok(attachError.textContent.toLowerCase().includes("10 mb"));

  const sampleB64 = Buffer.from("Ritz-Carlton packing checklist", "utf8").toString("base64");
  fileInput.files = [{ name: "notes.txt", type: "text/plain", size: 30, _base64: sampleB64 }];
  fileInput.dispatchEvent({ type: "change" });
  assert.equal(attachError.classList.contains("hidden"), true);
  assert.equal(attachChipWrap.classList.contains("hidden"), false);
  assert.equal(sb1.elementsById.get("attachmentFileName").textContent, "notes.txt");

  input.value = "Summarize this note";
  input.dispatchEvent({ type: "keydown", key: "Enter", shiftKey: false, isComposing: false, keyCode: 13 });
  await flush();
  const lastChatReq = sb1.chatCalls[sb1.chatCalls.length - 1];
  assert.deepEqual(lastChatReq.attachment, {
    name: "notes.txt",
    mime_type: "text/plain",
    data_base64: sampleB64,
  });
  assert.equal(attachChipWrap.classList.contains("hidden"), true, "Chip clears after send");
  const storedJson = [...sb1.storageMap.values()].join("\n");
  assert.equal(storedJson.includes(sampleB64), false, "Attachment base64 must never be stored in localStorage");
  assert.equal(storedJson.includes("notes.txt"), true, "Filename badge may persist in conversation UI message");

  // Busy state blocks Enter send
  input.value = "HOLD_REPLY";
  input.dispatchEvent({ type: "keydown", key: "Enter", shiftKey: false, isComposing: false, keyCode: 13 });
  await new Promise((r) => setTimeout(r, 10));
  const duringHoldCalls = sb1.chatCalls.length;
  input.value = "Should be ignored while busy";
  input.dispatchEvent({ type: "keydown", key: "Enter", shiftKey: false, isComposing: false, keyCode: 13 });
  assert.equal(sb1.chatCalls.length, duringHoldCalls, "Enter must not send while MARIS is replying");
  sb1.releaseHold();
  await flush();

  // 2. Test clipboard failure fallback -> selects text and shows "Press Ctrl+C" without throwing
  const sb2 = buildSandbox({
    clipboardImpl: {
      writeText: async () => {
        throw new Error("Clipboard blocked");
      },
    },
  });
  await flush();
  const input2 = sb2.elementsById.get("messageInput");
  input2.value = "Test fallback copy";
  input2.dispatchEvent({ type: "keydown", key: "Enter", shiftKey: false, isComposing: false, keyCode: 13 });
  await flush();
  const copyBtn2 = sb2.elementsById.get("chatMessages").querySelector(".copy-reply-btn");
  assert.ok(copyBtn2);
  copyBtn2.click();
  await flush();
  assert.equal(sb2.getSelectionCount(), 1, "Fallback should select reply text");
  assert.equal(copyBtn2.querySelector(".copy-reply-label").textContent, "Press Ctrl+C");

  // 3. Message timestamps under bubbles, smart auto-scroll, & Profile menu popover/Esc/outside-click
  const uTime1 = userRows[0].querySelector(".user-msg-time");
  const aTime1 = assistantRows[0].querySelector(".assistant-msg-time");
  assert.ok(uTime1 && /^\d{2}:\d{2}$/.test(uTime1.textContent), "Guest message renders HH:MM timestamp underneath");
  assert.ok(aTime1 && /^\d{2}:\d{2}$/.test(aTime1.textContent), "MARIS reply renders HH:MM timestamp in footer");

  // Smart auto-scroll: scrolled up preserves scrollTop on incoming reply; new user message forces scroll to bottom
  chatMessages.scrollHeight = 1200;
  chatMessages.clientHeight = 400;
  chatMessages.scrollTop = 100;
  chatMessages.dispatchEvent({ type: "scroll" });
  input.value = "HOLD_REPLY";
  // Sending user message forces scroll to bottom first
  input.dispatchEvent({ type: "keydown", key: "Enter", shiftKey: false, isComposing: false, keyCode: 13 });
  assert.equal(chatMessages.scrollTop, 1200, "Sending user message forces scroll to bottom");
  // Now guest scrolls up while MARIS is typing
  chatMessages.scrollHeight = 1400;
  chatMessages.scrollTop = 250;
  chatMessages.dispatchEvent({ type: "scroll" });
  sb1.releaseHold();
  await flush();
  assert.equal(chatMessages.scrollTop, 250, "Incoming MARIS reply does not snap scroll if guest scrolled up");

  // Profile menu: default hidden, aria-expanded, Esc restores focus, outside click closes
  const accountMenuBtn = sb1.elementsById.get("accountMenuBtn");
  const accountPopover = sb1.elementsById.get("accountPopover");
  assert.equal(accountPopover.classList.contains("hidden"), true);
  assert.equal(accountMenuBtn.getAttribute("aria-expanded"), "false");
  accountMenuBtn.click();
  assert.equal(accountPopover.classList.contains("hidden"), false);
  assert.equal(accountMenuBtn.getAttribute("aria-expanded"), "true");
  sb1.documentStub.dispatchEvent({ type: "keydown", key: "Escape" });
  assert.equal(accountPopover.classList.contains("hidden"), true);
  assert.equal(accountMenuBtn.getAttribute("aria-expanded"), "false");
  assert.equal(sb1.getFocusedEl(), accountMenuBtn, "Esc restores focus to profile menu trigger");
  accountMenuBtn.click();
  assert.equal(accountPopover.classList.contains("hidden"), false);
  sb1.documentStub.dispatchEvent({ type: "click", target: sb1.documentStub.body });
  assert.equal(accountPopover.classList.contains("hidden"), true);

  // 4. Signed-in Informatica mode: date groups, previous-day timestamp, Rename/Delete/Search, Feedback error vs upsert, Sign-out cleanup
  const nowMs = Date.now();
  const isoToday = new Date(nowMs - 60 * 1000).toISOString();
  const isoYesterday = new Date(nowMs - 24 * 60 * 60 * 1000).toISOString();
  const isoPrev7 = new Date(nowMs - 4 * 24 * 60 * 60 * 1000).toISOString();
  const isoOlder = new Date(nowMs - 14 * 24 * 60 * 60 * 1000).toISOString();

  const sbInfa = buildSandbox({
    mode: "informatica",
    clipboardImpl: { writeText: async () => {} },
    initialConversations: [
      { id: "c_today", title: "Today Med Inquiry", created_at: isoToday, updated_at: isoToday },
      { id: "c_yest", title: "Yesterday Dining", created_at: isoYesterday, updated_at: isoYesterday },
      { id: "c_week", title: "Week Ilma Plan", created_at: isoPrev7, updated_at: isoPrev7 },
      { id: "c_old", title: "Older Luminara Q", created_at: isoOlder, updated_at: isoOlder },
    ],
    initialMessagesByConv: {
      c_yest: [
        { id: "m_u_old", role: "user", text: "Show dining options", created_at: isoYesterday, vote: null },
        { id: "m_a_old", role: "assistant", text: "Evrima offers **The Dining Room**.", created_at: isoYesterday, vote: null },
      ],
    },
  });
  await flush();

  // Group labels in sidebar
  const histList = sbInfa.elementsById.get("historyList");
  const groupLabels = histList.querySelectorAll(".history-group-label").map((g) => g.textContent);
  assert.deepEqual(groupLabels, ["Today", "Yesterday", "Previous 7 Days", "Older"]);

  // Open Yesterday conversation and verify date included in non-today timestamp
  const yestSelectBtns = histList.querySelectorAll(".history-item-select");
  yestSelectBtns[1].click();
  await flush();
  const loadedAsst = sbInfa.elementsById.get("chatMessages").querySelectorAll(".assistant")[0];
  const loadedTimeText = loadedAsst.querySelector(".assistant-msg-time").textContent;
  assert.ok(/^[A-Z][a-z]{2}\s+\d{1,2},.*\d{2}:\d{2}$/.test(loadedTimeText), `Expected date + HH:MM for yesterday, got ${loadedTimeText}`);

  // Feedback error keeps unselected state & shows inline error; success updates vote up -> down
  const upBtn = loadedAsst.querySelector(".feedback-up-btn");
  const downBtn = loadedAsst.querySelector(".feedback-down-btn");
  const fbErrEl = loadedAsst.querySelector(".feedback-error");
  assert.ok(upBtn && downBtn && fbErrEl);
  sbInfa.setFeedbackShouldFail(true);
  upBtn.click();
  await flush();
  assert.equal(upBtn.classList.contains("is-selected"), false, "Must not mark selected when server save fails");
  assert.equal(fbErrEl.classList.contains("hidden"), false, "Must show inline feedback error");

  sbInfa.setFeedbackShouldFail(false);
  upBtn.click();
  await flush();
  assert.equal(upBtn.classList.contains("is-selected"), true);
  assert.equal(fbErrEl.classList.contains("hidden"), true);
  downBtn.click();
  await flush();
  assert.equal(upBtn.classList.contains("is-selected"), false);
  assert.equal(downBtn.classList.contains("is-selected"), true);
  assert.equal(sbInfa.feedbackCalls.length, 3);

  // "..." menu -> Rename inline (Enter) & Delete confirm ("Delete this conversation? This cannot be undone.")
  const menuBtns = histList.querySelectorAll(".history-row-menu-btn");
  menuBtns[0].click();
  const rowActions = histList.querySelectorAll(".history-row-action");
  assert.deepEqual(rowActions.map((a) => a.textContent), ["Rename", "Delete"]);
  rowActions[0].click();
  const renameInput = histList.querySelector(".history-rename-input");
  assert.ok(renameInput);
  renameInput.value = "Renamed Med Cruise";
  renameInput.dispatchEvent({ type: "keydown", key: "Enter" });
  await flush();
  assert.equal(histList.querySelectorAll(".history-item-title")[0].textContent, "Renamed Med Cruise");

  // Open Delete confirm and check exact prompt
  histList.querySelectorAll(".history-row-menu-btn")[0].click();
  histList.querySelectorAll(".history-row-action")[1].click();
  const confirmBar = histList.querySelector(".history-confirm-bar");
  assert.ok(confirmBar);
  assert.equal(confirmBar.querySelector("span").textContent, "Delete this conversation? This cannot be undone.");
  confirmBar.querySelector(".history-confirm-yes").click();
  await flush();
  assert.equal(histList.querySelectorAll(".history-item").length, 3);

  // Debounced search (250ms) triggers /api/conversations?q=...
  const searchInput = sbInfa.elementsById.get("historySearchInput");
  searchInput.value = "nomatchxyz";
  searchInput.dispatchEvent({ type: "input" });
  await new Promise((r) => setTimeout(r, 320));
  await flush();
  assert.ok(sbInfa.fetchUrls.some((f) => f.url === "/api/conversations?q=nomatchxyz"));
  assert.equal(histList.querySelector(".history-empty").textContent, "No matching conversations.");

  // Sign out wipes conversation storage keys & UI state and resets login form
  sbInfa.storageMap.set("maris_conversations:v1:1000000092615", "stale");
  sbInfa.storageMap.set("maris_active_conv:v1:1000000092615", "c_today");
  sbInfa.elementsById.get("popoverLogoutBtn").click();
  await flush();
  assert.equal(sbInfa.sessionMap.has("maris_session_token:v1"), false);
  assert.equal(sbInfa.storageMap.has("maris_conversations:v1:1000000092615"), false);
  assert.equal(sbInfa.storageMap.has("maris_active_conv:v1:1000000092615"), false);
  assert.equal(sbInfa.elementsById.get("historyList").children.length, 0);
  assert.equal(sbInfa.elementsById.get("loginCustomerId").value, "");
  assert.equal(sbInfa.elementsById.get("loginPassword").value, "");
  assert.equal(sbInfa.elementsById.get("loginPassword").type, "password");

  // 5. Informatica Login Screen: autocomplete attrs, Show/Hide toggle, loading readonly/spinner, double-submit guard, failure focus, 15s timeout, sign-out & reload reset
  let nextLoginMode = "hold";
  let resolveHeldLogin = null;
  const sbLogin = buildSandbox({
    mode: "informatica",
    authenticated: false,
    clipboardImpl: { writeText: async () => {} },
    loginHandler: async () => {
      if (nextLoginMode === "hold") {
        return new Promise((resolve) => {
          resolveHeldLogin = resolve;
        });
      }
      if (nextLoginMode === "401") {
        return { ok: false, status: 401, json: async () => ({ detail: "Invalid ID or password." }) };
      }
      if (nextLoginMode === "503") {
        return {
          ok: false,
          status: 503,
          json: async () => ({ detail: "Customer sign-in service temporarily unavailable." }),
        };
      }
      return { ok: true, status: 200, json: async () => ({ authenticated: true, token: "fresh.jwt.sig" }) };
    },
  });
  await flush();

  const loginForm = sbLogin.elementsById.get("infaLoginForm");
  const idInput = sbLogin.elementsById.get("loginCustomerId");
  const pwInput = sbLogin.elementsById.get("loginPassword");
  const toggleBtn = sbLogin.elementsById.get("togglePasswordBtn");
  const submitBtn = sbLogin.elementsById.get("loginSubmitBtn");
  const spinnerEl = sbLogin.elementsById.get("loginSpinner");
  const submitLabel = sbLogin.elementsById.get("loginSubmitLabel");
  const errEl = sbLogin.elementsById.get("loginError");
  const loginView = sbLogin.elementsById.get("infaLoginView");
  const wsMain = sbLogin.elementsById.get("workspaceMain");

  // Markup/ARIA assertions
  assert.equal(loginView.classList.contains("hidden"), false, "Login screen visible when unauthenticated");
  assert.equal(idInput.getAttribute("autocomplete"), "off");
  assert.equal(pwInput.getAttribute("autocomplete"), "current-password");
  assert.equal(errEl.getAttribute("role"), "alert");
  assert.ok(
    /<form[^>]*id="infaLoginForm"[\s\S]*id="loginCustomerId"[\s\S]*id="loginPassword"[\s\S]*id="loginSubmitBtn"[\s\S]*<\/form>/.test(
      sbLogin.html
    ),
    "Customer ID, password, and Sign in button must be inside #infaLoginForm"
  );

  // Show/Hide toggle updates type, text, aria-label, aria-pressed
  assert.equal(pwInput.type, "password");
  assert.equal(toggleBtn.textContent, "Show");
  assert.equal(toggleBtn.getAttribute("aria-label"), "Show password");
  assert.equal(toggleBtn.getAttribute("aria-pressed"), "false");
  toggleBtn.click();
  assert.equal(pwInput.type, "text");
  assert.equal(toggleBtn.textContent, "Hide");
  assert.equal(toggleBtn.getAttribute("aria-label"), "Hide password");
  assert.equal(toggleBtn.getAttribute("aria-pressed"), "true");

  // Loading state: values stay intact, inputs become readonly (not disabled), spinner visible, toggle unchanged, double-submit blocked
  idInput.value = "1000000092615";
  pwInput.value = "wrong-pass";
  nextLoginMode = "hold";
  loginForm.dispatchEvent({ type: "submit" });
  await new Promise((r) => setTimeout(r, 10));

  assert.equal(idInput.value, "1000000092615", "Customer ID must stay visible while waiting");
  assert.equal(pwInput.value, "wrong-pass", "Password must stay in field while waiting");
  assert.equal(idInput.readOnly, true);
  assert.equal(pwInput.readOnly, true);
  assert.equal(idInput.disabled, false);
  assert.equal(pwInput.disabled, false);
  assert.equal(submitBtn.disabled, true);
  assert.equal(submitLabel.textContent, "Signing in...");
  assert.equal(spinnerEl.classList.contains("hidden"), false, "Spinner should be visible while signing in");
  assert.equal(pwInput.type, "text", "Show/Hide toggle state must remain unchanged while loading");
  assert.equal(toggleBtn.getAttribute("aria-pressed"), "true");

  // Second submit while loading must be ignored
  loginForm.dispatchEvent({ type: "submit" });
  assert.equal(sbLogin.loginCalls.length, 1, "Double submit must be prevented");

  // Resolve as 401 failure: re-enables form, keeps ID, clears only password, focuses password, shows generic error
  resolveHeldLogin({ ok: false, status: 401, json: async () => ({ detail: "Invalid ID or password." }) });
  await flush();
  assert.equal(idInput.value, "1000000092615");
  assert.equal(pwInput.value, "");
  assert.equal(idInput.readOnly, false);
  assert.equal(pwInput.readOnly, false);
  assert.equal(submitBtn.disabled, false);
  assert.equal(submitLabel.textContent, "Sign in");
  assert.equal(spinnerEl.classList.contains("hidden"), true);
  assert.equal(errEl.classList.contains("hidden"), false);
  assert.equal(errEl.textContent, "Invalid ID or password.");
  assert.equal(sbLogin.getFocusedEl(), pwInput, "Failure must move focus to password field");

  // 503 failure keeps ID, clears password, shows 503 detail
  nextLoginMode = "503";
  pwInput.value = "demo-pass";
  loginForm.dispatchEvent({ type: "submit" });
  await flush();
  assert.equal(idInput.value, "1000000092615");
  assert.equal(pwInput.value, "");
  assert.equal(errEl.textContent, "Customer sign-in service temporarily unavailable.");
  assert.equal(sbLogin.getFocusedEl(), pwInput);

  // 15 second client timeout shows timeout message and re-enables form (and late resolution does not log in)
  nextLoginMode = "hold";
  pwInput.value = "demo-pass";
  loginForm.dispatchEvent({ type: "submit" });
  await new Promise((r) => setTimeout(r, 10));
  const loginTimeoutEntry = [...sbLogin.scheduledTimeouts].reverse().find((t) => t.ms === 15000);
  assert.ok(loginTimeoutEntry, "Must schedule a 15000ms login timeout");
  loginTimeoutEntry.fn();
  await flush();
  assert.equal(errEl.classList.contains("hidden"), false);
  assert.equal(errEl.textContent, "Sign-in is taking longer than expected. Please try again.");
  assert.equal(submitBtn.disabled, false);
  assert.equal(idInput.readOnly, false);
  assert.equal(pwInput.readOnly, false);
  assert.equal(loginView.classList.contains("hidden"), false);
  // Late hung response resolving after timeout must be ignored
  resolveHeldLogin({ ok: true, status: 200, json: async () => ({ authenticated: true, token: "late.sig" }) });
  await flush();
  assert.equal(loginView.classList.contains("hidden"), false, "Late login resolution after timeout must not open chat");

  // Successful login clears password, hides login view, enters chat, then Sign Out fully resets everything
  nextLoginMode = "ok";
  pwInput.value = "valid-pass";
  // Keep password visible before submit to confirm sign-out resets type back to password
  assert.equal(pwInput.type, "text");
  loginForm.dispatchEvent({ type: "submit" });
  await flush();
  assert.equal(pwInput.value, "", "Password must be cleared on success");
  assert.equal(loginView.classList.contains("hidden"), true);
  assert.equal(wsMain.classList.contains("hidden"), false);
  assert.equal(sbLogin.sessionMap.get("maris_session_token:v1"), "fresh.jwt.sig");

  // Sign out
  sbLogin.elementsById.get("popoverLogoutBtn").click();
  await flush();
  assert.equal(loginView.classList.contains("hidden"), false);
  assert.equal(wsMain.classList.contains("hidden"), true);
  assert.equal(idInput.value, "", "Customer ID must be cleared after sign-out");
  assert.equal(pwInput.value, "", "Password must be cleared after sign-out");
  assert.equal(pwInput.type, "password", "Password must be hidden again after sign-out");
  assert.equal(toggleBtn.textContent, "Show");
  assert.equal(toggleBtn.getAttribute("aria-pressed"), "false");
  assert.equal(errEl.textContent, "", "Error message must be cleared after sign-out");
  assert.equal(errEl.classList.contains("hidden"), true);
  assert.equal(sbLogin.sessionMap.has("maris_session_token:v1"), false);
  assert.equal([...sbLogin.storageMap.keys()].some((k) => k.includes("1000000092615")), false);
  assert.equal([...sbLogin.sessionMap.keys()].some((k) => k.includes("1000000092615")), false);

  // Simulated reload when unauthenticated starts with empty ID & password
  const sbReload = buildSandbox({
    mode: "informatica",
    authenticated: false,
    clipboardImpl: { writeText: async () => {} },
  });
  await flush();
  assert.equal(sbReload.elementsById.get("loginCustomerId").value, "");
  assert.equal(sbReload.elementsById.get("loginPassword").value, "");
  assert.equal(sbReload.elementsById.get("loginPassword").type, "password");

  // 6. Real-time "MARIS is thinking..." typing indicator & SSE streaming lifecycle
  assert.match(sbLogin.html, /id="typingIndicator"[^>]*role="status"/);
  assert.match(sbLogin.html, /<span id="typingIndicatorText">MARIS is thinking\.\.\.<\/span>/);

  const sbStream = buildSandbox({
    clipboardImpl: { writeText: async () => {} },
  });
  await flush();

  const streamInput = sbStream.elementsById.get("messageInput");
  const typingEl = sbStream.elementsById.get("typingIndicator");
  const typingTextEl = sbStream.elementsById.get("typingIndicatorText");
  const streamChat = sbStream.elementsById.get("chatMessages");

  assert.equal(typingEl.classList.contains("is-idle"), true, "Typing indicator hidden initially");
  assert.equal(typingEl.getAttribute("aria-hidden"), "true");
  assert.equal(typingTextEl.textContent, "MARIS is thinking...");

  // Send message and observe status:thinking before any text delta arrives
  streamInput.value = "CONTROLLED_STREAM";
  streamInput.dispatchEvent({ type: "keydown", key: "Enter", shiftKey: false, isComposing: false, keyCode: 13 });
  await new Promise((r) => setTimeout(r, 20));

  assert.equal(typingEl.classList.contains("is-idle"), false, "MARIS is thinking... must show while processing");
  assert.equal(typingEl.getAttribute("aria-hidden"), "false");
  assert.equal(typingTextEl.textContent, "MARIS is thinking...");
  assert.equal(streamChat.querySelectorAll(".assistant").length, 0, "No assistant bubble before first text delta");

  // Push first delta -> typing indicator MUST disappear immediately and streaming bubble must appear
  const ctrl = sbStream.getStreamController();
  assert.ok(ctrl, "Controlled SSE stream controller should be ready");
  ctrl.pushDelta("Evrima offers ");
  await new Promise((r) => setTimeout(r, 20));

  assert.equal(typingEl.classList.contains("is-idle"), true, "Typing indicator must disappear immediately when text starts streaming");
  assert.equal(typingEl.getAttribute("aria-hidden"), "true");
  const streamingAsstRows = streamChat.querySelectorAll(".assistant");
  assert.equal(streamingAsstRows.length, 1, "Streaming assistant bubble must render on first delta");
  const replyTextNode = streamingAsstRows[0].querySelector(".assistant-reply-text");
  assert.equal(replyTextNode.classList.contains("is-streaming"), true, "Streaming reply has .is-streaming caret state");
  assert.equal(streamingAsstRows[0].querySelector(".assistant-footer"), null, "Footer must wait until stream completes");

  // Push second delta -> text updates incrementally while still streaming
  ctrl.pushDelta("**The Dining Room**.");
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(replyTextNode.classList.contains("is-streaming"), true);
  assert.ok(replyTextNode.querySelector("strong"), "Incremental markdown renders cleanly while streaming");

  // Push done -> finalizes bubble, removes .is-streaming, appends voyage card & footer/copy
  ctrl.pushDone({
    referenced_voyages: [
      {
        voyage_id: "EVR-MED-07",
        voyage_name: "Mediterranean Allure",
        destination: "Mediterranean",
        yacht_name: "Evrima",
        duration: 7,
        price: 8900,
      },
    ],
    suggested_replies: ["Tell me about dining"],
  });
  await flush();
  assert.equal(typingEl.classList.contains("is-idle"), true);
  assert.equal(replyTextNode.classList.contains("is-streaming"), false, ".is-streaming must be removed on completion");
  assert.ok(streamingAsstRows[0].querySelector(".voyage-mini-card"), "Voyage cards must render after done");
  assert.ok(streamingAsstRows[0].querySelector(".copy-reply-btn"), "Copy button must render after done");

  // Stream error event after thinking discards any incomplete row, hides indicator, shows apology
  streamInput.value = "CONTROLLED_STREAM";
  streamInput.dispatchEvent({ type: "keydown", key: "Enter", shiftKey: false, isComposing: false, keyCode: 13 });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(sbStream.elementsById.get("typingIndicator").classList.contains("is-idle"), false);
  const ctrlErr = sbStream.getStreamController();
  ctrlErr.pushDelta("Partial ");
  await new Promise((r) => setTimeout(r, 20));
  ctrlErr.pushError({ status_code: 500, detail: "Stream failed" });
  await flush();
  assert.equal(sbStream.elementsById.get("typingIndicator").classList.contains("is-idle"), true);
  assert.equal(streamChat.querySelectorAll(".assistant").length, 2, "Only completed + error apology row should remain");
  assert.equal(streamChat.querySelectorAll(".is-streaming").length, 0);

  // Fallback to /api/chat when /api/chat/stream returns 404
  const sbFallback = buildSandbox({
    streamMode: "fallback_404",
    clipboardImpl: { writeText: async () => {} },
  });
  await flush();
  sbFallback.elementsById.get("messageInput").value = "Fallback question";
  sbFallback.elementsById.get("messageInput").dispatchEvent({
    type: "keydown",
    key: "Enter",
    shiftKey: false,
    isComposing: false,
    keyCode: 13,
  });
  await flush();
  assert.equal(sbFallback.elementsById.get("typingIndicator").classList.contains("is-idle"), true);
  assert.ok(sbFallback.fetchUrls.some((u) => u.url === "/api/chat"), "Must fall back to /api/chat if /api/chat/stream 404s");
  assert.equal(sbFallback.elementsById.get("chatMessages").querySelectorAll(".assistant").length, 1);

  // 7. Native SpeechRecognition microphone dictation button
  assert.match(sbLogin.html, /id="voiceInputBtn"/);
  assert.match(sbLogin.html, /id="voiceError"[^>]*role="alert"/);

  // Unsupported browser shows polite inline notice without throwing
  const sbNoVoice = buildSandbox({
    speechRecognitionMode: "unsupported",
    clipboardImpl: { writeText: async () => {} },
  });
  await flush();
  const noVoiceBtn = sbNoVoice.elementsById.get("voiceInputBtn");
  const noVoiceErr = sbNoVoice.elementsById.get("voiceError");
  assert.equal(noVoiceBtn.getAttribute("aria-pressed"), "false");
  noVoiceBtn.click();
  assert.equal(noVoiceErr.classList.contains("hidden"), false);
  assert.ok(noVoiceErr.textContent.toLowerCase().includes("not supported"));
  assert.equal(noVoiceBtn.getAttribute("aria-pressed"), "false");

  // Webkit SpeechRecognition: starts listening, renders interim + final text preserving existing prefix, toggles stop, and stops cleanly on send
  const sbVoice = buildSandbox({
    speechRecognitionMode: "webkit",
    clipboardImpl: { writeText: async () => {} },
  });
  await flush();
  const voiceBtn = sbVoice.elementsById.get("voiceInputBtn");
  const voiceErr = sbVoice.elementsById.get("voiceError");
  const voiceInput = sbVoice.elementsById.get("messageInput");
  const voiceChatForm = sbVoice.elementsById.get("chatForm");

  voiceInput.value = "Show me";
  voiceBtn.click();
  const rec1 = sbVoice.getLastRecognition();
  assert.ok(rec1 && rec1.started, "webkitSpeechRecognition must start on click");
  assert.equal(rec1.continuous, true);
  assert.equal(rec1.interimResults, true);
  assert.equal(voiceBtn.classList.contains("is-listening"), true);
  assert.equal(voiceBtn.getAttribute("aria-pressed"), "true");
  assert.equal(voiceBtn.getAttribute("aria-label"), "Stop dictation");
  assert.equal(voiceChatForm.classList.contains("is-listening"), true);

  // Interim speech result streams live into textarea after existing text
  rec1.emitResults([
    Object.assign([{ transcript: "Mediterranean" }], { isFinal: false }),
  ]);
  assert.equal(voiceInput.value, "Show me Mediterranean");

  // Final + next interim result replaces cleanly without duplicating
  rec1.emitResults([
    Object.assign([{ transcript: "Mediterranean " }], { isFinal: true }),
    Object.assign([{ transcript: "voyages" }], { isFinal: false }),
  ]);
  assert.equal(voiceInput.value, "Show me Mediterranean voyages");

  // Clicking mic button again stops dictation and preserves transcribed text
  voiceBtn.click();
  assert.equal(rec1.stopped, true);
  assert.equal(voiceBtn.classList.contains("is-listening"), false);
  assert.equal(voiceBtn.getAttribute("aria-pressed"), "false");
  assert.equal(voiceInput.value, "Show me Mediterranean voyages");

  // Starting dictation again and submitting stops recognition cleanly before clearing input
  voiceBtn.click();
  const rec2 = sbVoice.getLastRecognition();
  assert.ok(rec2 && rec2 !== rec1 && rec2.started);
  rec2.emitResults([
    Object.assign([{ transcript: "on Evrima" }], { isFinal: true }),
  ]);
  voiceChatForm.dispatchEvent({ type: "submit" });
  await flush();
  assert.equal(rec2.aborted, true, "Submitting must abort/stop active dictation cleanly");
  assert.equal(voiceBtn.classList.contains("is-listening"), false);
  assert.equal(sbVoice.chatCalls[0].message, "Show me Mediterranean voyages on Evrima");
  assert.equal(voiceInput.value, "");

  // Permission denied error surfaces accessible alert and clears listening state
  voiceBtn.click();
  const rec3 = sbVoice.getLastRecognition();
  rec3.emitError("not-allowed");
  assert.equal(voiceBtn.classList.contains("is-listening"), false);
  assert.equal(voiceErr.classList.contains("hidden"), false);
  assert.ok(voiceErr.textContent.toLowerCase().includes("microphone"));

  console.log("PASS: Frontend welcome cards, timestamps, smart scroll, profile popover, grouped history, rename/delete/search, feedback, login/sign-out reset, SSE streaming typing indicator, SpeechRecognition dictation & copy fallback tests");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
