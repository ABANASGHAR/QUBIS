import React from 'react';
import { MessageSquare } from 'lucide-react';

const ConversationFallback = () => {
  return (
    <div className='hidden lg:flex glass-strong rounded-2xl h-full w-full p-2 items-center justify-center flex-col gap-4'>
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center">
        <MessageSquare className="w-8 h-8 text-primary/60" />
      </div>
      <div className="text-center">
        <p className="font-semibold text-foreground/80">No conversation selected</p>
        <p className="text-sm text-muted-foreground mt-1">Select or start a conversation to get chatting</p>
      </div>
    </div>
  );
};

export default ConversationFallback;