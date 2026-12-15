/**
 * MARIS – RCYC Guest Concierge Frontend Controller
 */

const ANONYMOUS_FALLBACK_PROFILE = {
  rcyc_id: "ANONYMOUS",
  first_name: "Visitor",
  last_name: "",
  loyalty_tier: "None",
  past_voyages: 0,
  previous_voyage_region: "None",
  sailed_regions: [],
  preferred_suite: "Not specified",
  interest_focus: [],
  ancillary_purchase_preferences: [],
  preferred_destinations: [],
  open_complaint_status: false,
  personalization_consent: false,
  profile_label: "Anonymous Visitor",
  guest_status: "anonymous",
};

const CHAT_STORAGE_PREFIX = "maris_chat_session:v1";
const CONVERSATIONS_STORAGE_PREFIX = "maris_conversations:v1";
const ACTIVE_CONVERSATION_PREFIX = "maris_active_conv:v1";
const SIDEBAR_OPEN_DESKTOP_KEY = "maris_history_sidebar_open:v1:desktop";
const SIDEBAR_OPEN_MOBILE_KEY = "maris_history_sidebar_open:v1:mobile";
const ACTIVE_MOCK_GUEST_KEY = "maris_active_mock_guest:v1";
const SESSION_TOKEN_KEY = "maris_session_token:v1";
const THEME_STORAGE_KEY = "maris_theme:v1";
const MAX_CONVERSATIONS_PER_CUSTOMER = 30;
const MAX_MESSAGES_PER_CONVERSATION = 60;
const MOBILE_BREAKPOINT_PX = 1100;
const FOLLOWUP_CHIPS_IDLE_MS = 8000;
const LOGIN_TIMEOUT_MS = 15000;
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

const ALLOWED_ATTACHMENT_EXT_MIME = {
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

const STARTING_CHIPS = [
  {
    label: "Best voyage for me",
    prompt: "Suggest the best voyage for me.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  },
  {
    label: "Dining options",
    prompt: "Show dining options voyages.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  },
  {
    label: "Shore excursions",
    prompt: "Show shore excursions voyages.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  },
  {
    label: "Spa & wellness",
    prompt: "Show spa & wellness voyages.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  },
  {
    label: "Mediterranean",
    prompt: "Show Mediterranean voyages.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  },
  {
    label: "Something different",
    prompt: "Show me something different from my previous voyage.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
  },
  {
    label: "Experience Ambassador",
    prompt: "I want to speak with an Experience Ambassador.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>',
  },
];

const VISITOR_STARTING_CHIPS = [
  {
    label: "Voyage Collection",
    prompt: "Show me the Voyage Collection.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  },
  {
    label: "Mediterranean",
    prompt: "Show Mediterranean voyages.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  },
  {
    label: "Dining options",
    prompt: "Show dining options voyages.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  },
  {
    label: "Shore excursions",
    prompt: "Show shore excursions voyages.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  },
  {
    label: "Spa & wellness",
    prompt: "Show spa & wellness voyages.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  },
  {
    label: "Experience Ambassador",
    prompt: "I want to speak with an Experience Ambassador.",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>',
  },
  {
    label: "Sign in for personal help",
    prompt: "Sign in for personal help",
    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>',
  },
];

const GREETING_MESSAGE_REGEX = /^\s*(hi|hello|hey|good morning|good afternoon|good evening|greetings|hola|bonjour)[\s!.,?]*$/i;

const WELCOME_CARDS = [
  {
    title: "Explore voyages",
    description: "See our voyage collection",
    focus: "voyages",
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  },
  {
    title: "Dining & culinary",
    description: "Onboard dining experiences",
    focus: "culinary",
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  },
  {
    title: "Spa & wellness",
    description: "Wellness experiences",
    focus: "wellness",
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  },
  {
    title: "Adventure & culture",
    description: "Shore and cultural experiences",
    focus: "adventure_cultural",
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18"/><path d="M5 20L10 8l4 7 3-4 4 9"/></svg>',
  },
];

const memoryConversationsStore = new Map();
const memorySessionStore = new Map();

const state = {
  mode: "mock",
  isVisitor: false,
  me: null,
  rcycId: "ANONYMOUS",
  sampleIds: new Set(["ANONYMOUS"]),
  guestListAvailable: true,
  profile: ANONYMOUS_FALLBACK_PROFILE,
  bookings: [],
  conversations: [],
  activeConversationId: null,
  pendingDeleteConversationId: null,
  openRowMenuConversationId: null,
  renamingConversationId: null,
  renameError: "",
  historySearchQuery: "",
  searchDebounceTimer: null,
  conversationsFetchSeq: 0,
  autoScrollPinned: true,
  sidebarOpen: true,
  history: [],
  uiMessages: [],
  busy: false,
  loginSubmitting: false,
  voyagesLoaded: false,
  followupIdleTimer: null,
  pendingSuggestedReplies: [],
  pendingAttachment: null,
  voiceListening: false,
};

const el = {
  infaLoginView: document.getElementById("infaLoginView"),
  infaLoginForm: document.getElementById("infaLoginForm"),
  loginCustomerId: document.getElementById("loginCustomerId"),
  loginPassword: document.getElementById("loginPassword"),
  togglePasswordBtn: document.getElementById("togglePasswordBtn"),
  loginError: document.getElementById("loginError"),
  loginSubmitBtn: document.getElementById("loginSubmitBtn"),
  loginSpinner: document.getElementById("loginSpinner"),
  loginSubmitLabel: document.getElementById("loginSubmitLabel"),
  continueVisitorBtn: document.getElementById("continueVisitorBtn"),
  workspaceMain: document.getElementById("workspaceMain"),
  sidebarToggleBtn: document.getElementById("sidebarToggleBtn"),
  openSidebarBtn: document.getElementById("openSidebarBtn"),
  historyDrawerBackdrop: document.getElementById("historyDrawerBackdrop"),
  historySidebar: document.getElementById("historySidebar"),
  newConversationBtn: document.getElementById("newConversationBtn"),
  historySearchWrap: document.getElementById("historySearchWrap"),
  historySearchInput: document.getElementById("historySearchInput"),
  historyList: document.getElementById("historyList"),
  sidebarProfileAvatar: document.getElementById("sidebarProfileAvatar"),
  sidebarProfileName: document.getElementById("sidebarProfileName"),
  chatIdentityStrip: document.getElementById("chatIdentityStrip"),
  guestPickerSection: document.getElementById("guestPickerSection"),
  guestPickerDivider: document.getElementById("guestPickerDivider"),
  demoFooter: document.getElementById("demoFooter"),
  guestSelect: document.getElementById("guestSelect"),
  inlineGuestSelect: document.getElementById("inlineGuestSelect"),
  inlineLookupForm: document.getElementById("inlineLookupForm"),
  inlineRcycInput: document.getElementById("inlineRcycInput"),
  idLookupFeedback: document.getElementById("idLookupFeedback"),
  topbarThemeToggleBtn: document.getElementById("topbarThemeToggleBtn"),
  topbarThemeIconMoon: document.getElementById("topbarThemeIconMoon"),
  topbarThemeIconSun: document.getElementById("topbarThemeIconSun"),
  accountMenuBtn: document.getElementById("accountMenuBtn"),
  accountPopover: document.getElementById("accountPopover"),
  popoverMyProfileBtn: document.getElementById("popoverMyProfileBtn"),
  popoverSwitchAnonBtn: document.getElementById("popoverSwitchAnonBtn"),
  popoverVisitorSignInBtn: document.getElementById("popoverVisitorSignInBtn"),
  accountActionDivider: document.getElementById("accountActionDivider"),
  popoverLogoutBtn: document.getElementById("popoverLogoutBtn"),
  conciergeStatusIndicator: document.getElementById("conciergeStatusIndicator"),
  conciergeStatusText: document.getElementById("conciergeStatusText"),
  demoInsightsToggleBtn: document.getElementById("demoInsightsToggleBtn"),
  demoInsightsDrawer: document.getElementById("demoInsightsDrawer"),
  closeDemoInsightsBtn: document.getElementById("closeDemoInsightsBtn"),
  insightEngineText: document.getElementById("insightEngineText"),
  usedFieldsList: document.getElementById("usedFieldsList"),
  insightScoreBreakdown: document.getElementById("insightScoreBreakdown"),
  escalationBanner: document.getElementById("escalationBanner"),
  escalationReasonText: document.getElementById("escalationReasonText"),
  escalationNoteText: document.getElementById("escalationNoteText"),
  escalationPacketPre: document.getElementById("escalationPacketPre"),
  toggleContextPacketBtn: document.getElementById("toggleContextPacketBtn"),
  chatMessages: document.getElementById("chatMessages"),
  typingIndicator: document.getElementById("typingIndicator"),
  typingIndicatorText: document.getElementById("typingIndicatorText"),
  quickPrompts: document.getElementById("quickPrompts"),
  attachmentChipWrap: document.getElementById("attachmentChipWrap"),
  attachmentFileName: document.getElementById("attachmentFileName"),
  attachmentFileSize: document.getElementById("attachmentFileSize"),
  removeAttachmentBtn: document.getElementById("removeAttachmentBtn"),
  attachmentError: document.getElementById("attachmentError"),
  voiceError: document.getElementById("voiceError"),
  fileAttachInput: document.getElementById("fileAttachInput"),
  attachFileBtn: document.getElementById("attachFileBtn"),
  chatForm: document.getElementById("chatForm"),
  messageInput: document.getElementById("messageInput"),
  voiceInputBtn: document.getElementById("voiceInputBtn"),
  sendBtn: document.getElementById("sendBtn"),
  sidebarPanel: document.getElementById("guest-profile-panel"),
  profileKicker: document.getElementById("profileKicker"),
  vipBadge: document.getElementById("vipBadge"),
  guestHeroRow: document.getElementById("guestHeroRow"),
  profileName: document.getElementById("profileName"),
  profileStatusSubtitle: document.getElementById("profileStatusSubtitle"),
  consentOffNotice: document.getElementById("consentOffNotice"),
  demoConsentNotice: document.getElementById("demoConsentNotice"),
  rowCustomerId: document.getElementById("rowCustomerId"),
  profileIdLabel: document.getElementById("profileIdLabel"),
  profileRcycId: document.getElementById("profileRcycId"),
  rowInfaEmail: document.getElementById("rowInfaEmail"),
  attrInfaEmail: document.getElementById("attrInfaEmail"),
  rowInfaPhone: document.getElementById("rowInfaPhone"),
  attrInfaPhone: document.getElementById("attrInfaPhone"),
  rowInfaLoyalty: document.getElementById("rowInfaLoyalty"),
  attrInfaLoyalty: document.getElementById("attrInfaLoyalty"),
  rowConsent: document.getElementById("rowConsent"),
  attrConsent: document.getElementById("attrConsent"),
  rowPreferredRegions: document.getElementById("rowPreferredRegions"),
  attrPreferredRegions: document.getElementById("attrPreferredRegions"),
  rowSuiteAncillary: document.getElementById("rowSuiteAncillary"),
  attrSuiteAncillary: document.getElementById("attrSuiteAncillary"),
  specialNotesRow: document.getElementById("specialNotesRow"),
  attrSpecialNotes: document.getElementById("attrSpecialNotes"),
  complaintRow: document.getElementById("complaintRow"),
  attrComplaint: document.getElementById("attrComplaint"),
  mockBookingsTable: document.getElementById("mockBookingsTable"),
  infaBookingsList: document.getElementById("infaBookingsList"),
  metricVoyages: document.getElementById("metricVoyages"),
  attrPrevRegion: document.getElementById("attrPrevRegion"),
  metricBooking: document.getElementById("metricBooking"),
  profileEscalationBadge: document.getElementById("profileEscalationBadge"),
  profileEscalationDetail: document.getElementById("profileEscalationDetail"),
  dataDrawer: document.getElementById("dataDrawer"),
  dataDrawerBackdrop: document.getElementById("dataDrawerBackdrop"),
  closeDataDrawerBtn: document.getElementById("closeDataDrawerBtn"),
  catalogTriggerBtn: document.getElementById("catalogTriggerBtn"),
  closeCatalogBtn: document.getElementById("closeCatalogBtn"),
  catalogModal: document.getElementById("catalogModal"),
  catalogGrid: document.getElementById("catalogGrid"),
};

function getSystemPreferredTheme() {
  try {
    if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
  } catch (err) {
    // Fallback to light theme when matchMedia is unavailable
  }
  return "light";
}

function readSavedThemePreference() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    }
  } catch (err) {
    // Fall back to system setting when localStorage is unavailable
  }
  return null;
}

function applyTheme(theme, { persist = false } = {}) {
  const normalized = theme === "dark" ? "dark" : "light";
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.setAttribute("data-theme", normalized);
    document.documentElement.style.colorScheme = normalized;
  }
  const ariaLabel = normalized === "dark" ? "Switch to light mode" : "Switch to dark mode";
  if (el.topbarThemeToggleBtn) {
    el.topbarThemeToggleBtn.setAttribute("aria-label", ariaLabel);
    el.topbarThemeToggleBtn.setAttribute("title", ariaLabel);
    el.topbarThemeToggleBtn.setAttribute("aria-pressed", String(normalized === "dark"));
  }
  if (el.topbarThemeIconMoon && el.topbarThemeIconSun) {
    el.topbarThemeIconMoon.classList.toggle("hidden", normalized === "dark");
    el.topbarThemeIconSun.classList.toggle("hidden", normalized !== "dark");
  }
  if (persist) {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
      }
    } catch (err) {
      // Ignore storage write failure; in-memory document theme still applies
    }
  }
}

function getCurrentTheme() {
  if (typeof document !== "undefined" && document.documentElement) {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  return "light";
}

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatMessageTimestamp(isoOrDate, nowInput = new Date()) {
  const now = nowInput instanceof Date ? nowInput : new Date(nowInput);
  let dt = null;
  if (isoOrDate instanceof Date) {
    dt = isoOrDate;
  } else if (typeof isoOrDate === "number" && Number.isFinite(isoOrDate)) {
    dt = new Date(isoOrDate);
  } else if (typeof isoOrDate === "string" && isoOrDate.trim()) {
    const trimmed = isoOrDate.trim();
    if (/^\d{1,2}:\d{2}$/.test(trimmed)) {
      return trimmed.padStart(5, "0");
    }
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      dt = parsed;
    } else {
      return trimmed;
    }
  }
  if (!dt || Number.isNaN(dt.getTime())) {
    dt = now;
  }
  const hh = String(dt.getHours()).padStart(2, "0");
  const mm = String(dt.getMinutes()).padStart(2, "0");
  const hhmm = `${hh}:${mm}`;
  const isToday =
    dt.getFullYear() === now.getFullYear() &&
    dt.getMonth() === now.getMonth() &&
    dt.getDate() === now.getDate();
  if (isToday) {
    return hhmm;
  }
  const mon = SHORT_MONTHS[dt.getMonth()];
  const day = dt.getDate();
  if (dt.getFullYear() === now.getFullYear()) {
    return `${mon} ${day}, ${hhmm}`;
  }
  return `${mon} ${day}, ${dt.getFullYear()} ${hhmm}`;
}

function currentTimeStr() {
  return formatMessageTimestamp(new Date());
}

function isChatNearBottom(thresholdPx = 80) {
  if (!el.chatMessages) return true;
  const scrollH = Number(el.chatMessages.scrollHeight) || 0;
  const scrollT = Number(el.chatMessages.scrollTop) || 0;
  const clientH = Number(el.chatMessages.clientHeight) || 0;
  if (scrollH <= clientH) return true;
  return scrollH - scrollT - clientH <= thresholdPx;
}

function scrollChatToBottom({ force = false } = {}) {
  if (!el.chatMessages) return;
  if (force) {
    state.autoScrollPinned = true;
  }
  if (force || state.autoScrollPinned) {
    el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
  }
}

function safeStorageGet(key) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch (err) {
    // Fall back to memory store
  }
  return memoryConversationsStore.has(key) ? memoryConversationsStore.get(key) : null;
}

function safeStorageSet(key, value) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(key, value);
      memoryConversationsStore.delete(key);
      return true;
    }
  } catch (err) {
    // Fall back to memory store when localStorage is unavailable or full
  }
  memoryConversationsStore.set(key, value);
  return false;
}

function safeStorageRemove(key) {
  memoryConversationsStore.delete(key);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch (err) {
    // Ignore storage access errors
  }
}

function safeSessionGet(key) {
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const val = window.sessionStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch (err) {
    // Fall back to memory session store
  }
  return memorySessionStore.has(key) ? memorySessionStore.get(key) : null;
}

function safeSessionSet(key, value) {
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      window.sessionStorage.setItem(key, value);
      memorySessionStore.delete(key);
      return true;
    }
  } catch (err) {
    // Fall back to memory session store
  }
  memorySessionStore.set(key, value);
  return false;
}

function safeSessionRemove(key) {
  memorySessionStore.delete(key);
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      window.sessionStorage.removeItem(key);
    }
  } catch (err) {
    // Ignore storage access errors
  }
}

function getSessionToken() {
  try {
    if (typeof window === "undefined" || !window.sessionStorage) return "";
    return window.sessionStorage.getItem(SESSION_TOKEN_KEY) || "";
  } catch (err) {
    return "";
  }
}

function setSessionToken(token) {
  try {
    if (typeof window === "undefined" || !window.sessionStorage) return;
    if (token) {
      window.sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    } else {
      window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
    }
  } catch (err) {
    // Ignore sessionStorage errors
  }
}

function clearSessionToken() {
  try {
    if (typeof window === "undefined" || !window.sessionStorage) return;
    window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
  } catch (err) {
    // Ignore sessionStorage errors
  }
}

function apiFetch(url, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = getSessionToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(url, {
    ...options,
    headers,
    credentials: options.credentials || "same-origin",
  });
}

