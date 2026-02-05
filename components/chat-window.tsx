"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

interface ChatWindowProps {
  chat: { id: number; title: string; messages: string[] }
  onSend: (message: string) => void
}

export default function ChatWindow({ chat, onSend }: ChatWindowProps) {
  const [input, setInput] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const handleSend = () => {
    if (!input.trim()) return
    onSend(input)
    setInput("")
  }

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [chat.messages])

  return (
    <div className="flex flex-col flex-1">
      <div className="flex-1 overflow-auto p-4 space-y-2">
        {chat.messages.map((msg, idx) => (
          <div key={idx} className="p-2 bg-accent/10 rounded text-sm font-mono">
            {msg}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-border flex gap-2">
        <Textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 resize-none"
          rows={1}
        />
        <Button onClick={handleSend}>Send</Button>
      </div>
    </div>
  )
}
