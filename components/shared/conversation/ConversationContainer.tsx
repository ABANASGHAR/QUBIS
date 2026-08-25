import { cn } from '@/lib/utils';
import React from 'react';

type Props = React.PropsWithChildren<{ className?: string }>;

const ConversationContainer = ({ children, className }: Props) => {
  return (
    <div className={cn(
      'glass-strong rounded-2xl w-full h-full p-3 flex flex-col gap-2 overflow-hidden',
      className
    )}>
      {children}
    </div>
  );
};

export default ConversationContainer;
