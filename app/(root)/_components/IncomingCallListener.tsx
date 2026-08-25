"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Phone, Video, PhoneOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMutationState } from "@/hooks/useMutationState";
import { playNotificationSound, sendDesktopNotification } from "@/lib/notifications";

export const IncomingCallListener = () => {
  const incomingCall = useQuery(api.conversation.getIncomingCall);
  const { mutate: endCall } = useMutationState(api.conversation.endCall);
  const router = useRouter();
  const [hasNotified, setHasNotified] = useState<string | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (incomingCall) {
      if (hasNotified !== incomingCall.conversationId) {
        sendDesktopNotification(
          "Incoming Call",
          `${incomingCall.callerName} is calling you...`
        );
        setHasNotified(incomingCall.conversationId);
      }
      playNotificationSound();
      interval = setInterval(() => {
        playNotificationSound();
      }, 2500);
    } else {
      setHasNotified(null);
    }
    return () => clearInterval(interval);
  }, [incomingCall, hasNotified]);

  if (!incomingCall) return null;

  return (
    <Dialog open={!!incomingCall}>
      <DialogContent className="sm:max-w-[425px] glass-strong flex flex-col items-center justify-center p-8">
        <DialogTitle className="sr-only">Incoming Call</DialogTitle>
        <div className="flex flex-col items-center gap-4 text-center">
          <Avatar className="h-24 w-24 shadow-2xl animate-pulse ring-4 ring-primary/20">
            <AvatarImage src={incomingCall.callerImage} />
            <AvatarFallback>{incomingCall.callerName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">
              {incomingCall.callerName}
            </h2>
            <p className="text-muted-foreground font-medium">
              Incoming {incomingCall.type} call...
            </p>
          </div>
        </div>
        
        <div className="flex gap-6 mt-8 w-full justify-center">
          <Button
            size="lg"
            variant="destructive"
            className="rounded-full h-16 w-16 p-0 shadow-lg"
            onClick={() => endCall({ conversationId: incomingCall.conversationId })}
          >
            <PhoneOff className="h-6 w-6" />
          </Button>
          <Button
            size="lg"
            className="rounded-full h-16 w-16 p-0 bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/20"
            onClick={() => {
              endCall({ conversationId: incomingCall.conversationId });
              router.push(`/conversations/${incomingCall.conversationId}?call=${incomingCall.type}`);
            }}
          >
            {incomingCall.type === "video" ? (
              <Video className="h-6 w-6" />
            ) : (
              <Phone className="h-6 w-6 fill-current" />
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
