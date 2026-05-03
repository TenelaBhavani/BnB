import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { motion } from "framer-motion";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight, Lightbulb, MapPin } from "lucide-react";
import { PropertyFormData } from "../PropertyListingWizard";

const step1Schema = z.object({
  name: z.string().min(3, "Property name must be at least 3 characters"),
  propertyType: z.string().min(1, "Property type is required"),
  bookingType: z.enum(["entire", "room"]),
  location: z.string().min(3, "Location is required"),
  bedrooms: z.number().min(1, "At least 1 bedroom is required"),
  bathrooms: z.number().min(1, "At least 1 bathroom is required"),
  maxGuests: z.number().min(1, "At least 1 guest capacity is required"),
});

type Step1FormData = z.infer<typeof step1Schema>;

interface Step1Props {
  data: PropertyFormData;
  onNext: (args: { isValid: boolean; data: Partial<PropertyFormData> }) => void;
  onBack?: () => void;
}

const Step1PropertyDetails = ({ data, onNext }: Step1Props) => {
  const [locationSuggestions, setLocationSuggestions] = useState<any[]>([]);
  const [mapUrl, setMapUrl] = useState("");
  const [selectedLocation, setSelectedLocation] = useState({ lat: 0, lon: 0 });

  const form = useForm<Step1FormData>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      name: data.name || "",
      propertyType: data.propertyType || "heritage",
      bookingType: data.bookingType || "entire",
      location: data.location || "",
      bedrooms: data.bedrooms || 1,
      bathrooms: data.bathrooms || 1,
      maxGuests: data.maxGuests || 1,
    },
  });

  const onSubmit = (formData: Step1FormData) => {
    onNext({ isValid: true, data: formData });
  };

  // Search for location using OpenStreetMap Nominatim API (free, no key required)
  const searchLocation = async (query: string) => {
    if (query.length < 2) {
      setLocationSuggestions([]);
      return;
    }

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
      );
      const data = await response.json();
      setLocationSuggestions(data.slice(0, 5)); // Show top 5 results
    } catch (error) {
      console.error("Error searching location:", error);
      setLocationSuggestions([]);
    }
  };

  // Handle location selection from suggestions
  const handleLocationSelect = (location: any) => {
    const displayName = location.display_name;
    form.setValue("location", displayName);
    setSelectedLocation({ lat: parseFloat(location.lat), lon: parseFloat(location.lon) });
    setLocationSuggestions([]);
    
    // Generate map URL showing the location
    const mapImageUrl = `https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=600&height=400&center=lonlat:${location.lon},${location.lat}&zoom=13&marker=lonlat:${location.lon},${location.lat};color:%23ff0000`;
    setMapUrl(mapImageUrl);
  };

  const propertyTypes = [
    { value: "heritage", label: "Heritage Property" },
    { value: "mansion", label: "Mansion" },
    { value: "villa", label: "Villa" },
    { value: "palace", label: "Palace" },
    { value: "bungalow", label: "Bungalow" },
    { value: "apartment", label: "Apartment" },
    { value: "cottage", label: "Cottage" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
      {/* Left Column - Form */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <h2 className="font-heading text-3xl text-primary mb-4">
                Tell us about your place
              </h2>
              <p className="text-primary/60 font-body text-base leading-relaxed">
                In this step, we'll ask you which type of property you have and if guests will 
                book the entire place or just a room. Then let us know the location and how many 
                guests can stay.
              </p>
            </div>

            {/* Property Type */}
            <FormField
              control={form.control}
              name="propertyType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">What type of property do you have?</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="border-primary/20 focus:border-gold h-12">
                        <SelectValue placeholder="Select property type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {propertyTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Booking Type */}
            <FormField
              control={form.control}
              name="bookingType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">What are guests booking?</FormLabel>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      {
                        value: "entire",
                        label: "Entire Place",
                        description: "Guests rent the whole property",
                      },
                      {
                        value: "room",
                        label: "Just a Room",
                        description: "Guests rent a single room",
                      },
                    ].map((option) => (
                      <Card
                        key={option.value}
                        className={`cursor-pointer transition-all border-2 ${
                          field.value === option.value
                            ? "border-gold bg-gold/5"
                            : "border-primary/10 hover:border-gold/30"
                        }`}
                        onClick={() => field.onChange(option.value)}
                      >
                        <CardContent className="pt-6">
                          <p className="font-heading text-base mb-2">{option.label}</p>
                          <p className="text-sm text-primary/60">{option.description}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Location with Map Search */}
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold flex items-center gap-2">
                    <MapPin size={20} className="text-gold" />
                    Where's your place located?
                  </FormLabel>
                  <p className="text-sm text-primary/60 mb-3">
                    We only share your address after guests book. Until then, they'll see an approximate location.
                  </p>
                  <FormControl>
                    <div className="space-y-3">
                      <Input
                        placeholder="Search: City, Country or Address..."
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          searchLocation(e.target.value);
                        }}
                        className="border-primary/20 focus:border-gold h-12 text-base"
                      />

                      {/* Location Suggestions Dropdown */}
                      {locationSuggestions.length > 0 && (
                        <div className="border border-primary/20 rounded-lg max-h-48 overflow-y-auto bg-white z-10">
                          {locationSuggestions.map((suggestion, index) => (
                            <button
                              key={index}
                              type="button"
                              onClick={() => handleLocationSelect(suggestion)}
                              className="w-full text-left px-4 py-3 hover:bg-gold/10 border-b border-primary/10 last:border-b-0 transition-colors"
                            >
                              <p className="font-semibold text-primary text-sm">
                                {suggestion.display_name.split(",")[0]}
                              </p>
                              <p className="text-xs text-primary/60">
                                {suggestion.display_name.split(",").slice(1).join(",").trim()}
                              </p>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Location Map Preview */}
                      {mapUrl && (
                        <div className="mt-4 border border-primary/20 rounded-lg overflow-hidden">
                          <img 
                            src={mapUrl} 
                            alt="Location preview"
                            className="w-full h-48 object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = "none";
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Guest Capacity */}
            <FormField
              control={form.control}
              name="maxGuests"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">How many guests can stay?</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                      className="border-primary/20 focus:border-gold h-12 text-base"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Bedrooms and Bathrooms (Additional Details) */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="bedrooms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm">Bedrooms</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                        className="border-primary/20 focus:border-gold h-10"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bathrooms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm">Bathrooms</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                        className="border-primary/20 focus:border-gold h-10"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Property Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">Property Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., The Heritage Manor"
                      {...field}
                      className="border-primary/20 focus:border-gold h-12 text-base"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Next Button */}
            <div className="flex justify-end pt-8 border-t border-primary/10">
              <Button
                type="submit"
                className="bg-gold hover:bg-gold/90 text-primary flex items-center gap-2 px-8 py-6 text-base font-semibold rounded-lg"
              >
                Next <ChevronRight size={20} />
              </Button>
            </div>
          </form>
        </Form>
      </motion.div>

      {/* Right Column - Image and Pro Tip (Desktop Only) */}
      <motion.div
        className="hidden lg:flex flex-col gap-6"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="sticky top-32 h-fit">
          <img
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80"
            alt="Beautiful heritage property"
            className="w-full h-96 object-cover rounded-lg shadow-lg"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80";
            }}
          />
        </div>

        {/* Pro Tip Box */}
        <Card className="border-gold/30 bg-gold/5">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <Lightbulb className="w-5 h-5 text-gold flex-shrink-0 mt-1" />
              <div>
                <p className="font-heading text-sm text-primary mb-1">Pro Tip</p>
                <p className="text-xs text-primary/70">
                  Take time to accurately describe your property. Photos and details help guests make
                  confident booking decisions, leading to better reviews and more bookings.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default Step1PropertyDetails;
