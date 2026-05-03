import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CheckCircle2, Loader2, DollarSign, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { PropertyFormData } from "../PropertyListingWizard";

const step3Schema = z.object({
  basePrice: z.number().min(100, "Price must be at least 100"),
});

type Step3FormData = z.infer<typeof step3Schema>;

interface Step3Props {
  data: PropertyFormData;
  onSubmit: (data: Partial<PropertyFormData>) => void;
  isSubmitting: boolean;
  onBack?: () => void;
}

const Step3PricingPublish = ({ data, onSubmit, isSubmitting }: Step3Props) => {
  const [agreeTerms, setAgreeTerms] = useState(false);

  const form = useForm<Step3FormData>({
    resolver: zodResolver(step3Schema),
    defaultValues: {
      basePrice: data.basePrice,
    },
  });

  const handleSubmit = (formData: Step3FormData) => {
    if (!agreeTerms) {
      alert("Please agree to the terms and conditions");
      return;
    }

    onSubmit(formData);
  };

  const summaryItems = [
    { label: "Property Name", value: data.name },
    { label: "Location", value: data.location },
    { label: "Property Type", value: data.propertyType },
    { label: "Bedrooms", value: data.bedrooms },
    { label: "Bathrooms", value: data.bathrooms },
    { label: "Max Guests", value: data.maxGuests },
    { label: "Photos", value: `${data.images.length} images` },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="mb-8">
          <h2 className="font-heading text-2xl text-primary mb-2">
            Finish up and publish
          </h2>
          <p className="text-primary/60 font-body text-sm">
            Choose a starting price, verify a few details, then publish your listing.
          </p>
        </div>

        {/* Hero Image */}
        <div className="mb-8 rounded-lg overflow-hidden shadow-md h-48 md:h-56 max-w-sm mx-auto">
          <img
            src="https://images.unsplash.com/photo-1554531173-07a300e3e4c0?w=600&q=80"
            alt="Publish your property"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80";
            }}
          />
        </div>

        {/* Form Content */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Summary Section */}
          <div className="bg-primary/5 rounded-lg p-6 border border-primary/10">
            <h3 className="font-heading text-lg text-primary mb-4">Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {summaryItems.map((item, index) => (
                <div key={index} className="flex justify-between">
                  <p className="text-primary/60 font-body">{item.label}</p>
                  <p className="font-heading text-primary">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing Section */}
          <FormField
            control={form.control}
            name="basePrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nightly Price</FormLabel>
                <div className="flex items-center gap-2">
                  <span className="text-xl text-gold">₹</span>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Enter base price per night"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))}
                      className="border-primary/20 focus:border-gold text-xl"
                    />
                  </FormControl>
                  <span className="text-primary/60">/night</span>
                </div>
                <FormMessage />
                <p className="text-sm text-primary/50 mt-2">
                  This is your starting price. You can adjust it anytime in your dashboard.
                </p>
              </FormItem>
            )}
          />

          {/* What's Included */}
          <div className="bg-gold/5 rounded-lg p-6 border border-gold/20">
            <h3 className="font-heading text-lg text-primary mb-4">
              What's included when you publish
            </h3>
            <div className="space-y-3">
              {[
                "Your property listed 24/7",
                "Secure booking and payment system",
                "24/7 guest support",
                "Calendar management tools",
                "Reservation notifications",
                "Guest reviews and ratings",
              ].map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle2 size={20} className="text-gold mt-0.5 flex-shrink-0" />
                  <p className="font-body text-primary">{feature}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Terms Agreement */}
          <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg">
            <input
              type="checkbox"
              id="agree-terms"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-1 rounded border-primary/30 text-gold"
            />
            <label htmlFor="agree-terms" className="text-sm font-body text-primary">
              I agree to the Terms & Conditions and confirm that the information provided
              is accurate and truthful.
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={isSubmitting || !agreeTerms}
              className="flex-1 bg-gold hover:bg-gold/90 text-primary font-heading text-lg py-3"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={20} className="animate-spin mr-2" />
                  Publishing...
                </>
              ) : (
                "Publish Your Listing"
              )}
            </Button>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-body text-blue-900">
              🎉 <strong>Congratulations!</strong> Once you publish, your property will be live
              and available for bookings. You'll receive all guest inquiries directly.
            </p>
          </div>
          </form>
        </Form>
      </motion.div>
    </div>
  );
};

export default Step3PricingPublish;
