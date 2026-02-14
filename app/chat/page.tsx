"use client"

import Sidebar from "@/components/chat-sidebar"
import ChatWindow from "@/components/chat-window"
import { useState, useEffect, useCallback } from "react"
import type { Chat } from "@/types/chat"
import type { Prompt } from "@/types/prompt"

const STORAGE_KEY = "symdoc_chats"
const PROMPT_KEY = "symdoc_active_prompt"

const WELCOME_MESSAGE = `Welcome to SYMDOC.

I'm your system message architect. Tell me what you're building, and I'll generate production-ready templates for you.

**What are you building?** (select one or describe)

• Support Bot
• Code Reviewer  
• Content Filter
• API Assistant
• Data Analyst
• Technical Writer
• Security Scanner
• Custom (describe your need)

Or select a prompt from your Workspace to use as your system message.`

const PROMPT_WELCOME = (promptTitle: string) => `This chat is using: **${promptTitle}**

Ask me anything and I'll respond according to this system message.

To change the system message, go to Workspace and select a different prompt, or create a new conversation.`

export default function ChatPage() {
  const [chats, setChats] = useState<Chat[]>(() => {
    if (typeof window === "undefined") return []
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })
  
  const [currentChatId, setCurrentChatId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      const loaded = stored ? JSON.parse(stored) : []
      return loaded.length > 0 ? loaded[0].id : null
    } catch {
      return null
    }
  })

  const [activePrompt, setActivePrompt] = useState<Prompt | null>(() => {
    if (typeof window === "undefined") return null
    try {
      const stored = sessionStorage.getItem(PROMPT_KEY)
      if (stored) {
        sessionStorage.removeItem(PROMPT_KEY)
        return JSON.parse(stored)
      }
      return null
    } catch {
      return null
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chats))
    } catch {
      console.error("Failed to save chats")
    }
  }, [chats])

  const addNewChat = useCallback((promptToUse?: Prompt) => {
    const welcomeContent = promptToUse 
      ? PROMPT_WELCOME(promptToUse.title)
      : WELCOME_MESSAGE
    
    const newChat: Chat = {
      id: crypto.randomUUID(),
      title: promptToUse ? promptToUse.title : "New Conversation",
      messages: [
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: welcomeContent,
          timestamp: Date.now(),
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    setChats(prev => [newChat, ...prev])
    setCurrentChatId(newChat.id)
    if (promptToUse) {
      setActivePrompt(promptToUse)
    }
  }, [])

  const addMessage = useCallback((content: string, role: "user" | "assistant" = "user") => {
    if (currentChatId === null) return
    const newMessage: Chat["messages"][0] = {
      id: crypto.randomUUID(),
      role,
      content,
      timestamp: Date.now(),
    }
    setChats(prev => prev.map(chat => {
      if (chat.id === currentChatId) {
        const updated = {
          ...chat,
          messages: [...chat.messages, newMessage],
          updatedAt: Date.now(),
        }
        if (chat.messages.length <= 1 && role === "user") {
          updated.title = content.slice(0, 40) + (content.length > 40 ? "..." : "")
        }
        return updated
      }
      return chat
    }))
  }, [currentChatId])

  const selectChat = useCallback((id: string) => {
    setCurrentChatId(id)
  }, [])

  const deleteChat = useCallback((id: string) => {
    setChats(prev => {
      const filtered = prev.filter(c => c.id !== id)
      if (currentChatId === id) {
        setCurrentChatId(filtered.length > 0 ? filtered[0].id : null)
      }
      return filtered
    })
  }, [currentChatId])

  const renameChat = useCallback((id: string, title: string) => {
    setChats(prev => prev.map(chat => 
      chat.id === id ? { ...chat, title, updatedAt: Date.now() } : chat
    ))
  }, [])

  const currentChat = chats.find(c => c.id === currentChatId)

  return (
    <div className="flex h-[calc(100dvh-64px)] w-full bg-background">
      <Sidebar
        chats={chats}
        currentChatId={currentChatId}
        onSelectChat={selectChat}
        onNewChat={() => addNewChat(activePrompt ?? undefined)}
        onDeleteChat={deleteChat}
        onRenameChat={renameChat}
      />
      <div className="flex-1 flex flex-col min-w-0 bg-background">
        {currentChat ? (
          <ChatWindow 
            chat={currentChat} 
            onSend={(content) => addMessage(content, "user")}
            systemPrompt={activePrompt?.content}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
            <div className="text-center">
              <p className="mb-4">Start a new conversation</p>
              <button
                onClick={() => addNewChat(activePrompt ?? undefined)}
                className="text-accent hover:underline"
              >
                + New Conversation
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