function isServerHistoryMode() {
  return state.mode === "informatica" && !state.isVisitor && Boolean(state.me && state.me.customer_id);
}

function clearStorageKeysByPrefixes(storageObj, prefixes) {
  if (!storageObj) return;
  try {
    if (typeof storageObj.length === "number" && typeof storageObj.key === "function") {
      const keysToDelete = [];
      for (let i = 0; i < storageObj.length; i += 1) {
        const k = storageObj.key(i);
        if (k && prefixes.some((p) => k.startsWith(p))) {
          keysToDelete.push(k);
        }
      }
      for (const k of keysToDelete) {
        storageObj.removeItem(k);
      }
    }
  } catch (err) {
    // Ignore enumeration failure
  }
}

function clearAllBrowserConversationData() {
  const prefixes = [
    CHAT_STORAGE_PREFIX,
    CONVERSATIONS_STORAGE_PREFIX,
    ACTIVE_CONVERSATION_PREFIX,
    ACTIVE_MOCK_GUEST_KEY,
  ];
  for (const key of [...memoryConversationsStore.keys()]) {
    if (prefixes.some((p) => key.startsWith(p))) {
      memoryConversationsStore.delete(key);
    }
  }
  for (const key of [...memorySessionStore.keys()]) {
    if (prefixes.some((p) => key.startsWith(p))) {
      memorySessionStore.delete(key);
    }
  }
  if (typeof window !== "undefined") {
    clearStorageKeysByPrefixes(window.localStorage, prefixes);
    clearStorageKeysByPrefixes(window.sessionStorage, prefixes);
  }
  clearSavedActiveConversationId();
  if (state.searchDebounceTimer !== null) {
    clearTimeout(state.searchDebounceTimer);
    state.searchDebounceTimer = null;
  }
  state.conversations = [];
  state.activeConversationId = null;
  state.pendingDeleteConversationId = null;
  state.openRowMenuConversationId = null;
  state.renamingConversationId = null;
  state.renameError = "";
  state.historySearchQuery = "";
  state.history = [];
  state.uiMessages = [];
  if (el.historySearchInput) el.historySearchInput.value = "";
  if (el.historyList) el.historyList.innerHTML = "";
  if (el.chatMessages) el.chatMessages.innerHTML = "";
}

function getLegacyChatStorageKey(sessionIdOverride = null) {
  const rawId = sessionIdOverride ?? state.rcycId ?? (state.mode === "informatica" ? "" : "ANONYMOUS");
  const normalizedId = String(rawId || "").trim().toUpperCase();
  if (!normalizedId) return null;
  return `${CHAT_STORAGE_PREFIX}:${state.mode}:${normalizedId}`;
}

function getConversationsStorageKey(sessionIdOverride = null) {
  const rawId = sessionIdOverride ?? state.rcycId ?? (state.mode === "informatica" ? "" : "ANONYMOUS");
  const normalizedId = String(rawId || "").trim().toUpperCase();
  if (!normalizedId) return null;
  return `${CONVERSATIONS_STORAGE_PREFIX}:${state.mode}:${normalizedId}`;
}

function getActiveConversationStorageKey(sessionIdOverride = null) {
  const rawId = sessionIdOverride ?? state.rcycId ?? (state.mode === "informatica" ? "" : "ANONYMOUS");
  const normalizedId = String(rawId || "").trim().toUpperCase();
  if (!normalizedId) return null;
  return `${ACTIVE_CONVERSATION_PREFIX}:${state.mode}:${normalizedId}`;
}

function getSavedActiveConversationId(sessionIdOverride = null) {
  if (state.isVisitor) return null;
  const key = getActiveConversationStorageKey(sessionIdOverride);
  if (!key) return null;
  const val = state.mode === "informatica" ? safeSessionGet(key) : safeStorageGet(key);
  return val && val.trim() ? val.trim() : null;
}

function setSavedActiveConversationId(conversationId, sessionIdOverride = null) {
  if (state.isVisitor) return;
  const key = getActiveConversationStorageKey(sessionIdOverride);
  if (!key) return;
  if (state.mode === "informatica") {
    if (conversationId) {
      safeSessionSet(key, String(conversationId));
    } else {
      safeSessionRemove(key);
    }
    return;
  }
  if (conversationId) {
    safeStorageSet(key, String(conversationId));
  } else {
    safeStorageRemove(key);
  }
}

function clearSavedActiveConversationId(sessionIdOverride = null) {
  const key = getActiveConversationStorageKey(sessionIdOverride);
  if (key) {
    safeSessionRemove(key);
    safeStorageRemove(key);
  }
}

function createConversationId() {
  return `conv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function sanitizeUiMessages(rawMessages) {
  if (!Array.isArray(rawMessages)) return [];
  return rawMessages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({
      role: m.role,
      content: m.content,
      attachmentName: typeof m.attachmentName === "string" && m.attachmentName ? m.attachmentName : null,
      recommendations: Array.isArray(m.recommendations) ? m.recommendations : [],
      referencedVoyages: Array.isArray(m.referencedVoyages) ? m.referencedVoyages : [],
      suggestedReplies: Array.isArray(m.suggestedReplies) ? m.suggestedReplies.map(String).slice(0, 3) : [],
      timestamp: typeof m.timestamp === "string" && m.timestamp ? m.timestamp : currentTimeStr(),
    }))
    .slice(-MAX_MESSAGES_PER_CONVERSATION);
}

function sanitizeHistoryEntries(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  return rawHistory
    .filter((h) => h && (h.role === "user" || h.role === "assistant") && typeof h.content === "string")
    .map((h) => ({
      role: h.role,
      content: h.content,
      voyage_ids: Array.isArray(h.voyage_ids) ? h.voyage_ids.map(String) : [],
    }))
    .slice(-MAX_MESSAGES_PER_CONVERSATION);
}

function stripQuotesAndPiiFromTitle(rawText) {
  let cleaned = String(rawText || "");
  cleaned = cleaned.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, " ");
  cleaned = cleaned.replace(/(?:\+?\d[\d\s().\-]{5,}\d)/g, " ");
  cleaned = cleaned.replace(/\b[A-Za-z0-9_-]*\d[A-Za-z0-9_-]*\b|#\w+/g, " ");
  cleaned = cleaned.replace(/["'`“”‘’]+/g, "");
  cleaned = cleaned.replace(/[*_#\[\]{}()<>|]+/g, " ");
  cleaned = cleaned.replace(/\s+/g, " ").replace(/^[ .,:;!?/-]+|[ .,:;!?/-]+$/g, "");
  if (cleaned) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  return cleaned;
}

function buildClientFallbackTitle(message) {
  const lower = String(message || "").toLowerCase();
  if (
    ["ambassador", "representative", "human", "speak to", "talk to", "complaint", "refund", "dispute", "medical", "allergy", "wheelchair", "accessibility"].some(
      (kw) => lower.includes(kw)
    )
  ) {
    return "Speak to an Ambassador";
  }
  if (
    ["booking", "bookings", "reservation", "reservations", "booked", "sailing date", "sailing dates", "which ship", "what ship", "cabin", "my trip", "my cruise", "my voyage"].some(
      (kw) => lower.includes(kw)
    )
  ) {
    return "My bookings";
  }
  if (["loyalty", "tier", "marriott", "bonvoy", "vip", "membership", "points"].some((kw) => lower.includes(kw))) {
    return "Loyalty tier question";
  }
  if (
    ["best voyage", "recommend", "recommendation", "suggest", "for me", "something different", "which voyage", "pick a voyage", "tailored"].some(
      (kw) => lower.includes(kw)
    )
  ) {
    return "Best voyage recommendation";
  }
  if (["dining", "restaurant", "culinary", "food", "chef", "wine", "cuisine", "dietary"].some((kw) => lower.includes(kw))) {
    return "Dining options";
  }
  if (["spa", "wellness", "massage", "fitness", "salon", "thermal"].some((kw) => lower.includes(kw))) {
    return "Spa and wellness";
  }
  if (["excursion", "excursions", "shore", "tour", "tours", "port", "ports", "adventure"].some((kw) => lower.includes(kw))) {
    return "Shore excursions";
  }
  const regionMap = [
    [["mediterranean"], "Mediterranean voyages"],
    [["caribbean"], "Caribbean voyages"],
    [["alaska"], "Alaska voyages"],
    [["northern europe", "baltic", "norway", "scandinavia", "iceland"], "Northern Europe voyages"],
    [["asia", "japan"], "Asia voyages"],
    [["antarctica"], "Antarctica voyages"],
    [["greek", "greece"], "Greek Isles voyages"],
    [["italy", "italian", "amalfi"], "Italy voyages"],
    [["spain", "spanish"], "Spain voyages"],
    [["france", "french riviera", "riviera"], "French Riviera voyages"],
  ];
  for (const [keywords, title] of regionMap) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return title;
    }
  }
  if (["email", "e-mail", "phone", "telephone", "mobile", "contact"].some((kw) => lower.includes(kw))) {
    return "Contact details question";
  }
  if (["suite", "suites", "penthouse", "terrace", "loft"].some((kw) => lower.includes(kw))) {
    return "Suite options inquiry";
  }
  if (["price", "cost", "fare", "pricing", "rate"].some((kw) => lower.includes(kw))) {
    return "Voyage pricing question";
  }
  if (["yacht", "yachts", "evrima", "ilma", "luminara", "fleet"].some((kw) => lower.includes(kw))) {
    return "Yacht fleet details";
  }
  if (["catalog", "collection", "voyages", "voyage", "itinerary", "itineraries", "cruises"].some((kw) => lower.includes(kw))) {
    return "Voyage collection inquiry";
  }
  return "General question";
}

function normalizeConversationsList(list) {
  if (!Array.isArray(list)) return [];
  const normalized = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const messages = sanitizeUiMessages(item.messages);
    const firstUserIdx = messages.findIndex(
      (m) => m && m.role === "user" && typeof m.content === "string" && m.content.trim()
    );
    if (firstUserIdx === -1) continue;

    const history = sanitizeHistoryEntries(item.history);
    const updatedAt = Number(item.updatedAt) || Date.now();
    const createdAt = Number(item.createdAt) || updatedAt;

    let title = "New chat";
    let titleGenerated = false;

    if (item.titleGenerated === true) {
      const cleanedSaved = stripQuotesAndPiiFromTitle(item.title);
      if (cleanedSaved && !["new chat", "new conversation"].includes(cleanedSaved.toLowerCase())) {
        title = cleanedSaved;
        titleGenerated = true;
      }
    } else if (typeof item.titleGenerated !== "boolean") {
      const hasReplyAfterFirstUser = messages.slice(firstUserIdx + 1).some((m) => m.role === "assistant");
      if (hasReplyAfterFirstUser) {
        title = buildClientFallbackTitle(messages[firstUserIdx].content);
        titleGenerated = true;
      }
    }

    normalized.push({
      id: typeof item.id === "string" && item.id ? item.id : createConversationId(),
      title,
      titleGenerated,
      createdAt,
      updatedAt,
      messages,
      history,
    });
  }
  normalized.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  return normalized.slice(0, MAX_CONVERSATIONS_PER_CUSTOMER);
}

function saveConversationsForCustomer(sessionIdOverride = null) {
  if (state.isVisitor) return;
  const key = getConversationsStorageKey(sessionIdOverride);
  if (!key) return;
  const cleaned = normalizeConversationsList(state.conversations);
  state.conversations = cleaned;
  const payload = {
    version: 1,
    mode: state.mode,
    customerId: String(sessionIdOverride ?? state.rcycId ?? "").trim().toUpperCase(),
    conversations: cleaned,
  };
  try {
    safeStorageSet(key, JSON.stringify(payload));
  } catch (err) {
    // Fallback already handled inside safeStorageSet; guard JSON stringify just in case
  }
}

function loadConversationsForCustomer(sessionIdOverride = null) {
  if (state.isVisitor) return [];
  const convKey = getConversationsStorageKey(sessionIdOverride);
  if (!convKey) return [];

  let conversations = [];
  const rawConv = safeStorageGet(convKey);
  if (rawConv) {
    try {
      const parsed = JSON.parse(rawConv);
      const rawList = Array.isArray(parsed)
        ? parsed
        : parsed && Array.isArray(parsed.conversations)
        ? parsed.conversations
        : [];
      conversations = normalizeConversationsList(rawList);
    } catch (err) {
      safeStorageRemove(convKey);
      conversations = [];
    }
  }

  // Migrate any existing single saved chat into the first conversation
  const legacyKey = getLegacyChatStorageKey(sessionIdOverride);
  if (legacyKey) {
    const rawLegacy = safeStorageGet(legacyKey);
    if (rawLegacy) {
      try {
        const parsedLegacy = JSON.parse(rawLegacy);
        const legacyMessages = sanitizeUiMessages(parsedLegacy && parsedLegacy.messages);
        const firstUserIdx = legacyMessages.findIndex(
          (m) => m && m.role === "user" && typeof m.content === "string" && m.content.trim()
        );
        if (firstUserIdx !== -1) {
          const legacyHistory = sanitizeHistoryEntries(parsedLegacy && parsedLegacy.history);
          const legacyTs = Number(parsedLegacy.updatedAt) || Date.now();
          const hasReply = legacyMessages.slice(firstUserIdx + 1).some((m) => m.role === "assistant");
          const migratedConv = {
            id: createConversationId(),
            title: hasReply ? buildClientFallbackTitle(legacyMessages[firstUserIdx].content) : "New chat",
            titleGenerated: hasReply,
            createdAt: legacyTs,
            updatedAt: legacyTs,
            messages: legacyMessages,
            history: legacyHistory,
          };
          conversations = normalizeConversationsList([migratedConv, ...conversations]);
          state.conversations = conversations;
          saveConversationsForCustomer(sessionIdOverride);
        }
      } catch (err) {
        // Ignore corrupt legacy entry and remove it below
      } finally {
        safeStorageRemove(legacyKey);
      }
    }
  }

  return conversations;
}

function syncActiveConversation({ touchTimestamp = true } = {}) {
  if (state.isVisitor) return;
  const customerId = String(state.rcycId || "").trim();
  if (!customerId) return;

  const hasUserMsg = state.uiMessages.some((m) => m && m.role === "user" && m.content && m.content.trim());
  if (!hasUserMsg) {
    return;
  }

  const now = Date.now();
  const cappedMessages = state.uiMessages.slice(-MAX_MESSAGES_PER_CONVERSATION);
  const cappedHistory = state.history.slice(-MAX_MESSAGES_PER_CONVERSATION);
  state.uiMessages = cappedMessages;
  state.history = cappedHistory;

  let existingIdx = state.conversations.findIndex((c) => c.id === state.activeConversationId);
  if (existingIdx === -1) {
    const newId = state.activeConversationId || createConversationId();
    state.activeConversationId = newId;
    state.conversations.unshift({
      id: newId,
      title: "New chat",
      titleGenerated: false,
      createdAt: now,
      updatedAt: now,
      messages: [...cappedMessages],
      history: [...cappedHistory],
    });
  } else {
    const prev = state.conversations[existingIdx];
    state.conversations[existingIdx] = {
      ...prev,
      title: prev.title || "New chat",
      titleGenerated: Boolean(prev.titleGenerated),
      updatedAt: touchTimestamp ? now : prev.updatedAt || now,
      messages: [...cappedMessages],
      history: [...cappedHistory],
    };
  }

  setSavedActiveConversationId(state.activeConversationId, customerId);
  saveConversationsForCustomer(customerId);
  renderHistorySidebar();
}

function setConversationTitleOnce(conversationId, candidateTitle) {
  if (!conversationId) return;
  const idx = state.conversations.findIndex((c) => c.id === conversationId);
  if (idx === -1) return;
  const target = state.conversations[idx];
  if (target.titleGenerated) return;

  const cleaned = stripQuotesAndPiiFromTitle(candidateTitle);
  const finalTitle =
    cleaned && !["new chat", "new conversation"].includes(cleaned.toLowerCase())
      ? cleaned
      : "General question";

  state.conversations[idx] = {
    ...target,
    title: finalTitle,
    titleGenerated: true,
  };
  saveConversationsForCustomer();
  renderHistorySidebar();
}

async function requestConversationTitle(firstGuestMessage) {
  const fallback = buildClientFallbackTitle(firstGuestMessage);
  try {
    const res = await apiFetch("/api/conversations/title", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: firstGuestMessage }),
    });
    if (!res.ok) return fallback;
    const data = await res.json().catch(() => ({}));
    const cleaned = typeof data.title === "string" ? stripQuotesAndPiiFromTitle(data.title) : "";
    if (!cleaned || ["new chat", "new conversation"].includes(cleaned.toLowerCase())) {
      return fallback;
    }
    return cleaned;
  } catch (err) {
    return fallback;
  }
}

function isMobileViewport() {
  return typeof window !== "undefined" && window.innerWidth <= MOBILE_BREAKPOINT_PX;
}

function getSidebarStorageKey(mobile = isMobileViewport()) {
  return mobile ? SIDEBAR_OPEN_MOBILE_KEY : SIDEBAR_OPEN_DESKTOP_KEY;
}

function getSavedSidebarOpen(mobile = isMobileViewport()) {
  const raw = safeSessionGet(getSidebarStorageKey(mobile));
  if (raw === "true") return true;
  if (raw === "false") return false;
  return !mobile;
}

