"use client"

import { useState } from "react"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Pin, PinOff, Send, CheckCheck, Check, Reply, AlertCircle } from "lucide-react"
import type { ClinicalMessage } from "@/lib/types"

interface CommLogProps {
  clientId: string
}

export function CommLog({ clientId }: CommLogProps) {
  const { getClientMessages, addMessage, markMessageRead, togglePinMessage, currentUser, staff } = useData()
  const [newMessage, setNewMessage] = useState("")
  const [replyingTo, setReplyingTo] = useState<string | null>(null)

  const messages = getClientMessages(clientId)
  const pinnedMessages = messages.filter((m) => m.isPinned)
  const regularMessages = messages.filter((m) => !m.isPinned)

  const handleSendMessage = () => {
    if (!newMessage.trim() || !currentUser) return

    const message: ClinicalMessage = {
      id: Math.random().toString(36).substring(2, 15),
      clientId,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      content: newMessage,
      timestamp: new Date().toISOString(),
      isPinned: false,
      isInstruction: false,
      readBy: [currentUser.id],
      parentMessageId: replyingTo || undefined,
    }

    addMessage(message)
    setNewMessage("")
    setReplyingTo(null)
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffHours < 1) return "Just now"
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffHours < 48) return "Yesterday"
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "BCBA":
        return "bg-teal-100 text-teal-700 border-teal-200"
      case "RBT":
        return "bg-blue-100 text-blue-700 border-blue-200"
      case "Parent":
        return "bg-purple-100 text-purple-700 border-purple-200"
      default:
        return "bg-gray-100 text-gray-700 border-gray-200"
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  const getReadStatus = (message: ClinicalMessage) => {
    const teamSize = staff.length
    const readCount = message.readBy.length
    if (readCount >= teamSize) {
      return { icon: CheckCheck, label: "Read by all", className: "text-teal-500" }
    }
    return { icon: Check, label: `Read by ${readCount}/${teamSize}`, className: "text-muted-foreground" }
  }

  const MessageCard = ({ message, isReply = false }: { message: ClinicalMessage; isReply?: boolean }) => {
    const readStatus = getReadStatus(message)
    const ReadIcon = readStatus.icon

    return (
      <div
        className={`group relative ${isReply ? "ml-8 mt-2" : ""} ${message.isInstruction ? "border-l-2 border-amber-400" : ""}`}
      >
        <div className="flex gap-3">
          <Avatar className="h-8 w-8 flex-shrink-0">
            <AvatarFallback className={getRoleBadgeColor(message.authorRole)}>
              {getInitials(message.authorName)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-sm">{message.authorName}</span>
              <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getRoleBadgeColor(message.authorRole)}`}>
                {message.authorRole}
              </Badge>
              <span className="text-xs text-muted-foreground">{formatTimestamp(message.timestamp)}</span>
              {message.isInstruction && (
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 bg-amber-50 text-amber-700 border-amber-200"
                >
                  <AlertCircle className="h-2.5 w-2.5 mr-1" />
                  Protocol
                </Badge>
              )}
            </div>

            <p className="text-sm mt-1 text-foreground whitespace-pre-wrap">{message.content}</p>

            <div className="flex items-center gap-3 mt-2">
              <button
                onClick={() => setReplyingTo(message.id)}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                <Reply className="h-3 w-3" />
                Reply
              </button>
              <button
                onClick={() => togglePinMessage(message.id)}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                {message.isPinned ? <PinOff className="h-3 w-3" /> : <Pin className="h-3 w-3" />}
                {message.isPinned ? "Unpin" : "Pin"}
              </button>
              <div className={`flex items-center gap-1 text-xs ${readStatus.className}`}>
                <ReadIcon className="h-3 w-3" />
                <span>{readStatus.label}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Replies */}
        {regularMessages
          .filter((m) => m.parentMessageId === message.id)
          .map((reply) => (
            <MessageCard key={reply.id} message={reply} isReply />
          ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Pinned Instructions */}
      {pinnedMessages.length > 0 && (
        <Card className="mb-4 border-amber-200 bg-amber-50/50">
          <CardHeader className="py-2 px-4">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-amber-700">
              <Pin className="h-4 w-4" />
              Pinned Instructions
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2 px-4 space-y-3">
            {pinnedMessages.map((message) => (
              <MessageCard key={message.id} message={message} />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Message Thread */}
      <Card className="flex-1 flex flex-col min-h-0">
        <CardHeader className="py-3 px-4 border-b flex-shrink-0">
          <CardTitle className="text-sm font-medium">Team Communications</CardTitle>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          {regularMessages.filter((m) => !m.parentMessageId).length === 0 ? (
            <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
              No messages yet. Start the conversation!
            </div>
          ) : (
            regularMessages
              .filter((m) => !m.parentMessageId)
              .map((message) => <MessageCard key={message.id} message={message} />)
          )}
        </CardContent>

        {/* Compose Area */}
        <div className="border-t p-4 flex-shrink-0">
          {replyingTo && (
            <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
              <Reply className="h-3 w-3" />
              <span>Replying to message</span>
              <button onClick={() => setReplyingTo(null)} className="text-red-500 hover:text-red-600">
                Cancel
              </button>
            </div>
          )}
          <div className="flex gap-2">
            <Textarea
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="min-h-[60px] resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleSendMessage()
                }
              }}
            />
            <Button onClick={handleSendMessage} disabled={!newMessage.trim()} className="self-end" size="icon">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
