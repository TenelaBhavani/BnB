import { useState, useRef } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ChevronRight, X, Upload, Camera } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { PropertyFormData } from "../PropertyListingWizard";
import { validateImageFile } from "@/services/uploadImages";

const step2Schema = z.object({
  tagline: z.string().min(3, "Tagline must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  longDescription: z.string().min(20, "Long description must be at least 20 characters"),
});

type Step2FormData = z.infer<typeof step2Schema>;

interface ImageWithPreview {
  file?: File;
  url: string;
  isFile: boolean;
}

interface Step2Props {
  data: PropertyFormData;
  onNext: (args: { isValid: boolean; data: Partial<PropertyFormData> }) => void;
  onBack?: () => void;
}

const Step2PhotosDescription = ({ data, onNext, onBack }: Step2Props) => {
  const [images, setImages] = useState<ImageWithPreview[]>(
    data.images.map((url) => ({ url, isFile: false }))
  );
  const [imageInputValue, setImageInputValue] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<Step2FormData>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      tagline: data.tagline,
      description: data.description,
      longDescription: data.longDescription,
    },
  });

  const onSubmit = (formData: Step2FormData) => {
    if (images.length === 0) {
      setErrorMessage("Please add at least one image");
      return;
    }

    onNext({
      isValid: true,
      data: {
        ...formData,
        images: images.map((img) => img.url),
        imageFiles: images.filter((img) => img.file).map((img) => img.file!),
      },
    });
  };

  const handleAddImageFromURL = () => {
    if (!imageInputValue.trim()) return;

    if (images.length >= 10) {
      setErrorMessage("Maximum 10 images allowed");
      return;
    }

    setImages([...images, { url: imageInputValue.trim(), isFile: false }]);
    setImageInputValue("");
    setErrorMessage("");
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.currentTarget.files;
    if (!files) return;

    setErrorMessage("");
    const filesToAdd: ImageWithPreview[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Validate file
      const error = validateImageFile(file);
      if (error) {
        setErrorMessage(error);
        continue;
      }

      // Check total limit
      if (images.length + filesToAdd.length >= 10) {
        setErrorMessage("Maximum 10 images allowed");
        break;
      }

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setImages((prev) => [
          ...prev,
          {
            file,
            url: e.target?.result as string,
            isFile: true,
          },
        ]);
      };
      reader.readAsDataURL(file);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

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
            <h2 className="font-heading text-2xl text-primary mb-2">
              Make it stand out
            </h2>
            <p className="text-primary/60 font-body text-sm">
              Add 5 or more photos plus a title and description – we'll help you out.
            </p>
          </div>

          {/* Photos Section */}
          <div className="space-y-4">
            <div>
              <FormLabel>Property Photos</FormLabel>
              <p className="text-sm text-primary/60 mb-4">
                Add photos (2 recommended to start). You can add up to 10 total.
              </p>
            </div>

            {/* File Upload and URL Input */}
            <div className="space-y-3">
              {/* File Upload Button */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="w-full flex items-center justify-center gap-2 border-primary/20 hover:border-gold hover:bg-gold/5"
                >
                  <Upload size={18} />
                  Upload Photos from Device
                </Button>
              </div>

              {/* URL Input */}
              <div className="flex gap-2">
                <Input
                  placeholder="Or paste image URL (e.g., https://images.unsplash.com/...)"
                  value={imageInputValue}
                  onChange={(e) => setImageInputValue(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddImageFromURL();
                    }
                  }}
                  className="border-primary/20 focus:border-gold flex-1"
                />
                <Button
                  type="button"
                  onClick={handleAddImageFromURL}
                  disabled={!imageInputValue.trim() || images.length >= 10}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Upload size={18} />
                  Add
                </Button>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <p className="text-sm text-red-500">{errorMessage}</p>
              )}

              {/* Image Counter and Recommendation */}
              <div className="flex justify-between items-center">
                <p className="text-xs text-primary/50">
                  {images.length}/10 images added
                </p>
                {images.length < 2 && (
                  <p className="text-xs text-gold font-medium">
                    2 photos recommended
                  </p>
                )}
              </div>
            </div>

            {/* Images Grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((image, index) => (
                  <div key={index} className="relative group">
                    <div className="aspect-square bg-primary/10 rounded-lg overflow-hidden">
                      <img
                        src={image.url}
                        alt={`Property ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://via.placeholder.com/200?text=Invalid+URL";
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={16} />
                    </button>
                    {index === 0 && (
                      <div className="absolute bottom-2 left-2 bg-gold/90 text-primary text-xs px-2 py-1 rounded">
                        Cover
                      </div>
                    )}
                    {image.isFile && (
                      <div className="absolute top-2 left-2 bg-primary/90 text-gold text-xs px-2 py-1 rounded">
                        Uploaded
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Text Content */}
          <FormField
            control={form.control}
            name="tagline"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tagline</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g., Where History Meets Luxury"
                    {...field}
                    className="border-primary/20 focus:border-gold"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Short Description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Brief description of your property (50-200 characters)"
                    {...field}
                    className="border-primary/20 focus:border-gold resize-none h-24"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="longDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Detailed Description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Tell guests what makes your property special, its history, unique features, etc."
                    {...field}
                    className="border-primary/20 focus:border-gold resize-none h-32"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-between pt-6">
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
              type="submit"
              className="bg-gold hover:bg-gold/90 text-primary flex items-center gap-2 ml-auto"
            >
              Next <ChevronRight size={20} />
            </Button>
          </div>
          </form>
        </Form>
      </motion.div>

      {/* Right Column - Gallery Preview (Desktop Only) */}
      <motion.div
        className="hidden lg:flex flex-col gap-6"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="sticky top-32 h-fit">
          <img
            src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80"
            alt="Property gallery showcase"
            className="w-full h-96 object-cover rounded-lg shadow-lg"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80";
            }}
          />
        </div>

        {/* Photo Tips Box */}
        <Card className="border-gold/30 bg-gold/5">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <Camera className="w-5 h-5 text-gold flex-shrink-0 mt-1" />
              <div>
                <p className="font-heading text-sm text-primary mb-2">Photo Tips</p>
                <ul className="text-xs text-primary/70 space-y-1">
                  <li>• Use bright, well-lit photos</li>
                  <li>• Show the entire property layout</li>
                  <li>• Highlight unique features</li>
                  <li>• Include outdoor spaces</li>
                  <li>• First photo is critical</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default Step2PhotosDescription;