function applySidebarOpenState(isOpen, { persist = false } = {}) {
  const mobile = isMobileViewport();
  const open = Boolean(isOpen);
  state.sidebarOpen = open;

  if (persist) {
    safeSessionSet(getSidebarStorageKey(mobile), open ? "true" : "false");
  }

  if (el.workspaceMain) {
    el.workspaceMain.classList.toggle("is-sidebar-collapsed", !mobile && !open);
  }
  if (el.historySidebar && el.historyDrawerBackdrop) {
    if (mobile && open) {
      el.historySidebar.classList.add("is-open-mobile");
      el.historyDrawerBackdrop.classList.remove("hidden");
    } else {
      el.historySidebar.classList.remove("is-open-mobile");
      el.historyDrawerBackdrop.classList.add("hidden");
    }
  }
  if (el.sidebarToggleBtn) {
    el.sidebarToggleBtn.setAttribute("aria-expanded", String(open));
    el.sidebarToggleBtn.setAttribute("aria-label", open ? "Collapse sidebar" : "Open sidebar");
    el.sidebarToggleBtn.setAttribute("title", open ? "Collapse sidebar" : "Open sidebar");
  }
  if (el.openSidebarBtn) {
    const showOpenBtn = !open;
    el.openSidebarBtn.classList.toggle("hidden", !showOpenBtn);
    el.openSidebarBtn.setAttribute("aria-expanded", String(open));
  }
}

function closeHistoryDrawer({ persist = false } = {}) {
  if (isMobileViewport()) {
    applySidebarOpenState(false, { persist });
  } else if (el.historySidebar && el.historyDrawerBackdrop) {
    el.historySidebar.classList.remove("is-open-mobile");
    el.historyDrawerBackdrop.classList.add("hidden");
  }
}

function getGuestInitials(firstName, fullName = "") {
  const cleanFull = String(fullName || "").trim();
  if (cleanFull) {
    const parts = cleanFull.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
    }
    return parts[0].charAt(0).toUpperCase();
  }
  const cleanFirst = String(firstName || "").trim();
  return cleanFirst ? cleanFirst.charAt(0).toUpperCase() : "G";
}

function updateSidebarProfileRow() {
  if (!el.sidebarProfileAvatar || !el.sidebarProfileName) return;

  if (state.isVisitor) {
    el.sidebarProfileAvatar.textContent = "G";
    el.sidebarProfileName.textContent = "Guest";
    return;
  }

  if (state.mode === "informatica") {
    const me = state.me || {};
    const firstName = String(me.first_name || "").trim();
    const fullName = String(me.full_name || "").trim();
    const displayFirst = firstName || (fullName ? fullName.split(/\s+/)[0] : "Guest");
    el.sidebarProfileAvatar.textContent = getGuestInitials(displayFirst, fullName);
    el.sidebarProfileName.textContent = displayFirst;
    return;
  }

  const profile = state.profile || ANONYMOUS_FALLBACK_PROFILE;
  if (profile.guest_status === "anonymous" || !profile.first_name) {
    el.sidebarProfileAvatar.textContent = "G";
    el.sidebarProfileName.textContent = "Guest";
    return;
  }
  const fullName = `${profile.first_name || ""} ${profile.last_name || ""}`.trim();
  el.sidebarProfileAvatar.textContent = getGuestInitials(profile.first_name, fullName);
  el.sidebarProfileName.textContent = profile.first_name;
}

function getConversationDateGroup(rawUpdatedAt, nowInput = new Date()) {
  const now = nowInput instanceof Date ? nowInput : new Date(nowInput);
  const dt = rawUpdatedAt ? new Date(rawUpdatedAt) : now;
  if (Number.isNaN(dt.getTime())) return "Today";
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const updatedDayStart = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  if (updatedDayStart >= todayStart) return "Today";
  if (updatedDayStart >= todayStart - dayMs) return "Yesterday";
  if (updatedDayStart >= todayStart - 7 * dayMs) return "Previous 7 Days";
  return "Older";
}

function upsertLocalServerConversationSummary({ id, title, createdAt, updatedAt }) {
  if (!id) return;
  const existingIdx = state.conversations.findIndex((c) => c.id === id);
  const entry = {
    id,
    title: title || "New chat",
    titleGenerated: true,
    createdAt: createdAt || (existingIdx !== -1 ? state.conversations[existingIdx].createdAt : updatedAt) || new Date().toISOString(),
    updatedAt: updatedAt || new Date().toISOString(),
  };
  if (existingIdx !== -1) {
    state.conversations.splice(existingIdx, 1);
  }
  state.conversations.unshift(entry);
  renderHistorySidebar();
}

async function fetchServerConversations(query = state.historySearchQuery) {
  if (!isServerHistoryMode()) return [];
  const seq = ++state.conversationsFetchSeq;
  const trimmedQ = String(query || "").trim();
  const url = trimmedQ
    ? `/api/conversations?q=${encodeURIComponent(trimmedQ)}`
    : "/api/conversations";
  try {
    const res = await apiFetch(url);
    if (res.status === 401) {
      clearSessionToken();
      resetRuntimeSessionToLogin();
      return [];
    }
    if (!res.ok) return state.conversations;
    const data = await res.json().catch(() => ({}));
    if (seq !== state.conversationsFetchSeq) return state.conversations;
    const list = Array.isArray(data.conversations) ? data.conversations : [];
    state.conversations = list.map((c) => ({
      id: String(c.id),
      title: String(c.title || "New chat"),
      titleGenerated: true,
      createdAt: c.created_at,
      updatedAt: c.updated_at,
    }));
    renderHistorySidebar();
    return state.conversations;
  } catch (err) {
    return state.conversations;
  }
}

async function commitRenameConversation(conversationId, rawTitle) {
  const trimmed = String(rawTitle || "").trim();
  if (!trimmed || trimmed.length > 80) {
    state.renameError = "Title must be 1–80 characters.";
    renderHistorySidebar();
    return;
  }

  const target = state.conversations.find((c) => c.id === conversationId);
  if (target && trimmed === String(target.title || "").trim()) {
    state.renamingConversationId = null;
    state.renameError = "";
    renderHistorySidebar();
    return;
  }

  if (isServerHistoryMode()) {
    try {
      const res = await apiFetch(`/api/conversations/${encodeURIComponent(conversationId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });
      if (res.status === 401) {
        clearSessionToken();
        resetRuntimeSessionToLogin();
        return;
      }
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        state.renameError = errBody.detail || "Could not rename conversation.";
        renderHistorySidebar();
        return;
      }
      const updated = await res.json();
      const idx = state.conversations.findIndex((c) => c.id === conversationId);
      if (idx !== -1) {
        state.conversations[idx] = {
          ...state.conversations[idx],
          title: updated.title || trimmed,
        };
      }
      state.renamingConversationId = null;
      state.renameError = "";
      renderHistorySidebar();
      return;
    } catch (err) {
      state.renameError = "Could not rename conversation.";
      renderHistorySidebar();
      return;
    }
  }

  const idx = state.conversations.findIndex((c) => c.id === conversationId);
  if (idx !== -1) {
    state.conversations[idx] = {
      ...state.conversations[idx],
      title: trimmed,
      titleGenerated: true,
    };
    saveConversationsForCustomer();
  }
  state.renamingConversationId = null;
  state.renameError = "";
  renderHistorySidebar();
}

function getFilteredConversationsForSidebar() {
  const list = Array.isArray(state.conversations) ? state.conversations : [];
  if (isServerHistoryMode()) {
    return list;
  }
  const q = String(state.historySearchQuery || "").trim().toLowerCase();
  if (!q) return list;
  return list.filter((conv) => {
    if (String(conv.title || "").toLowerCase().includes(q)) return true;
    if (Array.isArray(conv.messages)) {
      return conv.messages.some((m) => String(m?.content || "").toLowerCase().includes(q));
    }
    return false;
  });
}

function renderHistorySidebar() {
  if (!el.historyList) return;
  el.historyList.innerHTML = "";

  const visibleList = getFilteredConversationsForSidebar();

  if (visibleList.length === 0) {
    const empty = document.createElement("div");
    empty.className = "history-empty";
    if (String(state.historySearchQuery || "").trim()) {
      empty.textContent = "No matching conversations.";
    } else if (state.isVisitor) {
      empty.textContent = "Sign in to save chat history.";
    } else {
      empty.textContent = "No conversations yet.";
    }
    el.historyList.appendChild(empty);
    return;
  }

  const groupOrder = ["Today", "Yesterday", "Previous 7 Days", "Older"];
  const grouped = new Map(groupOrder.map((g) => [g, []]));
  for (const conv of visibleList) {
    const grp = getConversationDateGroup(conv.updatedAt || conv.updated_at || conv.createdAt);
    (grouped.get(grp) || grouped.get("Older")).push(conv);
  }

  for (const groupName of groupOrder) {
    const groupItems = grouped.get(groupName) || [];
    if (groupItems.length === 0) continue;

    const groupLabel = document.createElement("div");
    groupLabel.className = "history-group-label";
    groupLabel.textContent = groupName;
    el.historyList.appendChild(groupLabel);

    for (const conv of groupItems) {
      const item = document.createElement("div");
      item.className = "history-item";
      item.setAttribute("role", "listitem");
      if (conv.id === state.activeConversationId) {
        item.classList.add("is-active");
      }
      if (state.pendingDeleteConversationId === conv.id) {
        item.classList.add("is-confirming-delete");
      }
      if (state.openRowMenuConversationId === conv.id) {
        item.classList.add("is-menu-open");
      }

      const mainRow = document.createElement("div");
      mainRow.className = "history-item-main";

      const displayTitle = isServerHistoryMode()
        ? String(conv.title || "New chat")
        : stripQuotesAndPiiFromTitle(conv.title) || "New chat";

      if (state.renamingConversationId === conv.id) {
        const renameInput = document.createElement("input");
        renameInput.type = "text";
        renameInput.className = "history-rename-input";
        renameInput.maxLength = 80;
        renameInput.value = displayTitle;
        renameInput.setAttribute("aria-label", `Rename conversation ${displayTitle}`);
        renameInput.addEventListener("click", (e) => e.stopPropagation());
        renameInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            commitRenameConversation(conv.id, renameInput.value);
          } else if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            state.renamingConversationId = null;
            state.renameError = "";
            renderHistorySidebar();
          }
        });
        mainRow.appendChild(renameInput);
        setTimeout(() => {
          try {
            if (typeof renameInput.focus === "function") renameInput.focus();
            if (typeof renameInput.select === "function") renameInput.select();
          } catch (err) {
            // Ignore focus error in stub
          }
        }, 0);
      } else {
        const selectBtn = document.createElement("button");
        selectBtn.type = "button";
        selectBtn.className = "history-item-select";
        selectBtn.setAttribute("aria-current", conv.id === state.activeConversationId ? "true" : "false");

        const titleEl = document.createElement("span");
        titleEl.className = "history-item-title";
        titleEl.textContent = displayTitle;
        titleEl.title = displayTitle;

        selectBtn.appendChild(titleEl);
        selectBtn.addEventListener("click", () => {
          state.openRowMenuConversationId = null;
          loadConversationById(conv.id);
          if (isMobileViewport()) {
            applySidebarOpenState(false, { persist: false });
          }
        });
        mainRow.appendChild(selectBtn);
      }

      const menuWrap = document.createElement("div");
      menuWrap.className = "history-row-menu-wrap";

      const menuBtn = document.createElement("button");
      menuBtn.type = "button";
      menuBtn.className = "history-row-menu-btn";
      menuBtn.setAttribute("aria-label", `Conversation actions for ${displayTitle}`);
      menuBtn.setAttribute("aria-haspopup", "menu");
      menuBtn.setAttribute("aria-expanded", String(state.openRowMenuConversationId === conv.id));
      menuBtn.title = "Conversation options";
      menuBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="5" cy="12" r="2"></circle>
          <circle cx="12" cy="12" r="2"></circle>
          <circle cx="19" cy="12" r="2"></circle>
        </svg>
      `;
      menuBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        state.openRowMenuConversationId =
          state.openRowMenuConversationId === conv.id ? null : conv.id;
        renderHistorySidebar();
      });
      menuWrap.appendChild(menuBtn);

      if (state.openRowMenuConversationId === conv.id) {
        const popover = document.createElement("div");
        popover.className = "history-row-popover";
        popover.setAttribute("role", "menu");

        const renameAction = document.createElement("button");
        renameAction.type = "button";
        renameAction.className = "history-row-action";
        renameAction.setAttribute("role", "menuitem");
        renameAction.textContent = "Rename";
        renameAction.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          state.openRowMenuConversationId = null;
          state.pendingDeleteConversationId = null;
          state.renamingConversationId = conv.id;
          state.renameError = "";
          renderHistorySidebar();
        });

        const deleteAction = document.createElement("button");
        deleteAction.type = "button";
        deleteAction.className = "history-row-action history-row-action-danger";
        deleteAction.setAttribute("role", "menuitem");
        deleteAction.textContent = "Delete";
        deleteAction.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          state.openRowMenuConversationId = null;
          state.renamingConversationId = null;
          state.renameError = "";
          state.pendingDeleteConversationId = conv.id;
          renderHistorySidebar();
        });

        popover.appendChild(renameAction);
        popover.appendChild(deleteAction);
        menuWrap.appendChild(popover);
      }

      mainRow.appendChild(menuWrap);
      item.appendChild(mainRow);

      if (state.renamingConversationId === conv.id && state.renameError) {
        const errDiv = document.createElement("div");
        errDiv.className = "history-rename-error";
        errDiv.setAttribute("role", "alert");
        errDiv.textContent = state.renameError;
        item.appendChild(errDiv);
      }

      if (state.pendingDeleteConversationId === conv.id) {
        const confirmBar = document.createElement("div");
        confirmBar.className = "history-confirm-bar";

        const promptSpan = document.createElement("span");
        promptSpan.textContent = "Delete this conversation? This cannot be undone.";

        const actions = document.createElement("div");
        actions.className = "history-confirm-actions";

        const yesBtn = document.createElement("button");
        yesBtn.type = "button";
        yesBtn.className = "history-confirm-yes";
        yesBtn.textContent = "Delete";
        yesBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          deleteConversationById(conv.id);
        });

        const noBtn = document.createElement("button");
        noBtn.type = "button";
        noBtn.className = "history-confirm-no";
        noBtn.textContent = "Cancel";
        noBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          state.pendingDeleteConversationId = null;
          renderHistorySidebar();
        });

        actions.appendChild(yesBtn);
        actions.appendChild(noBtn);
        confirmBar.appendChild(promptSpan);
        confirmBar.appendChild(actions);
        item.appendChild(confirmBar);
      }

      el.historyList.appendChild(item);
    }
  }
}

function getWelcomeHeading() {
  if (state.isVisitor) {
    return "How can I help you today?";
  }
  if (state.mode === "informatica") {
    const me = state.me;
    return me && me.first_name
      ? `How can I help you today, ${me.first_name}?`
      : "How can I help you today?";
  }
  const profile = state.profile || ANONYMOUS_FALLBACK_PROFILE;
  if (profile.guest_status === "anonymous" || !profile.first_name) {
    return "How can I help you today?";
  }
  return `How can I help you today, ${profile.first_name}?`;
}

function removeWelcomeSection() {
  const existing = document.getElementById("welcomeSection");
  if (existing) {
    existing.remove();
  }
}

function renderWelcomeSection() {
  if (!el.chatMessages) return;
  removeWelcomeSection();

  const section = document.createElement("section");
  section.id = "welcomeSection";
  section.className = "welcome-section";
  section.setAttribute("aria-label", "Welcome");

  const copy = document.createElement("div");
  copy.className = "welcome-copy";

  const heading = document.createElement("h2");
  heading.className = "welcome-heading";
  heading.textContent = getWelcomeHeading();

  copy.appendChild(heading);
  section.appendChild(copy);

  const grid = document.createElement("div");
  grid.className = "welcome-cards-grid";

  for (const card of WELCOME_CARDS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "welcome-action-card";
    btn.setAttribute("data-focus", card.focus);

    const iconWrap = document.createElement("span");
    iconWrap.className = "welcome-card-icon";
    iconWrap.setAttribute("aria-hidden", "true");
    iconWrap.innerHTML = card.icon;

    const titleEl = document.createElement("span");
    titleEl.className = "welcome-card-title";
    titleEl.textContent = card.title;

    btn.appendChild(iconWrap);
    btn.appendChild(titleEl);

    btn.addEventListener("click", () => {
      sendMessage(card.title, { focus: card.focus });
    });

    grid.appendChild(btn);
  }

  section.appendChild(grid);
  el.chatMessages.appendChild(section);
}

function hasSentUserMessage() {
  return state.uiMessages.some((m) => m && m.role === "user" && m.content && m.content.trim());
}

function clearFollowupIdleTimer() {
  if (state.followupIdleTimer !== null) {
    clearTimeout(state.followupIdleTimer);
    state.followupIdleTimer = null;
  }
}

function renderPromptChips(items, { isStarting = false } = {}) {
  if (!el.quickPrompts) return;
  el.quickPrompts.innerHTML = "";
  for (const item of items) {
    const label = isStarting ? item.label : String(item || "").trim();
    const promptText = isStarting ? item.prompt : label;
    if (!label || !promptText) continue;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quick-pill";
    btn.setAttribute("data-prompt", promptText);
    if (isStarting && item.icon) {
      btn.innerHTML = item.icon;
    }
    const span = document.createElement("span");
    span.textContent = label;
    btn.appendChild(span);
    btn.addEventListener("click", () => {
      sendMessage(promptText);
    });
    el.quickPrompts.appendChild(btn);
  }
}

function setChipsVisible(visible) {
  if (!el.quickPrompts) return;
  el.quickPrompts.classList.toggle("is-chips-hidden", !visible);
  el.quickPrompts.setAttribute("aria-hidden", String(!visible));
  el.quickPrompts.querySelectorAll("button").forEach((btn) => {
    btn.tabIndex = visible ? 0 : -1;
    btn.disabled = !visible;
  });
}

function hideChips({ clearPending = false } = {}) {
  clearFollowupIdleTimer();
  if (clearPending) {
    state.pendingSuggestedReplies = [];
  }
  setChipsVisible(false);
}

function showStartingChips() {
  clearFollowupIdleTimer();
  state.pendingSuggestedReplies = [];
  const chips = state.isVisitor ? VISITOR_STARTING_CHIPS : STARTING_CHIPS;
  renderPromptChips(chips, { isStarting: true });
  setChipsVisible(true);
}

