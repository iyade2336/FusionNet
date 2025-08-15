import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { X } from "lucide-react";
import type { Service } from "@shared/schema";

interface OrderModalProps {
  service: Service;
  isOpen: boolean;
  onClose: () => void;
}

export default function OrderModal({ service, isOpen, onClose }: OrderModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [orderForm, setOrderForm] = useState({
    email: '',
    password: '',
    quantity: 1,
  });

  const orderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      await apiRequest("POST", "/api/orders", orderData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      onClose();
      setOrderForm({ email: '', password: '', quantity: 1 });
      toast({
        title: "Success",
        description: "Order placed successfully!",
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!orderForm.email || !orderForm.password) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const userBalance = parseFloat(user?.balance || '0');
    const totalPrice = parseFloat(service.price) * orderForm.quantity;
    
    if (userBalance < totalPrice) {
      toast({
        title: "Insufficient Balance",
        description: "Please add funds to your account to complete this order",
        variant: "destructive",
      });
      return;
    }

    orderMutation.mutate({
      serviceId: service.id,
      price: totalPrice.toFixed(2),
      inputData: {
        email: orderForm.email,
        password: orderForm.password,
        quantity: orderForm.quantity,
      },
    });
  };

  const totalPrice = parseFloat(service.price) * orderForm.quantity;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg" data-testid="dialog-order-service">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Order Service</DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-testid="button-close-modal"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Service Info */}
          <div className="flex items-center space-x-4">
            {service.image && (
              <img 
                src={service.image} 
                alt={service.name}
                className="w-16 h-16 rounded-lg object-cover"
              />
            )}
            <div>
              <h3 className="font-semibold text-gray-900" data-testid="text-selected-service-name">
                {service.name}
              </h3>
              <p className="text-2xl font-bold text-primary" data-testid="text-selected-service-price">
                ${service.price}
              </p>
            </div>
          </div>
          
          {/* Order Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter account email"
                value={orderForm.email}
                onChange={(e) => setOrderForm(prev => ({ ...prev, email: e.target.value }))}
                required
                data-testid="input-order-email"
              />
            </div>
            
            <div>
              <Label htmlFor="password">Account Password *</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter account password"
                value={orderForm.password}
                onChange={(e) => setOrderForm(prev => ({ ...prev, password: e.target.value }))}
                required
                data-testid="input-order-password"
              />
            </div>
            
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Select 
                value={orderForm.quantity.toString()} 
                onValueChange={(value) => setOrderForm(prev => ({ ...prev, quantity: parseInt(value) }))}
              >
                <SelectTrigger data-testid="select-order-quantity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Month</SelectItem>
                  <SelectItem value="3">3 Months</SelectItem>
                  <SelectItem value="12">1 Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Price Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center text-sm">
                <span>Service Price:</span>
                <span data-testid="text-calculation-service-price">${service.price}</span>
              </div>
              <div className="flex justify-between items-center text-sm mt-1">
                <span>Quantity:</span>
                <span data-testid="text-calculation-quantity">{orderForm.quantity}</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between items-center font-semibold">
                <span>Total:</span>
                <span className="text-primary" data-testid="text-calculation-total">
                  ${totalPrice.toFixed(2)}
                </span>
              </div>
              <div className="text-sm text-gray-600 mt-2">
                Your balance: ${user?.balance || '0.00'}
              </div>
            </div>
            
            <div className="flex space-x-4">
              <Button 
                type="button" 
                variant="outline" 
                className="flex-1"
                onClick={onClose}
                data-testid="button-cancel-order"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1 bg-primary hover:bg-slate-800"
                disabled={orderMutation.isPending}
                data-testid="button-submit-order"
              >
                {orderMutation.isPending ? "Processing..." : "Place Order"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
