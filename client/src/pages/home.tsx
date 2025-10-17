import { useQuery, useMutation } from "@tanstack/react-query";
import { PropertyCard } from "@/components/property-card";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Property } from "@shared/schema";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const { toast } = useToast();
  
  const { data: properties, isLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const checkOwnerMutation = useMutation({
    mutationFn: async (propertyId: string) => {
      const res = await apiRequest("POST", `/api/properties/${propertyId}/check-owner`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to check owner",
        variant: "destructive",
      });
    },
  });

  const whatsappMutation = useMutation({
    mutationFn: async (propertyId: string) => {
      const res = await apiRequest("POST", `/api/properties/${propertyId}/whatsapp`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
    },
  });

  const handleCheckOwner = (propertyId: string) => {
    checkOwnerMutation.mutate(propertyId);
  };

  const handleWhatsAppClick = (propertyId: string, phone: string) => {
    whatsappMutation.mutate(propertyId);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading properties...</p>
        </div>
      </div>
    );
  }

  if (!properties || properties.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold mb-2">No Properties Available</h2>
          <p className="text-muted-foreground">
            Check back soon for new listings or upload properties to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="relative bg-gradient-to-r from-primary/10 via-primary/5 to-background py-16 md:py-24 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-hero-title">
              Find Your Perfect Home in Malta
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground">
              Discover premium long-let properties across Malta's most sought-after locations
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-2">Available Properties</h2>
          <p className="text-muted-foreground">
            {properties.length} {properties.length === 1 ? "property" : "properties"} available
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="div-properties-grid">
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onCheckOwner={handleCheckOwner}
              onWhatsAppClick={handleWhatsAppClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
