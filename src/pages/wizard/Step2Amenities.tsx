import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { PropertyFormData } from "../PropertyListingWizard";
import {
  AMENITIES,
  AMENITY_CATEGORIES,
  getAmenitiesByCategory,
} from "@/data/amenities";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";

interface AmenitiesStepProps {
  data: PropertyFormData;
  onNext: (args: { isValid: boolean; data: Partial<PropertyFormData> }) => void;
  onBack?: () => void;
}

const AmenitiesStep = ({ data, onNext, onBack }: AmenitiesStepProps) => {
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    data.amenityItems || []
  );
  const [expandedCategories, setExpandedCategories] = useState<{
    [key: string]: boolean;
  }>({
    "guest-favorites": true,
    standout: false,
    safety: false,
  });

  const toggleAmenity = (label: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(label)
        ? prev.filter((a) => a !== label)
        : [...prev, label]
    );
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const handleNext = () => {
    if (selectedAmenities.length === 0) {
      alert("Please select at least one amenity");
      return;
    }

    onNext({
      isValid: true,
      data: {
        amenityItems: selectedAmenities,
      },
    });
  };

  const categories = ["guest-favorites", "standout", "safety"] as const;

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h2 className="font-heading text-2xl text-primary mb-2">
            Tell guests what your place has to offer
          </h2>
          <p className="text-primary/60 font-body text-sm">
            You can add more amenities after you publish your listing.
          </p>
        </div>

        <div className="space-y-6">
          {categories.map((category) => {
            const amenitiesInCategory = getAmenitiesByCategory(category);
            const isExpanded = expandedCategories[category];

            return (
              <Collapsible
                key={category}
                open={isExpanded}
                onOpenChange={() => toggleCategory(category)}
                className="border border-primary/20 rounded-lg"
              >
                <CollapsibleTrigger className="w-full px-6 py-4 flex items-center justify-between hover:bg-primary/5 transition-colors">
                  <div>
                    <h3 className="font-semibold text-primary text-left">
                      {AMENITY_CATEGORIES[category as keyof typeof AMENITY_CATEGORIES]}
                    </h3>
                  </div>
                  <ChevronDown
                    size={20}
                    className={`text-primary/60 transition-transform ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </CollapsibleTrigger>

                <CollapsibleContent className="border-t border-primary/10">
                  <div className="px-6 py-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {amenitiesInCategory.map((amenity) => {
                      const IconComponent = amenity.icon;
                      const isSelected = selectedAmenities.includes(
                        amenity.label
                      );

                      return (
                        <motion.button
                          key={amenity.label}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => toggleAmenity(amenity.label)}
                          className={`flex flex-col items-center gap-3 p-4 rounded-lg border-2 transition-all ${
                            isSelected
                              ? "border-gold bg-gold/10"
                              : "border-primary/20 bg-primary/5 hover:border-primary/40"
                          }`}
                        >
                          <IconComponent
                            size={24}
                            className={`${
                              isSelected ? "text-gold" : "text-primary/60"
                            }`}
                          />
                          <span className="text-xs text-center font-medium text-primary line-clamp-2">
                            {amenity.label}
                          </span>
                          {isSelected && (
                            <div className="absolute top-2 right-2">
                              <div className="w-5 h-5 bg-gold rounded-full flex items-center justify-center">
                                <svg
                                  className="w-3 h-3 text-primary"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={3}
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                              </div>
                            </div>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <div className="text-sm text-primary/60">
            <span className="font-semibold text-gold">
              {selectedAmenities.length}
            </span>{" "}
            amenities selected
          </div>

          <div className="flex gap-4">
            {onBack && (
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                className="border-primary/20 text-primary hover:bg-primary/5"
              >
                Back
              </Button>
            )}
            <Button
              onClick={handleNext}
              className="bg-gold hover:bg-gold/90 text-primary flex items-center gap-2"
              disabled={selectedAmenities.length === 0}
            >
              Next <ChevronRight size={20} />
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AmenitiesStep;
