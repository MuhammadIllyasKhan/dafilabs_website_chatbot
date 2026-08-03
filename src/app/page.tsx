"use client";

import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import {
  MessageSquare,
  Plus,
  Search,
  Settings,
  Send,
  Paperclip,
  Mic,
  Sparkles,
  Menu,
  X,
  Bell,
  Cpu,
  Layers,
  Mail,
  ShieldCheck,
  ChevronDown,
  Info,
  Clock,
  Zap,
} from "lucide-react";

/* ─── TYPES ────────────────────────────────────────────────── */
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
  date: string;
  model: string;
  gmailActive: boolean;
  activeTask: string;
}

/* ─── RESPONSIVE HOOK ──────────────────────────────────────── */
const useWindowSize = () => {
  const [windowWidth, setWindowWidth] = useState<number>(1200);
  useEffect(() => {
    const onResize = () => setWindowWidth(window.innerWidth);
    if (typeof window !== "undefined") {
      setWindowWidth(window.innerWidth);
      window.addEventListener("resize", onResize);
    }
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return windowWidth;
};

/* ─── SEED DATA ────────────────────────────────────────────── */
const seedChats: Chat[] = [
  {
    id: "chat-1",
    title: "DaFi Labs Integration Requirements",
    date: "Aug 3, 2026",
    model: "Claude 3.5 Sonnet",
    gmailActive: true,
    activeTask: "Task 2 Frontend Delivery",
    messages: [
      {
        id: "m1",
        role: "user",
        content: "Can you list the core requirements for the DaFi Labs x EmpRadar.ai frontend?",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      },
      {
        id: "m2",
        role: "assistant",
        content: `Here are the official frontend requirements for the **DaFi Labs x EmpRadar.ai Task 2** chatbot:

* **Clean and responsive chatbot interface** matching the premium dark theme.
* **Chat area** containing distinct bubbles for user and AI messages.
* **Loading/typing indicator** shown when fetching a response from the backend.
* **Conversation history panel** with searching and filtering support.
* **Fully responsive grid layout** compatible with Desktop, Tablet, and Mobile viewports.
* **Connection-ready logic** designed to swap with an **n8n webhook URL** using the \`NEXT_PUBLIC_CHAT_API_URL\` variable.`,
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2 + 500),
      },
    ],
  },
  {
    id: "chat-2",
    title: "n8n Webhook Hookup Guide",
    date: "Aug 2, 2026",
    model: "GPT-4o",
    gmailActive: false,
    activeTask: "Webhook Configuration",
    messages: [
      {
        id: "m3",
        role: "user",
        content: "How do I swap this mockup API with a live n8n webhook workflow?",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
      },
      {
        id: "m4",
        role: "assistant",
        content: `To switch from the mock API to your live n8n webhook:

1. Open your \`.env.local\` file.
2. Locate the \`NEXT_PUBLIC_CHAT_API_URL\` parameter.
3. Replace the placeholder value \`/api/chat\` with your **n8n Production Webhook URL**.
4. Ensure your n8n workflow returns a JSON object containing the \`output\` property:
   \`\`\`json
   {
     "output": "This response was sent from n8n!"
   }
   \`\`\``,
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 + 500),
      },
    ],
  },
  {
    id: "chat-3",
    title: "Gmail Automation Settings",
    date: "Jul 31, 2026",
    model: "Gemini 1.5 Pro",
    gmailActive: true,
    activeTask: "Gmail Draft Auto-creation",
    messages: [
      {
        id: "m5",
        role: "user",
        content: "Is the Gmail integration currently operational in this frontend template?",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48),
      },
      {
        id: "m6",
        role: "assistant",
        content:
          "In this frontend-only build, the **Gmail Tool status** is shown as a reactive toggle switch in the right sidebar. When you connect your live **n8n workflow**, you can configure it so that the webhook triggers Gmail nodes on your credentials, sending or drafting messages programmatically.",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48 + 500),
      },
    ],
  },
];

