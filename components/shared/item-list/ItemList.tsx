"use client";

import { useConversation } from '@/hooks/useConversation';
import { cn } from '@/lib/utils';
import React from 'react';

type Props = React.PropsWithChildren<{
  title: string;
  action?: React.ReactNode;
}>;

const ItemList = ({ children, title, action: Action }: Props) => {
  const { isActive } = useConversation();

  return (
    <div
      className={cn(
        "glass-strong rounded-2xl h-full w-full lg:flex-none lg:w-80 p-3 flex-col overflow-hidden",
        {
          "hidden lg:flex": isActive,
          "flex": !isActive,
        }
      )}
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between px-1 pt-1">
        <h1 className="text-xl font-bold tracking-tight text-gradient">{title}</h1>
        {Action ? Action : null}
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-gradient-to-r from-transparent via-border to-transparent mb-3" />

      {/* Content */}
      <div className="w-full flex-1 flex flex-col items-center justify-start gap-2 overflow-y-auto no-scrollbar">
        {children}
      </div>
    </div>
  );
};

export default ItemList;