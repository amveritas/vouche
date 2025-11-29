import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Plus, X, Image as ImageIcon, CheckCircle2, UserPlus } from "lucide-react";
import { currentUser } from "@/lib/data";
import { motion } from "framer-motion";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
  relationshipGoal: z.string().min(1, "Please select a relationship goal"),
  pitchFriend: z.string().optional(),
  pitchNote: z.string().optional(),
});

// Mock friends list for the "Pitch a friend" feature
const friends = [
  { id: "f1", name: "Jessica", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop" },
  { id: "f2", name: "Michael", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop" },
  { id: "f3", name: "Sam", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop" },
];

export default function Profile() {
  const { toast } = useToast();
  const [photos, setPhotos] = useState<string[]>([
    currentUser.avatar,
    "https://images.unsplash.com/photo-1511367461989-f85a21fda167?w=400&h=400&fit=crop",
  ]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: currentUser.name,
      bio: "Just a regular person looking for something real.",
      relationshipGoal: "long_term",
      pitchFriend: "",
      pitchNote: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    toast({
      title: "Profile Updated",
      description: "Your changes have been saved successfully.",
    });
    console.log(values);
  }

  const handleAddPhoto = () => {
    // In a real app, this would open a file picker
    toast({
      title: "Photo Upload",
      description: "This would open your camera roll.",
    });
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-md mx-auto pb-10">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-[34px] font-bold text-foreground">Profile</h1>
        <Button variant="ghost" className="text-primary font-semibold text-[17px] hover:bg-transparent hover:text-primary/80 p-0">
          Save
        </Button>
      </header>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          
          {/* Photos Section */}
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

          {/* Basic Info */}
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

          {/* Relationship Goals */}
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
                          {/* Click overlay */}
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

          {/* Pitch a Friend Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-4">
              <h3 className="text-[13px] uppercase tracking-wide text-muted-foreground font-semibold">Pitch a Friend</h3>
              <span className="bg-primary/10 text-primary text-[11px] font-bold px-2 py-0.5 rounded-full">EARN POINTS</span>
            </div>
            
            <div className="bg-white rounded-[12px] p-4 shadow-sm space-y-4">
              <FormField
                control={form.control}
                name="pitchFriend"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[15px] font-semibold text-foreground">Who do you want to vouch for?</FormLabel>
                    <div className="flex gap-4 overflow-x-auto pb-2 pt-2">
                      <div 
                        className={`flex flex-col items-center gap-2 min-w-[70px] cursor-pointer group`}
                        onClick={() => {
                          // Mock invite flow
                          toast({ title: "Invite Sent", description: "Link copied to clipboard!" })
                        }}
                      >
                        <div className="w-14 h-14 rounded-full bg-secondary border-2 border-dashed border-border flex items-center justify-center text-muted-foreground group-hover:border-primary group-hover:text-primary transition-colors">
                          <UserPlus className="w-6 h-6" />
                        </div>
                        <span className="text-[12px] font-medium text-center leading-tight">Invite<br/>New</span>
                      </div>
                      
                      {friends.map((friend) => (
                        <div 
                          key={friend.id} 
                          className={`flex flex-col items-center gap-2 min-w-[70px] cursor-pointer`}
                          onClick={() => field.onChange(friend.id)}
                        >
                          <div className={`w-14 h-14 rounded-full overflow-hidden border-2 transition-all ${field.value === friend.id ? 'border-primary ring-2 ring-primary/20' : 'border-transparent'}`}>
                            <img src={friend.avatar} alt={friend.name} className="w-full h-full object-cover" />
                          </div>
                          <span className={`text-[12px] font-medium ${field.value === friend.id ? 'text-primary' : 'text-foreground'}`}>{friend.name}</span>
                        </div>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch("pitchFriend") && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                >
                  <FormField
                    control={form.control}
                    name="pitchNote"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[15px] font-semibold text-foreground">Why are they a catch?</FormLabel>
                        <FormControl>
                          <Textarea 
                            {...field} 
                            className="bg-secondary border-0 rounded-[10px] min-h-[100px] text-[16px] focus-visible:ring-0 p-3 resize-none placeholder:text-muted-foreground/70" 
                            placeholder="Tell potential matches why they should date your friend..." 
                          />
                        </FormControl>
                        <p className="text-[12px] text-muted-foreground mt-2">
                          This note will appear on their profile when you share it.
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </motion.div>
              )}
            </div>
          </div>

          <div className="pt-4">
            <Button type="submit" className="w-full h-[50px] rounded-[12px] text-[17px] font-semibold bg-primary text-white hover:bg-primary/90 shadow-sm">
              Save Profile
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}