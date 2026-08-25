"use client";

import ConversationContainer from "@/components/shared/conversation/ConversationContainer";
import React, { useState } from "react";
import Header from "./_components/Header";
import Body from "./_components/body/Body";
import ChatInput from "./_components/input/ChatInput";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Loader2 } from "lucide-react";
import { useMutationState } from "@/hooks/useMutationState";
import { toast } from "sonner";
import { ConvexError } from "convex/values";
import ClearChatDialog from "./_components/dialogs/ClearChatDialog";
import { useSearchParams } from "next/navigation";

type Props = {
  params: Promise<{
    conversationId: Id<"conversations">;
  }>;
};

const ConversationPage = ({ params }: Props) => {
  const { conversationId } = React.use(params);
  const conversation = useQuery(api.conversation.get, { id: conversationId });
  const searchParams = useSearchParams();
  const callQueryParam = searchParams.get("call") as "audio" | "video" | null;
  const [callType, setCallType] = React.useState<"audio" | "video" | null>(callQueryParam);
  const [clearChatDialogOpen, setClearChatDialogOpen] = useState(false);

  const { mutate: toggleMute } = useMutationState(api.conversation.toggleMute);
  const { mutate: unpinMessage } = useMutationState(api.message.unpin);
  const { mutate: startCall } = useMutationState(api.conversation.startCall);
  const { mutate: endCall } = useMutationState(api.conversation.endCall);

  React.useEffect(() => {
    if (callQueryParam) {
      setCallType(callQueryParam);
    }
  }, [callQueryParam]);

  const handleToggleMute = () => {
    toggleMute({ conversationId })
      .then(() =>
        toast.success(
          conversation?.isMuted
            ? "Notifications unmuted"
            : "Notifications muted"
        )
      )
      .catch((err) =>
        toast.error(err instanceof ConvexError ? err.data : "Failed to toggle notifications")
      );
  };

  const handleUnpin = () => {
    unpinMessage({ conversationId })
      .then(() => toast.success("Message unpinned"))
      .catch((err) =>
        toast.error(err instanceof ConvexError ? err.data : "Failed to unpin message")
      );
  };

  return conversation === undefined ? (
    <div className="w-full h-full flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  ) : conversation === null ? (
    <p className="w-full h-full flex items-center justify-center text-muted-foreground">
      Conversation not found
    </p>
  ) : (
    <ConversationContainer>
      <ClearChatDialog
        conversationId={conversationId}
        open={clearChatDialogOpen}
        setOpen={setClearChatDialogOpen}
      />
      <Header
        name={
          (conversation.isGroup
            ? conversation.name
            : conversation.otherMember?.username) || ""
        }
        imageUrl={conversation.isGroup ? undefined : conversation.otherMember?.imageUrl}
        lastSeen={conversation.isGroup ? undefined : (conversation.otherMember as any)?.lastSeen}
        isMuted={conversation.isMuted}
        onToggleMute={handleToggleMute}
        pinnedMessage={conversation.pinnedMessage}
        onUnpin={handleUnpin}
        setCallType={(type) => {
          setCallType(type);
          if (type) {
            startCall({ conversationId, type });
          } else {
            endCall({ conversationId });
            window.history.replaceState({}, '', `/conversations/${conversationId}`);
          }
        }}
        options={[
          {
            label: "Clear Chat",
            destructive: true,
            onClick: () => setClearChatDialogOpen(true),
          },
        ]}
      />
      <Body
        members={
          conversation.isGroup
            ? (conversation.otherMembers ?? [])
            : conversation.otherMember
            ? [conversation.otherMember]
            : []
        }
        callType={callType}
        setCallType={(type) => {
          setCallType(type);
          if (type) {
            startCall({ conversationId, type });
          } else {
            endCall({ conversationId });
            window.history.replaceState({}, '', `/conversations/${conversationId}`);
          }
        }}
        isMuted={conversation.isMuted}
      />
      <ChatInput />
    </ConversationContainer>
  );
};

export default ConversationPage;
