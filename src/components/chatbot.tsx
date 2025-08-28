"use client";

import { useState, useRef, useEffect } from "react";
import { Send, X, Bot, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getChatbotResponse } from "@/app/actions";
import type { ChatbotMessage } from "@/ai/flows/mood-chatbot";
import { Avatar, AvatarFallback } from "./ui/avatar";

interface ChatbotProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function Chatbot({ isOpen, onOpenChange }: ChatbotProps) {
  const [messages, setMessages] = useState<ChatbotMessage[]>([
    {
      role: "model",
      text: "Hello! I'm Moodie, your personal mood assistant. How can I help you feel better today? 😊",
    },
  ]);
  const [input, setInput] = useState("");
  const [isPending, setIsPending] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
        // slight delay to allow dialog to render
        setTimeout(() => {
            inputRef.current?.focus();
        }, 100)
    }
  }, [isOpen])
  
  const handleSend = async () => {
    if (input.trim() === "") return;

    const newMessages: ChatbotMessage[] = [...messages, { role: "user", text: input }];
    setMessages(newMessages);
    setInput("");
    setIsPending(true);

    try {
      const response = await getChatbotResponse(newMessages);
      setMessages((prev) => [...prev, { role: "model", text: response }]);
    } catch (error) {
        console.error(error)
        setMessages((prev) => [...prev, { role: "model", text: "Oops! Something went wrong. Please try again." }]);
    } finally {
        setIsPending(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] grid-rows-[auto_1fr_auto] p-0 max-h-[90vh] flex flex-col">
        <DialogHeader className="p-4 border-b">
          <DialogTitle className="flex items-center gap-2">
            <Bot />
            Moodie - Your Mood Assistant
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="flex-1" ref={scrollAreaRef}>
            <div className="p-4 space-y-4">
            {messages.map((message, index) => (
                <div
                key={index}
                className={`flex items-end gap-2 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                }`}
                >
                {message.role === "model" && (
                    <Avatar className="h-8 w-8">
                        <AvatarFallback><Bot size={20}/></AvatarFallback>
                    </Avatar>
                )}
                <div
                    className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                    message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                >
                    {message.text}
                </div>
                 {message.role === "user" && (
                    <Avatar className="h-8 w-8">
                        <AvatarFallback><User size={20} /></AvatarFallback>
                    </Avatar>
                )}
                </div>
            ))}
            {isPending && (
                <div className="flex items-end gap-2 justify-start">
                    <Avatar className="h-8 w-8">
                        <AvatarFallback><Bot size={20}/></AvatarFallback>
                    </Avatar>
                    <div className="max-w-[80%] rounded-lg px-3 py-2 text-sm bg-muted">
                        <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                </div>
            )}
            </div>
        </ScrollArea>
        <div className="p-4 border-t">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              autoComplete="off"
              disabled={isPending}
            />
            <Button type="submit" size="icon" disabled={isPending || input.trim() === ""}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
