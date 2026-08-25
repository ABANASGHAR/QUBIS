"use client";

import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { useMutationState } from "@/hooks/useMutationState";
import { SendHorizonal, Smile, Paperclip, Loader2 } from "lucide-react";
import { FC, useEffect, useRef, useState } from "react";
import TextareaAutosize from "react-textarea-autosize";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ConvexError } from "convex/values";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
} from "@/components/ui/form";
import { useConversation } from "@/hooks/useConversation";
import { useTheme } from "next-themes";
import EmojiPicker, { Theme } from "emoji-picker-react";
import { cn } from "@/lib/utils";
import { useMutation } from "convex/react";

type ChatInputProps = { object?: unknown };

const chatMessageSchema = z.object({
  content: z.string().min(1, { message: "This field can't be empty" }),
});

const ChatInput: FC<ChatInputProps> = () => {
  const emojiPickerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [uploading, setUploading] = useState(false);

  const { conversationId } = useConversation();
  const { resolvedTheme } = useTheme();

  const { mutate: createMessage, pending } = useMutationState(api.message.create);
  const generateUploadUrl = useMutation(api.message.generateUploadUrl);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
        setEmojiPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      // Get upload URL from Convex
      const postUrl = await generateUploadUrl();
      
      // Upload file to Convex storage
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!result.ok) throw new Error("Failed to upload file");
      
      const { storageId } = await result.json();

      // Determine message type
      const fileType = file.type.startsWith("image/") 
        ? "image" 
        : file.type.startsWith("video/") 
          ? "video" 
          : "file";

      // Send the message containing the storageId
      await createMessage({
        content: [storageId],
        type: fileType,
        conversationId,
      });

    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to upload file");
    } finally {
      setUploading(false);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const form = useForm<z.infer<typeof chatMessageSchema>>({
    resolver: zodResolver(chatMessageSchema),
    defaultValues: { content: "" },
  });

  const content = form.watch("content", "");

  const handleInputChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { value, selectionStart } = event.target;
    if (selectionStart !== null) {
      form.setValue("content", value);
      setCursorPosition(selectionStart);
    }
  };

  const insertEmoji = (emoji: string) => {
    const newText = [
      content.substring(0, cursorPosition),
      emoji,
      content.substring(cursorPosition),
    ].join("");
    form.setValue("content", newText);
    setCursorPosition(cursorPosition + emoji.length);
  };

  const handleSubmit = async (values: z.infer<typeof chatMessageSchema>) => {
    createMessage({
      content: [values.content],
      type: "text",
      conversationId,
    })
      .then(() => {
        form.reset();
        textareaRef.current?.focus();
      })
      .catch((error) => {
        toast.error(
          error instanceof ConvexError ? error.data : "Unexpected error occurred"
        );
      });
  };

  const hasContent = content.trim().length > 0;

  return (
    <div className="glass rounded-xl p-2.5 relative shrink-0">
      {/* Emoji picker */}
      <div className="absolute bottom-full mb-2 left-0" ref={emojiPickerRef}>
        <EmojiPicker
          open={emojiPickerOpen}
          theme={resolvedTheme as Theme}
          onEmojiClick={(emojiDetails) => {
            insertEmoji(emojiDetails.emoji);
            setEmojiPickerOpen(false);
          }}
          lazyLoadEmojis
        />
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex gap-2 items-end"
        >
          {/* Attachment trigger */}
          <input
            type="file"
            accept="image/*,video/*,application/*"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0 text-muted-foreground hover:text-primary mb-0.5"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            ) : (
              <Paperclip className="w-5 h-5" />
            )}
          </Button>

          {/* Emoji trigger */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0 text-muted-foreground hover:text-primary mb-0.5"
            onClick={() => setEmojiPickerOpen((v) => !v)}
            disabled={uploading}
          >
            <Smile className="w-5 h-5" />
          </Button>

          {/* Input */}
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormControl>
                  <TextareaAutosize
                    onKeyDown={async (e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        if (hasContent && !uploading) {
                          await form.handleSubmit(handleSubmit)();
                        }
                      }
                    }}
                    rows={1}
                    maxRows={4}
                    {...field}
                    ref={(el) => {
                      (field.ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = el;
                      textareaRef.current = el;
                    }}
                    onChange={handleInputChange}
                    onClick={handleInputChange as any}
                    placeholder="Type a message..."
                    className="w-full resize-none bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none leading-relaxed py-1.5 px-1 disabled:opacity-50"
                    disabled={uploading}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Send button */}
          <Button
            disabled={pending || !hasContent || uploading}
            size="icon"
            type="submit"
            className={cn(
              "shrink-0 transition-all duration-300",
              hasContent && !uploading
                ? "opacity-100 scale-100"
                : "opacity-50 scale-90"
            )}
          >
            <SendHorizonal className="w-4 h-4" />
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default ChatInput;