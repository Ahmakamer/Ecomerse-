import { useUser } from "@/hooks/use-user";
import { useLocation } from "wouter";
import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Reply, X } from "lucide-react";
import type { Message, User, Listing } from "db/schema";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Messages() {
  const { user } = useUser();
  const [, setLocation] = useLocation();
  const [message, setMessage] = useState("");
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const { toast } = useToast();
  
  const { data: messages, mutate } = useSWR<Message[]>("/api/messages", {
    refreshInterval: 5000 // Poll every 5 seconds for new messages
  });

  const { data: userDetails } = useSWR<Record<number, User>>(
    messages ? '/api/users/batch' : null,
    async () => {
      const userIds = new Set(messages!.map(m => m.senderId || 0)
        .concat(messages!.map(m => m.recipientId || 0)));
      
      const users: Record<number, User> = {};
      for (const id of Array.from(userIds)) {
        if (id) {
          const res = await fetch(`/api/users/${id}`);
          if (res.ok) {
            users[id] = await res.json();
          }
        }
      }
      return users;
    }
  );

  const { data: listingDetails } = useSWR<Record<number, Listing>>(
    messages ? '/api/listings/batch' : null,
    async () => {
      const listingIds = new Set(messages!.map(m => m.listingId || 0));
      
      const listings: Record<number, Listing> = {};
      for (const id of Array.from(listingIds)) {
        if (id) {
          const res = await fetch(`/api/listings/${id}`);
          if (res.ok) {
            listings[id] = await res.json();
          }
        }
      }
      return listings;
    }
  );

  if (!user) {
    setLocation("/login");
    return null;
  }

  const sendMessage = async () => {
    if (!message?.trim()) {
      toast({
        title: "Error",
        description: "Please enter a message",
        variant: "destructive",
      });
      return;
    }

    if (!replyTo?.listingId) {
      toast({
        title: "Error",
        description: "Please select a conversation to reply to",
        variant: "destructive",
      });
      return;
    }

    try {
      const recipientId = replyTo.senderId === user.id ? replyTo.recipientId : replyTo.senderId;

      if (!recipientId) {
        toast({
          title: "Error",
          description: "Invalid conversation details",
          variant: "destructive",
        });
        return;
      }

      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipientId,
          listingId: replyTo.listingId,
          content: message.trim(),
          replyToId: replyTo.id
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to send message");
      }

      // Update messages
      mutate();
      setMessage("");

      toast({
        title: "Success",
        description: "Message sent successfully",
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send message",
        variant: "destructive",
      });
    }
  };

  // Group messages by conversation (listing)
  const conversations = messages?.reduce((acc, message) => {
    const listing = listingDetails?.[message.listingId || 0];
    if (!listing) return acc;

    if (!acc[listing.id]) {
      acc[listing.id] = {
        listing,
        messages: []
      };
    }
    acc[listing.id].messages.push(message);
    return acc;
  }, {} as Record<number, { listing: Listing; messages: Message[] }>);

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Messages</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px]">
            <div className="space-y-4">
              {conversations && Object.entries(conversations)
                .sort(([, a], [, b]) => {
                  const latestA = Math.max(...a.messages.map(m => new Date(m.createdAt || new Date()).getTime()));
                  const latestB = Math.max(...b.messages.map(m => new Date(m.createdAt || new Date()).getTime()));
                  return latestB - latestA;
                })
                .map(([listingId, { listing, messages: listingMessages }]) => (
                  <Card 
                    key={listingId}
                    className={replyTo?.listingId === parseInt(listingId) ? 'ring-2 ring-primary' : ''}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold">
                            {listing.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            ETB {listing.price.toLocaleString()}
                          </p>
                        </div>
                        <Button
                          variant="link"
                          onClick={() => setLocation(`/listing/${listing.id}`)}
                        >
                          View Listing
                        </Button>
                      </div>
                      <div className="space-y-4">
                        {listingMessages.map((message) => {
                          const isOutgoing = message.senderId === user.id;
                          const otherUser = userDetails?.[
                            isOutgoing ? (message.recipientId || 0) : (message.senderId || 0)
                          ];

                          return (
                            <div
                              key={message.id}
                              className={`group flex gap-2 ${
                                isOutgoing ? "flex-row-reverse" : "flex-row"
                              }`}
                            >
                              <Avatar className="h-8 w-8">
                                <AvatarFallback>
                                  {otherUser?.username?.[0].toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div
                                  className={`rounded-lg p-3 max-w-[80%] ${
                                    isOutgoing
                                      ? "bg-primary text-primary-foreground ml-auto"
                                      : "bg-muted"
                                  }`}
                                >
                                  <p className="text-sm font-medium mb-1">
                                    {isOutgoing ? "You" : otherUser?.username}
                                  </p>
                                  <p>{message.content}</p>
                                  <p className="text-xs opacity-70 mt-1">
                                    {formatDistanceToNow(new Date(message.createdAt || new Date()), { addSuffix: true })}
                                  </p>
                                </div>
                                <div className={`flex justify-${isOutgoing ? 'end' : 'start'} mt-1`}>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      if (message) {
                                        setMessage("");
                                      }
                                      setReplyTo(message);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <Reply className="h-4 w-4 mr-1" />
                                    Reply
                                  </Button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      
                      <div className="mt-4">
                        <div className="flex flex-col gap-1">
                          {replyTo && replyTo.listingId?.toString() === listingId && (
                            <div className="flex items-center justify-between bg-muted/50 p-2 rounded-lg mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Replying to:</span>
                                <p className="text-sm line-clamp-1">{replyTo.content}</p>
                              </div>
                              <Button variant="ghost" size="sm" onClick={() => setReplyTo(null)}>
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                          <div className="flex gap-2">
                            <Textarea
                              placeholder="Write your message here..."
                              value={message}
                              onChange={(e) => setMessage(e.target.value)}
                              className="flex-1"
                            />
                            <Button onClick={sendMessage}>Send</Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
