'use client';

import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Plus, X, CheckCircle2, UserPlus } from "lucide-react";
import { motion } from "framer-motion";
import { db } from "@/lib/db";
import { useUser } from "@/lib/UserContext";
import VerificationGate from "@/components/VerificationGate";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
  relationshipGoal: z.string().min(1, "Please select a relationship goal"),
  pitchFriend: z.string().optional(),
  pitchNote: z.string().optional(),
  interests: z.array(z.string()).optional(),
});

const interestOptions = [
  "Hiking", "Yoga", "Cooking", "Travel", "Music", "Movies", "Reading", "Gaming",
  "Photography", "Art", "Fitness", "Meditation", "Surfing", "Skiing", "Dancing",
  "Wine", "Coffee", "Volunteering", "Sports", "Gardening"
];

const friends = [
  { id: "f1", name: "Jessica", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop" },
  { id: "f2", name: "Michael", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop" },
  { id: "f3", name: "Sam", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop" },
];

export default function Profile() {
  const { toast } = useToast();
  const { userId } = useUser();
  const [photos, setPhotos] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = db.useQuery({
    users: {},
  });

  const user = data?.users?.find((u: any) => u.id === userId);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      bio: "",
      relationshipGoal: "long_term",
      pitchFriend: "",
      pitchNote: "",
      interests: [],
    },
  });

  // Debug: Log form errors
  const formErrors = form.formState.errors;
  useEffect(() => {
    if (Object.keys(formErrors).length > 0) {
      console.log("🔴 Form validation errors:", formErrors);
    }
  }, [formErrors]);

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name || "",
        bio: user.bio || "",
        relationshipGoal: user.relationshipGoal || "long_term",
        pitchFriend: "",
        pitchNote: "",
        interests: user.interests ? (typeof user.interests === 'string' ? JSON.parse(user.interests) : user.interests) : [],
      });
      setPhotos(user.photos ? (typeof user.photos === 'string' ? JSON.parse(user.photos) : user.photos) : []);
    }
  }, [user, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("🔵 onSubmit called", { userId, user: !!user, values, isLoading });
    
    if (!userId) {
      toast({
        title: "Error",
        description: "User ID not found. Please try logging in again.",
        variant: "destructive",
      });
      return;
    }
    
    if (isLoading) {
      toast({
        title: "Loading",
        description: "Please wait while your data loads...",
      });
      return;
    }
    
    try {
      // If user doesn't exist, create them. Otherwise, update them.
      if (!user) {
        // Create new user
        console.log("🔵 Creating new user:", userId);
        db.transact(
          db.tx.users[userId].update({
            name: values.name,
            email: "",
            bio: values.bio || "",
            relationshipGoal: values.relationshipGoal,
            photos: JSON.stringify(photos),
            interests: JSON.stringify(values.interests || []),
            invitedBy: "",
            inviteCode: "",
            isVerified: false,
            emailVerified: false,
            photoVerified: false,
            verificationCode: "",
            verificationAttempts: 0,
            verificationCodeExpiresAt: 0,
            createdAt: Date.now(),
          })
        );
      } else {
        // Update existing user - preserve all existing fields
        console.log("🔵 Updating existing user:", userId);
        db.transact(
          db.tx.users[userId].update({
            name: values.name,
            bio: values.bio || "",
            relationshipGoal: values.relationshipGoal,
            photos: JSON.stringify(photos),
            interests: JSON.stringify(values.interests || []),
            // Preserve existing fields
            email: user.email || "",
            invitedBy: user.invitedBy || "",
            inviteCode: user.inviteCode || "",
            isVerified: user.isVerified ?? false,
            emailVerified: user.emailVerified ?? false,
            photoVerified: user.photoVerified ?? false,
            verificationCode: user.verificationCode || "",
            verificationAttempts: user.verificationAttempts ?? 0,
            verificationCodeExpiresAt: user.verificationCodeExpiresAt ?? 0,
            createdAt: user.createdAt ?? Date.now(),
          })
        );
      }
      
      toast({
        title: "Profile Saved",
        description: "Your changes have been saved successfully.",
      });
    } catch (error) {
      console.error("Error saving profile:", error);
      toast({
        title: "Error",
        description: "Failed to save profile. Please try again.",
        variant: "destructive",
      });
    }
  }

  const toggleInterest = (interest: string) => {
    const current = form.getValues("interests") || [];
    const updated = current.includes(interest)
      ? current.filter(i => i !== interest)
      : [...current, interest];
    form.setValue("interests", updated);
  };

  const handleAddPhoto = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    // Check if we've reached the max number of photos
    if (photos.length >= 6) {
      toast({
        title: "Maximum Photos Reached",
        description: "You can only add up to 6 photos.",
        variant: "destructive",
      });
      return;
    }

    // Convert image to base64 data URL
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === 'string') {
        setPhotos([...photos, result]);
        toast({
          title: "Photo Added",
          description: "Your photo has been added successfully.",
        });
      }
    };
    reader.onerror = () => {
      toast({
        title: "Error",
        description: "Failed to read the image file.",
        variant: "destructive",
      });
    };
    reader.readAsDataURL(file);

    // Reset the input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-full">Loading...</div>;
  }

  return (
    <VerificationGate>
      <div className="max-w-md mx-auto pb-28">
        {/* Header removed - Layout component now provides it */}
        
        {/* Hidden file input for photo upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileChange}
        />

      <Form {...form}>
        <form 
          onSubmit={form.handleSubmit(onSubmit, (errors) => {
            console.log("🔴 Form submission failed with errors:", errors);
            toast({
              title: "Validation Error",
              description: "Please check the form fields and try again.",
              variant: "destructive",
            });
          })} 
          className="space-y-8"
        >
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              {photos.map((photo, index) => (
                <div key={index} className="aspect-[3/4] relative group rounded-[12px] overflow-hidden bg-secondary">
                  <img src={photo} alt={`Photo ${index + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(index)}
                    className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {photos.length < 6 && (
                <button
                  type="button"
                  onClick={handleAddPhoto}
                  className="aspect-[3/4] rounded-[12px] bg-secondary border-2 border-dashed border-border flex flex-col items-center justify-center text-muted-foreground hover:bg-secondary/80 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center mb-2 shadow-sm">
                    <Plus className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-[13px] font-medium">Add Photo</span>
                </button>
              )}
            </div>
            <p className="text-[13px] text-muted-foreground px-1">
              Add at least 2 photos to be shown to potential matches.
            </p>
          </div>

          <div className="bg-white rounded-[12px] overflow-hidden shadow-sm">
            <div className="p-4 border-b border-secondary">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[13px] uppercase tracking-wide text-muted-foreground font-semibold mb-1 block">Name</FormLabel>
                    <FormControl>
                      <Input {...field} className="border-0 p-0 h-auto text-[17px] focus-visible:ring-0 placeholder:text-muted-foreground/50 font-medium" placeholder="Your Name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="p-4">
              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[13px] uppercase tracking-wide text-muted-foreground font-semibold mb-1 block">Bio</FormLabel>
                    <FormControl>
                      <Textarea 
                        {...field} 
                        className="border-0 p-0 min-h-[80px] text-[17px] focus-visible:ring-0 placeholder:text-muted-foreground/50 resize-none" 
                        placeholder="Write a short bio about yourself..." 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-[13px] uppercase tracking-wide text-muted-foreground font-semibold px-4">Relationship Goals</h3>
            <div className="bg-white rounded-[12px] overflow-hidden shadow-sm">
              <FormField
                control={form.control}
                name="relationshipGoal"
                render={({ field }) => (
                  <FormItem className="space-y-0">
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col gap-0"
                    >
                      {[
                        { value: "long_term", label: "Long-term partner" },
                        { value: "marriage", label: "Marriage minded" },
                        { value: "short_term", label: "Short-term fun" },
                        { value: "friends", label: "New friends" },
                      ].map((option, index, arr) => (
                        <div key={option.value} className={`relative flex items-center p-4 cursor-pointer hover:bg-secondary/50 transition-colors ${index !== arr.length - 1 ? 'border-b border-secondary' : ''}`}>
                          <div className="flex-1">
                            <span className="text-[17px] text-foreground">{option.label}</span>
                          </div>
                          <RadioGroupItem value={option.value} className="sr-only peer" />
                          {field.value === option.value && (
                            <CheckCircle2 className="w-5 h-5 text-primary" />
                          )}
                          <div 
                            className="absolute inset-0" 
                            onClick={() => field.onChange(option.value)} 
                          />
                        </div>
                      ))}
                    </RadioGroup>
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-[13px] uppercase tracking-wide text-muted-foreground font-semibold px-4">Your Interests & Hobbies</h3>
            <div className="bg-white rounded-[12px] overflow-hidden shadow-sm p-4">
              <FormField
                control={form.control}
                name="interests"
                render={({ field }) => (
                  <FormItem>
                    <div className="grid grid-cols-2 gap-2">
                      {interestOptions.map((interest) => (
                        <button
                          key={interest}
                          type="button"
                          onClick={() => toggleInterest(interest)}
                          className={`px-3 py-2 rounded-full text-[13px] font-medium transition-colors ${
                            (field.value || []).includes(interest)
                              ? "bg-primary text-white"
                              : "bg-secondary text-foreground hover:bg-secondary/80"
                          }`}
                        >
                          {interest}
                        </button>
                      ))}
                    </div>
                    {(field.value || []).length > 0 && (
                      <p className="text-[12px] text-muted-foreground mt-3">
                        {field.value?.length} interest{(field.value?.length ?? 0) !== 1 ? 's' : ''} selected
                      </p>
                    )}
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="pt-4">
            <Button 
              type="submit" 
              disabled={isLoading || !userId}
              className="w-full h-[50px] rounded-[12px] text-[17px] font-semibold bg-primary text-white hover:bg-primary/90 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Loading..." : "Save Profile"}
            </Button>
          </div>
        </form>
      </Form>
      </div>
    </VerificationGate>
  );
}
