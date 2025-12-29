import { useState } from "react";
import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Verification {
  verification: {
    id: number;
    status: string;
    documentImage: string;
    createdAt: string;
    rejectionReason: string | null;
  };
  user: {
    id: number;
    username: string;
    email: string;
  };
}

export default function SellerVerifications() {
  const { data: verifications, error, mutate } = useSWR<Verification[]>(
    "/api/admin/verifications",
    async (url: string) => {
      const response = await fetch(url, {
        credentials: 'include'
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to fetch verifications");
      }
      return response.json();
    }
  );

  const [selectedVerification, setSelectedVerification] = useState<Verification | null>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const { toast } = useToast();

  const handleVerificationUpdate = async (id: number, status: "approved" | "rejected") => {
    try {
      const response = await fetch(`/api/admin/verifications/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include',
        body: JSON.stringify({
          status,
          rejectionReason: status === "rejected" ? rejectionReason : null
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update verification");
      }

      toast({
        title: "Success",
        description: `Verification ${status} successfully`,
      });

      mutate();
      setSelectedVerification(null);
      setShowRejectDialog(false);
      setRejectionReason("");
    } catch (error) {
      console.error('Error updating verification:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update verification",
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Seller Verifications</CardTitle>
      </CardHeader>
      <CardContent>
        {error ? (
          <div className="text-center py-4 text-destructive">
            Failed to load verifications. Please try again later.
          </div>
        ) : !verifications ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : verifications.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No verification requests found
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Document Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {verifications.map((item) => (
                <TableRow key={item.verification.id}>
                  <TableCell>
                    {formatDistanceToNow(new Date(item.verification.createdAt))} ago
                  </TableCell>
                  <TableCell>{item.user.username}</TableCell>
                  <TableCell>National ID</TableCell>
                  <TableCell>
                    <Badge variant={
                      item.verification.status === "approved" ? "secondary" :
                      item.verification.status === "rejected" ? "destructive" :
                      "default"
                    }>
                      {item.verification.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedVerification(item)}
                    >
                      View Document
                    </Button>
                  </TableCell>
                  <TableCell>
                    {item.verification.status === "pending" && (
                      <div className="flex gap-2">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            setSelectedVerification(item);
                            setShowRejectDialog(true);
                          }}
                        >
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleVerificationUpdate(item.verification.id, "approved")}
                        >
                          Approve
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <Dialog open={!!selectedVerification} onOpenChange={(open) => {
          if (!open) {
            setSelectedVerification(null);
            setShowRejectDialog(false);
            setRejectionReason("");
          }
        }}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Verification Document</DialogTitle>
            </DialogHeader>
            <div className="aspect-video bg-muted rounded-lg overflow-hidden">
              <img
                src={selectedVerification?.verification.documentImage}
                alt="Verification Document"
                className="w-full h-full object-contain"
              />
            </div>
            {showRejectDialog && (
              <div className="space-y-4">
                <Textarea
                  placeholder="Reason for rejection (required)"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                />
                <div className="flex justify-end gap-2">
                  <Button
                    variant="destructive"
                    onClick={() => selectedVerification && handleVerificationUpdate(selectedVerification.verification.id, "rejected")}
                    disabled={!rejectionReason}
                  >
                    Confirm Rejection
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
