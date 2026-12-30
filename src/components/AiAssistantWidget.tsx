import * as React from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight, Bot, RotateCcw, Send, Sparkles, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  QUICK_PROMPTS,
  generateAssistantReply,
  type AssistantReply,
} from "@/lib/aiAssistant"

type ChatMessage = {
  id: string
  role: "user" | "assistant"
  text: string
  reply?: AssistantReply
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Halo! Saya AI Asisten InvenSmart. Tanyakan rekomendasi kirim, stok urgent, atau rencana produksi per toko/SKU secara cepat.",
  reply: {
    text: "Halo! Saya AI Asisten InvenSmart. Tanyakan rekomendasi kirim, stok urgent, atau rencana produksi per toko/SKU secara cepat.",
    followUps: QUICK_PROMPTS,
  },
}

const metricToneClass: Record<string, string> = {
  default: "text-foreground",
  red: "text-[var(--badge-red-text)]",
  green: "text-[var(--badge-green-text)]",
  blue: "text-[var(--badge-blue-text)]",
  amber: "text-[var(--badge-amber-text)]",
}

export function AiAssistantWidget() {
  const navigate = useNavigate()
  const [open, setOpen] = React.useState(false)
  const [input, setInput] = React.useState("")
  const [isTyping, setIsTyping] = React.useState(false)
  const [messages, setMessages] = React.useState<ChatMessage[]>([INITIAL_MESSAGE])
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (open) {
      inputRef.current?.focus()
    }
  }, [open])

  React.useEffect(() => {
    const el = scrollRef.current
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  }, [messages, isTyping, open])

  function sendQuery(rawText: string) {
    const trimmed = rawText.trim()
    if (!trimmed || isTyping) return

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setIsTyping(true)

    window.setTimeout(() => {
      const reply = generateAssistantReply(trimmed)
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: reply.text,
        reply,
      }
      setMessages((prev) => [...prev, assistantMsg])
      setIsTyping(false)
    }, 260)
  }

  function handleReset() {
    setMessages([INITIAL_MESSAGE])
    setInput("")
    setIsTyping(false)
  }

  return (
    <>
      {open && (
        <section
          aria-label="AI Asisten Rekomendasi & Produksi"
          className="fixed bottom-20 right-5 z-50 flex h-[540px] max-h-[calc(100dvh-6.5rem)] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl sm:w-[400px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-brand px-4 py-3 text-brand-foreground">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <Sparkles className="size-4" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold leading-tight">
                  AI Asisten
                </div>
                <div className="truncate text-[11px] text-white/80">
                  Tanya rekomendasi &amp; rencana produksi
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Reset percakapan"
                aria-label="Reset percakapan"
                className="rounded-lg p-1.5 text-white/85 transition-colors hover:bg-white/15 hover:text-white"
              >
                <RotateCcw className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Tutup AI Asisten"
                aria-label="Tutup AI Asisten"
                className="rounded-lg p-1.5 text-white/85 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-muted/20 p-3.5 scrollbar-thin"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user"
              return (
                <div
                  key={msg.id}
                  className={cn("flex flex-col gap-1.5", isUser ? "items-end" : "items-start")}
                >
                  <div
                    className={cn(
                      "max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs",
                      isUser
                        ? "rounded-br-sm bg-brand text-brand-foreground"
                        : "rounded-bl-sm border border-border bg-card text-card-foreground"
                    )}
                  >
                    <p>{msg.text}</p>

                    {/* Metrics grid */}
                    {msg.reply?.metrics && msg.reply.metrics.length > 0 && (
                      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                        {msg.reply.metrics.map((m) => (
                          <div
                            key={m.label}
                            className="rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1.5"
                          >
                            <div className="text-[10px] text-muted-foreground">
                              {m.label}
                            </div>
                            <div
                              className={cn(
                                "text-xs font-semibold",
                                metricToneClass[m.tone ?? "default"]
                              )}
                            >
                              {m.value}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Ranked / detail items */}
                    {msg.reply?.items && msg.reply.items.length > 0 && (
                      <div className="mt-2.5 space-y-1.5">
                        {msg.reply.items.map((item, idx) => (
                          <div
                            key={`${item.title}-${idx}`}
                            className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/30 px-2.5 py-1.5"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-[11px] font-semibold">
                                {item.title}
                              </div>
                              {item.subtitle && (
                                <div className="truncate text-[10px] text-muted-foreground">
                                  {item.subtitle}
                                </div>
                              )}
                            </div>
                            <div className="flex shrink-0 flex-col items-end gap-0.5">
                              <span className="text-[11px] font-semibold">
                                {item.value}
                              </span>
                              {item.badge && (
                                <Badge
                                  variant={item.badge.variant}
                                  className="h-4 px-1.5 text-[10px]"
                                >
                                  {item.badge.label}
                                </Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Action link */}
                    {msg.reply?.actionLink && (
                      <button
                        type="button"
                        onClick={() => {
                          navigate(msg.reply!.actionLink!.to)
                          setOpen(false)
                        }}
                        className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
                      >
                        {msg.reply.actionLink.label}
                        <ArrowRight className="size-3" />
                      </button>
                    )}

                    {/* Quick follow-up chips */}
                    {msg.reply?.followUps && msg.reply.followUps.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {msg.reply.followUps.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => sendQuery(prompt)}
                            className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-brand/50 hover:bg-brand/5 hover:text-brand"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {isTyping && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
                  Sedang menganalisis data...
                </div>
              </div>
            )}
          </div>

          {/* Input bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendQuery(input)
            }}
            className="flex items-center gap-2 border-t border-border bg-card p-3"
          >
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya SKU, toko, urgent, atau produksi..."
              className="h-9 flex-1 text-xs"
            />
            <Button
              type="submit"
              variant="brand"
              size="icon"
              disabled={!input.trim() || isTyping}
              aria-label="Kirim pertanyaan"
              className="size-9 shrink-0 shadow-none"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </section>
      )}

      {/* Floating Trigger Button (Bottom Right) */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Tutup AI Asisten" : "Buka AI Asisten"}
        aria-expanded={open}
        className={cn(
          "fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-brand text-brand-foreground shadow-[0_10px_25px_rgba(31,90,166,0.35)] transition-all hover:scale-105 hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          open ? "size-12 justify-center" : "h-12 px-4"
        )}
      >
        {open ? (
          <X className="size-5" />
        ) : (
          <>
            <Bot className="size-5 shrink-0" />
            <span className="hidden text-xs font-semibold sm:inline">
              AI Asisten
            </span>
          </>
        )}
      </button>
    </>
  )
}
