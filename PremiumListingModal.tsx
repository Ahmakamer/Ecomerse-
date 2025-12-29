import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useState } from "react";
import useSWR from "swr";
import type { PremiumTier } from "db/schema";
import { useToast } from "@/hooks/use-toast";
import { Crown, Upload, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface PremiumListingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listingId: number;
  onSuccess: () => void;
}

interface PremiumTierCardProps {
  tier: PremiumTier;
  selected: boolean;
  onSelect: () => void;
}

function PremiumTierCard({ tier, selected, onSelect }: PremiumTierCardProps) {
  return (
    <Card 
      className={`relative cursor-pointer transition-all ${
        selected 
          ? 'ring-2 ring-primary shadow-lg scale-105' 
          : 'hover:scale-[1.02]'
      }`}
      onClick={onSelect}
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Crown className="h-5 w-5 text-primary" />
          {tier.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-2xl font-bold text-primary">ETB {tier.price}</p>
          <p className="text-sm text-muted-foreground">{tier.durationDays} days</p>
        </div>
        <ul className="space-y-2">
          {tier.features.map((feature, index) => (
            <li key={index} className="flex items-start gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export default function PremiumListingModal({
  open,
  onOpenChange,
  listingId,
  onSuccess,
}: PremiumListingModalProps) {
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cbe' | 'telebirr'>('cbe');
  const [selectedTierId, setSelectedTierId] = useState<number | null>(null);
  const { toast } = useToast();

  const { data: tiers, error: tiersError } = useSWR<PremiumTier[]>('/api/premium-tiers');

  if (tiersError) {
    console.error('Error loading premium tiers:', tiersError);
  }

  const selectedTier = tiers?.find(tier => tier.id === selectedTierId);

  const handleSubmit = async () => {
    if (!paymentProof) {
      toast({
        title: "Error",
        description: "Please upload payment proof",
        variant: "destructive",
      });
      return;
    }

    // Validate file size
    if (paymentProof.size > 5 * 1024 * 1024) {
      toast({
        title: "Error",
        description: "File size should be less than 5MB",
        variant: "destructive",
      });
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (!allowedTypes.includes(paymentProof.type)) {
      toast({
        title: "Error",
        description: "Only JPEG, PNG and GIF files are allowed",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      if (!selectedTierId) {
        toast({
          title: "Error",
          description: "Please select a premium tier",
          variant: "destructive",
        });
        return;
      }

      const formData = new FormData();
      formData.append("paymentProof", paymentProof);
      formData.append("listingId", listingId.toString());
      formData.append("paymentMethod", paymentMethod);
      formData.append("tierId", selectedTierId.toString());

      const response = await fetch("/api/premium-payments", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to submit payment");
      }

      toast({
        title: "Success",
        description: "Payment proof submitted successfully. Please wait for admin verification.",
      });

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error("Error submitting payment:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit payment",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset previous file
    setPaymentProof(null);

    // Validate file size
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Error",
        description: "File size should be less than 5MB",
        variant: "destructive",
      });
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Error",
        description: "Only JPEG, PNG and GIF files are allowed",
        variant: "destructive",
      });
      return;
    }

    setPaymentProof(file);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] w-[95vw] mx-auto p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-2 sm:space-y-3">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Crown className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            Premium Listing
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Make your listing stand out and reach more potential buyers!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 sm:space-y-6 overflow-y-auto flex-1">
          {/* Premium Tiers */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm sm:text-base">Choose Your Premium Package:</h3>
            {tiersError ? (
              <p className="text-sm text-destructive">Failed to load premium tiers. Please try again later.</p>
            ) : !tiers ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-[200px] w-full" />
                ))}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-3">
                {tiers.map((tier) => (
                  <PremiumTierCard
                    key={tier.id}
                    tier={tier}
                    selected={selectedTierId === tier.id}
                    onSelect={() => setSelectedTierId(tier.id)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Payment Instructions */}
          <Card>
            <CardContent className="space-y-4 pt-4 sm:pt-6">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm sm:text-base">Selected Package:</span>
                <span className="text-lg sm:text-xl font-bold text-primary">
                  {selectedTier ? `ETB ${selectedTier.price}` : 'Select a package'}
                </span>
              </div>
              
              <Tabs defaultValue="cbe" onValueChange={(value) => setPaymentMethod(value as 'cbe' | 'telebirr')}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="cbe" className="text-sm sm:text-base px-2 py-1.5 sm:px-4 sm:py-2">CBE Bank</TabsTrigger>
                  <TabsTrigger value="telebirr" className="text-sm sm:text-base px-2 py-1.5 sm:px-4 sm:py-2">Telebirr</TabsTrigger>
                </TabsList>
                
                <TabsContent value="cbe">
                  <Alert variant="default" className="bg-muted">
                    <AlertDescription className="space-y-2">
                      <p className="font-medium text-sm sm:text-base">CBE Payment Instructions:</p>
                      <ol className="list-decimal pl-4 space-y-1 text-xs sm:text-sm">
                        <li>Transfer ETB {selectedTier?.price.toLocaleString()} to CBE Account: <span className="font-mono text-xs sm:text-sm font-medium">1000262655192</span><br/>
                        <span className="text-muted-foreground">Account Name: Ahmed seid Ahmed</span></li>
                        <li>Take a screenshot of your payment confirmation</li>
                        <li>Upload the screenshot below</li>
                      </ol>
                    </AlertDescription>
                  </Alert>
                </TabsContent>

                <TabsContent value="telebirr">
                  <Alert variant="default" className="bg-muted">
                    <AlertDescription className="space-y-2">
                      <p className="font-medium text-sm sm:text-base">Telebirr Payment Instructions:</p>
                      <ol className="list-decimal pl-4 space-y-1 text-xs sm:text-sm">
                        <li>Send ETB {selectedTier?.price.toLocaleString()} to Telebirr: <span className="font-mono text-xs sm:text-sm font-medium">0916260470</span><br/>
                        <span className="text-muted-foreground">Account Name: Ahmed seid Ahmed</span></li>
                        <li>Take a screenshot of the payment confirmation</li>
                        <li>Upload the screenshot below</li>
                      </ol>
                    </AlertDescription>
                  </Alert>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Upload Section */}
          <div className="space-y-2">
            <label htmlFor="payment-proof" className="text-xs sm:text-sm font-medium flex items-center gap-2">
              <Upload className="h-3 w-3 sm:h-4 sm:w-4" />
              Upload Payment Proof
            </label>
            <Input
              id="payment-proof"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="cursor-pointer text-xs sm:text-sm file:text-xs sm:file:text-sm file:px-2 file:py-1 sm:file:px-3 sm:file:py-1"
            />
            <div className="flex items-center gap-1 text-[10px] sm:text-xs text-muted-foreground">
              <AlertCircle className="h-3 w-3 shrink-0" />
              Maximum file size: 5MB. Supported formats: PNG, JPEG, GIF
            </div>
            {paymentProof && (
              <p className="text-xs sm:text-sm text-primary">
                Selected file: {paymentProof.name}
              </p>
            )}
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2 mt-4 sm:mt-6 sticky bottom-0 bg-background pt-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className="w-full sm:w-auto text-sm py-2 sm:py-2.5"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting || !paymentProof}
            className="w-full sm:w-auto gap-2 text-sm py-2 sm:py-2.5"
          >
            {isSubmitting ? (
              <>
                <span className="animate-spin">⌛</span>
                Processing...
              </>
            ) : (
              <>
                <Crown className="h-3 w-3 sm:h-4 sm:w-4" />
                Upgrade to Premium
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