function scheduleFollowupChips(replies) {
  clearFollowupIdleTimer();
  const list = Array.isArray(replies)
    ? replies.map((s) => String(s || "").trim()).filter(Boolean).slice(0, 3)
    : [];
  state.pendingSuggestedReplies = list;
  setChipsVisible(false);
  if (list.length === 0 || state.busy) {
    return;
  }
  state.followupIdleTimer = setTimeout(() => {
    state.followupIdleTimer = null;
    if (state.busy || !hasSentUserMessage()) return;
    if (el.messageInput && el.messageInput.value.trim() !== "") return;
    if (!Array.isArray(state.pendingSuggestedReplies) || state.pendingSuggestedReplies.length === 0) return;
    renderPromptChips(state.pendingSuggestedReplies, { isStarting: false });
    if (el.quickPrompts) {
      void el.quickPrompts.offsetWidth;
    }
    setChipsVisible(true);
  }, FOLLOWUP_CHIPS_IDLE_MS);
}

function formatFileSize(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function showAttachmentError(message) {
  if (!el.attachmentError) return;
  el.attachmentError.textContent = message;
  el.attachmentError.classList.remove("hidden");
}

function hideAttachmentError() {
  if (!el.attachmentError) return;
  el.attachmentError.textContent = "";
  el.attachmentError.classList.add("hidden");
}

function renderAttachmentChip() {
  if (!el.attachmentChipWrap || !el.attachmentFileName || !el.attachmentFileSize) return;
  if (!state.pendingAttachment) {
    el.attachmentChipWrap.classList.add("hidden");
    el.attachmentFileName.textContent = "";
    el.attachmentFileSize.textContent = "";
    return;
  }
  el.attachmentFileName.textContent = state.pendingAttachment.name;
  el.attachmentFileSize.textContent = formatFileSize(state.pendingAttachment.size);
  el.attachmentChipWrap.classList.remove("hidden");
}

function clearPendingAttachment({ clearError = true } = {}) {
  state.pendingAttachment = null;
  if (el.fileAttachInput) {
    el.fileAttachInput.value = "";
  }
  renderAttachmentChip();
  if (clearError) {
    hideAttachmentError();
  }
}

function resolveAttachmentMime(file) {
  const name = String(file?.name || "").trim();
  const dotIdx = name.lastIndexOf(".");
  const ext = dotIdx >= 0 ? name.slice(dotIdx).toLowerCase() : "";
  const expectedMime = ALLOWED_ATTACHMENT_EXT_MIME[ext];
  if (!expectedMime) {
    return null;
  }
  const reportedMime = String(file?.type || "").trim().toLowerCase();
  if (reportedMime && reportedMime !== expectedMime) {
    if (!(expectedMime === "image/jpeg" && reportedMime === "image/jpg")) {
      return null;
    }
  }
  return expectedMime;
}

function handleSelectedFile(file) {
  if (!file) return;
  hideAttachmentError();

  const resolvedMime = resolveAttachmentMime(file);
  if (!resolvedMime) {
    clearPendingAttachment({ clearError: false });
    showAttachmentError("Unsupported file type. Please attach a PDF, TXT, PNG, JPG, or WEBP file.");
    return;
  }

  if (file.size <= 0) {
    clearPendingAttachment({ clearError: false });
    showAttachmentError("The selected file is empty.");
    return;
  }

  if (file.size > MAX_ATTACHMENT_BYTES) {
    clearPendingAttachment({ clearError: false });
    showAttachmentError("File is too large. Maximum size is 10 MB.");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const result = typeof reader.result === "string" ? reader.result : "";
    const commaIdx = result.indexOf(",");
    const base64Data = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
    if (!base64Data) {
      clearPendingAttachment({ clearError: false });
      showAttachmentError("Could not read the selected file.");
      return;
    }
    state.pendingAttachment = {
      name: file.name,
      mime_type: resolvedMime,
      size: file.size,
      data_base64: base64Data,
    };
    renderAttachmentChip();
  };
  reader.onerror = () => {
    clearPendingAttachment({ clearError: false });
    showAttachmentError("Could not read the selected file.");
  };
  reader.readAsDataURL(file);
}

const DEFAULT_COMPOSER_PLACEHOLDER =
  "Ask MARIS about a voyage, dining, preferences, or onboard experience...";
let activeSpeechRecognition = null;
let dictationBaseText = "";

function getSpeechRecognitionConstructor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function showVoiceError(message) {
  if (!el.voiceError) return;
  el.voiceError.textContent = message;
  el.voiceError.classList.remove("hidden");
}

function hideVoiceError() {
  if (!el.voiceError) return;
  el.voiceError.textContent = "";
  el.voiceError.classList.add("hidden");
}

function syncVoiceButtonUi(listening) {
  state.voiceListening = Boolean(listening);
  if (el.voiceInputBtn) {
    el.voiceInputBtn.classList.toggle("is-listening", state.voiceListening);
    el.voiceInputBtn.setAttribute("aria-pressed", String(state.voiceListening));
    el.voiceInputBtn.setAttribute(
      "aria-label",
      state.voiceListening ? "Stop dictation" : "Dictate message"
    );
    el.voiceInputBtn.title = state.voiceListening ? "Stop dictation" : "Dictate message";
  }
  if (el.chatForm) {
    el.chatForm.classList.toggle("is-listening", state.voiceListening);
  }
  if (el.messageInput) {
    el.messageInput.placeholder = state.voiceListening
      ? "Listening... speak your inquiry"
      : DEFAULT_COMPOSER_PLACEHOLDER;
  }
}

function stopVoiceRecognition({ abort = false } = {}) {
  const rec = activeSpeechRecognition;
  activeSpeechRecognition = null;
  dictationBaseText = el.messageInput ? el.messageInput.value : "";
  syncVoiceButtonUi(false);
  if (rec) {
    try {
      if (abort && typeof rec.abort === "function") {
        rec.abort();
      } else if (typeof rec.stop === "function") {
        rec.stop();
      }
    } catch (err) {
      // Ignore already-stopped recognition errors
    }
  }
}

function mapSpeechRecognitionError(errorCode) {
  switch (String(errorCode || "").toLowerCase()) {
    case "aborted":
      return "";
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone access is blocked. Click the site settings icon next to the browser address bar, set Microphone to Allow, and reload. If you are viewing inside an embedded preview that blocks mic access, open the app URL in its own browser tab.";
    case "audio-capture":
      return "No microphone was found. Check your microphone connection.";
    case "no-speech":
      return "No speech was detected. Please try speaking again.";
    case "network":
      return "Voice dictation requires an active network connection in this browser.";
    default:
      return "Voice dictation encountered an issue. Please try again.";
  }
}

function startVoiceRecognition() {
  if (state.busy) return;
  hideVoiceError();
  hideAttachmentError();

  const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
  if (!SpeechRecognitionCtor) {
    syncVoiceButtonUi(false);
    showVoiceError("Voice dictation is not supported in this browser.");
    return;
  }

  if (activeSpeechRecognition) {
    stopVoiceRecognition({ abort: true });
  }

  const recognition = new SpeechRecognitionCtor();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.lang =
    typeof navigator !== "undefined" && navigator.language ? navigator.language : "en-US";

  dictationBaseText = el.messageInput ? el.messageInput.value : "";
  activeSpeechRecognition = recognition;
  syncVoiceButtonUi(true);

  recognition.onstart = () => {
    if (activeSpeechRecognition !== recognition) return;
    syncVoiceButtonUi(true);
  };

  recognition.onresult = (event) => {
    if (activeSpeechRecognition !== recognition || !event || !event.results) return;
    let finalTranscript = "";
    let interimTranscript = "";
    for (let i = 0; i < event.results.length; i += 1) {
      const result = event.results[i];
      const alt = result && result[0];
      const piece = alt && alt.transcript ? String(alt.transcript) : "";
      if (!piece) continue;
      if (result.isFinal) {
        finalTranscript += piece;
      } else {
        interimTranscript += piece;
      }
    }
    const spoken = `${finalTranscript}${interimTranscript}`.trimStart();
    const prefix = dictationBaseText
      ? /\s$/.test(dictationBaseText)
        ? dictationBaseText
        : `${dictationBaseText} `
      : "";
    const nextValue = spoken ? `${prefix}${spoken}` : dictationBaseText;
    if (el.messageInput) {
      el.messageInput.value = nextValue;
      autoResizeMessageInput(el.messageInput);
    }
    if (hasSentUserMessage() && nextValue.trim()) {
      hideChips({ clearPending: false });
    }
  };

  recognition.onerror = (event) => {
    if (activeSpeechRecognition !== recognition) return;
    const msg = mapSpeechRecognitionError(event && event.error);
    activeSpeechRecognition = null;
    syncVoiceButtonUi(false);
    if (msg) {
      showVoiceError(msg);
    }
  };

  recognition.onend = () => {
    if (activeSpeechRecognition !== recognition) return;
    activeSpeechRecognition = null;
    dictationBaseText = el.messageInput ? el.messageInput.value : "";
    syncVoiceButtonUi(false);
  };

  try {
    recognition.start();
  } catch (err) {
    activeSpeechRecognition = null;
    syncVoiceButtonUi(false);
    showVoiceError("Could not start voice dictation. Please try again.");
  }
}

function toggleVoiceRecognition() {
  if (state.busy) return;
  if (state.voiceListening) {
    stopVoiceRecognition();
    if (el.messageInput && typeof el.messageInput.focus === "function") {
      el.messageInput.focus();
    }
  } else {
    startVoiceRecognition();
  }
}

function startNewConversation() {
  stopVoiceRecognition({ abort: true });
  hideVoiceError();
  state.activeConversationId = null;
  state.pendingDeleteConversationId = null;
  state.openRowMenuConversationId = null;
  state.renamingConversationId = null;
  state.renameError = "";
  state.autoScrollPinned = true;
  state.history = [];
  state.uiMessages = [];
  clearPendingAttachment();
  clearSavedActiveConversationId();
  el.chatMessages.innerHTML = "";
  if (state.mode === "informatica") {
    renderEscalation(null);
  }
  renderWelcomeSection();
  hideChips({ clearPending: true });
  renderHistorySidebar();
  if (isMobileViewport()) {
    applySidebarOpenState(false, { persist: false });
  }
  if (el.messageInput) {
    autoResizeMessageInput(el.messageInput);
    el.messageInput.focus();
  }
}

async function loadConversationById(conversationId) {
  state.openRowMenuConversationId = null;
  state.renamingConversationId = null;
  state.renameError = "";
  state.pendingDeleteConversationId = null;

  if (isServerHistoryMode()) {
    try {
      const res = await apiFetch(`/api/conversations/${encodeURIComponent(conversationId)}`);
      if (res.status === 401) {
        clearSessionToken();
        resetRuntimeSessionToLogin();
        return;
      }
      if (res.status === 404 || !res.ok) {
        state.conversations = state.conversations.filter((c) => c.id !== conversationId);
        startNewConversation();
        return;
      }
      const conv = await res.json();
      state.activeConversationId = conv.id;
      clearPendingAttachment();
      setSavedActiveConversationId(conv.id);
      const msgs = Array.isArray(conv.messages) ? conv.messages : [];
      state.uiMessages = msgs.map((m) => ({
        id: m.id,
        conversationId: conv.id,
        role: m.role,
        content: m.text,
        createdAt: m.created_at,
        vote: m.vote || null,
        recommendations: [],
        referencedVoyages: [],
        suggestedReplies: [],
      }));
      state.history = msgs.map((m) => ({
        role: m.role,
        content: m.text,
        voyage_ids: [],
      }));
      el.chatMessages.innerHTML = "";
      removeWelcomeSection();
      renderEscalation(null);
      for (const msg of state.uiMessages) {
        appendMessage(
          {
            role: msg.role,
            content: msg.content,
            conversationId: conv.id,
            messageId: msg.id,
            createdAt: msg.createdAt,
            vote: msg.vote,
          },
          { persist: false, forceScroll: true }
        );
      }
      if (!hasSentUserMessage()) {
        renderWelcomeSection();
        hideChips({ clearPending: true });
      } else {
        hideChips({ clearPending: true });
      }
      scrollChatToBottom({ force: true });
      renderHistorySidebar();
      return;
    } catch (err) {
      return;
    }
  }

  const conv = state.conversations.find((c) => c.id === conversationId);
  if (!conv) return;
  state.activeConversationId = conv.id;
  clearPendingAttachment();
  setSavedActiveConversationId(conv.id);
  state.history = sanitizeHistoryEntries(conv.history);
  state.uiMessages = sanitizeUiMessages(conv.messages);
  el.chatMessages.innerHTML = "";
  removeWelcomeSection();
  for (const msg of state.uiMessages) {
    appendMessage(msg, { persist: false, forceScroll: true });
  }
  if (!hasSentUserMessage()) {
    renderWelcomeSection();
    hideChips({ clearPending: true });
  } else {
    const lastAssistant = [...state.uiMessages].reverse().find((m) => m.role === "assistant");
    scheduleFollowupChips(lastAssistant ? lastAssistant.suggestedReplies : []);
  }
  scrollChatToBottom({ force: true });
  renderHistorySidebar();
}

async function deleteConversationById(conversationId) {
  const wasActive = state.activeConversationId === conversationId;
  state.pendingDeleteConversationId = null;
  state.openRowMenuConversationId = null;
  state.renamingConversationId = null;
  state.renameError = "";

  if (isServerHistoryMode()) {
    try {
      const res = await apiFetch(`/api/conversations/${encodeURIComponent(conversationId)}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        clearSessionToken();
        resetRuntimeSessionToLogin();
        return;
      }
      if (!res.ok && res.status !== 404) {
        renderHistorySidebar();
        return;
      }
    } catch (err) {
      renderHistorySidebar();
      return;
    }
    state.conversations = state.conversations.filter((c) => c.id !== conversationId);
    if (wasActive) {
      if (state.conversations.length > 0) {
        await loadConversationById(state.conversations[0].id);
      } else {
        startNewConversation();
      }
    } else {
      renderHistorySidebar();
    }
    return;
  }

  state.conversations = state.conversations.filter((c) => c.id !== conversationId);
  saveConversationsForCustomer();

  if (wasActive) {
    if (state.conversations.length > 0) {
      loadConversationById(state.conversations[0].id);
    } else {
      startNewConversation();
    }
  } else {
    renderHistorySidebar();
  }
}

/**
 * Safely renders limited inline markdown (**bold**, *italic*, `code`) into DOM nodes
 * without allowing any raw HTML injection.
 */
function appendFormattedInline(parentEl, rawText) {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(rawText)) !== null) {
    if (match.index > lastIndex) {
      parentEl.appendChild(document.createTextNode(rawText.slice(lastIndex, match.index)));
    }
    const token = match[0];
    let node;
    if (token.startsWith("**") && token.endsWith("**")) {
      node = document.createElement("strong");
      node.textContent = token.slice(2, -2).replace(/`/g, "");
    } else if (token.startsWith("*") && token.endsWith("*")) {
      node = document.createElement("em");
      node.textContent = token.slice(1, -1);
    } else {
      node = document.createElement("code");
      node.className = "mono";
      node.textContent = token.slice(1, -1);
    }
    parentEl.appendChild(node);
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < rawText.length) {
    parentEl.appendChild(document.createTextNode(rawText.slice(lastIndex)));
  }
}

function buildSanitizedMessageFragment(rawText) {
  const frag = document.createDocumentFragment();
  const lines = String(rawText ?? "").split("\n");
  let activeList = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || /^\d+\.\s+/.test(trimmed)) {
      if (!activeList) {
        activeList = document.createElement("ul");
        frag.appendChild(activeList);
      }
      const li = document.createElement("li");
      const itemText = trimmed.replace(/^[-*]\s+/, "").replace(/^\d+\.\s+/, "");
      appendFormattedInline(li, itemText);
      activeList.appendChild(li);
    } else {
      if (activeList) {
        activeList = null;
      }
      if (trimmed) {
        const p = document.createElement("p");
        appendFormattedInline(p, trimmed);
        frag.appendChild(p);
      }
    }
  }
  return frag;
}

function formatCurrency(value) {
  return `$${Number(value || 0).toLocaleString("en-US")}`;
}

