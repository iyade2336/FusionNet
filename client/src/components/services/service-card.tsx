import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";
import type { Service } from "@shared/schema";

interface ServiceCardProps {
  service: Service;
  onOrder: (service: Service) => void;
}

export default function ServiceCard({ service, onOrder }: ServiceCardProps) {
  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'gaming':
        return 'bg-green-100 text-green-800';
      case 'streaming':
        return 'bg-red-100 text-red-800';
      case 'software':
        return 'bg-blue-100 text-blue-800';
      case 'education':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100" data-testid={`service-card-${service.id}`}>
      {service.image && (
        <img 
          src={service.image} 
          alt={service.name}
          className="w-full h-40 object-cover rounded-t-xl"
        />
      )}
      
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-gray-900" data-testid="text-service-name">
            {service.name}
          </h3>
          <Badge 
            className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(service.category)}`}
            data-testid="badge-service-category"
          >
            {service.category}
          </Badge>
        </div>
        
        <p className="text-gray-600 text-sm mb-4 line-clamp-2" data-testid="text-service-description">
          {service.description}
        </p>
        
        <div className="flex items-center justify-between mb-4">
          <span className="text-2xl font-bold text-primary" data-testid="text-service-price">
            ${service.price}
          </span>
          <div className="flex items-center text-sm text-gray-500">
            <Clock className="w-4 h-4 mr-1" />
            <span data-testid="text-delivery-time">{service.deliveryTime}</span>
          </div>
        </div>
        
        <Button 
          className="w-full bg-secondary text-white py-2 rounded-lg hover:bg-sky-600 transition-colors font-medium"
          onClick={() => onOrder(service)}
          data-testid={`button-order-${service.id}`}
        >
          Order Now
        </Button>
      </CardContent>
    </Card>
  );
}
