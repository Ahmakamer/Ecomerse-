import useSWR from "swr";
import { useUser } from "./use-user";
import { useToast } from "./use-toast";

interface SellerVerification {
  id: number;
  documentType: string;
  documentImage: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
}

interface VerificationStatus {
  isVerified: boolean;
  status: string;
  rejectionReason?: string;
}

export function useSellerVerification() {
  const { user } = useUser();
  const { toast } = useToast();
  
  const { data, error, mutate } = useSWR<VerificationStatus>(
    user ? '/api/seller-verification/status' : null
  );

  const submitVerification = async (documentFile: File) => {
    try {
      const formData = new FormData();
      formData.append('document', documentFile);

      const response = await fetch('/api/seller-verification', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit verification');
      }

      await mutate();
    } catch (error) {
      console.error('Error submitting verification:', error);
      throw error;
    }
  };

  return {
    isVerified: data?.isVerified ?? false,
    verification: data ? {
      status: data.status,
      rejectionReason: data.rejectionReason
    } : undefined,
    isLoading: !error && !data,
    error,
    submitVerification,
  };
}