function renderProfile(profile, bookings = [], escalation = null) {
  state.profile = profile;
  state.bookings = bookings || [];

  const isAnon = profile.guest_status === "anonymous";
  const isKnown = profile.guest_status === "returning" || profile.guest_status === "new";
  const consentOn = Boolean(isKnown && profile.personalization_consent);

  updateSidebarProfileRow();
  el.profileKicker.textContent = isAnon ? "Visitor Details" : "Guest Details";
  el.profileName.textContent = isAnon
    ? "Anonymous Visitor"
    : `${profile.first_name} ${profile.last_name}`.trim();

  el.profileStatusSubtitle.textContent = isAnon
    ? "Browsing without profile"
    : profile.guest_status === "new"
    ? `New Guest · ${profile.loyalty_tier}`
    : `Returning Guest · ${profile.loyalty_tier}`;

  el.vipBadge.classList.add("hidden");
  el.profileRcycId.textContent = profile.rcyc_id;

  el.consentOffNotice.classList.toggle("hidden", !(isKnown && !consentOn));

  if (isAnon) {
    el.attrConsent.textContent = "Personalization is off";
    el.attrPreferredRegions.textContent = "Not set";
    el.attrSuiteAncillary.textContent = "Not set";
    el.metricVoyages.textContent = "0";
    el.attrPrevRegion.textContent = "None";
    el.metricBooking.textContent = "None";
    el.specialNotesRow.classList.add("hidden");
    el.complaintRow.classList.add("hidden");
  } else if (!consentOn) {
    el.attrConsent.textContent = "No · Personalization is off";
    el.attrPreferredRegions.textContent = "Hidden (personalization off)";
    el.attrSuiteAncillary.textContent = "Hidden (personalization off)";
    el.metricVoyages.textContent = "Hidden";
    el.attrPrevRegion.textContent = "Hidden";
    el.metricBooking.textContent = "Hidden";
    el.specialNotesRow.classList.add("hidden");
    el.complaintRow.classList.add("hidden");
  } else {
    el.attrConsent.textContent = "Yes";
    el.attrPreferredRegions.textContent =
      (profile.preferred_destinations || []).join(", ") || "None";

    const ancillaryStr = (profile.ancillary_purchase_preferences || []).join(", ");
    el.attrSuiteAncillary.textContent = ancillaryStr
      ? `${profile.preferred_suite} · ${ancillaryStr}`
      : profile.preferred_suite || "Not specified";

    el.metricVoyages.textContent = String(profile.past_voyages ?? 0);
    el.attrPrevRegion.textContent = profile.previous_voyage_region || "None";

    if (state.bookings.length === 0) {
      el.metricBooking.textContent = "None";
    } else if (state.bookings.length === 1) {
      el.metricBooking.textContent = `${state.bookings[0].booking_id} (${state.bookings[0].voyage_id})`;
    } else {
      el.metricBooking.textContent = `${state.bookings.length} bookings (${state.bookings
        .map((b) => b.booking_id)
        .join(", ")})`;
    }

    el.specialNotesRow.classList.add("hidden");

    const hasOpenComplaint = Boolean(profile.open_complaint_status || escalation === true || escalation?.escalated);
    if (hasOpenComplaint) {
      el.complaintRow.classList.remove("hidden");
      el.attrComplaint.textContent = "Open service inquiry on file — Experience Ambassador available";
    } else {
      el.complaintRow.classList.add("hidden");
    }
  }

  const normalizedEsc =
    typeof escalation === "boolean"
      ? escalation
        ? {
            escalated: true,
            reason: "Open service inquiry on file requiring Experience Ambassador follow-up.",
            handoff_note: "I've noted this for an Experience Ambassador; in this prototype no notification is sent yet.",
            context_packet: null,
          }
        : null
      : escalation;
  renderEscalation(normalizedEsc);
}

function renderEscalation(escalation) {
  if (escalation && escalation.escalated) {
    el.escalationBanner.classList.remove("hidden");
    el.escalationReasonText.textContent = escalation.reason;
    el.escalationNoteText.textContent = escalation.handoff_note;
    if (escalation.context_packet) {
      el.toggleContextPacketBtn.classList.remove("hidden");
      el.escalationPacketPre.textContent = JSON.stringify(escalation.context_packet, null, 2);
    } else {
      el.toggleContextPacketBtn.classList.add("hidden");
      el.escalationPacketPre.classList.add("hidden");
      el.escalationPacketPre.textContent = "";
    }

    el.profileEscalationBadge.textContent = "Escalated to an Experience Ambassador";
    el.profileEscalationBadge.className = "status-pill-escalated";
    el.profileEscalationDetail.textContent = escalation.reason;
    el.profileEscalationDetail.classList.remove("hidden");

    el.conciergeStatusIndicator.classList.add("is-escalated");
    el.conciergeStatusText.textContent = "Ambassador Requested";
  } else {
    el.escalationBanner.classList.add("hidden");
    el.escalationPacketPre.classList.add("hidden");
    el.profileEscalationBadge.textContent = "None";
    el.profileEscalationBadge.className = "status-pill-nominal";
    el.profileEscalationDetail.classList.add("hidden");

    el.conciergeStatusIndicator.classList.remove("is-escalated");
    el.conciergeStatusText.textContent = "Concierge Online";
  }
}

function updateDemoInsights(data = null) {
  if (!data) {
    el.insightEngineText.textContent = "Awaiting inquiry…";
    el.usedFieldsList.textContent = "None";
    el.insightScoreBreakdown.textContent = "No active scored recommendations.";
    return;
  }

  const engineLabel = data.llm_provider_used || "rule_based";
  const fallbackNote = data.llm_fallback_triggered ? " (fallback)" : "";
  const consentLabel = data.consent_applied ? "Personalization Active" : "Personalization Off";
  el.insightEngineText.textContent = `${engineLabel}${fallbackNote} · ${consentLabel}`;

  el.usedFieldsList.textContent =
    data.used_profile_fields && data.used_profile_fields.length > 0
      ? data.used_profile_fields.join(" · ")
      : "None (0 profile fields used)";

  el.insightScoreBreakdown.innerHTML = "";
  if (data.recommendations && data.recommendations.length > 0) {
    for (const rec of data.recommendations) {
      const row = document.createElement("div");
      row.className = "insight-score-row";

      const title = document.createElement("strong");
      title.textContent = `${rec.voyage.voyage_id} (${rec.voyage.voyage_name}): ${rec.score}/100`;

      const bd = rec.score_breakdown || {};
      const detail = document.createElement("span");
      detail.className = "mono";
      detail.textContent = `region:+${bd.preferred_region ?? 0} · focus:+${bd.interest_focus ?? 0} · suite:+${bd.preferred_suite_availability ?? 0} · new_region:+${bd.new_region_vs_last_voyage ?? 0}`;

      row.appendChild(title);
      row.appendChild(detail);
      el.insightScoreBreakdown.appendChild(row);
    }
  } else {
    el.insightScoreBreakdown.textContent = "No scored recommendations in last turn.";
  }
}

function createMarisAvatar() {
  const wrap = document.createElement("div");
  wrap.className = "maris-avatar";
  wrap.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M18 5L29 24H18V5Z" fill="var(--gold)"/>
      <path d="M16 9L8 24H16V9Z" fill="var(--gold)" fill-opacity="0.82"/>
      <path d="M5 26.5H31L27.5 30.5H8.5L5 26.5Z" fill="var(--gold)"/>
    </svg>
  `;
  return wrap;
}

function toPlainTextReply(rawText) {
  return String(rawText ?? "")
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/`([^`\n]+)`/g, "$1")
    .trim();
}

function selectReplyTextElement(targetEl) {
  try {
    if (typeof window === "undefined" || !window.getSelection || !document.createRange || !targetEl) {
      return false;
    }
    const range = document.createRange();
    range.selectNodeContents(targetEl);
    const selection = window.getSelection();
    if (!selection) return false;
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  } catch (err) {
    return false;
  }
}

function showCopyButtonFeedback(btnEl, labelEl, message, durationMs = 1500) {
  if (!btnEl || !labelEl) return;
  if (btnEl._copyTimer) {
    clearTimeout(btnEl._copyTimer);
  }
  labelEl.textContent = message;
  labelEl.classList.remove("hidden");
  btnEl.classList.add("is-feedback-active");
  btnEl._copyTimer = setTimeout(() => {
    labelEl.textContent = "";
    labelEl.classList.add("hidden");
    btnEl.classList.remove("is-feedback-active");
    btnEl._copyTimer = null;
  }, durationMs);
}

function showTypingIndicator(label = "MARIS is thinking...") {
  if (el.typingIndicatorText) {
    el.typingIndicatorText.textContent = label;
  }
  if (el.typingIndicator) {
    el.typingIndicator.classList.remove("is-idle");
    el.typingIndicator.setAttribute("aria-hidden", "false");
  }
}

function hideTypingIndicator() {
  if (el.typingIndicator) {
    el.typingIndicator.classList.add("is-idle");
    el.typingIndicator.setAttribute("aria-hidden", "true");
  }
}

function buildVoyageCardsRow(cardsToRender) {
  if (!cardsToRender || cardsToRender.length === 0) return null;
  const cardsRow = document.createElement("div");
  cardsRow.className = "voyage-cards-row";

  for (const v of cardsToRender) {
    const cardBtn = document.createElement("button");
    cardBtn.type = "button";
    cardBtn.className = "voyage-mini-card";

    const leftDiv = document.createElement("div");
    leftDiv.className = "voyage-mini-left";

    const tileDiv = document.createElement("div");
    tileDiv.className = "voyage-sail-tile";
    tileDiv.setAttribute("aria-hidden", "true");
    tileDiv.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 36 36" fill="none">
        <path d="M18 6L28 24H18V6Z" fill="var(--sail-primary)"/>
        <path d="M16 10L9 24H16V10Z" fill="var(--sail-secondary)"/>
        <path d="M6 26H30L27 29.5H9L6 26Z" fill="var(--sail-primary)"/>
      </svg>
    `;

    const infoDiv = document.createElement("div");
    infoDiv.className = "voyage-mini-info";

    const titleDiv = document.createElement("div");
    titleDiv.className = "voyage-mini-title";
    titleDiv.textContent = v.voyage_name;

    const subDiv = document.createElement("div");
    subDiv.className = "voyage-mini-sub";
    subDiv.textContent = `${v.duration} nights | From ${formatCurrency(v.price)} per guest`;

    const metaDiv = document.createElement("div");
    metaDiv.className = "voyage-mini-meta";
    metaDiv.textContent = `${v.voyage_id} · ${v.destination} · ${v.yacht_name}`;

    infoDiv.appendChild(titleDiv);
    infoDiv.appendChild(subDiv);
    infoDiv.appendChild(metaDiv);

    leftDiv.appendChild(tileDiv);
    leftDiv.appendChild(infoDiv);

    const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    chevron.setAttribute("class", "voyage-chevron");
    chevron.setAttribute("width", "18");
    chevron.setAttribute("height", "18");
    chevron.setAttribute("viewBox", "0 0 24 24");
    chevron.setAttribute("fill", "none");
    chevron.setAttribute("stroke", "currentColor");
    chevron.setAttribute("stroke-width", "2");
    chevron.setAttribute("stroke-linecap", "round");
    chevron.setAttribute("stroke-linejoin", "round");
    chevron.setAttribute("aria-hidden", "true");
    chevron.innerHTML = '<polyline points="9 18 15 12 9 6"></polyline>';

    cardBtn.appendChild(leftDiv);
    cardBtn.appendChild(chevron);

    cardBtn.addEventListener("click", () => {
      sendMessage(`Tell me the highlights and suite options for ${v.voyage_id} (${v.voyage_name}).`);
    });
    cardsRow.appendChild(cardBtn);
  }

  return cardsRow;
}

function buildAssistantFooter({ content, replyTextWrap, timeStr, conversationId, messageId, vote }) {
  const footer = document.createElement("div");
  footer.className = "assistant-footer";

  const timeEl = document.createElement("span");
  timeEl.className = "msg-time assistant-msg-time";
  timeEl.textContent = timeStr;
  footer.appendChild(timeEl);

  const actionsBar = document.createElement("div");
  actionsBar.className = "assistant-actions";

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "copy-reply-btn";
  copyBtn.setAttribute("aria-label", "Copy reply");
  copyBtn.title = "Copy reply";
  copyBtn.innerHTML = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
    </svg>
  `;

  const copyLabel = document.createElement("span");
  copyLabel.className = "copy-reply-label hidden";
  copyBtn.appendChild(copyLabel);

  copyBtn.addEventListener("click", async () => {
    const plain = toPlainTextReply(content);
    let copied = false;
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      try {
        await navigator.clipboard.writeText(plain);
        copied = true;
      } catch (err) {
        copied = false;
      }
    }
    if (copied) {
      showCopyButtonFeedback(copyBtn, copyLabel, "Copied", 1500);
    } else {
      selectReplyTextElement(replyTextWrap);
      showCopyButtonFeedback(copyBtn, copyLabel, "Press Ctrl+C", 2000);
    }
  });

  actionsBar.appendChild(copyBtn);

  let feedbackErrEl = null;
  if (isServerHistoryMode() && conversationId && messageId) {
    let currentVote = vote === "up" || vote === "down" ? vote : null;
    let feedbackBusy = false;

    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "feedback-btn feedback-up-btn";
    upBtn.setAttribute("aria-label", "Helpful");
    upBtn.title = "Helpful";
    upBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/>
        <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>
      </svg>
    `;

    const downBtn = document.createElement("button");
    downBtn.type = "button";
    downBtn.className = "feedback-btn feedback-down-btn";
    downBtn.setAttribute("aria-label", "Not helpful");
    downBtn.title = "Not helpful";
    downBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z"/>
        <path d="M17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/>
      </svg>
    `;

    feedbackErrEl = document.createElement("div");
    feedbackErrEl.className = "feedback-error hidden";
    feedbackErrEl.setAttribute("role", "alert");

    const syncVoteUi = (selected) => {
      upBtn.classList.toggle("is-selected", selected === "up");
      upBtn.setAttribute("aria-pressed", String(selected === "up"));
      downBtn.classList.toggle("is-selected", selected === "down");
      downBtn.setAttribute("aria-pressed", String(selected === "down"));
    };
    syncVoteUi(currentVote);

    const submitVote = async (nextVote) => {
      if (feedbackBusy) return;
      feedbackBusy = true;
      upBtn.disabled = true;
      downBtn.disabled = true;
      feedbackErrEl.textContent = "";
      feedbackErrEl.classList.add("hidden");

      try {
        const res = await apiFetch("/api/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversation_id: conversationId,
            message_id: messageId,
            vote: nextVote,
          }),
        });
        if (res.status === 401) {
          clearSessionToken();
          resetRuntimeSessionToLogin();
          return;
        }
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          feedbackErrEl.textContent = errData.detail || "Unable to save feedback right now.";
          feedbackErrEl.classList.remove("hidden");
          syncVoteUi(currentVote);
          return;
        }
        const saved = await res.json().catch(() => ({}));
        currentVote = saved.vote === "up" || saved.vote === "down" ? saved.vote : nextVote;
        syncVoteUi(currentVote);
        const msgEntry = state.uiMessages.find((m) => m.id === messageId);
        if (msgEntry) {
          msgEntry.vote = currentVote;
        }
      } catch (err) {
        feedbackErrEl.textContent = "Unable to save feedback right now.";
        feedbackErrEl.classList.remove("hidden");
        syncVoteUi(currentVote);
      } finally {
        feedbackBusy = false;
        upBtn.disabled = false;
        downBtn.disabled = false;
      }
    };

    upBtn.addEventListener("click", () => submitVote("up"));
    downBtn.addEventListener("click", () => submitVote("down"));
    actionsBar.appendChild(upBtn);
    actionsBar.appendChild(downBtn);
  }

  footer.appendChild(actionsBar);
  return { footer, timeEl, feedbackErrEl };
}

function createStreamingAssistantRow() {
  removeWelcomeSection();
  const row = document.createElement("div");
  row.className = "message-row assistant";
  row.appendChild(createMarisAvatar());

  const col = document.createElement("div");
  col.className = "assistant-col";

  const header = document.createElement("div");
  header.className = "assistant-header";
  const nameEl = document.createElement("span");
  nameEl.className = "assistant-name";
  nameEl.textContent = "MARIS";
  header.appendChild(nameEl);
  col.appendChild(header);

  const bubble = document.createElement("div");
  bubble.className = "assistant-bubble";

  const replyTextWrap = document.createElement("div");
  replyTextWrap.className = "assistant-reply-text is-streaming";
  bubble.appendChild(replyTextWrap);
  col.appendChild(bubble);
  row.appendChild(col);

  el.chatMessages.appendChild(row);
  scrollChatToBottom({ force: false });

  let finalized = false;

  return {
    row,
    updateText(text) {
      replyTextWrap.innerHTML = "";
      replyTextWrap.appendChild(buildSanitizedMessageFragment(text));
      scrollChatToBottom({ force: false });
    },
    finalize(
      {
        content,
        recommendations = [],
        referencedVoyages = [],
        suggestedReplies = [],
        timestamp = null,
        createdAt = null,
        conversationId = null,
        messageId = null,
        vote = null,
      },
      { persist = true, forceScroll = false } = {}
    ) {
      if (finalized) return;
      finalized = true;
      const isoTimestamp = createdAt || new Date().toISOString();
      const timeStr = timestamp || formatMessageTimestamp(isoTimestamp);

      if (messageId) {
        row.setAttribute("data-message-id", String(messageId));
      }
      replyTextWrap.classList.remove("is-streaming");
      replyTextWrap.innerHTML = "";
      replyTextWrap.appendChild(buildSanitizedMessageFragment(content));

      const cardsToRender =
        recommendations && recommendations.length > 0
          ? recommendations.map((r) => r.voyage)
          : referencedVoyages || [];
      const cardsRow = buildVoyageCardsRow(cardsToRender);
      if (cardsRow) {
        bubble.appendChild(cardsRow);
      }

      const { footer, timeEl, feedbackErrEl } = buildAssistantFooter({
        content,
        replyTextWrap,
        timeStr,
        conversationId,
        messageId,
        vote,
      });
      col.appendChild(footer);
      if (feedbackErrEl) {
        col.appendChild(feedbackErrEl);
      }

      scrollChatToBottom({ force: forceScroll });

      if (persist) {
        state.uiMessages.push({
          id: messageId || null,
          conversationId: conversationId || null,
          role: "assistant",
          content,
          attachmentName: null,
          recommendations: Array.isArray(recommendations) ? recommendations : [],
          referencedVoyages: Array.isArray(referencedVoyages) ? referencedVoyages : [],
          suggestedReplies: Array.isArray(suggestedReplies) ? suggestedReplies.map(String).slice(0, 3) : [],
          timestamp: timeStr,
          createdAt: isoTimestamp,
          vote: vote || null,
        });
        if (!isServerHistoryMode()) {
          syncActiveConversation({ touchTimestamp: true });
        }
      }
      return { row, timeEl };
    },
    discard() {
      if (!finalized && row.parentNode) {
        row.remove();
      }
    },
  };
}

