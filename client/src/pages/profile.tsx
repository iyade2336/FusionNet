import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Wallet, User, History, CreditCard } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [topupAmount, setTopupAmount] = useState("");

  const { data: transactions } = useQuery({
    queryKey: ["/api/balance/transactions"],
  });

  const topupMutation = useMutation({
    mutationFn: async (amount: string) => {
      await apiRequest("POST", "/api/balance/topup", { amount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/balance/transactions"] });
      setTopupAmount("");
      toast({
        title: "Success",
        description: "Balance updated successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleTopup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topupAmount || parseFloat(topupAmount) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }
    topupMutation.mutate(topupAmount);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-primary mb-2">Profile</h1>
            <p className="text-gray-600">Manage your account and balance</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* User Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Account Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                  {user?.profileImageUrl ? (
                    <img 
                      src={user.profileImageUrl} 
                      alt="Profile" 
                      className="w-16 h-16 rounded-full object-cover"
                      data-testid="img-profile"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                      <User className="w-8 h-8 text-gray-500" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-gray-900" data-testid="text-display-name">
                      {user?.firstName || user?.lastName 
                        ? `${user.firstName} ${user.lastName}`.trim()
                        : user?.email
                      }
                    </p>
                    <Badge variant={user?.role === 'admin' ? 'default' : 'secondary'}>
                      {user?.role === 'admin' ? 'Administrator' : 'User'}
                    </Badge>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input value={user?.email || ''} disabled data-testid="input-email" />
                </div>
                
                {user?.firstName && (
                  <div className="space-y-2">
                    <Label>First Name</Label>
                    <Input value={user.firstName} disabled data-testid="input-first-name" />
                  </div>
                )}
                
                {user?.lastName && (
                  <div className="space-y-2">
                    <Label>Last Name</Label>
                    <Input value={user.lastName} disabled data-testid="input-last-name" />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Balance Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-5 h-5" />
                  Balance Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center p-6 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-600 mb-2">Current Balance</p>
                  <p className="text-3xl font-bold text-green-700" data-testid="text-current-balance">
                    ${user?.balance || '0.00'}
                  </p>
                </div>
                
                <form onSubmit={handleTopup} className="space-y-4">
                  <div>
                    <Label htmlFor="amount">Top-up Amount</Label>
                    <div className="flex gap-2 mt-1">
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                        <Input
                          id="amount"
                          type="number"
                          step="0.01"
                          min="1"
                          placeholder="0.00"
                          value={topupAmount}
                          onChange={(e) => setTopupAmount(e.target.value)}
                          className="pl-8"
                          data-testid="input-topup-amount"
                        />
                      </div>
                      <Button 
                        type="submit" 
                        disabled={topupMutation.isPending}
                        data-testid="button-topup"
                      >
                        {topupMutation.isPending ? "Processing..." : "Add Funds"}
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    {[10, 25, 50, 100].map((amount) => (
                      <Button
                        key={amount}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setTopupAmount(amount.toString())}
                        data-testid={`button-quick-topup-${amount}`}
                      >
                        ${amount}
                      </Button>
                    ))}
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Transaction History */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Transaction History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!transactions || transactions.length === 0 ? (
                <div className="text-center py-12">
                  <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">No transactions yet</p>
                  <p className="text-gray-400">Your balance activity will appear here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {transactions.map((transaction: any) => (
                    <div 
                      key={transaction.id} 
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`transaction-${transaction.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          transaction.type === 'credit' ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {transaction.type === 'credit' ? (
                            <span className="text-green-600 text-lg">+</span>
                          ) : (
                            <span className="text-red-600 text-lg">-</span>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{transaction.description}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className={`font-semibold ${
                        transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'credit' ? '+' : ''}${transaction.amount}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
