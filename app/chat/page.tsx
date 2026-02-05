"use client"

import Sidebar from "@/components/chat-sidebar";
import ChatWindow from "@/components/chat-window";
import { useState } from "react"


export default function ChatPage() {
  const [chats, setChats] = useState<{ id: number; title: string; messages: string[] }[]>([])
  const [currentChatId, setCurrentChatId] = useState<number | null>(null)

  const addNewChat = () => {
    const newChat = { id: Date.now(), title: `Chat ${chats.length + 1}`, messages: [] }
    setChats([newChat, ...chats])
    setCurrentChatId(newChat.id)
  }

  const addMessage = (message: string) => {
    if (currentChatId === null) return
    setChats(chats.map(chat => chat.id === currentChatId
      ? { ...chat, messages: [...chat.messages, message] }
      : chat
    ))
  }

  const selectChat = (id: number) => setCurrentChatId(id)

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        chats={chats}
        currentChatId={currentChatId}
        onSelectChat={selectChat}
        onNewChat={addNewChat}
      />
      <div className="flex-1 flex flex-col">
        {currentChatId ? (
          <ChatWindow chat={chats.find(c => c.id === currentChatId)!} onSend={addMessage} />
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
            Start a new chat or select one from the sidebar
          </div>
        )}
      </div>
    </div>
  )
}
