import { Bot, LoaderCircle, Send, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { askIkambaAssistant } from "@/lib/cms-server";

type AssistantMessage = {
  role: "assistant" | "visitor";
  text: string;
  error?: boolean;
};

const welcomeMessage =
  "Welcome to Ikamba. I can help with our Rwandan origin, coffee formats, journey, and partnerships.";

const suggestedQuestions = [
  "What coffee formats do you offer?",
  "Where does Ikamba coffee come from?",
  "How can I partner with Ikamba?",
];

type AssistantContext = "light" | "dark";

function parseAssistantColor(color: string) {
  const rgb = color.match(/rgba?\(([^)]+)\)/i)?.[1];
  if (rgb) {
    const channels = rgb
      .split(/[,\s/]+/)
      .filter(Boolean)
      .map(Number);
    const [red, green, blue, alpha] = channels;
    if (
      red !== undefined &&
      Number.isFinite(red) &&
      green !== undefined &&
      Number.isFinite(green) &&
      blue !== undefined &&
      Number.isFinite(blue)
    ) {
      return {
        red,
        green,
        blue,
        alpha: Number.isFinite(alpha) && alpha !== undefined ? alpha : 1,
      };
    }
  }

  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (hex) {
    const expanded = hex.length === 3 ? [...hex].map((digit) => digit + digit).join("") : hex;
    return {
      red: Number.parseInt(expanded.slice(0, 2), 16),
      green: Number.parseInt(expanded.slice(2, 4), 16),
      blue: Number.parseInt(expanded.slice(4, 6), 16),
      alpha: 1,
    };
  }
  return null;
}

function getAssistantContext(): AssistantContext {
  const pointElements = document.elementsFromPoint(
    window.innerWidth / 2,
    window.innerHeight * 0.55,
  );
  const content = pointElements.find((element) => !element.closest(".ikamba-assistant"));
  const section = content?.closest("section, footer, main") ?? content;
  if (!section) return "light";

  const overlays = section.querySelector(".home-hero-shade, .page-hero-overlay");
  const candidates = overlays ? [overlays, section] : [section];
  for (const candidate of candidates) {
    const styles = window.getComputedStyle(candidate);
    const imageColors = styles.backgroundImage.match(/rgba?\([^)]*\)|#[0-9a-f]{3,6}/gi) ?? [];
    for (const color of [...imageColors, styles.backgroundColor]) {
      const parsed = parseAssistantColor(color);
      if (!parsed || parsed.alpha <= 0.05) continue;
      const red = parsed.red * parsed.alpha + 255 * (1 - parsed.alpha);
      const green = parsed.green * parsed.alpha + 255 * (1 - parsed.alpha);
      const blue = parsed.blue * parsed.alpha + 255 * (1 - parsed.alpha);
      const brightness = (red * 299 + green * 587 + blue * 114) / 1000;
      return brightness < 145 ? "dark" : "light";
    }
  }
  return "light";
}

export function IkambaAssistant() {
  const [open, setOpen] = useState(false);
  const [context, setContext] = useState<AssistantContext>("light");
  const [question, setQuestion] = useState("");
  const [working, setWorking] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    { role: "assistant", text: welcomeMessage },
  ]);
  const messageLogRef = useRef<HTMLDivElement>(null);
  const questionInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let frame = 0;
    const updateContext = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        setContext(getAssistantContext());
      });
    };
    updateContext();
    window.addEventListener("scroll", updateContext, { passive: true });
    window.addEventListener("resize", updateContext);
    return () => {
      window.removeEventListener("scroll", updateContext);
      window.removeEventListener("resize", updateContext);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (open) questionInputRef.current?.focus();
    messageLogRef.current?.scrollTo({
      top: messageLogRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, open, working]);

  const askQuestion = async (value: string) => {
    const text = value.trim();
    if (text.length < 2 || working) return;
    setQuestion("");
    setMessages((items) => [...items, { role: "visitor", text }]);
    setWorking(true);
    try {
      const result = await askIkambaAssistant({ data: { question: text } });
      setMessages((items) => [...items, { role: "assistant", text: result.answer }]);
    } catch (reason) {
      const detail = reason instanceof Error ? reason.message : "The assistant request failed.";
      const errorText = import.meta.env.DEV
        ? `I couldn't connect to the assistant. ${detail}`
        : "I'm having trouble connecting right now. Please try again later.";
      setMessages((items) => [...items, { role: "assistant", text: errorText, error: true }]);
    } finally {
      setWorking(false);
    }
  };

  const sendQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await askQuestion(question);
  };

  return (
    <div className="ikamba-assistant" data-context={context}>
      {open && (
        <section
          id="ikamba-assistant-panel"
          className="ikamba-assistant-panel"
          role="dialog"
          aria-labelledby="assistant-title"
        >
          <header className="ikamba-assistant-header">
            <span className="ikamba-assistant-icon" aria-hidden="true">
              <Bot size={19} />
            </span>
            <span className="ikamba-assistant-brand">
              <small>IKAMBA COFFEE · RWANDA</small>
              <strong id="assistant-title">Ask Ikamba</strong>
              <span>Our coffee, origin & partnerships</span>
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant">
              <X size={18} />
            </button>
          </header>

          <div
            ref={messageLogRef}
            className="ikamba-assistant-messages"
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
          >
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`ikamba-assistant-message-wrap ikamba-assistant-${message.role}`}
              >
                {message.role === "assistant" && (
                  <span className="ikamba-assistant-message-label">
                    {message.error ? "A quick note" : "Ikamba"}
                  </span>
                )}
                <p className={`ikamba-assistant-message${message.error ? " is-error" : ""}`}>
                  {message.text}
                </p>
                {message.error && !import.meta.env.DEV && (
                  <a className="ikamba-assistant-contact" href="mailto:info@ikambacoffee.com">
                    Email our team
                  </a>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="ikamba-assistant-suggestions" aria-label="Suggested questions">
                <span>START WITH</span>
                {suggestedQuestions.map((suggestion) => (
                  <button
                    type="button"
                    key={suggestion}
                    onClick={() => {
                      setQuestion(suggestion);
                      questionInputRef.current?.focus();
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {working && (
              <p className="ikamba-assistant-thinking" role="status">
                <LoaderCircle size={15} className="ikamba-assistant-spinner" />
                Looking through Ikamba's published information…
              </p>
            )}
          </div>

          <form className="ikamba-assistant-form" onSubmit={(event) => void sendQuestion(event)}>
            <label className="sr-only" htmlFor="ikamba-assistant-question">
              Ask a question about Ikamba Coffee
            </label>
            <input
              ref={questionInputRef}
              id="ikamba-assistant-question"
              maxLength={500}
              placeholder="Ask about our coffee…"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              disabled={working}
            />
            <button
              type="submit"
              aria-label="Send question"
              disabled={working || question.trim().length < 2}
            >
              <Send size={16} />
            </button>
          </form>
          <p className="ikamba-assistant-note">
            Answers are grounded in published Ikamba website content.
          </p>
        </section>
      )}
      <button
        type="button"
        className="ikamba-assistant-launcher"
        aria-label={open ? "Close Ikamba assistant" : "Ask Ikamba"}
        aria-expanded={open}
        aria-controls="ikamba-assistant-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <Bot size={18} />
        <span>{open ? "Close" : "Ask Ikamba"}</span>
      </button>
    </div>
  );
}
