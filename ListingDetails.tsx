import { useListing } from "@/hooks/use-listings";
import { useUser } from "@/hooks/use-user";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import useSWR from "swr";
import type { User, Message } from "db/schema";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { Reply, X, Crown, Phone, MapPin, Calendar, MessageSquare, Eye, Users, Shield } from "lucide-react";
import ImageCarousel from "@/components/listings/ImageCarousel";
import { ShareButtons } from "@/components/ui/share-buttons";
import ListingGrid from "@/components/listings/ListingGrid";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function ListingDetails() {
  const [location, setLocation] = useLocation();
  const id = location.split('/').pop();
  const [interactions, setInteractions] = useState<any[]>([]);
  
  if (!id) {
    setLocation("/");
    return null;
  }

  const { listing, isLoading, error } = useListing(id);
  const { user } = useUser();
  const [message, setMessage] = useState("");
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const { toast } = useToast();

  // Fetch seller data
  const { data: seller } = useSWR<User>(
    listing?.userId ? `/api/users/${listing.userId}` : null
  );

  // Fetch messages
  const { data: messages, mutate: mutateMessages } = useSWR<Message[]>(
    listing && user ? `/api/messages/${listing.id}` : null,
    {
      refreshInterval: user ? 5000 : undefined
    }
  );

  // Fetch analytics
  const { data: analytics } = useSWR(
    listing && user?.id === listing.userId ? `/api/listings/${listing.id}/analytics` : null,
    {
      refreshInterval: 30000
    }
  );

  // Fetch related listings
  const { data: relatedListings } = useSWR(
    listing ? `/api/listings/${listing.id}/related` : null
  );

  // Track view duration and interactions
  useEffect(() => {
    if (!listing?.id) return;

    const startTime = new Date();
    let scrollDepth = 0;
    let lastScrollPosition = 0;

    const trackScroll = () => {
      const scrollPosition = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const newScrollDepth = Math.round((scrollPosition / maxScroll) * 100);
      
      if (newScrollDepth > scrollDepth) {
        scrollDepth = newScrollDepth;
      }

      if (Math.abs(scrollPosition - lastScrollPosition) > 100) {
        setInteractions(prev => [...prev, {
          type: 'scroll',
          position: scrollPosition,
          depth: scrollDepth,
          timestamp: new Date()
        }]);
        lastScrollPosition = scrollPosition;
      }
    };

    const trackClick = (e: MouseEvent) => {
      setInteractions(prev => [...prev, {
        type: 'click',
        coordinates: { x: e.clientX, y: e.clientY },
        timestamp: new Date()
      }]);
    };

    window.addEventListener('scroll', trackScroll);
    window.addEventListener('click', trackClick);

    fetch(`/api/listings/${listing.id}/view`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({
        interactions: [],
        scrollDepth: 0,
        deviceType: window.innerWidth <= 768 ? 'mobile' : 'desktop'
      })
    }).catch(console.error);

    return () => {
      window.removeEventListener('scroll', trackScroll);
      window.removeEventListener('click', trackClick);

      fetch(`/api/listings/${listing.id}/view`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          interactions,
          scrollDepth,
          sessionDuration: Math.round((new Date().getTime() - startTime.getTime()) / 1000),
          deviceType: window.innerWidth <= 768 ? 'mobile' : 'desktop'
        })
      }).catch(console.error);
    };
  }, [listing?.id]);

  const handleSendMessage = async (preset?: string) => {
    if (!user) {
      toast({
        title: "Error",
        description: "Please login to send messages",
        variant: "destructive",
      });
      return;
    }

    try {
      const messageContent = preset || message;
      if (!messageContent?.trim()) {
        toast({
          title: "Error",
          description: "Please enter a message",
          variant: "destructive",
        });
        return;
      }

      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include',
        body: JSON.stringify({
          recipientId: listing?.userId,
          listingId: listing?.id,
          content: messageContent.trim(),
          replyToId: replyTo?.id
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to send message");
      }

      mutateMessages();
      setMessage("");
      setReplyTo(null);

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

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center">
              {error instanceof Error ? error.message : "Failed to load listing"}
            </p>
            <Button 
              className="w-full mt-4" 
              variant="outline"
              onClick={() => setLocation("/")}
            >
              Return Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading || !listing) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8 animate-pulse">
        <Card>
          <CardHeader className="pb-0">
            <div className="h-8 w-3/4 bg-muted rounded-md"></div>
            <div className="h-4 w-1/2 bg-muted rounded-md mt-4"></div>
          </CardHeader>
          <CardContent className="pt-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-8">
                <div className="aspect-video bg-muted rounded-xl"></div>
                <div className="grid grid-cols-3 gap-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-24 bg-muted rounded-lg"></div>
                  ))}
                </div>
              </div>
              <div className="space-y-8">
                <div className="space-y-4">
                  <div className="h-12 w-1/2 bg-muted rounded-md"></div>
                  <div className="h-12 w-full bg-muted rounded-md"></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-12 bg-muted rounded-md"></div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const createdAt = listing.createdAt ? new Date(listing.createdAt) : new Date();
  const images = Array.isArray(listing.images) ? listing.images : [];
  const specifications = typeof listing.specifications === 'object' && listing.specifications !== null 
    ? listing.specifications 
    : {};
  const isNegotiable = 'negotiable' in specifications && specifications.negotiable;

  return (
    <div className="max-w-4xl mx-auto space-y-8 px-4 sm:px-6 pb-24">
      <Card className={cn(
        "overflow-hidden transform transition-all duration-300 hover:shadow-xl",
        listing.isPremium && "ring-2 ring-primary shadow-lg bg-gradient-to-b from-primary/10 via-transparent to-transparent"
      )}>
        <CardHeader className="pb-0">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <CardTitle className="text-2xl sm:text-3xl md:text-4xl font-bold">
                {listing.title}
              </CardTitle>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5 bg-muted/50 px-2.5 py-1 rounded-full">
                  <MapPin className="h-4 w-4" />
                  {listing.location}
                </div>
                <div className="flex items-center gap-1.5 bg-muted/50 px-2.5 py-1 rounded-full">
                  <Calendar className="h-4 w-4" />
                  {formatDistanceToNow(createdAt, { addSuffix: true })}
                </div>
                {listing.isPremium && (
                  <Badge variant="secondary" className="bg-primary/90 backdrop-blur-sm text-primary-foreground px-3 py-1.5 rounded-full flex items-center gap-1.5">
                    <Crown className="h-4 w-4" />
                    Premium
                  </Badge>
                )}
              </div>
            </div>
            <ShareButtons 
              title={listing.title}
              url={window.location.href}
            />
          </div>
        </CardHeader>

        <CardContent className="pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-8">
              <div className="relative rounded-xl overflow-hidden shadow-xl ring-1 ring-black/5">
                <ImageCarousel 
                  images={images}
                  className="aspect-video sm:aspect-[4/3]"
                />
              </div>

              {analytics && user?.id === listing.userId && (
                <div className="grid grid-cols-3 gap-4">
                  <Card className="transform transition-all duration-300 hover:scale-105">
                    <CardContent className="pt-6 text-center">
                      <Eye className="h-6 w-6 mx-auto mb-2 text-primary" />
                      <p className="text-2xl font-bold">{analytics.views?.total || 0}</p>
                      <p className="text-sm text-muted-foreground">Total Views</p>
                    </CardContent>
                  </Card>
                  <Card className="transform transition-all duration-300 hover:scale-105">
                    <CardContent className="pt-6 text-center">
                      <Users className="h-6 w-6 mx-auto mb-2 text-primary" />
                      <p className="text-2xl font-bold">{analytics.views?.unique || 0}</p>
                      <p className="text-sm text-muted-foreground">Unique Visitors</p>
                    </CardContent>
                  </Card>
                  <Card className="transform transition-all duration-300 hover:scale-105">
                    <CardContent className="pt-6 text-center">
                      <MessageSquare className="h-6 w-6 mx-auto mb-2 text-primary" />
                      <p className="text-2xl font-bold">{messages?.length || 0}</p>
                      <p className="text-sm text-muted-foreground">Messages</p>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
            
            <div className="space-y-8">
              <div className="space-y-6">
                <div className="space-y-3">
                  <p className={cn(
                    "text-3xl sm:text-4xl md:text-5xl font-bold",
                    listing.isPremium && "text-primary"
                  )}>
                    ETB {listing.price.toLocaleString()}
                  </p>
                  {isNegotiable && (
                    <Badge variant="secondary" className="text-sm">Negotiable</Badge>
                  )}
                </div>

                {listing.phoneNumber && (
                  <Button 
                    variant="outline" 
                    className="w-full flex items-center justify-center gap-3 text-lg h-14 hover:bg-primary hover:text-primary-foreground transition-colors duration-300"
                    asChild
                  >
                    <a href={`tel:${listing.phoneNumber}`}>
                      <Phone className="h-5 w-5" />
                      {listing.phoneNumber}
                    </a>
                  </Button>
                )}
              </div>

              <div className="space-y-2 mt-4">
                <h3 className="font-medium">Seller Information</h3>
                {seller ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage 
                          src={seller.profilePhoto ? `${seller.profilePhoto}` : undefined} 
                          alt={seller.username}
                        />
                        <AvatarFallback>
                          {seller.username?.[0]?.toUpperCase() || '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="space-y-1">
                        <Button
                          variant="link"
                          className="h-auto p-0 text-lg font-semibold"
                          onClick={() => setLocation(`/seller/${seller.id}`)}
                        >
                          {seller.username}
                        </Button>
                        {seller.isVerifiedSeller && (
                          <div className="flex items-center gap-2 text-primary">
                            <Shield className="h-4 w-4" />
                            <span className="text-sm">Verified Seller</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <Button
                      onClick={() => setLocation(`/seller/${seller.id}`)}
                      variant="outline"
                    >
                      View Profile
                    </Button>
                  </div>
                ) : (
                  <Skeleton className="h-12 w-full" />
                )}
              </div>

              {user && user.id !== listing.userId && (
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    variant="outline" 
                    className="h-12 hover:bg-primary hover:text-primary-foreground transition-colors duration-300"
                    onClick={() => handleSendMessage("Is this still available?")}
                  >
                    Is this available?
                  </Button>
                  <Button 
                    variant="outline"
                    className="h-12 hover:bg-primary hover:text-primary-foreground transition-colors duration-300"
                    onClick={() => handleSendMessage("I want to make an offer")}
                  >
                    Make an offer
                  </Button>
                  <Button 
                    variant="outline"
                    className="h-12 hover:bg-primary hover:text-primary-foreground transition-colors duration-300"
                    onClick={() => handleSendMessage("What's your last price?")}
                  >
                    Last price
                  </Button>
                  <Button 
                    variant="outline"
                    className="h-12 hover:bg-primary hover:text-primary-foreground transition-colors duration-300"
                    onClick={() => handleSendMessage("Can you share more photos?")}
                  >
                    Request photos
                  </Button>
                </div>
              )}

              {!user && (
                <Card className="bg-muted/50 backdrop-blur-sm border-primary/20">
                  <CardContent className="pt-6">
                    <p className="text-center text-lg mb-4">Login to contact the seller</p>
                    <div className="flex gap-3 justify-center">
                      <Button 
                        variant="outline" 
                        onClick={() => setLocation("/login")}
                        className="px-6"
                      >
                        Login
                      </Button>
                      <Button 
                        onClick={() => setLocation("/register")}
                      >
                        Register
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          <div className="space-y-6 mt-8">
            <div className="prose max-w-none">
              <h3 className="text-lg font-semibold">Description</h3>
              <p className="whitespace-pre-wrap">{listing.description}</p>
            </div>

            {specifications && Object.keys(specifications).length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Specifications</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.entries(specifications).map(([key, value]) => (
                    key !== 'negotiable' && (
                      <div key={key} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <span className="text-muted-foreground capitalize">{key}</span>
                        <span className="font-medium">{String(value)}</span>
                      </div>
                    )
                  ))}
                </div>
              </div>
            )}

            {user && user.id !== listing.userId && (
              <Card className="bg-gradient-to-b from-primary/5 via-transparent to-transparent">
                <CardHeader>
                  <CardTitle>Message Seller</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {messages?.length > 0 && (
                      <ScrollArea className="h-[300px] pr-4">
                        <div className="space-y-4">
                          {messages.map((msg) => (
                            <div
                              key={msg.id}
                              className={cn(
                                "flex flex-col space-y-2",
                                msg.senderId === user.id && "items-end"
                              )}
                            >
                              {msg.replyToId && messages.find(m => m.id === msg.replyToId) && (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Reply className="h-4 w-4" />
                                  <span className="line-clamp-1">
                                    {messages.find(m => m.id === msg.replyToId)?.content}
                                  </span>
                                </div>
                              )}
                              <div className={cn(
                                "max-w-[80%] rounded-lg px-4 py-2",
                                msg.senderId === user.id
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted"
                              )}>
                                <p>{msg.content}</p>
                                <p className="text-xs opacity-70 mt-1">
                                  {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                                </p>
                              </div>
                              {msg.senderId !== user.id && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                  onClick={() => setReplyTo(msg)}
                                >
                                  Reply
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    )}

                    <div className="space-y-4">
                      {replyTo && (
                        <div className="flex items-center justify-between gap-2 rounded-lg bg-muted p-3">
                          <div className="flex items-center gap-2 text-sm">
                            <Reply className="h-4 w-4" />
                            <span className="line-clamp-1">{replyTo.content}</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setReplyTo(null)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Textarea
                          placeholder="Type your message..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          className="resize-none"
                        />
                        <Button
                          onClick={() => handleSendMessage()}
                          className="px-8"
                        >
                          Send
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </CardContent>
      </Card>

      {relatedListings?.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Related Listings</h2>
          <ListingGrid listings={relatedListings} />
        </div>
      )}
    </div>
  );
}