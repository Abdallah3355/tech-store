import React, { useEffect, useRef, useState } from "react";

function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello 👋 I am Tech Store Assistant. Ask me about products, deals, cart, or tracking.",
    },
  ]);

  const messagesEndRef = useRef(null);

  const quickActions = [
    "Show Phones",
    "Show Laptops",
    "Show PCs",
    "Show Tablets",
    "Flash Deals",
    "Featured Products",
    "Track Order Help",
    "Login Help",
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  const sendMessage = async (customMessage = null) => {
    const finalMessage = customMessage || message.trim();

    if (!finalMessage || loading) return;

    const userMessage = {
      sender: "user",
      text: finalMessage,
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/chatbot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: finalMessage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            sender: "bot",
            text: data.reply || "Sorry, something went wrong.",
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: data.reply || "Sorry, I could not understand that.",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Server error. Please try again later.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (action) => {
    const actionMap = {
      "Show Phones": "show me phones",
      "Show Laptops": "show me laptops",
      "Show PCs": "show me pcs",
      "Show Tablets": "show me tablets",
      "Flash Deals": "show flash deals",
      "Featured Products": "show featured products",
      "Track Order Help": "how do i track my order",
      "Login Help": "how do i login",
    };

    sendMessage(actionMap[action] || action);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          zIndex: 1050,
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          border: "none",
          background: "linear-gradient(135deg, #0d6efd, #1e3a8a)",
          color: "#fff",
          fontSize: "24px",
          boxShadow: "0 10px 24px rgba(0,0,0,0.25)",
          cursor: "pointer",
        }}
      >
        💬
      </button>

      {isOpen && (
        <div
          style={{
            position: "fixed",
            bottom: "90px",
            right: "20px",
            width: "370px",
            maxWidth: "calc(100vw - 30px)",
            height: "540px",
            background: "#111827",
            color: "#fff",
            borderRadius: "20px",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
            zIndex: 1050,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "16px",
              background: "linear-gradient(135deg, #0d6efd, #1e3a8a)",
              fontWeight: "700",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>Tech Store Assistant</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "#fff",
                fontSize: "18px",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>

          <div
            style={{
              padding: "10px 12px",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              background: "#0f172a",
            }}
          >
            {quickActions.map((action) => (
              <button
                key={action}
                type="button"
                onClick={() => handleQuickAction(action)}
                disabled={loading}
                style={{
                  border: "1px solid rgba(255,255,255,0.12)",
                  background: "rgba(255,255,255,0.06)",
                  color: "#fff",
                  borderRadius: "999px",
                  padding: "7px 12px",
                  fontSize: "12px",
                  cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading ? 0.6 : 1,
                }}
              >
                {action}
              </button>
            ))}
          </div>

          <div
            style={{
              flex: 1,
              padding: "14px",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                  maxWidth: "82%",
                  padding: "10px 14px",
                  borderRadius: "14px",
                  background:
                    msg.sender === "user"
                      ? "#2563eb"
                      : "rgba(255,255,255,0.08)",
                  whiteSpace: "pre-line",
                }}
              >
                {msg.text}
              </div>
            ))}

            {loading && (
              <div
                style={{
                  alignSelf: "flex-start",
                  maxWidth: "80%",
                  padding: "10px 14px",
                  borderRadius: "14px",
                  background: "rgba(255,255,255,0.08)",
                }}
              >
                Typing...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div
            style={{
              padding: "12px",
              borderTop: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              gap: "10px",
            }}
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask something..."
              disabled={loading}
              style={{
                flex: 1,
                borderRadius: "12px",
                border: "1px solid rgba(255,255,255,0.12)",
                background: "#0f172a",
                color: "#fff",
                padding: "10px 12px",
                outline: "none",
              }}
            />

            <button
              type="button"
              onClick={() => sendMessage()}
              disabled={loading}
              style={{
                border: "none",
                borderRadius: "12px",
                padding: "10px 14px",
                background: "#0d6efd",
                color: "#fff",
                fontWeight: "600",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.7 : 1,
              }}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default ChatbotWidget;