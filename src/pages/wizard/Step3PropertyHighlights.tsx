import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import { PropertyFormData } from "../PropertyListingWizard";
import { HIGHLIGHTS } from "@/data/highlights";

interface HighlightsStepProps {
  data: PropertyFormData;
  onNext: (args: { isValid: boolean; data: Partial<PropertyFormData> }) => void;
  onBack?: () => void;
}

const HighlightsStep = ({ data, onNext, onBack }: HighlightsStepProps) => {
  const [selectedHighlights, setSelectedHighlights] = useState<string[]>(
    data.highlights || []
  );

  const toggleHighlight = (label: string) => {
    setSelectedHighlights((prev) => {
      if (prev.includes(label)) {
        // Deselect if already selected
        return prev.filter((h) => h !== label);
      } else {
        // Only add if we haven't reached the limit of 2
        if (prev.length < 2) {
          return [...prev, label];
        }
        return prev;
      }
    });
  };

  const handleNext = () => {
    if (selectedHighlights.length === 0) {
      alert("Please select at least one highlight");
      return;
    }

    onNext({
      isValid: true,
      data: {
        highlights: selectedHighlights,
      },
    });
  };

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h2 className="font-heading text-2xl text-primary mb-2">
            Describe your flat/apartment
          </h2>
          <p className="text-primary/60 font-body text-sm">
            Choose up to 2 highlights. We'll use these to get your description started.
          </p>
        </div>

        <div className="mb-8">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {HIGHLIGHTS.map((highlight) => {
              const IconComponent = highlight.icon;
              const isSelected = selectedHighlights.includes(highlight.label);
              const isDisabled = !isSelected && selectedHighlights.length >= 2;

              return (
                <motion.button
                  key={highlight.label}
                  whileHover={!isDisabled ? { scale: 1.05 } : {}}
                  whileTap={!isDisabled ? { scale: 0.95 } : {}}
                  onClick={() => !isDisabled && toggleHighlight(highlight.label)}
                  disabled={isDisabled}
                  className={`flex flex-col items-center gap-3 p-6 rounded-lg border-2 transition-all ${
                    isSelected
                      ? "border-gold bg-gold/10"
                      : isDisabled
                        ? "border-primary/10 bg-primary/5 opacity-50 cursor-not-allowed"
                        : "border-primary/20 bg-primary/5 hover:border-primary/40 hover:bg-primary/10 cursor-pointer"
                  }`}
                >
                  <IconComponent
                    size={32}
                    className={`${
                      isSelected ? "text-gold" : isDisabled ? "text-primary/30" : "text-primary/60"
                    }`}
                  />
                  <span className="text-sm text-center font-medium text-primary">
                    {highlight.label}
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

          {/* Selection counter */}
          <div className="mt-6 text-center text-sm text-primary/60">
            Selected: {selectedHighlights.length} / 2
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8 pt-6 border-t border-primary/10">
          <Button
            variant="outline"
            onClick={onBack}
            className="rounded-full px-8"
          >
            Back
          </Button>

          <Button
            onClick={handleNext}
            disabled={selectedHighlights.length === 0}
            className="bg-gold hover:bg-gold/90 text-primary rounded-full px-8 flex items-center gap-2"
          >
            Next
            <ChevronRight size={20} />
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default HighlightsStep;
