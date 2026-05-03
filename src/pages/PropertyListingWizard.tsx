import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Step1PropertyDetails from "./wizard/Step1PropertyDetails";
import Step2Amenities from "./wizard/Step2Amenities";
import Step3PropertyHighlights from "./wizard/Step3PropertyHighlights";
import Step2PhotosDescription from "./wizard/Step2PhotosDescription";
import Step3PricingPublish from "./wizard/Step3PricingPublish";
import { uploadPropertyImages } from "@/services/uploadImages";

export interface PropertyFormData {
  // Step 1
  name: string;
  propertyType: string;
  bookingType: "entire" | "room";
  location: string;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  amenities: string[];

  // Step 2 - Amenities
  amenityItems: string[];

  // Step 3 - Photos
  tagline: string;
  description: string;
  longDescription: string;
  images: string[];
  imageFiles?: File[];

  // Step 4
  basePrice: number;
  highlights: string[];
}

const PropertyListingWizard = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<PropertyFormData>({
    name: "",
    propertyType: "heritage",
    bookingType: "entire",
    location: "",
    bedrooms: 1,
    bathrooms: 1,
    maxGuests: 1,
    amenities: [],
    amenityItems: [],
    tagline: "",
    description: "",
    longDescription: "",
    images: [],
    basePrice: 0,
    highlights: [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = async ({
    isValid,
    data,
  }: {
    isValid: boolean;
    data: Partial<PropertyFormData>;
  }) => {
    if (!isValid) return;

    const updatedFormData = {
      ...formData,
      ...data,
    };

    // Handle image file upload when leaving the photos step (step 4)
    if (currentStep === 4 && data.imageFiles && data.imageFiles.length > 0) {
      try {
        setIsSubmitting(true);
        // For new properties, we'll upload after creation
        // Store the files in the form data for now
        updatedFormData.imageFiles = data.imageFiles;
      } catch (error) {
        console.error("Error preparing image upload:", error);
      } finally {
        setIsSubmitting(false);
      }
    }

    setFormData(updatedFormData);

    if (currentStep < 5) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async (publishData: Partial<PropertyFormData>) => {
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem("authToken");

      const finalData = {
        ...formData,
        ...publishData,
      };

      // Create property first
      const response = await fetch("http://localhost:3001/api/properties/host/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: finalData.name,
          propertyType: finalData.propertyType,
          bookingType: finalData.bookingType,
          location: finalData.location,
          bedrooms: finalData.bedrooms,
          bathrooms: finalData.bathrooms,
          maxGuests: finalData.maxGuests,
          tagline: finalData.tagline,
          description: finalData.description,
          longDescription: finalData.longDescription,
          images: finalData.images,
          amenities: finalData.amenityItems, // Use amenityItems for the API
          basePrice: finalData.basePrice,
          highlights: finalData.highlights,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create property");
      }

      const result = await response.json();
      const propertyId = result.data._id;

      // Upload image files if any
      if (finalData.imageFiles && finalData.imageFiles.length > 0) {
        try {
          const uploadedUrls = await uploadPropertyImages(propertyId, finalData.imageFiles);
          // Add uploaded URLs to final images
          const allImages = [...finalData.images, ...uploadedUrls];
          
          // Update property with uploaded images
          await fetch(
            `http://localhost:3001/api/properties/host/${propertyId}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                images: allImages,
              }),
            }
          );
        } catch (uploadError) {
          console.warn("Image upload warning:", uploadError);
          // Continue with publish even if image upload fails
        }
      }

      // Now publish the property
      const publishResponse = await fetch(
        `http://localhost:3001/api/properties/host/${propertyId}/publish`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!publishResponse.ok) {
        throw new Error("Failed to publish property");
      }

      // Success - redirect to dashboard
      navigate("/host/listings");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create property";
      setErrors({ submit: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { number: 1, title: "Property Details", description: "Basic information" },
    { number: 2, title: "Amenities", description: "What you offer" },
    { number: 3, title: "Highlights", description: "Describe your place" },
    { number: 4, title: "Photos & Description", description: "Make it stand out" },
    { number: 5, title: "Pricing & Publish", description: "Finish up" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-primary/5">
      <Navbar />

      <div className="pt-32 pb-20 px-4 md:px-8">
        <div className="container mx-auto">
          {/* Header */}
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-heading text-4xl md:text-5xl text-primary mb-2">
              List Your Property
            </h1>
            <p className="text-gold font-body text-sm uppercase tracking-wider">
              Step {currentStep} of 5
            </p>
          </motion.div>

          {/* Progress Indicator */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-4">
              {steps.map((step, index) => (
                <div key={step.number} className="flex items-center flex-1">
                  <motion.div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-heading text-lg font-bold transition-all duration-300 ${
                      currentStep >= step.number
                        ? "bg-gold text-primary"
                        : "bg-primary/10 text-primary/40"
                    }`}
                    animate={{
                      scale: currentStep === step.number ? 1.1 : 1,
                    }}
                  >
                    {step.number}
                  </motion.div>

                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-2 rounded-full transition-all duration-300 ${
                        currentStep > step.number
                          ? "bg-gold"
                          : "bg-primary/10"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {steps.map((step) => (
                <div key={step.number} className="text-center">
                  <p
                    className={`font-heading text-sm ${
                      currentStep >= step.number
                        ? "text-primary"
                        : "text-primary/40"
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-primary/50 text-xs mt-1">{step.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Form Content */}
          <Card className="border-primary/10 max-w-4xl mx-auto">
            <CardContent className="pt-8">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {currentStep === 1 && (
                  <Step1PropertyDetails
                    data={formData}
                    onNext={handleNext}
                    onBack={handleBack}
                  />
                )}
                {currentStep === 2 && (
                  <Step2Amenities
                    data={formData}
                    onNext={handleNext}
                    onBack={handleBack}
                  />
                )}
                {currentStep === 3 && (
                  <Step3PropertyHighlights
                    data={formData}
                    onNext={handleNext}
                    onBack={handleBack}
                  />
                )}
                {currentStep === 4 && (
                  <Step2PhotosDescription
                    data={formData}
                    onNext={handleNext}
                    onBack={handleBack}
                  />
                )}
                {currentStep === 5 && (
                  <Step3PricingPublish
                    data={formData}
                    onSubmit={handleSubmit}
                    isSubmitting={isSubmitting}
                    onBack={handleBack}
                  />
                )}
              </motion.div>

              {/* Error Message */}
              {errors.submit && (
                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {errors.submit}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8 pt-8 border-t border-primary/10">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 1 || isSubmitting}
                  className="flex items-center gap-2"
                >
                  <ChevronLeft size={20} />
                  Back
                </Button>

                <Button
                  variant="ghost"
                  onClick={() => navigate("/host/get-started")}
                  disabled={isSubmitting}
                  className="text-primary/60"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default PropertyListingWizard;
