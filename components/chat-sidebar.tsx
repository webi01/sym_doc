"use client"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Plus, Trash2, Pencil, MessageSquare } from "lucide-react"
import { useState } from "react"
import type { Chat } from "@/types/chat"

interface SidebarProps {
  chats: Chat[]
  currentChatId: string | null
  onSelectChat: (id: string) => void
  onNewChat: () => void
  onDeleteChat: (id: string) => void
  onRenameChat: (id: string, title: string) => void
}

export default function Sidebar({ 
  chats, 
  currentChatId, 
  onSelectChat, 
  onNewChat,
  onDeleteChat,
  onRenameChat 
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState("")

  const startRename = (chat: Chat) => {
    setEditingId(chat.id)
    setEditTitle(chat.title)
  }

  const finishRename = (id: string) => {
    if (editTitle.trim()) {
      onRenameChat(id, editTitle.trim())
    }
    setEditingId(null)
    setEditTitle("")
  }

  const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === "Enter") {
      finishRename(id)
    } else if (e.key === "Escape") {
      setEditingId(null)
      setEditTitle("")
    }
  }

  return (
    <div className="w-64 md:w-72 bg-background border-r border-border flex flex-col">
      <div className="p-4 border-b border-border flex justify-between items-center">
        <span className="font-bold text-sm flex items-center gap-2">
          <MessageSquare className="h-4 w-4" />
          Conversations
        </span>
        <Button size="sm" onClick={onNewChat} variant="outline" className="h-8">
          <Plus className="h-3 w-3" />
        </Button>
      </div>
      <ScrollArea className="flex-1">
        <div className="flex flex-col divide-y divide-border">
          {chats.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground text-center">
              No conversations yet
            </p>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                className={`group flex items-center gap-2 p-3 hover:bg-accent/5 transition-colors ${
                  chat.id === currentChatId ? "bg-accent/10" : ""
                }`}
              >
                <button
                  onClick={() => onSelectChat(chat.id)}
                  className="flex-1 text-left text-sm truncate"
                >
                  {editingId === chat.id ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onBlur={() => finishRename(chat.id)}
                      onKeyDown={(e) => handleKeyDown(e, chat.id)}
                      className="w-full bg-background border border-accent px-2 py-1 text-sm rounded"
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span className={chat.id === currentChatId ? "font-semibold" : ""}>
                      {chat.title}
                    </span>
                  )}
                </button>
                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      startRename(chat)
                    }}
                    className="p-1 hover:bg-accent/20 rounded"
                    title="Rename"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteChat(chat.id)
                    }}
                    className="p-1 hover:bg-destructive/20 rounded text-destructive"
                    title="Delete"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