function appendMessage(
  {
    role,
    content,
    attachmentName = null,
    recommendations = [],
    referencedVoyages = [],
    suggestedReplies = [],
    timestamp = null,
    createdAt = null,
    conversationId = null,
    messageId = null,
    vote = null,
  },
  { persist = true, forceScroll = false } = {}
) {
  removeWelcomeSection();
  const isoTimestamp = createdAt || new Date().toISOString();
  const timeStr = timestamp || formatMessageTimestamp(isoTimestamp);
  const row = document.createElement("div");
  row.className = `message-row ${role}`;
  if (messageId) {
    row.setAttribute("data-message-id", String(messageId));
  }

  let timeSpanRef = null;

  if (role === "user") {
    const userCol = document.createElement("div");
    userCol.className = "user-col";

    const bubble = document.createElement("div");
    bubble.className = "user-bubble";

    if (attachmentName) {
      const attachPill = document.createElement("div");
      attachPill.className = "user-bubble-attachment";
      attachPill.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>';
      const nameSpan = document.createElement("span");
      nameSpan.className = "user-bubble-attachment-name";
      nameSpan.textContent = attachmentName;
      attachPill.appendChild(nameSpan);
      bubble.appendChild(attachPill);
    }

    const span = document.createElement("span");
    span.className = "user-bubble-text";
    span.textContent = content;

    const timeEl = document.createElement("span");
    timeEl.className = "msg-time user-msg-time";
    timeEl.textContent = timeStr;
    timeSpanRef = timeEl;

    bubble.appendChild(span);
    userCol.appendChild(bubble);
    userCol.appendChild(timeEl);
    row.appendChild(userCol);
  } else {
    row.appendChild(createMarisAvatar());
    const col = document.createElement("div");
    col.className = "assistant-col";

    const header = document.createElement("div");
    header.className = "assistant-header";
    const nameEl = document.createElement("span");
    nameEl.className = "assistant-name";
    nameEl.textContent = "MARIS";
    header.appendChild(nameEl);
    col.appendChild(header);

    const bubble = document.createElement("div");
    bubble.className = "assistant-bubble";

    const replyTextWrap = document.createElement("div");
    replyTextWrap.className = "assistant-reply-text";
    replyTextWrap.appendChild(buildSanitizedMessageFragment(content));
    bubble.appendChild(replyTextWrap);

    const cardsToRender =
      recommendations && recommendations.length > 0
        ? recommendations.map((r) => r.voyage)
        : referencedVoyages || [];
    const cardsRow = buildVoyageCardsRow(cardsToRender);
    if (cardsRow) {
      bubble.appendChild(cardsRow);
    }

    col.appendChild(bubble);

    const { footer, timeEl, feedbackErrEl } = buildAssistantFooter({
      content,
      replyTextWrap,
      timeStr,
      conversationId,
      messageId,
      vote,
    });
    timeSpanRef = timeEl;
    col.appendChild(footer);
    if (feedbackErrEl) {
      col.appendChild(feedbackErrEl);
    }
    row.appendChild(col);
  }

  el.chatMessages.appendChild(row);
  if (role === "user" || forceScroll) {
    scrollChatToBottom({ force: true });
  } else {
    scrollChatToBottom({ force: false });
  }

  if (persist) {
    state.uiMessages.push({
      id: messageId || null,
      conversationId: conversationId || null,
      role,
      content,
      attachmentName: attachmentName || null,
      recommendations: Array.isArray(recommendations) ? recommendations : [],
      referencedVoyages: Array.isArray(referencedVoyages) ? referencedVoyages : [],
      suggestedReplies: Array.isArray(suggestedReplies) ? suggestedReplies.map(String).slice(0, 3) : [],
      timestamp: timeStr,
      createdAt: isoTimestamp,
      vote: vote || null,
    });
    if (!isServerHistoryMode()) {
      syncActiveConversation({ touchTimestamp: true });
    }
  }

  return { row, timeEl: timeSpanRef };
}

function renderWelcomeMessage(profile) {
  state.profile = profile;
  state.pendingDeleteConversationId = null;
  updateSidebarProfileRow();
  const loaded = loadConversationsForCustomer(profile.rcyc_id);
  state.conversations = loaded;
  const savedActiveId = getSavedActiveConversationId(profile.rcyc_id);
  if (savedActiveId && loaded.some((c) => c.id === savedActiveId)) {
    loadConversationById(savedActiveId);
    return;
  }
  startNewConversation();
}

function syncSelects(value) {
  if ([...el.guestSelect.options].some((o) => o.value === value)) {
    el.guestSelect.value = value;
  }
  if ([...el.inlineGuestSelect.options].some((o) => o.value === value)) {
    el.inlineGuestSelect.value = value;
  }
}

function setGuestListUnavailableUI() {
  state.guestListAvailable = false;
  state.sampleIds = new Set(["ANONYMOUS"]);

  const populateUnavailable = (selectEl) => {
    selectEl.innerHTML = "";
    const anonOpt = document.createElement("option");
    anonOpt.value = "ANONYMOUS";
    anonOpt.textContent = "Anonymous Visitor";
    const statusOpt = document.createElement("option");
    statusOpt.value = "";
    statusOpt.disabled = true;
    statusOpt.textContent = "Guest list unavailable";
    selectEl.appendChild(anonOpt);
    selectEl.appendChild(statusOpt);
    selectEl.value = "ANONYMOUS";
  };

  populateUnavailable(el.guestSelect);
  populateUnavailable(el.inlineGuestSelect);
  el.idLookupFeedback.textContent = "Guest list unavailable";
  el.idLookupFeedback.classList.remove("hidden");
}

async function loadGuestsDropdown() {
  try {
    const res = await apiFetch("/api/guests");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const guests = await res.json();
    if (!Array.isArray(guests)) throw new Error("Invalid guest list response");

    state.guestListAvailable = true;
    state.sampleIds = new Set(["ANONYMOUS"]);
    const populate = (selectEl) => {
      selectEl.innerHTML = '<option value="ANONYMOUS">Anonymous Visitor</option>';
      for (const g of guests) {
        state.sampleIds.add(g.rcyc_id.toUpperCase());
        const opt = document.createElement("option");
        opt.value = g.rcyc_id;
        const labelSuffix = g.profile_label ? ` · ${g.profile_label}` : "";
        opt.textContent = `${g.rcyc_id} · ${g.full_name} (${g.loyalty_tier}${labelSuffix})`;
        selectEl.appendChild(opt);
      }
    };

    populate(el.guestSelect);
    populate(el.inlineGuestSelect);
    el.idLookupFeedback.classList.add("hidden");
    return guests;
  } catch (err) {
    setGuestListUnavailableUI();
    return null;
  }
}

