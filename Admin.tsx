import { useUser } from "@/hooks/use-user";
import { useLocation } from "wouter";
import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import type { Listing } from "db/schema";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import SellerVerifications from "@/components/admin/SellerVerifications";
import UserManagement from "@/components/admin/UserManagement";


const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

interface PremiumPayment {
  payment: {
    id: number;
    status: string;
    amount: number;
    paymentProof: string;
    createdAt: string;
  };
  user: {
    id: number;
    username: string;
  };
  listing: {
    id: number;
    title: string;
  };
}

export default function Admin() {
  const { user } = useUser();
  const [, setLocation] = useLocation();
  const { data: listings, mutate: mutateListings } = useSWR<Listing[]>(
    user?.isAdmin ? "/api/admin/listings" : null
  );
  
  // Enhanced analytics fetching with real-time updates
  const { data: analytics, error: analyticsError, isLoading: isAnalyticsLoading } = useSWR(
    user?.isAdmin ? "/api/admin/analytics/overview" : null,
    { 
      refreshInterval: 30000,
      revalidateOnFocus: true,
      revalidateOnReconnect: true 
    }
  );

  const { data: premiumPayments, error: premiumPaymentsError, mutate: mutatePremiumPayments, isLoading: isPremiumPaymentsLoading } = useSWR<PremiumPayment[]>(
    user?.isAdmin ? "/api/admin/premium-payments" : null
  );
  const { toast } = useToast();
  const [updatingPayment, setUpdatingPayment] = useState<number | null>(null);

  if (!user?.isAdmin) {
    setLocation("/");
    return null;
  }

  const updatePaymentStatus = async (paymentId: number, status: string) => {
    setUpdatingPayment(paymentId);
    try {
      const response = await fetch(`/api/admin/premium-payments/${paymentId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update payment status");
      }

      toast({
        title: "Success",
        description: "Payment status updated successfully",
      });
      
      mutatePremiumPayments();
      mutateListings();
    } catch (error) {
      console.error('Error updating payment status:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update payment status",
        variant: "destructive",
      });
    } finally {
      setUpdatingPayment(null);
    }
  };

  const updateListingStatus = async (id: number, status: string) => {
    try {
      const response = await fetch(`/api/admin/listings/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update listing");
      }

      toast({
        title: "Success",
        description: "Listing status updated successfully",
      });
      
      mutateListings();
    } catch (error) {
      console.error('Error updating listing status:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update listing",
        variant: "destructive",
      });
    }
  };

  // Loading state for analytics section
  if (isAnalyticsLoading) {
    return (
      <div className="space-y-6">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-[200px] w-full" />
        ))}
      </div>
    );
  }

  // Error state for analytics
  if (analyticsError) {
    return (
      <div className="text-center py-8 text-destructive">
        <p>Error loading analytics data. Please try again later.</p>
        <Button 
          onClick={() => window.location.reload()} 
          variant="outline" 
          className="mt-4"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {analytics?.overview.totalUsers || 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Listings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {analytics?.overview.totalListings || 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Views</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {analytics?.overview.totalViews || 0}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {analytics?.overview.uniqueVisitors || 0} unique visitors
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Messages</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {analytics?.overview.totalMessages || 0}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="analytics">
        <TabsList>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="listings">Listings</TabsTrigger>
          <TabsTrigger value="premium">Premium Payments</TabsTrigger>
          <TabsTrigger value="verifications">Seller Verifications</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <UserManagement />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Visitor Metrics Card */}
            <Card>
              <CardHeader>
                <CardTitle>Visitor Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Views</p>
                    <p className="text-2xl font-bold">{analytics?.overview.totalViews || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Unique Visitors</p>
                    <p className="text-2xl font-bold">{analytics?.overview.uniqueVisitors || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Return Visitors</p>
                    <p className="text-2xl font-bold">{analytics?.overview.returnVisitors || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg. Session Duration</p>
                    <p className="text-2xl font-bold">
                      {analytics?.overview.avgSessionDuration 
                        ? `${Math.round(analytics.overview.avgSessionDuration)}s`
                        : '0s'
                      }
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Geographic Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Visitor Locations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics?.geoDistribution} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="country" width={100} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#82ca9d" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Daily Views Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Daily Views (Last 7 Days)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics?.dailyViews}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Area 
                        type="monotone" 
                        dataKey="count" 
                        fill="#8884d8" 
                        stroke="#8884d8" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Hourly Traffic */}
            <Card>
              <CardHeader>
                <CardTitle>Hourly Traffic</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics?.hourlyViews}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="count" 
                        stroke="#8884d8"
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Other existing analytics content */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Listings by Status */}
            <Card>
              <CardHeader>
                <CardTitle>Listings by Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics?.listingsByStatus}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label={(entry) => `${entry.status} (${entry.count})`}
                      >
                        {analytics?.listingsByStatus?.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Listings by Category */}
            <Card>
              <CardHeader>
                <CardTitle>Listings by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics?.listingsByCategory}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="categoryName" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        

        <TabsContent value="listings">
          <Card>
            <CardHeader>
              <CardTitle>Manage Listings</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {listings?.map((listing) => (
                    <TableRow key={listing.id}>
                      <TableCell>{listing.id}</TableCell>
                      <TableCell>{listing.title}</TableCell>
                      <TableCell>ETB {listing.price.toLocaleString()}</TableCell>
                      <TableCell>{listing.status}</TableCell>
                      <TableCell>
                        <div className="space-x-2">
                          {listing.status === 'active' ? (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => updateListingStatus(listing.id, "removed")}
                            >
                              Remove
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateListingStatus(listing.id, "active")}
                            >
                              Restore
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="premium">
          <Card>
            <CardHeader>
              <CardTitle>Premium Payment Verification</CardTitle>
            </CardHeader>
            <CardContent>
              {premiumPaymentsError ? (
                <div className="text-center py-4 text-destructive">
                  Failed to load premium payments. Please try again later.
                </div>
              ) : isPremiumPaymentsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Listing</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment Proof</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {premiumPayments?.map((payment) => (
                      <TableRow key={payment.payment.id}>
                        <TableCell>
                          {formatDistanceToNow(new Date(payment.payment.createdAt), { addSuffix: true })}
                        </TableCell>
                        <TableCell>{payment.user.username}</TableCell>
                        <TableCell>{payment.listing.title}</TableCell>
                        <TableCell>ETB {payment.payment.amount}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              payment.payment.status === "approved"
                                ? "success"
                                : payment.payment.status === "rejected"
                                ? "destructive"
                                : "default"
                            }
                          >
                            {payment.payment.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <a
                            href={payment.payment.paymentProof}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            View Proof
                          </a>
                        </TableCell>
                        <TableCell>
                          {payment.payment.status === "pending" && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                disabled={updatingPayment === payment.payment.id}
                                onClick={() => updatePaymentStatus(payment.payment.id, "approved")}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={updatingPayment === payment.payment.id}
                                onClick={() => updatePaymentStatus(payment.payment.id, "rejected")}
                              >
                                Reject
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="verifications">
          <SellerVerifications />
        </TabsContent>
      </Tabs>
    </div>
  );
}
