"use client"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

interface SidebarProps {
  chats: { id: number; title: string }[]
  currentChatId: number | null
  onSelectChat: (id: number) => void
  onNewChat: () => void
}

export default function Sidebar({ chats, currentChatId, onSelectChat, onNewChat }: SidebarProps) {
  return (
    <div className="w-64 md:w-72 bg-background border-r border-border flex flex-col">
      <div className="p-4 border-b border-border flex justify-between items-center">
        <span className="font-bold text-sm">Chats</span>
        <Button size="sm" onClick={onNewChat}>New</Button>
      </div>
      <ScrollArea className="flex-1">
        <div className="flex flex-col divide-y divide-border">
          {chats.map(chat => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat.id)}
              className={`p-3 text-left text-sm font-mono hover:bg-accent/10 ${
                chat.id === currentChatId ? "bg-accent/20 font-bold" : ""
              }`}
            >
              {chat.title}
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