async function selectGuest(rcycId) {
  stopVoiceRecognition({ abort: true });
  hideVoiceError();
  const cleanId = (rcycId || "ANONYMOUS").trim().toUpperCase();
  if (state.guestListAvailable) {
    el.idLookupFeedback.classList.add("hidden");
  } else {
    el.idLookupFeedback.textContent = "Guest list unavailable";
    el.idLookupFeedback.classList.remove("hidden");
  }

  if (!state.sampleIds.has(cleanId)) {
    el.idLookupFeedback.textContent = state.guestListAvailable
      ? "ID not found"
      : "Guest list unavailable";
    el.idLookupFeedback.classList.remove("hidden");
    return false;
  }

  state.rcycId = cleanId;
  try {
    const res = await apiFetch(`/api/guests/${encodeURIComponent(cleanId)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (data.status === "not_found" || !data.profile) {
      el.idLookupFeedback.textContent = "ID not found";
      el.idLookupFeedback.classList.remove("hidden");
      return false;
    }

    safeStorageSet(ACTIVE_MOCK_GUEST_KEY, cleanId);
    syncSelects(cleanId);
    updateDemoInsights(null);
    renderProfile(data.profile, data.bookings, Boolean(data.escalation));
    renderWelcomeMessage(data.profile);
    return true;
  } catch (err) {
    if (cleanId === "ANONYMOUS") {
      safeStorageSet(ACTIVE_MOCK_GUEST_KEY, "ANONYMOUS");
      syncSelects("ANONYMOUS");
      updateDemoInsights(null);
      renderProfile(ANONYMOUS_FALLBACK_PROFILE, [], null);
      renderWelcomeMessage(ANONYMOUS_FALLBACK_PROFILE);
      return true;
    }
    el.idLookupFeedback.textContent = state.guestListAvailable
      ? "ID not found"
      : "Guest list unavailable";
    el.idLookupFeedback.classList.remove("hidden");
    return false;
  }
}

function configureMockChrome() {
  state.isVisitor = false;
  if (el.workspaceMain) el.workspaceMain.classList.remove("is-visitor-mode");
  if (el.historySearchWrap) el.historySearchWrap.classList.remove("hidden");
  el.chatIdentityStrip.classList.remove("hidden");
  el.guestPickerSection.classList.remove("hidden");
  el.guestPickerDivider.classList.remove("hidden");
  el.popoverMyProfileBtn.classList.remove("hidden");
  el.popoverSwitchAnonBtn.classList.remove("hidden");
  if (el.popoverVisitorSignInBtn) el.popoverVisitorSignInBtn.classList.add("hidden");
  if (el.accountActionDivider) el.accountActionDivider.classList.add("hidden");
  el.popoverLogoutBtn.classList.add("hidden");
  el.demoInsightsToggleBtn.classList.remove("hidden");
  el.demoFooter.classList.remove("hidden");
  el.demoConsentNotice.classList.add("hidden");
  el.rowInfaLoyalty.classList.add("hidden");
  el.rowInfaEmail.classList.add("hidden");
  el.rowInfaPhone.classList.add("hidden");
  updateSidebarProfileRow();
  hideLoginView();
}

function configureInformaticaChrome() {
  state.isVisitor = false;
  if (el.workspaceMain) el.workspaceMain.classList.remove("is-visitor-mode");
  if (el.historySearchWrap) el.historySearchWrap.classList.remove("hidden");
  el.chatIdentityStrip.classList.add("hidden");
  el.guestPickerSection.classList.add("hidden");
  el.guestPickerDivider.classList.add("hidden");
  el.popoverMyProfileBtn.classList.remove("hidden");
  el.popoverSwitchAnonBtn.classList.add("hidden");
  if (el.popoverVisitorSignInBtn) el.popoverVisitorSignInBtn.classList.add("hidden");
  if (el.accountActionDivider) el.accountActionDivider.classList.remove("hidden");
  el.popoverLogoutBtn.classList.remove("hidden");
  el.demoInsightsToggleBtn.classList.add("hidden");
  el.demoInsightsDrawer.classList.add("hidden");
  el.demoFooter.classList.add("hidden");
  updateSidebarProfileRow();
}

function configureVisitorChrome() {
  state.isVisitor = true;
  state.me = null;
  state.rcycId = "";
  state.bookings = [];
  if (el.workspaceMain) {
    el.workspaceMain.classList.add("is-visitor-mode");
  }
  if (el.historySearchWrap) el.historySearchWrap.classList.add("hidden");
  el.chatIdentityStrip.classList.add("hidden");
  el.guestPickerSection.classList.add("hidden");
  el.guestPickerDivider.classList.add("hidden");
  el.popoverMyProfileBtn.classList.add("hidden");
  el.popoverSwitchAnonBtn.classList.add("hidden");
  if (el.accountActionDivider) el.accountActionDivider.classList.add("hidden");
  el.popoverLogoutBtn.classList.add("hidden");
  if (el.popoverVisitorSignInBtn) el.popoverVisitorSignInBtn.classList.remove("hidden");
  el.demoInsightsToggleBtn.classList.add("hidden");
  el.demoInsightsDrawer.classList.add("hidden");
  el.demoFooter.classList.add("hidden");
  updateSidebarProfileRow();
  closeDataDrawer();
}

function enterVisitorMode() {
  clearFollowupIdleTimer();
  clearPendingAttachment();
  state.pendingSuggestedReplies = [];
  state.conversations = [];
  state.activeConversationId = null;
  state.pendingDeleteConversationId = null;
  state.history = [];
  state.uiMessages = [];
  state.isVisitor = true;
  configureVisitorChrome();
  hideLoginView();
  renderEscalation(null);
  startNewConversation();
}

function syncPasswordToggleUI() {
  const isVisible = Boolean(el.loginPassword && el.loginPassword.type === "text");
  if (el.togglePasswordBtn) {
    el.togglePasswordBtn.textContent = isVisible ? "Hide" : "Show";
    el.togglePasswordBtn.setAttribute("aria-label", isVisible ? "Hide password" : "Show password");
    el.togglePasswordBtn.setAttribute("aria-pressed", String(isVisible));
  }
}

function resetPasswordToggle() {
  if (el.loginPassword) {
    el.loginPassword.type = "password";
  }
  syncPasswordToggleUI();
}

function setInputReadOnly(inputEl, isReadOnly) {
  if (!inputEl) return;
  inputEl.readOnly = Boolean(isReadOnly);
  if (isReadOnly) {
    if (typeof inputEl.setAttribute === "function") {
      inputEl.setAttribute("readonly", "");
    }
  } else if (typeof inputEl.removeAttribute === "function") {
    inputEl.removeAttribute("readonly");
  }
}

function setLoginSubmitting(submitting) {
  const isLoading = Boolean(submitting);
  state.loginSubmitting = isLoading;
  if (el.loginSubmitBtn) {
    el.loginSubmitBtn.disabled = isLoading;
    el.loginSubmitBtn.setAttribute("aria-busy", String(isLoading));
  }
  if (el.loginSpinner) {
    el.loginSpinner.classList.toggle("hidden", !isLoading);
  }
  if (el.loginSubmitLabel) {
    el.loginSubmitLabel.textContent = isLoading ? "Signing in..." : "Sign in";
  } else if (el.loginSubmitBtn) {
    el.loginSubmitBtn.textContent = isLoading ? "Signing in..." : "Sign in";
  }
  if (el.continueVisitorBtn) {
    el.continueVisitorBtn.disabled = isLoading;
  }
  setInputReadOnly(el.loginCustomerId, isLoading);
  setInputReadOnly(el.loginPassword, isLoading);
}

function showLoginError(msg = "") {
  if (!el.loginError) return;
  const text = String(msg || "");
  el.loginError.textContent = text;
  if (text) {
    el.loginError.classList.remove("hidden");
  } else {
    el.loginError.classList.add("hidden");
  }
}

function clearLoginForm({ clearCustomerId = true, clearError = true } = {}) {
  if (clearCustomerId && el.infaLoginForm && typeof el.infaLoginForm.reset === "function") {
    el.infaLoginForm.reset();
  }
  if (clearCustomerId && el.loginCustomerId) {
    el.loginCustomerId.value = "";
    el.loginCustomerId.defaultValue = "";
  }
  if (el.loginPassword) {
    el.loginPassword.value = "";
    el.loginPassword.defaultValue = "";
  }
  resetPasswordToggle();
  if (clearError) {
    showLoginError("");
  }
}

function showLoginView(errorMsg = "") {
  state.isVisitor = false;
  clearPendingAttachment();
  if (el.workspaceMain) el.workspaceMain.classList.remove("is-visitor-mode");
  el.infaLoginView.classList.remove("hidden");
  el.workspaceMain.classList.add("hidden");
  el.accountMenuBtn.classList.add("hidden");
  el.catalogTriggerBtn.classList.add("hidden");
  el.demoInsightsToggleBtn.classList.add("hidden");
  el.demoInsightsDrawer.classList.add("hidden");
  el.demoFooter.classList.add("hidden");
  closeDataDrawer();
  closeHistoryDrawer();
  setLoginSubmitting(false);
  clearLoginForm({ clearCustomerId: true, clearError: !errorMsg });
  closePopover();
  showLoginError(errorMsg);
}

function hideLoginView() {
  el.infaLoginView.classList.add("hidden");
  el.workspaceMain.classList.remove("hidden");
  el.accountMenuBtn.classList.remove("hidden");
  el.catalogTriggerBtn.classList.remove("hidden");
  showLoginError("");
  applySidebarOpenState(getSavedSidebarOpen(), { persist: false });
}

function formatBookedOnDate(dateStr) {
  if (!dateStr) return "";
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return dateStr;
  const day = String(parsed.getDate()).padStart(2, "0");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mon = months[parsed.getMonth()];
  const yr = parsed.getFullYear();
  return `${day} ${mon} ${yr}`;
}

function buildInfaBookingsFragment(bookingsList) {
  const frag = document.createDocumentFragment();
  const bookings = Array.isArray(bookingsList) ? bookingsList : [];
  if (bookings.length === 0) {
    const empty = document.createElement("div");
    empty.className = "kv-row";
    const key = document.createElement("span");
    key.className = "kv-key";
    key.textContent = "Bookings";
    const val = document.createElement("span");
    val.className = "kv-val";
    val.textContent = "None on file";
    empty.appendChild(key);
    empty.appendChild(val);
    frag.appendChild(empty);
    return frag;
  }

  for (const b of bookings) {
    const block = document.createElement("div");
    block.className = "kv-table infa-booking-block";

    const fields = [["Booking ID", b.booking_id, "mono"]];
    if (b.voyage_name) {
      fields.push(["Voyage", b.voyage_name, ""]);
      if (b.destination) fields.push(["Destination", b.destination, ""]);
    }
    if (b.booking_date) {
      fields.push(["Booked on", formatBookedOnDate(b.booking_date), "mono"]);
    }

    for (const [label, value, cls] of fields) {
      if (value === undefined || value === null || value === "") continue;
      const row = document.createElement("div");
      row.className = "kv-row";
      const k = document.createElement("span");
      k.className = "kv-key";
      k.textContent = label;
      const v = document.createElement("span");
      v.className = cls ? `kv-val ${cls}` : "kv-val";
      v.textContent = String(value);
      row.appendChild(k);
      row.appendChild(v);
      block.appendChild(row);
    }

    const statusCode = b.status_code !== undefined && b.status_code !== null && b.status_code !== ""
      ? String(b.status_code)
      : "";
    if (statusCode) {
      const row = document.createElement("div");
      row.className = "kv-row";
      const k = document.createElement("span");
      k.className = "kv-key";
      k.textContent = "Status";
      const v = document.createElement("span");
      v.className = "status-code-pill";
      v.textContent = statusCode;
      row.appendChild(k);
      row.appendChild(v);
      block.appendChild(row);
    }

    frag.appendChild(block);
  }
  return frag;
}

function renderInformaticaMe(me) {
  state.me = me;
  state.rcycId = me.customer_id || "";
  state.bookings = Array.isArray(me.bookings) ? me.bookings : [];

  updateSidebarProfileRow();
  el.profileKicker.textContent = "Guest Details";

  const displayName = me.full_name || me.first_name || "";
  if (displayName) {
    el.profileName.textContent = displayName;
    el.profileName.classList.remove("hidden");
  } else {
    el.profileName.textContent = "";
    el.profileName.classList.add("hidden");
  }

  if (me.loyalty_tier) {
    el.profileStatusSubtitle.textContent = me.loyalty_tier;
    el.profileStatusSubtitle.classList.remove("hidden");
    el.rowInfaLoyalty.classList.remove("hidden");
    el.attrInfaLoyalty.textContent = me.loyalty_tier;
  } else {
    el.profileStatusSubtitle.textContent = "";
    el.profileStatusSubtitle.classList.add("hidden");
    el.rowInfaLoyalty.classList.add("hidden");
  }

  if (el.guestHeroRow) {
    el.guestHeroRow.classList.toggle("hidden", !displayName && !me.loyalty_tier);
  }

  el.vipBadge.classList.toggle("hidden", me.vip_status !== true);
  el.consentOffNotice.classList.add("hidden");
  el.demoConsentNotice.classList.add("hidden");

  el.profileIdLabel.textContent = "Customer ID";
  if (me.customer_id) {
    if (el.rowCustomerId) el.rowCustomerId.classList.remove("hidden");
    el.profileRcycId.textContent = me.customer_id;
  } else {
    if (el.rowCustomerId) el.rowCustomerId.classList.add("hidden");
    el.profileRcycId.textContent = "";
  }

  el.rowInfaEmail.classList.remove("hidden");
  if (me.email) {
    el.attrInfaEmail.textContent = me.email;
    el.attrInfaEmail.classList.remove("is-muted");
  } else {
    el.attrInfaEmail.textContent = "Not on file";
    el.attrInfaEmail.classList.add("is-muted");
  }

  el.rowInfaPhone.classList.remove("hidden");
  if (me.phone) {
    el.attrInfaPhone.textContent = me.phone;
    el.attrInfaPhone.classList.remove("is-muted");
  } else {
    el.attrInfaPhone.textContent = "Not on file";
    el.attrInfaPhone.classList.add("is-muted");
  }

  if (me.consent_configured === true) {
    el.rowConsent.classList.remove("hidden");
    el.attrConsent.textContent = me.personalization_consent ? "Yes" : "No · Personalization is off";
  } else {
    el.rowConsent.classList.add("hidden");
  }

  if (Array.isArray(me.preferred_destinations) && me.preferred_destinations.length > 0) {
    el.rowPreferredRegions.classList.remove("hidden");
    el.attrPreferredRegions.textContent = me.preferred_destinations.join(", ");
  } else {
    el.rowPreferredRegions.classList.add("hidden");
  }

  const suiteParts = [];
  if (me.preferred_suite) suiteParts.push(me.preferred_suite);
  if (Array.isArray(me.interest_focus) && me.interest_focus.length > 0) {
    suiteParts.push(me.interest_focus.join(", "));
  }
  if (suiteParts.length > 0) {
    el.rowSuiteAncillary.classList.remove("hidden");
    el.attrSuiteAncillary.textContent = suiteParts.join(" · ");
  } else {
    el.rowSuiteAncillary.classList.add("hidden");
  }

  el.specialNotesRow.classList.add("hidden");

  if (me.open_complaint_status === true) {
    el.complaintRow.classList.remove("hidden");
    el.attrComplaint.textContent = "Open service inquiry on file — Experience Ambassador available";
  } else {
    el.complaintRow.classList.add("hidden");
  }

  el.mockBookingsTable.classList.add("hidden");
  el.infaBookingsList.classList.remove("hidden");
  el.profileEscalationDetail.classList.add("hidden");

  el.infaBookingsList.innerHTML = "";
  el.infaBookingsList.appendChild(buildInfaBookingsFragment(me.bookings));
}

async function renderInformaticaWelcome(me, { isFreshLogin = false } = {}) {
  state.me = me;
  state.pendingDeleteConversationId = null;
  state.openRowMenuConversationId = null;
  state.renamingConversationId = null;
  state.renameError = "";
  state.historySearchQuery = "";
  if (el.historySearchInput) el.historySearchInput.value = "";
  updateSidebarProfileRow();
  if (me && me.customer_id) {
    await fetchServerConversations("");
    if (isFreshLogin) {
      clearSavedActiveConversationId(me.customer_id);
    } else {
      const savedActiveId = getSavedActiveConversationId(me.customer_id);
      if (savedActiveId && state.conversations.some((c) => c.id === savedActiveId)) {
        await loadConversationById(savedActiveId);
        return;
      }
    }
  } else {
    state.conversations = [];
  }
  startNewConversation();
}

async function openYourDetailsDrawer() {
  if (state.isVisitor) return;
  openDataDrawer();
  if (state.mode !== "informatica") {
    return;
  }

  try {
    const res = await apiFetch("/api/me");
    if (res.status === 401) {
      closeDataDrawer();
      clearSessionToken();
      resetRuntimeSessionToLogin();
      return;
    }
    if (!res.ok) return;
    const freshMe = await res.json();
    renderInformaticaMe(freshMe);
  } catch (err) {
    // Keep last rendered profile in drawer when refresh fails transiently
  }
}

function resetRuntimeSessionToLogin(errorMsg = "") {
  stopVoiceRecognition({ abort: true });
  hideVoiceError();
  clearFollowupIdleTimer();
  clearPendingAttachment();
  state.pendingSuggestedReplies = [];
  state.isVisitor = false;
  state.loginSubmitting = false;
  closeDataDrawer();
  closeHistoryDrawer();
  state.me = null;
  state.rcycId = "";
  state.bookings = [];
  state.profile = ANONYMOUS_FALLBACK_PROFILE;
  clearSessionToken();
  clearAllBrowserConversationData();
  showLoginView(errorMsg);
}

function autoResizeMessageInput(textarea) {
  if (!textarea) return;
  textarea.style.height = "auto";
  let lineHeight = 21;
  let paddingTop = 0;
  let paddingBottom = 0;
  try {
    if (typeof window !== "undefined" && typeof window.getComputedStyle === "function") {
      const cs = window.getComputedStyle(textarea);
      lineHeight = parseFloat(cs.lineHeight) || 21;
      paddingTop = parseFloat(cs.paddingTop) || 0;
      paddingBottom = parseFloat(cs.paddingBottom) || 0;
    }
  } catch (err) {
    // Fallback to defaults
  }
  const maxHeight = Math.ceil(lineHeight * 5 + paddingTop + paddingBottom);
  const nextHeight = Math.min(textarea.scrollHeight, maxHeight);
  textarea.style.height = `${nextHeight}px`;
  textarea.style.overflowY = textarea.scrollHeight > maxHeight ? "auto" : "hidden";
}

async function sendMessage(text, { focus = null } = {}) {
  if (state.busy) return;
  stopVoiceRecognition({ abort: true });
  hideVoiceError();
  const attached = focus ? null : state.pendingAttachment;
  const rawTrimmed = String(text ?? "").trim();
  if (!rawTrimmed && !attached) return;

  const messageText = rawTrimmed || "Please review the attached file.";
  const isFirstUserMessage = !hasSentUserMessage();
  const isGreetingOnly = GREETING_MESSAGE_REGEX.test(messageText) && !focus && !attached;

  state.busy = true;
  el.sendBtn.disabled = true;
  if (el.attachFileBtn) el.attachFileBtn.disabled = true;
  if (el.voiceInputBtn) el.voiceInputBtn.disabled = true;
  showTypingIndicator("MARIS is thinking...");
  hideChips({ clearPending: true });
  removeWelcomeSection();
  clearPendingAttachment();

  const userAppended = appendMessage({
    role: "user",
    content: messageText,
    attachmentName: attached ? attached.name : null,
  });
  el.messageInput.value = "";
  autoResizeMessageInput(el.messageInput);
  const targetConvId = state.activeConversationId;
  const serverMode = isServerHistoryMode();

  const triggerTitleOnce = () => {
    if (serverMode || state.isVisitor || !isFirstUserMessage || !targetConvId) return;
    const targetConv = state.conversations.find((c) => c.id === targetConvId);
    if (!targetConv || targetConv.titleGenerated) return;
    const titleSeed = rawTrimmed || (attached ? `Attached file ${attached.name}` : messageText);
    void requestConversationTitle(titleSeed).then((generatedTitle) => {
      setConversationTitleOnce(targetConvId, generatedTitle);
    });
  };

  let nextSuggestedReplies = [];
  let shouldShowStartingChipsAfter = false;
  let streamingRow = null;

  const applyFinalChatResponse = (data, streamedTextFallback = "") => {
    hideTypingIndicator();
    const replyContent = data.reply ?? streamedTextFallback;
    const voyageIds = [
      ...(data.recommendations || []).map((r) => r.voyage.voyage_id),
      ...(data.referenced_voyages || []).map((v) => v.voyage_id),
    ];

    state.history.push({ role: "user", content: messageText, voyage_ids: [] });
    state.history.push({ role: "assistant", content: replyContent, voyage_ids: voyageIds });

    if (state.mode === "informatica") {
      renderEscalation(data.escalation);
    } else {
      renderProfile(data.guest_profile, data.bookings, data.escalation);
      updateDemoInsights(data);
    }

    nextSuggestedReplies = Array.isArray(data.suggested_replies)
      ? data.suggested_replies.slice(0, 3)
      : [];
    if (isGreetingOnly && !data.escalation?.escalated) {
      shouldShowStartingChipsAfter = true;
    }

    if (serverMode && data.conversation_id) {
      state.activeConversationId = data.conversation_id;
      setSavedActiveConversationId(data.conversation_id);
      if (data.user_created_at && userAppended && userAppended.timeEl) {
        userAppended.timeEl.textContent = formatMessageTimestamp(data.user_created_at);
      }
      if (data.user_message_id && state.uiMessages.length > 0) {
        const lastUserEntry = [...state.uiMessages].reverse().find((m) => m.role === "user");
        if (lastUserEntry && !lastUserEntry.id) {
          lastUserEntry.id = data.user_message_id;
          lastUserEntry.conversationId = data.conversation_id;
          lastUserEntry.createdAt = data.user_created_at || lastUserEntry.createdAt;
        }
      }
      upsertLocalServerConversationSummary({
        id: data.conversation_id,
        title: data.conversation_title || "New chat",
        updatedAt: data.assistant_created_at || new Date().toISOString(),
      });
      if (!state.historySearchQuery.trim()) {
        void fetchServerConversations("");
      }
    }

    const msgPayload = {
      role: "assistant",
      content: replyContent,
      recommendations: data.recommendations,
      referencedVoyages: data.referenced_voyages,
      suggestedReplies: nextSuggestedReplies,
      conversationId: data.conversation_id || targetConvId || null,
      messageId: data.assistant_message_id || null,
      createdAt: data.assistant_created_at || null,
      vote: null,
    };
    if (streamingRow) {
      streamingRow.finalize(msgPayload);
    } else {
      appendMessage(msgPayload);
    }
    triggerTitleOnce();
  };

  try {
    const bodyPayload =
      state.mode === "informatica"
        ? { message: messageText, history: state.history }
        : { rcyc_id: state.rcycId, message: messageText, history: state.history };
    if (serverMode && targetConvId) {
      bodyPayload.conversation_id = targetConvId;
    }
    if (focus) {
      bodyPayload.focus = focus;
    }
    if (attached) {
      bodyPayload.attachment = {
        name: attached.name,
        mime_type: attached.mime_type,
        data_base64: attached.data_base64,
      };
    }

    let res = await apiFetch("/api/chat/stream", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify(bodyPayload),
    });

    if (res.status === 404 || res.status === 405) {
      res = await apiFetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });
    }

    if (state.mode === "informatica" && res.status === 401) {
      hideTypingIndicator();
      clearSessionToken();
      resetRuntimeSessionToLogin();
      return;
    }
    if (state.isVisitor && res.status === 429) {
      hideTypingIndicator();
      const rateErr = await res.json().catch(() => ({}));
      appendMessage({
        role: "assistant",
        content:
          rateErr.detail ||
          "You have reached the visitor chat limit of 20 messages per 10 minutes. Please wait a few minutes, or sign in for continued assistance from MARIS.",
      });
      return;
    }
    if (state.mode === "informatica" && res.status === 503) {
      hideTypingIndicator();
      appendMessage({
        role: "assistant",
        content: "Your guest profile service is temporarily unavailable. Your session remains active—please try again in a moment.",
      });
      triggerTitleOnce();
      return;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const contentType =
      res.headers && typeof res.headers.get === "function"
        ? String(res.headers.get("content-type") || "")
        : "";
    const isEventStream =
      contentType.includes("text/event-stream") &&
      res.body &&
      typeof res.body.getReader === "function";

    if (!isEventStream) {
      const data = await res.json();
      applyFinalChatResponse(data);
      return;
    }

    const reader = res.body.getReader();
    const decoder = typeof TextDecoder !== "undefined" ? new TextDecoder("utf-8") : null;
    let sseBuffer = "";
    let streamedText = "";
    let finalPayload = null;
    let streamError = null;

    const processSseBlock = (blockText) => {
      const lines = blockText.split("\n");
      let eventName = "message";
      const dataLines = [];
      for (const rawLine of lines) {
        if (!rawLine || rawLine.startsWith(":")) continue;
        if (rawLine.startsWith("event:")) {
          eventName = rawLine.slice(6).trim();
        } else if (rawLine.startsWith("data:")) {
          const val = rawLine.slice(5);
          dataLines.push(val.startsWith(" ") ? val.slice(1) : val);
        }
      }
      if (dataLines.length === 0) return;
      const rawData = dataLines.join("\n");
      let parsed = null;
      try {
        parsed = JSON.parse(rawData);
      } catch (err) {
        parsed = rawData;
      }

      if (eventName === "status") {
        if (!streamingRow) {
          showTypingIndicator("MARIS is thinking...");
        }
      } else if (eventName === "delta") {
        const deltaText =
          parsed && typeof parsed === "object"
            ? String(parsed.text || "")
            : String(parsed || "");
        if (deltaText) {
          if (!streamingRow) {
            hideTypingIndicator();
            streamingRow = createStreamingAssistantRow();
          }
          streamedText += deltaText;
          streamingRow.updateText(streamedText);
        }
      } else if (eventName === "done") {
        finalPayload = parsed;
      } else if (eventName === "error") {
        streamError = parsed;
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      if (value) {
        const chunkText = decoder
          ? decoder.decode(value, { stream: !done })
          : String(value);
        sseBuffer += chunkText.replace(/\r\n/g, "\n");
      } else if (done && decoder) {
        sseBuffer += decoder.decode().replace(/\r\n/g, "\n");
      }

      let sepIdx = sseBuffer.indexOf("\n\n");
      while (sepIdx !== -1) {
        const block = sseBuffer.slice(0, sepIdx);
        sseBuffer = sseBuffer.slice(sepIdx + 2);
        if (block.trim()) {
          processSseBlock(block);
        }
        sepIdx = sseBuffer.indexOf("\n\n");
      }

      if (done) {
        if (sseBuffer.trim()) {
          processSseBlock(sseBuffer.trim());
          sseBuffer = "";
        }
        break;
      }
    }

    if (streamError) {
      if (streamingRow) {
        streamingRow.discard();
        streamingRow = null;
      }
      hideTypingIndicator();
      if (state.mode === "informatica" && streamError.status_code === 401) {
        clearSessionToken();
        resetRuntimeSessionToLogin();
        return;
      }
      if (state.mode === "informatica" && streamError.status_code === 503) {
        appendMessage({
          role: "assistant",
          content: "Your guest profile service is temporarily unavailable. Your session remains active—please try again in a moment.",
        });
        triggerTitleOnce();
        return;
      }
      throw new Error(streamError.detail || "Stream error");
    }

    if (!finalPayload) {
      throw new Error("Stream closed before completion");
    }

    applyFinalChatResponse(finalPayload, streamedText);
  } catch (err) {
    if (streamingRow) {
      streamingRow.discard();
      streamingRow = null;
    }
    hideTypingIndicator();
    appendMessage({
      role: "assistant",
      content: "We apologize—MARIS encountered a brief connection issue. Please try again in a moment.",
    });
    triggerTitleOnce();
  } finally {
    state.busy = false;
    el.sendBtn.disabled = false;
    if (el.attachFileBtn) el.attachFileBtn.disabled = false;
    if (el.voiceInputBtn) el.voiceInputBtn.disabled = false;
    hideTypingIndicator();
    scrollChatToBottom({ force: false });
    if (shouldShowStartingChipsAfter) {
      showStartingChips();
    } else {
      scheduleFollowupChips(nextSuggestedReplies);
    }
  }
}

async function openCatalogModal() {
  el.catalogModal.classList.remove("hidden");
  if (state.voyagesLoaded) return;

  try {
    const res = await apiFetch("/api/voyages");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const voyages = await res.json();
    el.catalogGrid.innerHTML = "";

    for (const v of voyages) {
      const card = document.createElement("article");
      card.className = "catalog-card";

      const top = document.createElement("div");
      const kicker = document.createElement("div");
      kicker.className = "catalog-card-kicker";
      const idSpan = document.createElement("span");
      idSpan.className = "mono catalog-card-id";
      idSpan.textContent = v.voyage_id;
      const shipSpan = document.createElement("span");
      shipSpan.textContent = v.yacht_name;
      kicker.appendChild(idSpan);
      kicker.appendChild(shipSpan);

      const nameDiv = document.createElement("div");
      nameDiv.className = "catalog-card-title";
      nameDiv.textContent = v.voyage_name;

      const metaDiv = document.createElement("div");
      metaDiv.className = "catalog-card-meta";
      metaDiv.textContent = `${v.destination} · ${v.duration} nights · ${v.season} · From ${formatCurrency(v.price)}`;

      const hlP = document.createElement("p");
      hlP.className = "catalog-card-desc";
      hlP.textContent = v.highlights;

      top.appendChild(kicker);
      top.appendChild(nameDiv);
      top.appendChild(metaDiv);
      top.appendChild(hlP);

      const bottom = document.createElement("div");
      const suitesDiv = document.createElement("div");
      suitesDiv.className = "catalog-card-suites";
      suitesDiv.textContent = `Suites: ${v.suite_availability}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "catalog-card-btn";
      btn.textContent = "Ask MARIS About This Voyage";
      btn.addEventListener("click", () => {
        el.catalogModal.classList.add("hidden");
        sendMessage(`Tell me about ${v.voyage_id} (${v.voyage_name}) and its highlights.`);
      });

      bottom.appendChild(suitesDiv);
      bottom.appendChild(btn);

      card.appendChild(top);
      card.appendChild(bottom);
      el.catalogGrid.appendChild(card);
    }
    state.voyagesLoaded = true;
  } catch (err) {
    el.catalogGrid.textContent = "Voyage collection is temporarily unavailable.";
  }
}

