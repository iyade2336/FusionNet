import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/layout/navbar";
import AdminSidebar from "@/components/layout/admin-sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Settings, Plus, Edit, Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useEffect } from "react";

export default function AdminServices() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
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
  }, [user, toast]);

  const { data: services, isLoading } = useQuery({
    queryKey: ["/api/services"],
  });

  const createServiceMutation = useMutation({
    mutationFn: async (serviceData: any) => {
      await apiRequest("POST", "/api/admin/services", serviceData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      setIsCreateModalOpen(false);
      toast({
        title: "Success",
        description: "Service created successfully",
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
        description: "Failed to create service",
        variant: "destructive",
      });
    },
  });

  const updateServiceMutation = useMutation({
    mutationFn: async ({ id, ...serviceData }: any) => {
      await apiRequest("PATCH", `/api/admin/services/${id}`, serviceData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      setEditingService(null);
      toast({
        title: "Success",
        description: "Service updated successfully",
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
        description: "Failed to update service",
        variant: "destructive",
      });
    },
  });

  const deleteServiceMutation = useMutation({
    mutationFn: async (serviceId: string) => {
      await apiRequest("DELETE", `/api/admin/services/${serviceId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({
        title: "Success",
        description: "Service deleted successfully",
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
        description: "Failed to delete service",
        variant: "destructive",
      });
    },
  });

  if (!user || user.role !== 'admin') {
    return null;
  }

  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const serviceData = {
      name: formData.get('name'),
      description: formData.get('description'),
      price: formData.get('price'),
      category: formData.get('category'),
      deliveryTime: formData.get('deliveryTime'),
      image: formData.get('image'),
      inputFields: [],
    };
    createServiceMutation.mutate(serviceData);
  };

  const handleUpdateService = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const serviceData = {
      id: editingService.id,
      name: formData.get('name'),
      description: formData.get('description'),
      price: formData.get('price'),
      category: formData.get('category'),
      deliveryTime: formData.get('deliveryTime'),
      image: formData.get('image'),
    };
    updateServiceMutation.mutate(serviceData);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <AdminSidebar />
        <main className="flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-primary mb-2">Services Management</h1>
            <p className="text-gray-600">Create, edit, and manage platform services</p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  All Services
                </CardTitle>
                <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-create-service">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Service
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Create New Service</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreateService} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name">Service Name</Label>
                          <Input id="name" name="name" required data-testid="input-service-name" />
                        </div>
                        <div>
                          <Label htmlFor="category">Category</Label>
                          <Select name="category" required>
                            <SelectTrigger data-testid="select-service-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Gaming">Gaming</SelectItem>
                              <SelectItem value="Streaming">Streaming</SelectItem>
                              <SelectItem value="Software">Software</SelectItem>
                              <SelectItem value="Education">Education</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" name="description" required data-testid="textarea-service-description" />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="price">Price ($)</Label>
                          <Input id="price" name="price" type="number" step="0.01" required data-testid="input-service-price" />
                        </div>
                        <div>
                          <Label htmlFor="deliveryTime">Delivery Time</Label>
                          <Input id="deliveryTime" name="deliveryTime" required data-testid="input-delivery-time" />
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="image">Image URL</Label>
                        <Input id="image" name="image" type="url" data-testid="input-service-image" />
                      </div>
                      
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createServiceMutation.isPending} data-testid="button-submit-service">
                          {createServiceMutation.isPending ? "Creating..." : "Create Service"}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-48 bg-gray-200 rounded-lg"></div>
                    </div>
                  ))}
                </div>
              ) : !services || services.length === 0 ? (
                <div className="text-center py-12">
                  <Settings className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">No services yet</p>
                  <p className="text-gray-400">Create your first service to get started</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {services.map((service: any) => (
                    <Card key={service.id} className="group hover:shadow-md transition-shadow" data-testid={`service-card-${service.id}`}>
                      <CardContent className="p-4">
                        {service.image && (
                          <img 
                            src={service.image} 
                            alt={service.name}
                            className="w-full h-32 object-cover rounded-lg mb-4"
                          />
                        )}
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{service.name}</h3>
                          <Badge variant="secondary">{service.category}</Badge>
                        </div>
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{service.description}</p>
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-xl font-bold text-primary">${service.price}</span>
                          <span className="text-sm text-gray-500">{service.deliveryTime}</span>
                        </div>
                        <div className="flex gap-2">
                          <Dialog open={editingService?.id === service.id} onOpenChange={(open) => {
                            if (!open) setEditingService(null);
                          }}>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="flex-1"
                                onClick={() => setEditingService(service)}
                                data-testid={`button-edit-${service.id}`}
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                Edit
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Edit Service</DialogTitle>
                              </DialogHeader>
                              <form onSubmit={handleUpdateService} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <Label htmlFor="edit-name">Service Name</Label>
                                    <Input 
                                      id="edit-name" 
                                      name="name" 
                                      defaultValue={editingService?.name}
                                      required 
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="edit-category">Category</Label>
                                    <Select name="category" defaultValue={editingService?.category} required>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="Gaming">Gaming</SelectItem>
                                        <SelectItem value="Streaming">Streaming</SelectItem>
                                        <SelectItem value="Software">Software</SelectItem>
                                        <SelectItem value="Education">Education</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>
                                
                                <div>
                                  <Label htmlFor="edit-description">Description</Label>
                                  <Textarea 
                                    id="edit-description" 
                                    name="description" 
                                    defaultValue={editingService?.description}
                                    required 
                                  />
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <Label htmlFor="edit-price">Price ($)</Label>
                                    <Input 
                                      id="edit-price" 
                                      name="price" 
                                      type="number" 
                                      step="0.01" 
                                      defaultValue={editingService?.price}
                                      required 
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="edit-deliveryTime">Delivery Time</Label>
                                    <Input 
                                      id="edit-deliveryTime" 
                                      name="deliveryTime" 
                                      defaultValue={editingService?.deliveryTime}
                                      required 
                                    />
                                  </div>
                                </div>
                                
                                <div>
                                  <Label htmlFor="edit-image">Image URL</Label>
                                  <Input 
                                    id="edit-image" 
                                    name="image" 
                                    type="url" 
                                    defaultValue={editingService?.image}
                                  />
                                </div>
                                
                                <div className="flex justify-end gap-2">
                                  <Button type="button" variant="outline" onClick={() => setEditingService(null)}>
                                    Cancel
                                  </Button>
                                  <Button type="submit" disabled={updateServiceMutation.isPending}>
                                    {updateServiceMutation.isPending ? "Updating..." : "Update Service"}
                                  </Button>
                                </div>
                              </form>
                            </DialogContent>
                          </Dialog>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => deleteServiceMutation.mutate(service.id)}
                            disabled={deleteServiceMutation.isPending}
                            data-testid={`button-delete-${service.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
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
