"use client"

import ItemList from '@/components/shared/item-list/ItemList';
import { api } from '@/convex/_generated/api';
import { useQuery } from 'convex/react';
import { Loader2 } from 'lucide-react';
import React from 'react';
import DMConversationItem from './_components/DMConversationItem';

type Props = React.PropsWithChildren<{}>;

const ConversationsLayout = ({children}: Props) => {
  const conversations = useQuery(api.conversations.get);

  return (
    <>
    <ItemList title="Conversations"> {
    conversations ? conversations.length===0 ? (
      <p className="w-full h-full flex items-center justify-center">No Conversations found</p>
    ) :(
      conversations.map((conv) => {
        return (
          <DMConversationItem
                  key={conv.conversation._id}
                  id={conv.conversation._id}
                  username={conv.otherMember?.username || ""}
                  imageUrl={conv.otherMember?.imageUrl || ""}
                  lastMessageSender={conv.lastMessage?.sender}
                  lastMessageContent={conv.lastMessage?.content}
                  unseenCount={conv.unseenCount}
                  lastSeen={(conv.otherMember as any)?.lastSeen}
                  isMuted={conv.isMuted}
                />
        )
      })
    ) : <Loader2/>
    }
    </ItemList>
    {children} </>
  )
};

export default ConversationsLayout; 