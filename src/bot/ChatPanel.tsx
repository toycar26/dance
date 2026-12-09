import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { gsap } from "gsap";
import { useConfigStore } from "@/stores";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  KeyRound,
  ListFilter,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  Wand2,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { EmotionBallAvatar, EmotionBallAvatarRef } from "../avatar/EmotionBallAvatar";

export interface ChatMessage {
  id: string;
  role: "user" | "agent";
  content: string;
  reasoning?: string;
  emotionId?: string;
  toolCalls?: string[];
  solution?: Record<string, unknown>;
  timestamp: string;
}

export interface ChatPanelProps {
  open: boolean;
  onToggle: (open: boolean) => void;
  getCubeState?: () => string;
  isSolved?: boolean;
  onWidthChange?: (width: number) => void;
}

/** 落地页右上角：仅展示随机表情球，不展开助手抽屉 */
const HOME_PEEK_EMOTIONS = ["02", "03", "10", "13", "16", "19", "30", "33", "35", "14", "11"];

export function HomeAgentPeek() {
  const [emotion, setEmotion] = useState(
    () => HOME_PEEK_EMOTIONS[Math.floor(Math.random() * HOME_PEEK_EMOTIONS.length)]
  );

  useEffect(() => {
    const tick = () => {
      setEmotion((prev) => {
        let next = prev;
        for (let i = 0; i < 6 && next === prev; i++) {
          next = HOME_PEEK_EMOTIONS[Math.floor(Math.random() * HOME_PEEK_EMOTIONS.length)];
        }
        return next;
      });
    };
    const id = window.setInterval(tick, 3200 + Math.floor(Math.random() * 1200));
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="home-agent-peek" title="换个表情" aria-label="换个表情">
      <EmotionBallAvatar emotion={emotion} size={148} interactive={true} staticMode={false} />
    </div>
  );
}

export type LLMProvider = "deepseek" | "qwen" | "openrouter" | "openai" | "siliconflow" | "moonshot" | "ollama" | "custom";

export interface ProviderItem {
  name: string;
  baseUrl: string;
  placeholderKey: string;
  defaultModels: string[];
}

const PROVIDER_CONFIGS: Record<LLMProvider, ProviderItem> = {
  deepseek: {
    name: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    placeholderKey: "sk-xxxxxxxxxxxxxxxxxxxxxxxx",
    defaultModels: ["deepseek-chat", "deepseek-reasoner"],
  },
  qwen: {
    name: "通义千问",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    placeholderKey: "sk-xxxxxxxxxxxxxxxxxxxxxxxx",
    defaultModels: ["qwen-turbo", "qwen-plus", "qwen-max", "qwen-long", "qwen2.5-72b-instruct"],
  },
  openrouter: {
    name: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    placeholderKey: "sk-or-v1-xxxxxxxxxxxxxxxxxxxxxxxx",
    defaultModels: [
      "deepseek/deepseek-chat",
      "deepseek/deepseek-r1",
      "openai/gpt-4o-mini",
      "openai/gpt-4o",
      "google/gemini-2.0-flash-001",
      "anthropic/claude-3.5-sonnet",
      "meta-llama/llama-3.3-70b-instruct",
      "qwen/qwen-2.5-72b-instruct",
    ],
  },
  openai: {
    name: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    placeholderKey: "sk-proj-xxxxxxxxxxxxxxxxxxxxxxxx",
    defaultModels: ["gpt-4o-mini", "gpt-4o", "gpt-4-turbo", "gpt-3.5-turbo", "o1-mini", "o3-mini"],
  },
  siliconflow: {
    name: "硅基流动",
    baseUrl: "https://api.siliconflow.cn/v1",
    placeholderKey: "sk-xxxxxxxxxxxxxxxxxxxxxxxx",
    defaultModels: [
      "deepseek-ai/DeepSeek-V3",
      "deepseek-ai/DeepSeek-R1",
      "Qwen/Qwen2.5-72B-Instruct",
      "Qwen/Qwen2.5-32B-Instruct",
      "THUDM/glm-4-9b-chat",
    ],
  },
  moonshot: {
    name: "Moonshot",
    baseUrl: "https://api.moonshot.cn/v1",
    placeholderKey: "sk-xxxxxxxxxxxxxxxxxxxxxxxx",
    defaultModels: ["moonshot-v1-8k", "moonshot-v1-32k", "moonshot-v1-128k"],
  },
  ollama: {
    name: "Ollama",
    baseUrl: "http://localhost:11434/v1",
    placeholderKey: "ollama (可填任意字符)",
    defaultModels: ["qwen2.5:latest", "llama3.2:latest", "deepseek-r1:latest"],
  },
  custom: {
    name: "自定义",
    baseUrl: "",
    placeholderKey: "sk-xxxxxxxxxxxxxxxxxxxxxxxx",
    defaultModels: [],
  },
};

function FormattedMarkdownText({ text }: { text: string }) {
  if (!text) return null;
  const lines = text.split("\n");
  return (
    <div className="markdown-body-content">
      {lines.map((line, idx) => {
        if (!line.trim()) {
          return <div key={idx} className="md-spacer" />;
        }
        const isBullet = line.trim().startsWith("- ") || line.trim().startsWith("• ");
        const isNumber = /^\d+[\.、]\s*/.test(line.trim());
        const cleanLine = isBullet ? line.trim().replace(/^[-•]\s*/, "") : line;

        // Split by **bold** and `code`
        const parts = cleanLine.split(/(\*\*.*?\*\*|`.*?`)/g);

        return (
          <div
            key={idx}
            className={`md-line ${isBullet ? "md-bullet" : ""} ${isNumber ? "md-number" : ""}`}
          >
            {isBullet && <span className="bullet-dot">•</span>}
            <span className="line-content">
              {parts.map((p, pIdx) => {
                if (p.startsWith("**") && p.endsWith("**") && p.length >= 4) {
                  return <strong key={pIdx}>{p.slice(2, -2)}</strong>;
                }
                if (p.startsWith("`") && p.endsWith("`") && p.length >= 2) {
                  return (
                    <code key={pIdx} className="inline-code">
                      {p.slice(1, -1)}
                    </code>
                  );
                }
                return <span key={pIdx}>{p}</span>;
              })}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function ChatPanel({
  open,
  onToggle,
  getCubeState,
  isSolved = false,
  onWidthChange,
}: ChatPanelProps) {
  const CAPSULE_W = 400;
  const CAPSULE_H = 560;
  const MIN_W = 320;
  const MIN_H = 420;
  const chatOpacity = useConfigStore((s) => s.chatOpacity);
  const headerOffsetRef = useRef(0);
  const panelRef = useRef<HTMLElement>(null);
  const sizeRef = useRef({ w: CAPSULE_W, h: CAPSULE_H });
  const targetRef = useRef({ w: CAPSULE_W, h: CAPSULE_H });
  const velRef = useRef({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const header = document.querySelector("header");
      headerOffsetRef.current = header ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 0;
      const maxH = Math.max(280, window.innerHeight - headerOffsetRef.current - 36);
      targetRef.current.h = Math.min(Math.max(Math.min(MIN_H, maxH), targetRef.current.h), maxH);
    };
    measure();
    window.addEventListener("resize", measure);
    const header = document.querySelector("header");
    const observer = header ? new ResizeObserver(measure) : null;
    if (header) observer?.observe(header);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [open]);

  useLayoutEffect(() => {
    const tick = () => {
      const el = panelRef.current;
      if (!el) return;
      const size = sizeRef.current;
      const target = targetRef.current;
      const vel = velRef.current;
      vel.w = vel.w * 0.62 + (target.w - size.w) * 0.18;
      vel.h = vel.h * 0.62 + (target.h - size.h) * 0.18;
      size.w += vel.w;
      size.h += vel.h;
      if (Math.abs(target.w - size.w) < 0.35 && Math.abs(vel.w) < 0.2) {
        size.w = target.w;
        vel.w = 0;
      }
      if (Math.abs(target.h - size.h) < 0.35 && Math.abs(vel.h) < 0.2) {
        size.h = target.h;
        vel.h = 0;
      }
      el.style.width = `${size.w}px`;
      el.style.height = `${size.h}px`;
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, []);

  const shownRef = useRef(false);
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hidden = { x: 36, scale: 0.76, autoAlpha: 0, transformOrigin: "right bottom" };
    if (!open) {
      if (!shownRef.current) {
        gsap.set(el, hidden);
        return;
      }
      shownRef.current = false;
      gsap.to(el, { ...hidden, duration: reduce ? 0.01 : 0.42, ease: reduce ? "none" : "back.in(1.7)", overwrite: "auto" });
      return;
    }
    shownRef.current = true;
    gsap.fromTo(
      el,
      { x: 48, scale: 0.68, autoAlpha: 0, transformOrigin: "right bottom" },
      {
        x: 0,
        scale: 1,
        autoAlpha: 1,
        duration: reduce ? 0.01 : 0.92,
        ease: reduce ? "none" : "elastic.out(1, 0.55)",
        overwrite: "auto",
        transformOrigin: "right bottom",
      },
    );
  }, [open]);

  const beginResize = (mode: "w" | "h" | "both") => (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    const pointerId = event.pointerId;
    const startX = event.clientX;
    const startY = event.clientY;
    const startW = targetRef.current.w;
    const startH = targetRef.current.h;
    try {
      handle.setPointerCapture(pointerId);
    } catch {
      /* pointer is not capturable */
    }
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const maxW = Math.min(window.innerWidth - 48, 560);
      const maxH = Math.max(280, window.innerHeight - headerOffsetRef.current - 36);
      const minH = Math.min(MIN_H, maxH);
      if (mode !== "h") targetRef.current.w = Math.min(maxW, Math.max(MIN_W, startW + (startX - ev.clientX)));
      if (mode !== "w") targetRef.current.h = Math.min(maxH, Math.max(minH, startH + (ev.clientY - startY)));
    };
    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      try {
        handle.releasePointerCapture(pointerId);
      } catch {
        /* pointer already released */
      }
      onWidthChange?.(Math.round(targetRef.current.w));
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // Right-click in the left/outside area to close the chat panel
  useEffect(() => {
    if (!open) return;
    const handleContextMenu = (e: MouseEvent) => {
      const panelEl = document.querySelector(".chat-panel");
      if (panelEl && !panelEl.contains(e.target as Node)) {
        e.preventDefault();
        onToggle(false);
      }
    };

    window.addEventListener("contextmenu", handleContextMenu);
    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [open, onToggle]);

  const [emotion, setEmotion] = useState("02");
  const [statusText, setStatusText] = useState("待机中");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [method] = useState<"beginner" | "cfop" | "kociemba">("beginner");
  const avatarRef = useRef<EmotionBallAvatarRef>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Settings Modal State
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [modelPickerOpen, setModelPickerOpen] = useState(false);
  const [modelSearch, setModelSearch] = useState("");
  const [provider, setProvider] = useState<LLMProvider>("deepseek");
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("https://api.deepseek.com/v1");
  const [modelName, setModelName] = useState("");
  const [availableModels, setAvailableModels] = useState<string[]>(PROVIDER_CONFIGS.deepseek.defaultModels);
  const [detectingModels, setDetectingModels] = useState(false);
  const [testResult, setTestResult] = useState<{ ok?: boolean; msg?: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  // Thought collapsible state (default false / collapsed)
  const [expandedThoughts, setExpandedThoughts] = useState<Record<string, boolean>>({});
  const toggleThought = (msgId: string) => {
    setExpandedThoughts((prev) => ({
      ...prev,
      [msgId]: !prev[msgId],
    }));
  };

  // MCP tool calls collapsible state (default false / collapsed)
  const [expandedMcp, setExpandedMcp] = useState<Record<string, boolean>>({});
  const toggleMcp = (msgId: string) => {
    setExpandedMcp((prev) => ({
      ...prev,
      [msgId]: !prev[msgId],
    }));
  };

  // Vertical position for edge-docked peeking avatar
  const [triggerTop, setTriggerTop] = useState<number>(() => {
    const saved = localStorage.getItem("chat-trigger-top");
    if (saved) {
      const parsed = parseFloat(saved);
      if (!isNaN(parsed)) return Math.max(110, parsed);
    }
    return typeof window !== "undefined" ? Math.max(120, window.innerHeight / 2 - 30) : 250;
  });

  const isDraggingTriggerRef = useRef(false);
  const dragStartTriggerRef = useRef({ startY: 0, initialTop: 0 });
  const hasMovedTriggerRef = useRef(false);

  const DEFAULT_WELCOME_MSG: ChatMessage = {
    id: "init-1",
    role: "agent",
    content:
      "你好，我是 **鼓舞潇湘** 的伴学助手。\n\n工作坊看的是湖南非遗传统舞蹈怎样留在村寨，又怎样走上舞台、走进课堂。可以问我这三条线：\n• **非遗传承**：活态舞种、古村落、老艺人\n• **双创转化**：专题演出、原创作品、教材课程\n• **赋能美育**：进社区、进校园、到山那边\n\n右上角 `设置` 用来配置大模型。也可以点下面的问题直接开始。",
    emotionId: "10",
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem("guxiang-chat-history");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {}
    return [DEFAULT_WELCOME_MSG];
  });

  // Automatically persist chat history to localStorage
  useEffect(() => {
    try {
      if (messages.length > 0) {
        const slice = messages.slice(-60);
        localStorage.setItem("guxiang-chat-history", JSON.stringify(slice));
      }
    } catch {}
  }, [messages]);

  // Fetch initial config from backend
  const loadConfig = async () => {
    try {
      let resp = await fetch("/api/agent/config").catch(() => null);
      if (!resp || !resp.ok) {
        resp = await fetch("http://localhost:8000/api/agent/config").catch(() => null);
      }
      if (resp && resp.ok) {
        const data = await resp.json();
        if (data.llm_api_key) setApiKey(data.llm_api_key);
        if (data.llm_base_url) {
          setBaseUrl(data.llm_base_url);
          const found = (Object.keys(PROVIDER_CONFIGS) as LLMProvider[]).find(
            (k) => k !== "custom" && data.llm_base_url.includes(PROVIDER_CONFIGS[k].baseUrl)
          );
          if (found) {
            setProvider(found);
            setAvailableModels(PROVIDER_CONFIGS[found].defaultModels);
          } else {
            setProvider("custom");
          }
        }
        if (data.llm_model) setModelName(data.llm_model);
      }
    } catch {}
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (open) {
      scrollToBottom();
    }
  }, [messages, open]);

  // When cube reaches solved state, trigger celebration
  useEffect(() => {
    if (isSolved) {
      setEmotion("33");
      setStatusText("就绪");
      avatarRef.current?.burst(30);
      avatarRef.current?.spin(3);
    }
  }, [isSolved]);

  // Browser Native Web Speech API (TTS)
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const speakText = (text: string, msgId?: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    if (speakingMsgId && (!msgId || speakingMsgId === msgId)) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();

    // Clean text of markdown formatting for natural, fluent voice reading
    const cleanText = text
      .replace(/[*#`_~[\]()]/g, " ")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/[👉💡🤖🔧✨•]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "zh-CN";
    utterance.rate = 1.05; // Lively friendly rate for children/learners
    utterance.pitch = 1.1; // Warm friendly pitch

    if (msgId) setSpeakingMsgId(msgId);

    utterance.onend = () => {
      setSpeakingMsgId(null);
    };
    utterance.onerror = () => {
      setSpeakingMsgId(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleToggleTts = () => {
    const next = !ttsEnabled;
    setTtsEnabled(next);
    if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    }
  };

  const handleClearHistory = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    }
    const resetMsg: ChatMessage = {
      ...DEFAULT_WELCOME_MSG,
      id: "init-" + Date.now(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages([resetMsg]);
    setEmotion("10");
    setStatusText(isSolved ? "就绪" : "待机中");
    try {
      localStorage.removeItem("guxiang-chat-history");
    } catch {
      // ignore storage errors
    }
  };

  // Provider change handler
  const handleProviderChange = (newProvider: LLMProvider) => {
    setProvider(newProvider);
    if (newProvider !== "custom") {
      const p = PROVIDER_CONFIGS[newProvider];
      setBaseUrl(p.baseUrl);
      setAvailableModels(p.defaultModels);
    } else {
      setBaseUrl("");
      setAvailableModels([]);
    }
    setTestResult(null);
  };

  // Auto-detect available models from provider with Cherry Studio 3-tier fallback
  const handleDetectModels = async () => {
    setDetectingModels(true);
    setTestResult(null);
    try {
      const body = JSON.stringify({
        llm_base_url: baseUrl,
        llm_api_key: apiKey,
      });

      let resp = await fetch("/api/agent/list_models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      }).catch(() => null);

      if (!resp || !resp.ok) {
        resp = await fetch("http://localhost:8000/api/agent/list_models", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        }).catch(() => null);
      }

      if (resp && resp.ok) {
        const data = await resp.json();
        if (data.ok && Array.isArray(data.models) && data.models.length > 0) {
          setAvailableModels(data.models);
          setModelPickerOpen(true);
          return;
        }
      }

      // Fallback to built-in provider model list (Cherry Studio Tier 1)
      const fallbackList = PROVIDER_CONFIGS[provider]?.defaultModels || [];
      if (fallbackList.length > 0) {
        setAvailableModels(fallbackList);
        setModelPickerOpen(true);
      } else {
        setTestResult({
          ok: false,
          msg: "未检测到模型列表，请直接在下方输入框手动填写模型名称",
        });
      }
    } catch {
      const fallbackList = PROVIDER_CONFIGS[provider]?.defaultModels || [];
      if (fallbackList.length > 0) {
        setAvailableModels(fallbackList);
        setModelPickerOpen(true);
      }
    } finally {
      setDetectingModels(false);
    }
  };

  // Live Test LLM Connection
  const handleTestLlm = async () => {
    if (!apiKey.trim()) {
      setTestResult({ ok: false, msg: "请先填写 API Key" });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const body = JSON.stringify({
        llm_base_url: baseUrl,
        llm_api_key: apiKey,
        llm_model: modelName,
      });
      let resp = await fetch("/api/agent/test_llm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      }).catch(() => null);

      if (!resp || !resp.ok) {
        resp = await fetch("http://localhost:8000/api/agent/test_llm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        }).catch(() => null);
      }

      if (resp && resp.ok) {
        const data = await resp.json();
        if (data.ok) {
          setTestResult({ ok: true, msg: `连接成功！模型响应: "${data.reply}"` });
        } else {
          setTestResult({ ok: false, msg: `连接失败: ${data.error}` });
        }
      } else {
        setTestResult({ ok: false, msg: `服务响应错误 (${resp?.status || "网络异常"})` });
      }
    } catch (e: unknown) {
      const err = e instanceof Error ? e.message : String(e);
      setTestResult({ ok: false, msg: `请求异常: ${err}` });
    } finally {
      setTesting(false);
    }
  };

  // Save Config to Backend (.env & memory)
  const handleSaveConfig = async () => {
    setSaving(true);
    setSavedSuccess(false);
    try {
      const body = JSON.stringify({
        llm_base_url: baseUrl,
        llm_api_key: apiKey,
        llm_model: modelName,
      });

      let resp = await fetch("/api/agent/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      }).catch(() => null);

      if (!resp || !resp.ok) {
        resp = await fetch("http://localhost:8000/api/agent/config", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        });
      }

      if (resp && resp.ok) {
        setSavedSuccess(true);
        setTimeout(() => {
          setSavedSuccess(false);
          setSettingsOpen(false);
        }, 1200);
      }
    } catch (e: unknown) {
      const err = e instanceof Error ? e.message : String(e);
      alert("保存失败: " + err);
    } finally {
      setSaving(false);
    }
  };

  const handleSend = async (customMsg?: string) => {
    const userText = (customMsg || input).trim();
    if (!userText || loading) return;

    if (!customMsg) setInput("");

    const userMsgObj: ChatMessage = {
      id: "u-" + Date.now(),
      role: "user",
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const agentMsgId = "a-" + Date.now();
    const initialAgentMsgObj: ChatMessage = {
      id: agentMsgId,
      role: "agent",
      content: "",
      emotionId: "03",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsgObj, initialAgentMsgObj]);
    setLoading(true);
    setEmotion("03"); // 思考中 (好奇灵动大圆眼)
    setStatusText("AI 思考中...");

    try {
      const facelets = getCubeState ? getCubeState() : undefined;
      const reqBody = JSON.stringify({
        message: userText,
        facelets,
        method,
      });

      let resp = await fetch("/api/agent/stream_chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: reqBody,
      }).catch(() => null);

      if (!resp || !resp.ok) {
        resp = await fetch("http://localhost:8000/api/agent/stream_chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: reqBody,
        });
      }

      if (!resp.ok || !resp.body) {
        throw new Error(`服务响应错误 (${resp?.status || "网络连接异常"})`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let accumulatedText = "";
      let accumulatedReasoning = "";
      let finalEmotion = "02";
      let toolCalls: string[] | undefined = undefined;
      let solution: Record<string, unknown> | undefined = undefined;
      let buffer = "";

      setStatusText("生成中...");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith("data: ")) continue;
          const dataStr = trimmed.slice(6);
          try {
            const data = JSON.parse(dataStr);
            if (data.type === "start") {
              if (data.emotionId) {
                finalEmotion = data.emotionId;
                setEmotion(data.emotionId);
              }
              if (data.tool_calls) {
                toolCalls = data.tool_calls;
              }
              if (data.solution) {
                solution = data.solution;
              }
              if (finalEmotion === "33" || finalEmotion === "10") {
                setStatusText("讲解中");
              } else if (finalEmotion === "34") {
                setStatusText("状态异常");
              }
            } else if (data.type === "reasoning") {
              accumulatedReasoning += data.chunk;
              setStatusText("思考中");
              setEmotion("03");
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === agentMsgId
                    ? {
                        ...m,
                        content: accumulatedText,
                        reasoning: accumulatedReasoning,
                        emotionId: "03",
                        toolCalls,
                        solution,
                      }
                    : m
                )
              );
            } else if (data.type === "token") {
              accumulatedText += data.chunk;
              setStatusText("生成回答中...");
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === agentMsgId
                    ? {
                        ...m,
                        content: accumulatedText,
                        reasoning: accumulatedReasoning,
                        emotionId: finalEmotion,
                        toolCalls,
                        solution,
                      }
                    : m
                )
              );
            }
          } catch {}
        }
      }

      setEmotion(finalEmotion);
      setStatusText("就绪");

      if (ttsEnabled && accumulatedText) {
        speakText(accumulatedText, agentMsgId);
      }
    } catch (e: unknown) {
      const err = e instanceof Error ? e.message : String(e);
      setEmotion("34");
      setStatusText("连接错误");
      setMessages((prev) =>
        prev.map((m) =>
          m.id === agentMsgId
            ? {
                ...m,
                content: `抱歉，助手暂时没有连上：${err}。`,
                emotionId: "32",
              }
            : m
        )
      );
    } finally {
      setLoading(false);
    }
  };

  // Filter models in search modal
  const filteredModels = availableModels.filter((m) =>
    m.toLowerCase().includes(modelSearch.toLowerCase().trim())
  );

  // Vertical dragging along right edge
  const handleTriggerPointerDown = (e: ReactPointerEvent) => {
    isDraggingTriggerRef.current = true;
    hasMovedTriggerRef.current = false;
    dragStartTriggerRef.current = {
      startY: e.clientY,
      initialTop: triggerTop,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleTriggerPointerMove = (e: ReactPointerEvent) => {
    if (!isDraggingTriggerRef.current) return;
    const dy = e.clientY - dragStartTriggerRef.current.startY;
    if (Math.abs(dy) > 3) {
      hasMovedTriggerRef.current = true;
    }
    const newTop = Math.max(110, Math.min(window.innerHeight - 80, dragStartTriggerRef.current.initialTop + dy));
    setTriggerTop(newTop);
  };

  const handleTriggerPointerUp = (e: ReactPointerEvent) => {
    if (isDraggingTriggerRef.current) {
      isDraggingTriggerRef.current = false;
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {}
      localStorage.setItem("chat-trigger-top", triggerTop.toString());
      if (!hasMovedTriggerRef.current) {
        onToggle(true);
      }
    }
  };

  return (
    <>
      {/* Edge-Docked Peeking Pet Avatar on the Right Edge (No text, pure avatar) */}
      {!open && (
        <div
          className="chat-edge-avatar-pet aibot-skin"
          style={{
            top: `${triggerTop}px`,
          }}
          onPointerDown={handleTriggerPointerDown}
          onPointerMove={handleTriggerPointerMove}
          onPointerUp={handleTriggerPointerUp}
          title="点击展开潇湘助手（按住可上下滑动）"
        >
          <EmotionBallAvatar emotion={emotion} size={38} interactive={true} staticMode={false} />
        </div>
      )}

      <aside ref={panelRef} className={`chat-panel aibot-skin ${open ? "open" : "closed"}`} aria-label="潇湘助手">
        <div className="chat-capsule-body" style={{ opacity: chatOpacity }}>
        <div className="chat-panel-resize-handle" role="separator" aria-label="调整宽度" onPointerDown={beginResize("w")} title="拖拽调整宽度">
          <div className="resize-handle-indicator" />
        </div>
        <div className="chat-panel-resize-bottom" role="separator" aria-label="调整高度" onPointerDown={beginResize("h")} title="拖拽调整高度" />
        <div className="chat-resize-corner" role="separator" aria-label="调整大小" onPointerDown={beginResize("both")} title="拖拽调整大小" />

        {/* Header */}
        <header className="chat-header">
          <div className="chat-avatar-wrapper" onClick={() => avatarRef.current?.spin(2)}>
            <EmotionBallAvatar
              ref={avatarRef}
              emotion={emotion}
              size={44}
              interactive={true}
              staticMode={false}
            />
          </div>
          <div className="chat-header-info">
            <div className="chat-title-row">
              <strong>潇湘助手</strong>
              <span className={`chat-status-pill ${loading ? "loading" : ""}`}>
                {statusText}
              </span>
            </div>
            <p className="chat-subtitle">湖南非遗舞蹈 · 两创赋美</p>
          </div>
          <div className="chat-header-actions">
            <button
              className="icon-btn"
              title="重置对话上下文（从头开始）"
              onClick={handleClearHistory}
            >
              <RotateCcw size={15} />
            </button>
            <button
              className={`icon-btn ${ttsEnabled ? "active" : ""}`}
              title={ttsEnabled ? "关闭语音伴读" : "开启语音伴读"}
              onClick={handleToggleTts}
            >
              {ttsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
            <button
              className="icon-btn"
              title="大模型 API 配置"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings size={16} />
            </button>
            <button
              className="icon-btn"
              title="收起侧边栏"
              onClick={() => onToggle(false)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </header>

        {/* Messages Stream */}
        <div className="chat-messages">
          {messages.map((m, idx) => {
            const isLatestAgent = idx === messages.length - 1;
            return (
              <div key={m.id} className={`chat-bubble-row ${m.role}`}>
                {m.role === "agent" && (
                  <div className="bubble-avatar">
                    <EmotionBallAvatar
                      emotion={m.emotionId || "02"}
                      size={26}
                      interactive={false}
                      staticMode={!isLatestAgent || loading}
                    />
                  </div>
                )}
                <div className="bubble-content">
                  {/* MCP Tool Call Trace (Mainstream Agent Style) */}
                  {m.toolCalls && m.toolCalls.length > 0 && (() => {
                    const groups: { name: string; count: number }[] = [];
                    for (const t of m.toolCalls) {
                      const last = groups[groups.length - 1];
                      if (last && last.name === t) {
                        last.count++;
                      } else {
                        groups.push({ name: t, count: 1 });
                      }
                    }
                    return (
                      <div className="mcp-agent-section">
                        <button
                          type="button"
                          className="mcp-agent-toggle"
                          onClick={() => toggleMcp(m.id)}
                        >
                          <span className="mcp-summary-text">已查阅 {groups.length} 项资料</span>
                          <ChevronDown
                            size={13}
                            className={`mcp-arrow ${expandedMcp[m.id] ? "open" : ""}`}
                          />
                        </button>
                        {expandedMcp[m.id] && (
                          <div className="mcp-agent-list">
                            {groups.map((g, gIdx) => (
                              <div key={gIdx} className="mcp-agent-item">
                                <Wrench size={13} className="mcp-wrench-icon" />
                                <span className="mcp-item-text">
                                  查阅 <span className="mcp-path">{g.name}</span>
                                  {g.count > 1 && (
                                    <span style={{ color: "#64748b", marginLeft: 4, fontSize: "0.85em" }}>
                                      (执行推演 ×{g.count} 步)
                                    </span>
                                  )}
                                </span>
                                <ChevronRight size={12} className="mcp-item-arrow" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* DeepSeek R1 Style Live Thought Process Card (Default Collapsed) */}
                  {m.reasoning && (
                    <div className="thought-card">
                      <button
                        type="button"
                        className="thought-toggle-bar"
                        onClick={() => toggleThought(m.id)}
                      >
                        <Sparkles
                          size={12}
                          className={loading && isLatestAgent && !m.content ? "pulse-anim" : ""}
                        />
                        <span className="thought-label">
                          {loading && isLatestAgent && !m.content ? "正在深度思考..." : "深度思考过程"}
                        </span>
                        <ChevronDown
                          size={13}
                          className={`thought-arrow ${expandedThoughts[m.id] ? "open" : ""}`}
                        />
                      </button>
                      {expandedThoughts[m.id] && (
                        <div className="thought-body">
                          <div className="thought-text">{m.reasoning}</div>
                          {loading && isLatestAgent && !m.content && (
                            <span className="typing-cursor">▌</span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Message Content Bubble (Only rendered if text exists, avoids flat empty strip) */}
                  {m.content ? (
                    <div className="bubble-text">
                      <FormattedMarkdownText text={m.content} />
                      {loading && isLatestAgent && <span className="typing-cursor">▌</span>}
                    </div>
                  ) : !m.reasoning ? (
                    <div className="bubble-text">
                      <div className="thinking-dots">
                        <span>AI 思考中</span>
                        <span className="dots">...</span>
                      </div>
                    </div>
                  ) : null}

                  <div className="bubble-footer-row">
                    <span className="bubble-time">{m.timestamp}</span>
                    {m.role === "agent" && m.content && (
                      <button
                        type="button"
                        className={`bubble-voice-btn ${speakingMsgId === m.id ? "speaking" : ""}`}
                        title={speakingMsgId === m.id ? "停止语音朗读" : "语音朗读此回答"}
                        onClick={() => speakText(m.content, m.id)}
                      >
                        {speakingMsgId === m.id ? <VolumeX size={12} /> : <Volume2 size={12} />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts Bar */}
        <div className="chat-quick-bar">
          <button onClick={() => handleSend("非遗传承这条线在看什么？")}>
            <Compass size={13} />
            非遗传承
          </button>
          <button onClick={() => handleSend("双创转化做了哪些事？")}>
            <Sparkles size={13} />
            双创转化
          </button>
          <button onClick={() => handleSend("美育怎样进入社区、校园和山那边？")}>
            <Wand2 size={13} />
            赋能美育
          </button>
          <button onClick={() => handleSend("地图上的古村落怎么读？")}>
            <Search size={13} />
            看古村落
          </button>
        </div>

        {/* Input Footer */}
        <footer className="chat-footer">
          <input
            type="text"
            placeholder="问问传承、双创或美育…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <button
            className="send-btn"
            disabled={!input.trim() || loading}
            onClick={() => handleSend()}
            title="发送消息"
          >
            <Send size={16} />
          </button>
        </footer>

        {/* API Settings Modal / Drawer */}
        {settingsOpen && (
          <div className="chat-settings-overlay">
            <div className="chat-settings-modal">
              <div className="settings-modal-header">
                <div className="settings-title">
                  <KeyRound size={18} />
                  <strong>大模型 API 配置</strong>
                </div>
                <button className="icon-btn" onClick={() => setSettingsOpen(false)}>
                  <X size={16} />
                </button>
              </div>

              <div className="settings-modal-body">
                {/* Provider Selector Dropdown */}
                <div className="settings-field">
                  <label>大模型提供商 (Provider)：</label>
                  <select
                    className="provider-select"
                    value={provider}
                    onChange={(e) => handleProviderChange(e.target.value as LLMProvider)}
                  >
                    {Object.entries(PROVIDER_CONFIGS).map(([key, item]) => (
                      <option key={key} value={key}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* API Key */}
                <div className="settings-field">
                  <label>API Key (必填)：</label>
                  <div className="input-with-action">
                    <input
                      type={showApiKey ? "text" : "password"}
                      placeholder={PROVIDER_CONFIGS[provider]?.placeholderKey || "sk-xxxxxxxxxxxxxxxxxxxxxxxx"}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                    />
                    <button
                      type="button"
                      className="icon-sub-btn"
                      onClick={() => setShowApiKey(!showApiKey)}
                      title={showApiKey ? "隐藏 Key" : "显示 Key"}
                    >
                      {showApiKey ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Base URL */}
                <div className="settings-field">
                  <label>Base URL 接口地址：</label>
                  <input
                    type="text"
                    placeholder={
                      provider === "custom"
                        ? "请输入自定义 Base URL (例如 https://api.xxx.com/v1)"
                        : PROVIDER_CONFIGS[provider]?.baseUrl || "https://api.deepseek.com/v1"
                    }
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                  />
                </div>

                {/* Model */}
                <div className="settings-field">
                  <div className="field-label-row">
                    <label>Model 模型名称：</label>
                    <button
                      type="button"
                      className="detect-btn"
                      disabled={detectingModels}
                      onClick={handleDetectModels}
                      title="向大模型服务商查询支持的所有可用模型列表并打开选择弹窗"
                    >
                      <RefreshCw size={11} className={detectingModels ? "spin" : ""} />
                      <span>{detectingModels ? "获取中..." : "获取模型列表"}</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                  />
                </div>

                {/* Test / Info Message Banner */}
                {testResult && (
                  <div className={`test-result-banner ${testResult.ok ? "success" : "error"}`}>
                    {testResult.ok ? <Check size={14} /> : <X size={14} />}
                    <span>{testResult.msg}</span>
                  </div>
                )}
              </div>

              <div className="settings-modal-footer">
                <button
                  type="button"
                  className="test-btn"
                  style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.3)" }}
                  title="清空当前所有对话历史"
                  onClick={() => {
                    if (window.confirm("确定要清空所有对话历史吗？")) {
                      handleClearHistory();
                      setSettingsOpen(false);
                    }
                  }}
                >
                  清空历史
                </button>
                <button
                  type="button"
                  className="test-btn"
                  disabled={testing}
                  onClick={handleTestLlm}
                >
                  <Zap size={14} />
                  {testing ? "测试中..." : "测试连接"}
                </button>
                <button
                  type="button"
                  className="save-btn"
                  disabled={saving}
                  onClick={handleSaveConfig}
                >
                  {savedSuccess ? "已写入后端!" : saving ? "保存中..." : "保存写入后端"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 额外独立弹出的模型选择器 (Searchable Model Picker Modal) */}
        {modelPickerOpen && (
          <div className="chat-settings-overlay model-picker-overlay">
            <div className="chat-settings-modal model-picker-modal">
              <div className="settings-modal-header">
                <div className="settings-title">
                  <ListFilter size={18} />
                  <strong>选择模型 ({availableModels.length} 个可用)</strong>
                </div>
                <button className="icon-btn" onClick={() => setModelPickerOpen(false)}>
                  <X size={16} />
                </button>
              </div>

              <div className="model-picker-search-bar">
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  placeholder="搜索模型 (如 deepseek, gpt-4o, claude, qwen...)"
                  value={modelSearch}
                  onChange={(e) => setModelSearch(e.target.value)}
                  autoFocus
                />
                {modelSearch && (
                  <button className="clear-search-btn" onClick={() => setModelSearch("")}>
                    <X size={12} />
                  </button>
                )}
              </div>

              <div className="model-picker-list">
                {filteredModels.length > 0 ? (
                  filteredModels.map((mod) => (
                    <div
                      key={mod}
                      className={`model-picker-item ${modelName === mod ? "selected" : ""}`}
                      onClick={() => {
                        setModelName(mod);
                        setModelPickerOpen(false);
                      }}
                    >
                      <span className="model-picker-name">{mod}</span>
                      {modelName === mod && <Check size={14} className="model-picker-check" />}
                    </div>
                  ))
                ) : (
                  <div className="model-picker-empty">未匹配到包含 “{modelSearch}” 的模型</div>
                )}
              </div>

              <div className="settings-modal-footer">
                <span className="picker-count-hint">
                  共 {filteredModels.length} 个匹配项
                </span>
                <button
                  type="button"
                  className="test-btn"
                  onClick={() => setModelPickerOpen(false)}
                >
                  确定关闭
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      </aside>
    </>
  );
}