function closePopover({ restoreFocus = false } = {}) {
  const wasOpen = !el.accountPopover.classList.contains("hidden");
  el.accountPopover.classList.add("hidden");
  el.accountMenuBtn.setAttribute("aria-expanded", "false");
  if (restoreFocus && wasOpen && typeof el.accountMenuBtn.focus === "function") {
    el.accountMenuBtn.focus();
  }
}

function openDataDrawer() {
  if (el.dataDrawer) {
    el.dataDrawer.classList.remove("hidden");
  }
  if (el.dataDrawerBackdrop) {
    el.dataDrawerBackdrop.classList.remove("hidden");
  }
  if (el.sidebarPanel) {
    el.sidebarPanel.classList.remove("is-collapsed-mobile");
  }
}

function closeDataDrawer() {
  if (el.dataDrawer) {
    el.dataDrawer.classList.add("hidden");
  }
  if (el.dataDrawerBackdrop) {
    el.dataDrawerBackdrop.classList.add("hidden");
  }
}

function toggleDemoInsights(forceState) {
  const shouldOpen =
    typeof forceState === "boolean"
      ? forceState
      : el.demoInsightsDrawer.classList.contains("hidden");
  el.demoInsightsDrawer.classList.toggle("hidden", !shouldOpen);
  el.demoInsightsToggleBtn.setAttribute("aria-expanded", String(shouldOpen));
}

// Sidebar Profile Popover Controls
el.accountMenuBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  const isHidden = el.accountPopover.classList.toggle("hidden");
  el.accountMenuBtn.setAttribute("aria-expanded", String(!isHidden));
});

document.addEventListener("click", (e) => {
  if (!el.accountPopover.contains(e.target) && !el.accountMenuBtn.contains(e.target)) {
    closePopover();
  }
  if (state.openRowMenuConversationId) {
    state.openRowMenuConversationId = null;
    renderHistorySidebar();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closePopover({ restoreFocus: true });
    if (state.openRowMenuConversationId || state.renamingConversationId) {
      state.openRowMenuConversationId = null;
      state.renamingConversationId = null;
      state.renameError = "";
      renderHistorySidebar();
    }
    closeDataDrawer();
    if (isMobileViewport() && state.sidebarOpen) {
      applySidebarOpenState(false, { persist: true });
    }
    el.catalogModal.classList.add("hidden");
    toggleDemoInsights(false);
  }
});

if (el.historySearchInput) {
  el.historySearchInput.addEventListener("input", () => {
    state.historySearchQuery = el.historySearchInput.value || "";
    if (state.searchDebounceTimer !== null) {
      clearTimeout(state.searchDebounceTimer);
    }
    state.searchDebounceTimer = setTimeout(() => {
      state.searchDebounceTimer = null;
      if (isServerHistoryMode()) {
        void fetchServerConversations(state.historySearchQuery);
      } else {
        renderHistorySidebar();
      }
    }, 250);
  });
}

if (el.chatMessages) {
  el.chatMessages.addEventListener("scroll", () => {
    state.autoScrollPinned = isChatNearBottom();
  });
}

el.demoInsightsToggleBtn.addEventListener("click", () => toggleDemoInsights());
el.closeDemoInsightsBtn.addEventListener("click", () => toggleDemoInsights(false));

el.popoverMyProfileBtn.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
  closePopover();
  openYourDetailsDrawer();
});

if (el.closeDataDrawerBtn) {
  el.closeDataDrawerBtn.addEventListener("click", closeDataDrawer);
}

if (el.dataDrawerBackdrop) {
  el.dataDrawerBackdrop.addEventListener("click", closeDataDrawer);
}

el.popoverSwitchAnonBtn.addEventListener("click", () => {
  closePopover();
  selectGuest("ANONYMOUS");
});

if (el.popoverVisitorSignInBtn) {
  el.popoverVisitorSignInBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    closePopover();
    try {
      await apiFetch("/api/logout", { method: "POST" });
    } catch (err) {
      // Ignore network error on visitor sign-in transition
    }
    clearSessionToken();
    resetRuntimeSessionToLogin();
  });
}

el.popoverLogoutBtn.addEventListener("click", async (e) => {
  e.preventDefault();
  closePopover();
  clearSavedActiveConversationId();
  try {
    await apiFetch("/api/logout", { method: "POST" });
  } catch (err) {
    // Ignore network error on logout cleanup
  }
  clearSessionToken();
  resetRuntimeSessionToLogin();
});

if (el.continueVisitorBtn) {
  el.continueVisitorBtn.addEventListener("click", async () => {
    if (state.loginSubmitting || el.continueVisitorBtn.disabled) return;
    el.continueVisitorBtn.disabled = true;
    if (el.loginSubmitBtn) el.loginSubmitBtn.disabled = true;
    showLoginError("");

    try {
      const res = await fetch("/api/visitor", {
        method: "POST",
        credentials: "same-origin",
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body.role !== "visitor") {
        showLoginError(body.detail || "Unable to start guest browsing right now.");
        return;
      }
      if (body.token) {
        setSessionToken(body.token);
      }
      clearLoginForm({ clearCustomerId: true, clearError: true });
      enterVisitorMode();
    } catch (err) {
      showLoginError("Unable to connect to guest browsing service.");
    } finally {
      el.continueVisitorBtn.disabled = false;
      if (el.loginSubmitBtn) el.loginSubmitBtn.disabled = false;
    }
  });
}

if (el.togglePasswordBtn) {
  el.togglePasswordBtn.addEventListener("click", () => {
    const showing = el.loginPassword.type === "text";
    el.loginPassword.type = showing ? "password" : "text";
    syncPasswordToggleUI();
  });
}

el.infaLoginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (state.loginSubmitting) return;
  const customerId = el.loginCustomerId.value.trim();
  let password = el.loginPassword.value;
  if (!customerId || !password) return;

  setLoginSubmitting(true);
  showLoginError("");

  let timedOut = false;
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  let timeoutId = null;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      timedOut = true;
      if (controller) {
        try {
          controller.abort();
        } catch (abortErr) {
          // Ignore abort error
        }
      }
      const timeoutErr = new Error("Sign-in timed out");
      timeoutErr.name = "TimeoutError";
      reject(timeoutErr);
    }, LOGIN_TIMEOUT_MS);
  });

  const failAndFocusPassword = (msg) => {
    setLoginSubmitting(false);
    if (el.loginPassword) {
      el.loginPassword.value = "";
      el.loginPassword.defaultValue = "";
    }
    showLoginError(msg);
    if (el.loginPassword && typeof el.loginPassword.focus === "function") {
      el.loginPassword.focus();
    }
  };

  const executeSignIn = async () => {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      signal: controller ? controller.signal : undefined,
      body: JSON.stringify({ customer_id: customerId, password }),
    });
    password = "";
    if (timedOut) return;

    const body = await res.json().catch(() => ({}));
    if (timedOut) return;

    if (!res.ok) {
      const fallbackMsg = res.status === 503
        ? "Customer sign-in service temporarily unavailable."
        : "Invalid ID or password.";
      failAndFocusPassword(body.detail || fallbackMsg);
      return;
    }

    if (body.token) {
      setSessionToken(body.token);
    }
    const meRes = await apiFetch("/api/me", {
      signal: controller ? controller.signal : undefined,
    });
    if (timedOut) return;

    if (meRes.status === 401) {
      clearSessionToken();
      failAndFocusPassword("Session expired or invalid. Please sign in again.");
      return;
    }
    if (!meRes.ok) {
      const meErr = await meRes.json().catch(() => ({}));
      failAndFocusPassword(meErr.detail || "Unable to load profile.");
      return;
    }
    const me = await meRes.json();
    if (timedOut) return;

    clearLoginForm({ clearCustomerId: true, clearError: true });
    setLoginSubmitting(false);
    configureInformaticaChrome();
    hideLoginView();
    renderEscalation(null);
    renderInformaticaMe(me);
    await renderInformaticaWelcome(me, { isFreshLogin: true });
  };

  try {
    await Promise.race([executeSignIn(), timeoutPromise]);
  } catch (err) {
    password = "";
    if (timedOut || (err && (err.name === "TimeoutError" || err.name === "AbortError"))) {
      setLoginSubmitting(false);
      showLoginError("Sign-in is taking longer than expected. Please try again.");
    } else {
      failAndFocusPassword("Unable to connect to sign-in service.");
    }
  } finally {
    password = "";
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    if (state.loginSubmitting) {
      setLoginSubmitting(false);
    }
  }
});

// Guest Selectors & Sample ID Lookup
el.guestSelect.addEventListener("change", (e) => {
  el.inlineRcycInput.value = "";
  closePopover();
  selectGuest(e.target.value);
});

el.inlineGuestSelect.addEventListener("change", (e) => {
  el.inlineRcycInput.value = "";
  selectGuest(e.target.value);
});

el.inlineLookupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const entered = el.inlineRcycInput.value.trim();
  if (entered) {
    selectGuest(entered);
  }
});

// Theme Toggle (Topbar) & System Preference Sync
if (el.topbarThemeToggleBtn) {
  el.topbarThemeToggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const nextTheme = getCurrentTheme() === "dark" ? "light" : "dark";
    applyTheme(nextTheme, { persist: true });
  });
}

try {
  if (typeof window !== "undefined" && window.matchMedia) {
    const colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = (ev) => {
      if (readSavedThemePreference() === null) {
        applyTheme(ev.matches ? "dark" : "light", { persist: false });
      }
    };
    if (typeof colorSchemeQuery.addEventListener === "function") {
      colorSchemeQuery.addEventListener("change", handleSystemThemeChange);
    } else if (typeof colorSchemeQuery.addListener === "function") {
      colorSchemeQuery.addListener(handleSystemThemeChange);
    }
  }
} catch (err) {
  // Ignore matchMedia listener errors
}

// Responsive sidebar state
let lastMobileViewport = isMobileViewport();

function initMobileDetailsState() {
  const mobileNow = isMobileViewport();
  if (el.sidebarPanel) {
    el.sidebarPanel.classList.remove("is-collapsed-mobile");
  }

  if (mobileNow !== lastMobileViewport) {
    lastMobileViewport = mobileNow;
    applySidebarOpenState(getSavedSidebarOpen(mobileNow), { persist: false });
  } else {
    applySidebarOpenState(state.sidebarOpen, { persist: false });
  }
}

window.addEventListener("resize", initMobileDetailsState);

// File Attachment & Voice Dictation Controls
if (el.attachFileBtn && el.fileAttachInput) {
  el.attachFileBtn.addEventListener("click", () => {
    if (state.busy) return;
    hideAttachmentError();
    hideVoiceError();
    el.fileAttachInput.value = "";
    el.fileAttachInput.click();
  });
  el.fileAttachInput.addEventListener("change", (e) => {
    const file = e.target && e.target.files ? e.target.files[0] : null;
    if (file) {
      handleSelectedFile(file);
    }
  });
}

if (el.removeAttachmentBtn) {
  el.removeAttachmentBtn.addEventListener("click", () => {
    clearPendingAttachment();
  });
}

if (el.voiceInputBtn) {
  el.voiceInputBtn.addEventListener("click", () => {
    toggleVoiceRecognition();
  });
}

// Chat & Modal Controls
let isComposingInput = false;

el.chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (state.busy || isComposingInput) return;
  if (!el.messageInput.value.trim() && !state.pendingAttachment) return;
  sendMessage(el.messageInput.value);
});

if (el.messageInput) {
  el.messageInput.addEventListener("compositionstart", () => {
    isComposingInput = true;
  });
  el.messageInput.addEventListener("compositionend", () => {
    isComposingInput = false;
    autoResizeMessageInput(el.messageInput);
  });
  el.messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      if (e.isComposing || isComposingInput || e.keyCode === 229) {
        return;
      }
      e.preventDefault();
      if (state.busy || (!el.messageInput.value.trim() && !state.pendingAttachment)) {
        return;
      }
      sendMessage(el.messageInput.value);
    }
  });
  el.messageInput.addEventListener("input", () => {
    hideVoiceError();
    if (state.voiceListening) {
      dictationBaseText = el.messageInput.value;
    }
    autoResizeMessageInput(el.messageInput);
    if (!hasSentUserMessage()) return;
    hideChips({ clearPending: false });
    if (el.messageInput.value.trim() === "" && !state.busy && state.pendingSuggestedReplies.length > 0) {
      scheduleFollowupChips(state.pendingSuggestedReplies);
    }
  });
}

el.toggleContextPacketBtn.addEventListener("click", () => {
  el.escalationPacketPre.classList.toggle("hidden");
});

el.catalogTriggerBtn.addEventListener("click", openCatalogModal);
el.closeCatalogBtn.addEventListener("click", () => {
  el.catalogModal.classList.add("hidden");
});
el.catalogModal.addEventListener("click", (e) => {
  if (e.target === el.catalogModal) {
    el.catalogModal.classList.add("hidden");
  }
});

if (el.newConversationBtn) {
  el.newConversationBtn.addEventListener("click", () => {
    startNewConversation();
  });
}
if (el.sidebarToggleBtn) {
  el.sidebarToggleBtn.addEventListener("click", () => {
    applySidebarOpenState(!state.sidebarOpen, { persist: true });
  });
}
if (el.openSidebarBtn) {
  el.openSidebarBtn.addEventListener("click", () => {
    applySidebarOpenState(true, { persist: true });
  });
}
if (el.historyDrawerBackdrop) {
  el.historyDrawerBackdrop.addEventListener("click", () => {
    applySidebarOpenState(false, { persist: true });
  });
}

// Initialize
(async function init() {
  try {
    const initialTheme = readSavedThemePreference() || getSystemPreferredTheme();
    applyTheme(initialTheme, { persist: false });
  } catch (err) {
    // Non-fatal theme sync setup failure
  }

  try {
    state.sidebarOpen = getSavedSidebarOpen();
    initMobileDetailsState();
  } catch (err) {
    // Non-fatal UI responsive setup failure
  }

  let dataProvider = "mock";
  try {
    const hRes = await fetch("/api/health");
    if (hRes.ok) {
      const hData = await hRes.json();
      dataProvider = hData.data_provider || "mock";
    }
  } catch (err) {
    // Fallback to mock startup flow if health check fails
  }

  if (dataProvider === "informatica") {
    state.mode = "informatica";
    configureInformaticaChrome();
    try {
      const sessRes = await apiFetch("/api/session");
      if (sessRes.ok) {
        const sess = await sessRes.json().catch(() => ({}));
        if (sess.role === "visitor") {
          enterVisitorMode();
          return;
        }
        if (sess.role !== "guest") {
          clearSessionToken();
          showLoginView();
          return;
        }
      }

      const meRes = await apiFetch("/api/me");
      if (meRes.status === 401 || meRes.status === 403) {
        clearSessionToken();
        showLoginView();
        return;
      }
      if (meRes.status === 503) {
        hideLoginView();
        renderInformaticaWelcome(null, { isFreshLogin: false });
        appendMessage({
          role: "assistant",
          content: "Your guest profile service is temporarily unavailable. Your session remains active—please refresh in a moment.",
        });
        return;
      }
      if (!meRes.ok) {
        clearSessionToken();
        showLoginView();
        return;
      }
      const me = await meRes.json();
      hideLoginView();
      renderInformaticaMe(me);
      await renderInformaticaWelcome(me, { isFreshLogin: false });
      return;
    } catch (err) {
      showLoginView("Unable to reach guest profile service.");
      return;
    }
  }

  configureMockChrome();
  try {
    const guests = await loadGuestsDropdown();
    const savedGuest = (safeStorageGet(ACTIVE_MOCK_GUEST_KEY) || "").trim().toUpperCase();
    if (guests && savedGuest && state.sampleIds.has(savedGuest)) {
      const ok = await selectGuest(savedGuest);
      if (ok) return;
    }
    if (guests && state.sampleIds.has("RCYC-1001")) {
      const ok = await selectGuest("RCYC-1001");
      if (ok) return;
    }
    await selectGuest("ANONYMOUS");
  } catch (err) {
    syncSelects("ANONYMOUS");
    updateDemoInsights(null);
    renderProfile(ANONYMOUS_FALLBACK_PROFILE, [], null);
    renderWelcomeMessage(ANONYMOUS_FALLBACK_PROFILE);
  }
})();