/* ─── PAGE COMPONENT ───────────────────────────────────────── */
export default function Home() {
  const windowWidth = useWindowSize();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const API_ENDPOINT = process.env.NEXT_PUBLIC_CHAT_API_URL || "/api/chat";

  /* State */
  const [chats, setChats] = useState<Chat[]>(seedChats);
  const [activeChatId, setActiveChatId] = useState<string>("chat-1");
  const [searchQuery, setSearchQuery] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLeftOpen, setIsLeftOpen] = useState(true);
  const [isRightOpen, setIsRightOpen] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [notifActive, setNotifActive] = useState(true);

  /* Responsive sidebar auto-collapse */
  useEffect(() => {
    setIsLeftOpen(windowWidth >= 1024);
    setIsRightOpen(windowWidth >= 1280);
  }, [windowWidth]);

  /* Auto-scroll */
  const activeChat = chats.find((c) => c.id === activeChatId) ?? chats[0];
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages, isLoading]);

  /* ── New chat ── */
  const handleNewChat = () => {
    const id = `chat-${Date.now()}`;
    const newChat: Chat = {
      id,
      title: `New Session · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
      date: new Date().toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }),
      model: "Claude 3.5 Sonnet",
      gmailActive: true,
      activeTask: "Unspecified Task",
      messages: [],
    };
    setChats([newChat, ...chats]);
    setActiveChatId(id);
    if (windowWidth < 1024) setIsLeftOpen(false);
  };

  /* ── Send message ── */
  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || isLoading) return;
    const text = inputValue.trim();
    setInputValue("");

    const userMsg: Message = {
      id: `mu-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    const updatedChats = chats.map((c) => {
      if (c.id !== activeChatId) return c;
      const updatedTitle =
        c.messages.length === 0
          ? text.length > 30
            ? text.slice(0, 30) + "…"
            : text
          : c.title;
      return { ...c, title: updatedTitle, messages: [...c.messages, userMsg] };
    });
    setChats(updatedChats);
    setIsLoading(true);

    try {
      const res = await fetch(API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history:
            updatedChats
              .find((c) => c.id === activeChatId)
              ?.messages.map((m) => ({ role: m.role, content: m.content })) ?? [],
        }),
      });
      const data = await res.json();
      if (res.ok && data.output) {
        const aiMsg: Message = {
          id: `ma-${Date.now()}`,
          role: "assistant",
          content: data.output,
          timestamp: new Date(),
        };
        setChats((prev) =>
          prev.map((c) =>
            c.id === activeChatId ? { ...c, messages: [...c.messages, aiMsg] } : c
          )
        );
      } else {
        throw new Error(data.error || "Bad response");
      }
    } catch {
      const errMsg: Message = {
        id: `me-${Date.now()}`,
        role: "assistant",
        content: `⚠️ **Failed to reach the Chat webhook.**\n\nMake sure the backend is active. If you're connecting a live **n8n Workflow**, verify that:\n1. The URL in \`.env.local\` matches your active n8n Webhook.\n2. The dev server was restarted after updating env vars.\n3. CORS permissions are configured on your n8n server.`,
        timestamp: new Date(),
      };
      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChatId ? { ...c, messages: [...c.messages, errMsg] } : c
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* ── Helpers ── */
  const updateModel = (model: string) =>
    setChats(chats.map((c) => (c.id === activeChatId ? { ...c, model } : c)));

  const toggleGmail = () =>
    setChats(
      chats.map((c) =>
        c.id === activeChatId ? { ...c, gmailActive: !c.gmailActive } : c
      )
    );

  const updateTask = (task: string) =>
    setChats(chats.map((c) => (c.id === activeChatId ? { ...c, activeTask: task } : c)));

  const filteredChats = chats.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  /* ─── RENDER ─────────────────────────────────────────────── */
  return (
    <div
      className="flex h-screen w-screen overflow-hidden antialiased relative"
      style={{ background: "#0b0d0f", color: "#e2e8f0", fontFamily: "'Inter', sans-serif" }}
    >
      {/* ── Backdrop: left sidebar on mobile ── */}
      {isLeftOpen && windowWidth < 1024 && (
        <div
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm"
          onClick={() => setIsLeftOpen(false)}
        />
      )}

      {/* ═══════════════════════════════════════════════════════
          LEFT SIDEBAR
      ═══════════════════════════════════════════════════════ */}
      <aside
        style={{
          width: isLeftOpen ? "280px" : "0",
          minWidth: isLeftOpen ? "280px" : "0",
          transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
          overflow: "hidden",
          background: "#0d1018",
          borderRight: isLeftOpen ? "1px solid rgba(255,255,255,0.055)" : "none",
          flexShrink: 0,
          position: windowWidth < 1024 ? "fixed" : "relative",
          inset: windowWidth < 1024 ? "0 auto 0 0" : undefined,
          zIndex: windowWidth < 1024 ? 40 : 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "280px", display: "flex", flexDirection: "column", height: "100%" }}>

          {/* Sidebar Brand Header */}
          <div
            style={{
              height: "64px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 18px",
              borderBottom: "1px solid rgba(255,255,255,0.05)",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div
                style={{
                  height: "34px",
                  width: "34px",
                  borderRadius: "10px",
                  background: "rgba(52,217,123,0.10)",
                  border: "1px solid rgba(52,217,123,0.30)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 0 14px rgba(52,217,123,0.15)",
                  flexShrink: 0,
                }}
              >
                <Sparkles size={16} color="#34d97b" />
              </div>
              <div>
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: "13px",
                    letterSpacing: "0.03em",
                    background: "linear-gradient(90deg, #fff 0%, #34d97b 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    display: "block",
                    lineHeight: 1.2,
                  }}
                >
                  EmpRadar.ai
                </span>
                <span
                  style={{
                    fontSize: "9px",
                    color: "rgba(148,163,184,0.6)",
                    fontWeight: 600,
                    letterSpacing: "0.10em",
                    textTransform: "uppercase",
                  }}
                >
                  DaFi Labs Co-Pilot
                </span>
              </div>
            </div>
            {windowWidth < 1024 && (
              <button
                onClick={() => setIsLeftOpen(false)}
                style={{
                  padding: "4px",
                  borderRadius: "6px",
                  color: "#64748b",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                }}
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* New Chat Button */}
          <div style={{ padding: "12px 14px 8px" }}>
            <button
              onClick={handleNewChat}
              style={{
                width: "100%",
                height: "40px",
                borderRadius: "10px",
                background: "rgba(52,217,123,0.07)",
                border: "1px solid rgba(52,217,123,0.22)",
                color: "#34d97b",
                fontSize: "12px",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "7px",
                cursor: "pointer",
                transition: "all 0.2s",
                letterSpacing: "0.01em",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(52,217,123,0.13)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 16px rgba(52,217,123,0.12)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(52,217,123,0.07)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
              }}
            >
              <Plus size={14} />
              New Chat
            </button>
          </div>

          {/* Search */}
          <div style={{ padding: "4px 14px 10px" }}>
            <div style={{ position: "relative" }}>
              <Search
                size={13}
                color="#475569"
                style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)" }}
              />
              <input
                type="text"
                placeholder="Search sessions…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: "100%",
                  height: "34px",
                  paddingLeft: "30px",
                  paddingRight: "10px",
                  borderRadius: "8px",
                  background: "rgba(15,18,26,0.8)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  color: "#cbd5e1",
                  fontSize: "11.5px",
                  outline: "none",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(52,217,123,0.30)")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)")}
              />
            </div>
          </div>

          {/* Chat History */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "0 8px",
            }}
          >
            <div
              style={{
                fontSize: "9.5px",
                fontWeight: 700,
                color: "rgba(100,116,139,0.75)",
                letterSpacing: "0.10em",
                textTransform: "uppercase",
                padding: "6px 8px 8px",
              }}
            >
              Recent Chats
            </div>

            {filteredChats.length === 0 ? (
              <p style={{ textAlign: "center", fontSize: "11px", color: "#475569", padding: "20px 0" }}>
                No conversations found
              </p>
            ) : (
              filteredChats.map((chat) => {
                const isActive = chat.id === activeChatId;
                const preview =
                  chat.messages[chat.messages.length - 1]?.content
                    .replace(/[#*`]/g, "")
                    .slice(0, 38) + "…" ?? "Empty session";
                return (
                  <button
                    key={chat.id}
                    onClick={() => {
                      setActiveChatId(chat.id);
                      if (windowWidth < 1024) setIsLeftOpen(false);
                    }}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "10px 10px 10px 14px",
                      borderRadius: "10px",
                      marginBottom: "2px",
                      border: isActive
                        ? "1px solid rgba(52,217,123,0.18)"
                        : "1px solid transparent",
                      background: isActive
                        ? "rgba(52,217,123,0.06)"
                        : "transparent",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px",
                      position: "relative",
                      transition: "all 0.18s",
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive)
                        (e.currentTarget as HTMLButtonElement).style.background =
                          "rgba(255,255,255,0.025)";
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive)
                        (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                    }}
                  >
                    {isActive && <span className="sidebar-active-line" />}
                    <div
                      style={{
                        flexShrink: 0,
                        height: "28px",
                        width: "28px",
                        borderRadius: "8px",
                        background: isActive ? "rgba(52,217,123,0.12)" : "rgba(30,36,50,0.8)",
                        border: isActive
                          ? "1px solid rgba(52,217,123,0.25)"
                          : "1px solid rgba(255,255,255,0.06)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginTop: "1px",
                      }}
                    >
                      <MessageSquare size={12} color={isActive ? "#34d97b" : "#64748b"} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span
                        style={{
                          display: "block",
                          fontSize: "12px",
                          fontWeight: isActive ? 600 : 500,
                          color: isActive ? "#f1f5f9" : "#94a3b8",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          lineHeight: 1.3,
                        }}
                      >
                        {chat.title}
                      </span>
                      <span
                        style={{
                          display: "block",
                          fontSize: "10.5px",
                          color: "#475569",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          marginTop: "2px",
                        }}
                      >
                        {preview}
                      </span>
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          fontSize: "9.5px",
                          color: "#334155",
                          marginTop: "4px",
                        }}
                      >
                        <Clock size={9} />
                        {chat.date}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Sidebar Footer */}
          <div
            style={{
              padding: "12px 14px",
              borderTop: "1px solid rgba(255,255,255,0.05)",
              flexShrink: 0,
              background: "rgba(10,12,18,0.5)",
            }}
          >
            <button
              onClick={() => setShowSettings(true)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "8px 10px",
                borderRadius: "10px",
                border: "1px solid transparent",
                background: "transparent",
                cursor: "pointer",
                color: "#64748b",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.04)";
                (e.currentTarget as HTMLButtonElement).style.color = "#94a3b8";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                (e.currentTarget as HTMLButtonElement).style.color = "#64748b";
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  style={{
                    height: "28px",
                    width: "28px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #34d97b 0%, #166534 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "10px",
                    fontWeight: 700,
                    color: "#0b0d0f",
                  }}
                >
                  DF
                </div>
                <span style={{ fontSize: "12px", fontWeight: 500 }}>Developer Panel</span>
              </div>
              <Settings size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* ═══════════════════════════════════════════════════════
          CENTER + RIGHT COLUMN
      ═══════════════════════════════════════════════════════ */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>

        {/* ── TOP HEADER ── */}
        <header
          style={{
            height: "64px",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 20px",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
            background: "rgba(11,13,15,0.92)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            zIndex: 20,
            gap: "12px",
          }}
        >
          {/* LEFT CLUSTER: menu toggle + connection badge */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
            {/* Hamburger */}
            <button
              onClick={() => setIsLeftOpen(!isLeftOpen)}
              aria-label="Toggle sidebar"
              style={{
                flexShrink: 0,
                padding: "7px",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.07)",
                background: "rgba(255,255,255,0.03)",
                color: "#64748b",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color = "#e2e8f0";
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color = "#64748b";
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.03)";
              }}
            >
              <Menu size={17} />
            </button>

            {/* Connection Status Badge */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "7px",
                padding: "5px 12px",
                borderRadius: "999px",
                background: "rgba(52,217,123,0.07)",
                border: "1px solid rgba(52,217,123,0.22)",
                whiteSpace: "nowrap",
              }}
            >
              {/* Pulsing dot */}
              <span style={{ position: "relative", display: "flex", height: "8px", width: "8px" }}>
                <span
                  className="animate-ping"
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: "50%",
                    background: "#22c55e",
                    opacity: 0.6,
                  }}
                />
                <span
                  style={{
                    position: "relative",
                    display: "inline-flex",
                    borderRadius: "50%",
                    height: "8px",
                    width: "8px",
                    background: "#34d97b",
                    boxShadow: "0 0 6px rgba(52,217,123,0.6)",
                  }}
                />
              </span>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#86efac",
                  letterSpacing: "0.025em",
                }}
              >
                n8n Webhook: Connected
              </span>
            </div>
          </div>

          {/* CENTER: current chat title (hidden on small screens) */}
          {windowWidth >= 768 && (
            <div
              style={{
                flex: 1,
                textAlign: "center",
                minWidth: 0,
                overflow: "hidden",
              }}
            >
              <span
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#cbd5e1",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  padding: "0 16px",
                }}
              >
                {activeChat.title}
              </span>
            </div>
          )}

          {/* RIGHT CLUSTER: notifications + profile + info toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
            {/* Notification Bell */}
            <button
              onClick={() => setNotifActive(false)}
              style={{
                position: "relative",
                padding: "7px",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.07)",
                background: "rgba(255,255,255,0.03)",
                color: "#64748b",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color = "#e2e8f0";
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color = "#64748b";
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.03)";
              }}
            >
              <Bell size={16} />
              {notifActive && (
                <span
                  style={{
                    position: "absolute",
                    top: "5px",
                    right: "5px",
                    height: "7px",
                    width: "7px",
                    borderRadius: "50%",
                    background: "#34d97b",
                    boxShadow: "0 0 6px rgba(52,217,123,0.7)",
                    border: "1.5px solid #0b0d0f",
                  }}
                />
              )}
            </button>

            {/* User Profile Pill */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "9px",
                padding: "5px 12px 5px 6px",
                borderRadius: "999px",
                background: "rgba(15,18,26,0.8)",
                border: "1px solid rgba(255,255,255,0.07)",
                cursor: "pointer",
                transition: "border-color 0.2s",
              }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLDivElement).style.borderColor = "rgba(52,217,123,0.25)")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.07)")
              }
            >
              {/* Avatar */}
              <div
                style={{
                  height: "28px",
                  width: "28px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #34d97b 0%, #166534 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "10px",
                  fontWeight: 800,
                  color: "#0b0d0f",
                  boxShadow: "0 0 10px rgba(52,217,123,0.35)",
                  flexShrink: 0,
                }}
              >
                DF
              </div>
              {/* Text — only on sm+ */}
              {windowWidth >= 640 && (
                <div style={{ lineHeight: 1 }}>
                  <p
                    style={{
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "#e2e8f0",
                      margin: 0,
                      whiteSpace: "nowrap",
                    }}
                  >
                    DaFi Labs
                  </p>
                  <span
                    style={{
                      fontSize: "9.5px",
                      fontWeight: 600,
                      color: "#34d97b",
                      letterSpacing: "0.02em",
                      display: "block",
                      marginTop: "2px",
                    }}
                  >
                    Workspace Admin
                  </span>
                </div>
              )}
            </div>

            {/* Right Panel Toggle */}
            <button
              onClick={() => setIsRightOpen(!isRightOpen)}
              title="Session Workspace"
              style={{
                padding: "7px",
                borderRadius: "8px",
                border: isRightOpen
                  ? "1px solid rgba(52,217,123,0.30)"
                  : "1px solid rgba(255,255,255,0.07)",
                background: isRightOpen
                  ? "rgba(52,217,123,0.10)"
                  : "rgba(255,255,255,0.03)",
                color: isRightOpen ? "#34d97b" : "#64748b",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                transition: "all 0.2s",
              }}
            >
              <Info size={16} />
            </button>
          </div>
        </header>

        {/* ── BODY ROW: chat + right sidebar ── */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

          {/* ── CHAT AREA ── */}
          <main
            className="bg-grid"
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              background: "#0b0d0f",
              position: "relative",
            }}
          >
            {/* Message scroll area */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "28px 24px",
                display: "flex",
                flexDirection: "column",
                gap: "20px",
              }}
            >
              {activeChat.messages.length === 0 ? (
                /* Empty state */
                <div
                  className="animate-fade-in"
                  style={{
                    margin: "auto",
                    maxWidth: "480px",
                    textAlign: "center",
                    padding: "32px 16px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "20px",
                  }}
                >
                  <div
                    style={{
                      height: "64px",
                      width: "64px",
                      borderRadius: "18px",
                      background: "rgba(52,217,123,0.07)",
                      border: "1px solid rgba(52,217,123,0.22)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 0 32px rgba(52,217,123,0.10)",
                    }}
                  >
                    <Sparkles size={28} color="#34d97b" />
                  </div>
                  <div>
                    <h2
                      style={{
                        fontSize: "20px",
                        fontWeight: 700,
                        color: "#f1f5f9",
                        margin: "0 0 8px",
                      }}
                    >
                      Start a new AI conversation
                    </h2>
                    <p style={{ fontSize: "12px", color: "#475569", margin: 0, lineHeight: 1.7 }}>
                      Send a query below to see the mock API response, or connect your live n8n Webhook
                      via <code style={{ color: "#34d97b", fontSize: "11px" }}>.env.local</code>.
                    </p>
                  </div>
                  {/* Prompt chips */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "10px",
                      width: "100%",
                      marginTop: "8px",
                    }}
                  >
                    {[
                      {
                        label: "DaFi Labs Requirements",
                        prompt: "Can you list the core requirements for the DaFi Labs x EmpRadar.ai frontend?",
                      },
                      {
                        label: "n8n Webhook Guide",
                        prompt: "How do I swap this mockup API with a live n8n webhook workflow?",
                      },
                      {
                        label: "Gmail Tooling Status",
                        prompt: "Describe the status of the Gmail Integration Tool?",
                      },
                      {
                        label: "Code Rendering Demo",
                        prompt: "Show me a JavaScript code example of fetch connections.",
                      },
                    ].map((chip, i) => (
                      <button
                        key={i}
                        onClick={() => setInputValue(chip.prompt)}
                        style={{
                          textAlign: "left",
                          padding: "12px 14px",
                          borderRadius: "12px",
                          background: "rgba(15,18,26,0.6)",
                          border: "1px solid rgba(255,255,255,0.06)",
                          cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLButtonElement).style.borderColor =
                            "rgba(52,217,123,0.28)";
                          (e.currentTarget as HTMLButtonElement).style.background =
                            "rgba(52,217,123,0.06)";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLButtonElement).style.borderColor =
                            "rgba(255,255,255,0.06)";
                          (e.currentTarget as HTMLButtonElement).style.background =
                            "rgba(15,18,26,0.6)";
                        }}
                      >
                        <span
                          style={{
                            display: "block",
                            fontSize: "11.5px",
                            fontWeight: 600,
                            color: "#94a3b8",
                            marginBottom: "4px",
                          }}
                        >
                          {chip.label}
                        </span>
                        <span
                          style={{
                            display: "block",
                            fontSize: "10px",
                            color: "#475569",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {chip.prompt}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* Messages */
                <div
                  style={{
                    maxWidth: "760px",
                    width: "100%",
                    margin: "0 auto",
                    display: "flex",
                    flexDirection: "column",
                    gap: "20px",
                  }}
                >
                  {activeChat.messages.map((msg) => {
                    const isUser = msg.role === "user";
                    return (
                      <div
                        key={msg.id}
                        className="animate-fade-in"
                        style={{
                          display: "flex",
                          gap: "12px",
                          justifyContent: isUser ? "flex-end" : "flex-start",
                        }}
                      >
                        {/* AI avatar */}
                        {!isUser && (
                          <div
                            style={{
                              height: "32px",
                              width: "32px",
                              borderRadius: "9px",
                              background: "rgba(52,217,123,0.09)",
                              border: "1px solid rgba(52,217,123,0.28)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                              marginTop: "2px",
                              boxShadow: "0 0 10px rgba(52,217,123,0.10)",
                            }}
                          >
                            <Cpu size={14} color="#34d97b" />
                          </div>
                        )}

                        {/* Bubble */}
                        <div
                          className={isUser ? "chat-bubble-user" : "chat-bubble-ai"}
                          style={{
                            maxWidth: "82%",
                            borderRadius: "16px",
                            padding: "13px 16px",
                            position: "relative",
                          }}
                        >
                          {isUser ? (
                            <p
                              style={{
                                margin: 0,
                                fontSize: "13px",
                                color: "#e2e8f0",
                                lineHeight: 1.65,
                                whiteSpace: "pre-wrap",
                              }}
                            >
                              {msg.content}
                            </p>
                          ) : (
                            <div className="prose-chat">
                              <ReactMarkdown>{msg.content}</ReactMarkdown>
                            </div>
                          )}
                          <span
                            style={{
                              display: "block",
                              fontSize: "9px",
                              color: "#334155",
                              marginTop: "8px",
                              textAlign: "right",
                              fontWeight: 500,
                            }}
                          >
                            {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>

                        {/* User avatar */}
                        {isUser && (
                          <div
                            style={{
                              height: "32px",
                              width: "32px",
                              borderRadius: "50%",
                              background: "linear-gradient(135deg, #34d97b 0%, #166534 100%)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                              marginTop: "2px",
                              fontSize: "10px",
                              fontWeight: 800,
                              color: "#0b0d0f",
                              boxShadow: "0 0 8px rgba(52,217,123,0.25)",
                            }}
                          >
                            DF
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Typing indicator */}
                  {isLoading && (
                    <div
                      className="animate-fade-in"
                      style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}
                    >
                      <div
                        style={{
                          height: "32px",
                          width: "32px",
                          borderRadius: "9px",
                          background: "rgba(52,217,123,0.09)",
                          border: "1px solid rgba(52,217,123,0.28)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Cpu size={14} color="#34d97b" />
                      </div>
                      <div
                        className="chat-bubble-ai"
                        style={{
                          borderRadius: "16px",
                          padding: "14px 18px",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <span
                          className="animate-dot-1"
                          style={{
                            height: "7px",
                            width: "7px",
                            borderRadius: "50%",
                            background: "#34d97b",
                            display: "inline-block",
                          }}
                        />
                        <span
                          className="animate-dot-2"
                          style={{
                            height: "7px",
                            width: "7px",
                            borderRadius: "50%",
                            background: "#34d97b",
                            display: "inline-block",
                          }}
                        />
                        <span
                          className="animate-dot-3"
                          style={{
                            height: "7px",
                            width: "7px",
                            borderRadius: "50%",
                            background: "#34d97b",
                            display: "inline-block",
                          }}
                        />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* ── INPUT BAR ── */}
            <div
              style={{
                padding: "16px 24px 20px",
                flexShrink: 0,
                background: "linear-gradient(to top, #0b0d0f 70%, transparent)",
                zIndex: 10,
              }}
            >
              <form
                onSubmit={handleSend}
                className="input-emerald-focus"
                style={{
                  maxWidth: "760px",
                  margin: "0 auto",
                  borderRadius: "16px",
                  border: "1px solid rgba(255,255,255,0.09)",
                  background: "rgba(13,16,24,0.95)",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.45)",
                  position: "relative",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                }}
              >
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  rows={1}
                  placeholder="Type your message… (Enter to send, Shift+Enter for newline)"
                  style={{
                    width: "100%",
                    padding: "15px 130px 15px 18px",
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    resize: "none",
                    color: "#e2e8f0",
                    fontSize: "13px",
                    lineHeight: 1.6,
                    minHeight: "52px",
                    maxHeight: "128px",
                    borderRadius: "16px",
                    overflowY: "auto",
                    fontFamily: "inherit",
                  }}
                />

                {/* Input action buttons */}
                <div
                  style={{
                    position: "absolute",
                    right: "10px",
                    bottom: "9px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <button
                    type="button"
                    title="Upload attachment"
                    style={{
                      padding: "7px",
                      borderRadius: "8px",
                      border: "none",
                      background: "transparent",
                      color: "#475569",
                      cursor: "pointer",
                      display: "flex",
                      transition: "color 0.15s",
                    }}
                    onMouseEnter={(e) =>
                      ((e.currentTarget as HTMLButtonElement).style.color = "#94a3b8")
                    }
                    onMouseLeave={(e) =>
                      ((e.currentTarget as HTMLButtonElement).style.color = "#475569")
                    }
                  >
                    <Paperclip size={16} />
                  </button>
                  <button
                    type="button"
                    title="Voice input"
                    style={{
                      padding: "7px",
                      borderRadius: "8px",
                      border: "none",
                      background: "transparent",
                      color: "#475569",
                      cursor: "pointer",
                      display: "flex",
                      transition: "color 0.15s",
                    }}
                    onMouseEnter={(e) =>
                      ((e.currentTarget as HTMLButtonElement).style.color = "#94a3b8")
                    }
                    onMouseLeave={(e) =>
                      ((e.currentTarget as HTMLButtonElement).style.color = "#475569")
                    }
                  >
                    <Mic size={16} />
                  </button>

                  {/* Send button */}
                  <button
                    type="submit"
                    disabled={!inputValue.trim() || isLoading}
                    style={{
                      padding: "8px",
                      borderRadius: "10px",
                      border: "none",
                      background:
                        !inputValue.trim() || isLoading ? "rgba(52,217,123,0.15)" : "#34d97b",
                      color: !inputValue.trim() || isLoading ? "#34d97b" : "#0b0d0f",
                      cursor: !inputValue.trim() || isLoading ? "default" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow:
                        !inputValue.trim() || isLoading
                          ? "none"
                          : "0 0 16px rgba(52,217,123,0.35)",
                      transition: "all 0.2s",
                      transform: "scale(1)",
                      opacity: !inputValue.trim() || isLoading ? 0.5 : 1,
                    }}
                    onMouseEnter={(e) => {
                      if (inputValue.trim() && !isLoading)
                        (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.07)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
                    }}
                  >
                    <Send size={15} />
                  </button>
                </div>
              </form>

              {/* Endpoint hint */}
              <p
                style={{
                  textAlign: "center",
                  marginTop: "10px",
                  fontSize: "10px",
                  color: "#334155",
                  fontWeight: 500,
                }}
              >
                Task 2 Dashboard · Webhook target:{" "}
                <code
                  style={{
                    fontFamily: "ui-monospace, monospace",
                    color: "#475569",
                    background: "rgba(15,18,26,0.8)",
                    padding: "1px 6px",
                    borderRadius: "4px",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  {API_ENDPOINT}
                </code>
              </p>
            </div>
          </main>

          {/* ══════════════════════════════════════════════════════
              RIGHT SIDEBAR — Session Workspace
          ══════════════════════════════════════════════════════ */}
          {(isRightOpen || windowWidth < 1024) && windowWidth < 1024 && isRightOpen && (
            <div
              className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsRightOpen(false)}
            />
          )}

          <aside
            style={{
              width: isRightOpen ? "300px" : "0",
              minWidth: isRightOpen ? "300px" : "0",
              flexShrink: 0,
              transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
              overflow: "hidden",
              background: "#0d1018",
              borderLeft: isRightOpen ? "1px solid rgba(255,255,255,0.055)" : "none",
              position: windowWidth < 1024 ? "fixed" : "relative",
              inset: windowWidth < 1024 ? "0 0 0 auto" : undefined,
              zIndex: windowWidth < 1024 ? 40 : 1,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{ width: "300px", display: "flex", flexDirection: "column", height: "100%" }}
            >
              {/* Right sidebar header */}
              <div
                style={{
                  height: "64px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0 18px",
                  borderBottom: "1px solid rgba(255,255,255,0.05)",
                  flexShrink: 0,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Info size={15} color="#34d97b" />
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#cbd5e1" }}>
                    Session Workspace
                  </span>
                </div>
                <button
                  onClick={() => setIsRightOpen(false)}
                  style={{
                    padding: "4px",
                    borderRadius: "6px",
                    border: "none",
                    background: "transparent",
                    color: "#475569",
                    cursor: "pointer",
                    display: "flex",
                    transition: "color 0.15s",
                  }}
                  onMouseEnter={(e) =>
                    ((e.currentTarget as HTMLButtonElement).style.color = "#94a3b8")
                  }
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLButtonElement).style.color = "#475569")
                  }
                >
                  <X size={17} />
                </button>
              </div>

              {/* Scrollable content */}
              <div
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "18px 14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "20px",
                }}
              >
                {/* Section helper */}
                {([
                  {
                    label: "CONVERSATION INFO",
                    content: (
                      <div
                        className="glass-card"
                        style={{ borderRadius: "12px", padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}
                      >
                        {[
                          ["Created", activeChat.date],
                          ["Messages", String(activeChat.messages.length)],
                        ].map(([k, v]) => (
                          <div
                            key={k}
                            style={{ display: "flex", justifyContent: "space-between", fontSize: "11.5px" }}
                          >
                            <span style={{ color: "#64748b" }}>{k}</span>
                            <span style={{ color: "#e2e8f0", fontWeight: 600 }}>{v}</span>
                          </div>
                        ))}
                        <div
                          style={{ display: "flex", justifyContent: "space-between", fontSize: "11.5px" }}
                        >
                          <span style={{ color: "#64748b" }}>Status</span>
                          <span
                            style={{
                              color: "#34d97b",
                              fontWeight: 600,
                              display: "flex",
                              alignItems: "center",
                              gap: "5px",
                            }}
                          >
                            <span
                              style={{
                                height: "6px",
                                width: "6px",
                                borderRadius: "50%",
                                background: "#34d97b",
                                display: "inline-block",
                              }}
                              className="animate-pulse-emerald"
                            />
                            Active
                          </span>
                        </div>
                      </div>
                    ),
                  },
                  {
                    label: "AI MODEL PARAMETERS",
                    content: (
                      <div
                        className="glass-card"
                        style={{ borderRadius: "12px", padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <Cpu size={14} color="#34d97b" />
                          <span style={{ fontSize: "12px", fontWeight: 600, color: "#e2e8f0" }}>
                            Active Pipeline
                          </span>
                        </div>
                        <div style={{ position: "relative" }}>
                          <select
                            value={activeChat.model}
                            onChange={(e) => updateModel(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "7px 28px 7px 10px",
                              borderRadius: "8px",
                              background: "rgba(10,12,18,0.8)",
                              border: "1px solid rgba(255,255,255,0.08)",
                              color: "#cbd5e1",
                              fontSize: "11.5px",
                              outline: "none",
                              cursor: "pointer",
                              appearance: "none",
                              fontFamily: "inherit",
                            }}
                          >
                            <option value="Claude 3.5 Sonnet">Claude 3.5 Sonnet</option>
                            <option value="GPT-4o">GPT-4o</option>
                            <option value="Gemini 1.5 Pro">Gemini 1.5 Pro</option>
                            <option value="Llama 3.1 70B">Llama 3.1 70B</option>
                          </select>
                          <ChevronDown
                            size={11}
                            color="#475569"
                            style={{
                              position: "absolute",
                              right: "8px",
                              top: "50%",
                              transform: "translateY(-50%)",
                              pointerEvents: "none",
                            }}
                          />
                        </div>
                        <p
                          style={{
                            fontSize: "10px",
                            color: "#475569",
                            margin: 0,
                            lineHeight: 1.6,
                          }}
                        >
                          Models define the pipeline n8n routes through. Changing model updates session metadata triggers.
                        </p>
                      </div>
                    ),
                  },
                  {
                    label: "AI MEMORY METADATA",
                    content: (
                      <div
                        className="glass-card"
                        style={{ borderRadius: "12px", padding: "14px", display: "flex", flexDirection: "column", gap: "12px" }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <Layers size={14} color="#34d97b" />
                          <span style={{ fontSize: "12px", fontWeight: 600, color: "#e2e8f0" }}>
                            Context Memory Keys
                          </span>
                        </div>
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "9.5px",
                              fontWeight: 700,
                              color: "#475569",
                              letterSpacing: "0.08em",
                              textTransform: "uppercase",
                              marginBottom: "5px",
                            }}
                          >
                            Active Project
                          </label>
                          <input
                            type="text"
                            value={activeChat.activeTask}
                            onChange={(e) => updateTask(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "6px 10px",
                              borderRadius: "7px",
                              background: "rgba(10,12,18,0.8)",
                              border: "1px solid rgba(255,255,255,0.08)",
                              color: "#cbd5e1",
                              fontSize: "11.5px",
                              outline: "none",
                              fontFamily: "inherit",
                            }}
                          />
                        </div>
                        <div>
                          <span
                            style={{
                              display: "block",
                              fontSize: "9.5px",
                              fontWeight: 700,
                              color: "#475569",
                              letterSpacing: "0.08em",
                              textTransform: "uppercase",
                              marginBottom: "5px",
                            }}
                          >
                            Organization Context
                          </span>
                          <p
                            style={{
                              margin: 0,
                              fontSize: "11.5px",
                              color: "#94a3b8",
                              fontWeight: 500,
                              background: "rgba(10,12,18,0.6)",
                              padding: "7px 10px",
                              borderRadius: "7px",
                              border: "1px solid rgba(255,255,255,0.06)",
                            }}
                          >
                            DaFi Labs × EmpRadar
                          </p>
                        </div>
                      </div>
                    ),
                  },
                  {
                    label: "AUTOMATION CONNECTORS",
                    content: (
                      <div
                        className="glass-card"
                        style={{ borderRadius: "12px", padding: "14px", display: "flex", flexDirection: "column", gap: "12px" }}
                      >
                        <div
                          style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Mail size={14} color="#34d97b" />
                            <span style={{ fontSize: "12px", fontWeight: 600, color: "#e2e8f0" }}>
                              Gmail Tool Status
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={toggleGmail}
                            style={{
                              position: "relative",
                              display: "inline-flex",
                              height: "20px",
                              width: "36px",
                              borderRadius: "9999px",
                              border: "none",
                              background: activeChat.gmailActive
                                ? "#34d97b"
                                : "rgba(71,85,105,0.5)",
                              cursor: "pointer",
                              transition: "background 0.2s",
                              flexShrink: 0,
                            }}
                          >
                            <span
                              style={{
                                position: "absolute",
                                top: "2px",
                                left: activeChat.gmailActive ? "18px" : "2px",
                                height: "16px",
                                width: "16px",
                                borderRadius: "50%",
                                background: "#0b0d0f",
                                transition: "left 0.2s",
                                boxShadow: "0 1px 4px rgba(0,0,0,0.5)",
                              }}
                            />
                          </button>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "7px", fontSize: "11px" }}>
                          {[
                            [
                              "Connection",
                              activeChat.gmailActive ? "Active Ready" : "Inactive",
                              activeChat.gmailActive,
                            ],
                            ["n8n Node", "n8n-gmail-draft-cre", false],
                          ].map(([k, v, em]) => (
                            <div
                              key={String(k)}
                              style={{ display: "flex", justifyContent: "space-between" }}
                            >
                              <span style={{ color: "#64748b" }}>{k}</span>
                              <span
                                style={{
                                  color: em ? "#34d97b" : "#475569",
                                  fontWeight: 500,
                                  fontFamily: typeof v === "string" && v.includes("n8n") ? "ui-monospace, monospace" : "inherit",
                                  fontSize: typeof v === "string" && v.includes("n8n") ? "10px" : "inherit",
                                }}
                              >
                                {v as string}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ),
                  },
                ] as { label: string; content: React.ReactNode }[]).map(({ label, content }) => (
                  <div key={label} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div
                      style={{
                        fontSize: "9.5px",
                        fontWeight: 700,
                        color: "rgba(100,116,139,0.75)",
                        letterSpacing: "0.10em",
                        textTransform: "uppercase",
                      }}
                    >
                      {label}
                    </div>
                    {content}
                  </div>
                ))}

                {/* Security badge */}
                <div
                  className="glass-card"
                  style={{
                    borderRadius: "12px",
                    padding: "14px",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    borderColor: "rgba(52,217,123,0.15)",
                    background: "rgba(52,217,123,0.03)",
                  }}
                >
                  <ShieldCheck size={20} color="#34d97b" style={{ flexShrink: 0 }} />
                  <div>
                    <p
                      style={{ fontSize: "12px", fontWeight: 700, color: "#e2e8f0", margin: "0 0 2px" }}
                    >
                      Secure Environment
                    </p>
                    <p style={{ fontSize: "10px", color: "#475569", margin: 0 }}>
                      Certified local workspace — encrypted.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          SETTINGS MODAL
      ══════════════════════════════════════════════════════════ */}
      {showSettings && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.75)",
              backdropFilter: "blur(6px)",
            }}
            onClick={() => setShowSettings(false)}
          />
          <div
            className="animate-fade-in"
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "440px",
              background: "#0d1018",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "20px",
              padding: "24px",
              boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
              zIndex: 10,
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            {/* Modal header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingBottom: "16px",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <h3
                style={{
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#f1f5f9",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <Settings size={15} color="#34d97b" />
                Developer Panel &amp; n8n Config
              </h3>
              <button
                onClick={() => setShowSettings(false)}
                style={{
                  padding: "4px",
                  borderRadius: "6px",
                  border: "none",
                  background: "transparent",
                  color: "#475569",
                  cursor: "pointer",
                  display: "flex",
                }}
              >
                <X size={17} />
              </button>
            </div>

            {/* Modal content */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", fontSize: "11.5px" }}>
              {/* Env config */}
              <div>
                <span
                  style={{
                    display: "block",
                    fontSize: "9.5px",
                    fontWeight: 700,
                    color: "#475569",
                    letterSpacing: "0.10em",
                    textTransform: "uppercase",
                    marginBottom: "8px",
                  }}
                >
                  Environment Configuration
                </span>
                <div
                  style={{
                    background: "rgba(10,12,18,0.8)",
                    padding: "12px 14px",
                    borderRadius: "10px",
                    border: "1px solid rgba(255,255,255,0.07)",
                    fontFamily: "ui-monospace, monospace",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#475569" }}>URL Key:</span>
                    <span style={{ color: "#cbd5e1" }}>NEXT_PUBLIC_CHAT_API_URL</span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      borderTop: "1px solid rgba(255,255,255,0.05)",
                      paddingTop: "8px",
                    }}
                  >
                    <span style={{ color: "#475569" }}>Value:</span>
                    <span
                      style={{
                        color: "#34d97b",
                        maxWidth: "200px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                      title={API_ENDPOINT}
                    >
                      {API_ENDPOINT}
                    </span>
                  </div>
                </div>
              </div>

              {/* How to connect */}
              <div>
                <span
                  style={{
                    display: "block",
                    fontSize: "9.5px",
                    fontWeight: 700,
                    color: "#475569",
                    letterSpacing: "0.10em",
                    textTransform: "uppercase",
                    marginBottom: "8px",
                  }}
                >
                  How to Connect n8n
                </span>
                <p style={{ color: "#64748b", lineHeight: 1.75, margin: 0 }}>
                  Deploy your n8n workflow with a Webhook node (HTTP POST) that outputs a JSON payload
                  with a field named{" "}
                  <code
                    style={{
                      color: "#6ee7b7",
                      background: "rgba(10,12,18,0.8)",
                      padding: "1px 5px",
                      borderRadius: "4px",
                    }}
                  >
                    output
                  </code>
                  . Update your{" "}
                  <code
                    style={{
                      color: "#cbd5e1",
                      background: "rgba(10,12,18,0.8)",
                      padding: "1px 5px",
                      borderRadius: "4px",
                    }}
                  >
                    .env.local
                  </code>{" "}
                  and restart the dev server.
                </p>
              </div>

              {/* Project specs grid */}
              <div>
                <span
                  style={{
                    display: "block",
                    fontSize: "9.5px",
                    fontWeight: 700,
                    color: "#475569",
                    letterSpacing: "0.10em",
                    textTransform: "uppercase",
                    marginBottom: "8px",
                  }}
                >
                  Project Specifications
                </span>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  {[
                    ["Frontend", "Next.js 16 / React 19"],
                    ["Styling", "Tailwind CSS v4"],
                  ].map(([k, v]) => (
                    <div
                      key={k}
                      style={{
                        padding: "10px 12px",
                        borderRadius: "8px",
                        background: "rgba(15,18,26,0.6)",
                        border: "1px solid rgba(255,255,255,0.06)",
                        textAlign: "center",
                      }}
                    >
                      <p style={{ fontSize: "9.5px", color: "#475569", margin: "0 0 3px" }}>{k}</p>
                      <p style={{ fontSize: "11px", color: "#cbd5e1", fontWeight: 600, margin: 0 }}>
                        {v}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                borderTop: "1px solid rgba(255,255,255,0.06)",
                paddingTop: "16px",
              }}
            >
              <button
                onClick={() => setShowSettings(false)}
                style={{
                  padding: "8px 20px",
                  borderRadius: "10px",
                  border: "none",
                  background: "#34d97b",
                  color: "#0b0d0f",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: "0 0 16px rgba(52,217,123,0.25)",
                  transition: "all 0.2s",
                  fontFamily: "inherit",
                }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLButtonElement).style.boxShadow =
                    "0 0 24px rgba(52,217,123,0.40)")
                }
                onMouseLeave={(e) =>
                  ((e.currentTarget as HTMLButtonElement).style.boxShadow =
                    "0 0 16px rgba(52,217,123,0.25)")
                }
              >
                Close Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
