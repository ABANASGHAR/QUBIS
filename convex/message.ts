import { ConvexError, v } from "convex/values";
import { mutation } from "./_generated/server";
import { getUserByClerkId } from "./_utils";

export const create = mutation({
  args: {
    conversationId: v.id("conversations"),
    type: v.string(),
    content: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new ConvexError("Unauthorized");
    }

    const currentUser = await getUserByClerkId({
      ctx,
      clerkId: identity.subject,
    });

    if (!currentUser) {
      throw new ConvexError("User not found");
    }

    const membership = await ctx.db
      .query("conversationMembers")
      .withIndex("by_memberId_conversationId", (q) =>
        q
          .eq("memberId", currentUser._id)
          .eq("conversationId", args.conversationId)
      )
      .unique();

    if (!membership) {
      throw new ConvexError("You aren't a member of this conversation");
    }

    const message = await ctx.db.insert("messages", {
      senderId: currentUser._id,
      ...args,
    });

    await ctx.db.patch(args.conversationId, { lastMessageId: message });

    return message;
  },
});

export const remove = mutation({
  args: {
    messageId: v.id("messages"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new ConvexError("Unauthorized");
    }

    const currentUser = await getUserByClerkId({
      ctx,
      clerkId: identity.subject,
    });

    if (!currentUser) {
      throw new ConvexError("User not found");
    }

    const message = await ctx.db.get(args.messageId);

    if (!message) {
      throw new ConvexError("Message not found");
    }

    const membership = await ctx.db
      .query("conversationMembers")
      .withIndex("by_memberId_conversationId", (q) =>
        q
          .eq("memberId", currentUser._id)
          .eq("conversationId", message.conversationId)
      )
      .unique();

    if (!membership) {
      throw new ConvexError("You aren't a member of this conversation");
    }

    const conversation = await ctx.db.get(message.conversationId);

    // Perform deletion
    await ctx.db.delete(args.messageId);

    // If this was the pinned message, unpin it
    if (conversation?.pinnedMessageId === args.messageId) {
      await ctx.db.patch(message.conversationId, {
        pinnedMessageId: undefined,
      });
    }

    // If this was the last message, update lastMessageId to the newest remaining message
    if (conversation?.lastMessageId === args.messageId) {
      const remainingMessages = await ctx.db
        .query("messages")
        .withIndex("by_conversationId", (q) =>
          q.eq("conversationId", message.conversationId)
        )
        .order("desc")
        .first();

      await ctx.db.patch(message.conversationId, {
        lastMessageId: remainingMessages ? remainingMessages._id : undefined,
      });
    }
  },
});

export const pin = mutation({
  args: {
    messageId: v.id("messages"),
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new ConvexError("Unauthorized");
    }

    const currentUser = await getUserByClerkId({
      ctx,
      clerkId: identity.subject,
    });

    if (!currentUser) {
      throw new ConvexError("User not found");
    }

    const membership = await ctx.db
      .query("conversationMembers")
      .withIndex("by_memberId_conversationId", (q) =>
        q
          .eq("memberId", currentUser._id)
          .eq("conversationId", args.conversationId)
      )
      .unique();

    if (!membership) {
      throw new ConvexError("You aren't a member of this conversation");
    }

    const message = await ctx.db.get(args.messageId);

    if (!message) {
      throw new ConvexError("Message not found");
    }

    // Unpin previous pinned message if any
    const conversation = await ctx.db.get(args.conversationId);
    if (conversation?.pinnedMessageId) {
      const prevPinned = await ctx.db.get(conversation.pinnedMessageId);
      if (prevPinned) {
        await ctx.db.patch(prevPinned._id, { isPinned: false });
      }
    }

    // Pin new message
    await ctx.db.patch(args.conversationId, {
      pinnedMessageId: args.messageId,
    });

    await ctx.db.patch(args.messageId, {
      isPinned: true,
    });
  },
});

export const unpin = mutation({
  args: {
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new ConvexError("Unauthorized");
    }

    const currentUser = await getUserByClerkId({
      ctx,
      clerkId: identity.subject,
    });

    if (!currentUser) {
      throw new ConvexError("User not found");
    }

    const membership = await ctx.db
      .query("conversationMembers")
      .withIndex("by_memberId_conversationId", (q) =>
        q
          .eq("memberId", currentUser._id)
          .eq("conversationId", args.conversationId)
      )
      .unique();

    if (!membership) {
      throw new ConvexError("You aren't a member of this conversation");
    }

    const conversation = await ctx.db.get(args.conversationId);
    if (conversation?.pinnedMessageId) {
      const pinnedMsg = await ctx.db.get(conversation.pinnedMessageId);
      if (pinnedMsg) {
        await ctx.db.patch(pinnedMsg._id, { isPinned: false });
      }
    }

    await ctx.db.patch(args.conversationId, {
      pinnedMessageId: undefined,
    });
  },
});

export const generateUploadUrl = mutation(async (ctx) => {
  return await ctx.storage.generateUploadUrl();
});