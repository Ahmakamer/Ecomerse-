import { useUser } from "@/hooks/use-user";
import { useListings } from "@/hooks/use-listings";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ListingGrid from "@/components/listings/ListingGrid";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Shield, AlertCircle, Loader2, Clock, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSellerVerification } from "@/hooks/use-seller-verification";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function Profile() {
  const { user, logout } = useUser();
  const { listings, mutate } = useListings();
  const [, setLocation] = useLocation();
  const [document, setDocument] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<string>("ID");
  const { toast } = useToast();
  const { isVerified, verification, isLoading, submitVerification } = useSellerVerification();

  if (!user) {
    setLocation("/login");
    return null;
  }

  const userListings = listings?.filter((listing) => listing.userId === user.id) || [];

  const handleListingDelete = async () => {
    mutate();
  };

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const handleVerificationSubmit = async () => {
    if (!document) {
      toast({
        title: "Error",
        description: "Please select a document to upload",
        variant: "destructive",
      });
      return;
    }

    try {
      await submitVerification(document);
      toast({
        title: "Success",
        description: "Verification document submitted successfully",
      });
      setDocument(null);
    } catch (error) {
      console.error('Error submitting verification:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit verification",
        variant: "destructive",
      });
    }
  };

  const getVerificationStatus = () => {
    if (isVerified) {
      return (
        <div className="flex items-center gap-2 text-primary">
          <Shield className="h-5 w-5" />
          <span>Verified Seller</span>
        </div>
      );
    }

    if (isLoading) {
      return (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading status...</span>
        </div>
      );
    }

    if (verification?.status === "pending") {
      return (
        <div className="text-orange-500 flex items-center gap-2">
          <Clock className="h-4 w-4" />
          <span>Verification pending review</span>
        </div>
      );
    }

    if (verification?.status === "rejected") {
      return (
        <div className="text-destructive flex items-center gap-2">
          <XCircle className="h-4 w-4" />
          <span>Verification rejected: {verification.rejectionReason}</span>
        </div>
      );
    }

    return (
      <div className="text-muted-foreground">
        Not verified
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Profile</CardTitle>
          <Button 
            onClick={handleLogout}
            variant="destructive"
            className="md:hidden"
          >
            Logout
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <div className="relative group">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={user.profilePhoto || undefined} />
                  <AvatarFallback className="text-2xl">
                    {user.username?.[0]?.toUpperCase() || '?'}
                  </AvatarFallback>
                </Avatar>
                <label className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 group-hover:opacity-100 rounded-full cursor-pointer transition-opacity">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;

                      const formData = new FormData();
                      formData.append('photo', file);

                      try {
                        const response = await fetch('/api/profile/photo', {
                          method: 'POST',
                          credentials: 'include',
                          body: formData,
                        });

                        if (!response.ok) {
                          throw new Error('Failed to upload photo');
                        }

                        toast({
                          title: "Success",
                          description: "Profile photo updated successfully",
                        });

                        // Refresh user data
                        mutate();
                      } catch (error) {
                        console.error('Error uploading photo:', error);
                        toast({
                          title: "Error",
                          description: error instanceof Error ? error.message : "Failed to upload photo",
                          variant: "destructive",
                        });
                      }
                    }}
                  />
                  Change Photo
                </label>
              </div>
              <div className="space-y-4 flex-1">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <p><strong>Username:</strong> {user.username}</p>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          Edit
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Edit Username</DialogTitle>
                        </DialogHeader>
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            const newUsername = formData.get('username') as string;

                            if (!newUsername || newUsername.length < 3) {
                              toast({
                                title: "Error",
                                description: "Username must be at least 3 characters long",
                                variant: "destructive",
                              });
                              return;
                            }

                            try {
                              const response = await fetch('/api/user/username', {
                                method: 'PUT',
                                headers: {
                                  'Content-Type': 'application/json',
                                },
                                credentials: 'include',
                                body: JSON.stringify({ username: newUsername }),
                              });

                              if (!response.ok) {
                                const error = await response.json();
                                throw new Error(error.message || 'Failed to update username');
                              }

                              toast({
                                title: "Success",
                                description: "Username updated successfully",
                              });

                              // Refresh user data
                              mutate();
                            } catch (error) {
                              console.error('Error updating username:', error);
                              toast({
                                title: "Error",
                                description: error instanceof Error ? error.message : "Failed to update username",
                                variant: "destructive",
                              });
                            }
                          }}
                          className="space-y-4"
                        >
                          <div className="space-y-2">
                            <Label htmlFor="username">New Username</Label>
                            <Input
                              id="username"
                              name="username"
                              defaultValue={user.username}
                              minLength={3}
                              required
                            />
                          </div>
                          <Button type="submit" className="w-full">
                            Save Changes
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <p><strong>Email:</strong> {user.email}</p>
                  <p className="text-sm text-muted-foreground">
                    Member since {formatDistanceToNow(new Date(user.createdAt || Date.now()), { addSuffix: true })}
                  </p>
                </div>
              </div>
            </div>
            <div>
              <p><strong>Seller Status:</strong> {getVerificationStatus()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {!isVerified && verification?.status !== "pending" && (
        <Card>
          <CardHeader>
            <CardTitle>Seller Verification</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Document Type</Label>
                <Select
                  value={documentType}
                  onValueChange={setDocumentType}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select document type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ID">National ID</SelectItem>
                    <SelectItem value="Passport">Passport</SelectItem>
                    <SelectItem value="Driver's License">Driver's License</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Upload Document</Label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setDocument(e.target.files?.[0] || null)}
                  className="w-full"
                />
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <AlertCircle className="h-3 w-3" />
                  Maximum file size: 5MB. Supported formats: PNG, JPEG, GIF
                </div>
              </div>

              <Button
                onClick={handleVerificationSubmit}
                disabled={!document || !documentType}
                className="w-full"
              >
                Submit for Verification
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>My Listings</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="active">
            <TabsList>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="sold">Sold</TabsTrigger>
              <TabsTrigger value="deleted">Deleted</TabsTrigger>
            </TabsList>
            <TabsContent value="active">
              <ListingGrid 
                listings={userListings.filter(l => l.status === "active")}
                onDelete={handleListingDelete}
              />
            </TabsContent>
            <TabsContent value="sold">
              <ListingGrid 
                listings={userListings.filter(l => l.status === "sold")}
                onDelete={handleListingDelete}
              />
            </TabsContent>
            <TabsContent value="deleted">
              <ListingGrid 
                listings={userListings.filter(l => l.status === "deleted")}
                onDelete={handleListingDelete}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}