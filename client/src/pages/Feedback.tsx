import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Star, ThumbsUp, ThumbsDown } from "lucide-react";

const formSchema = z.object({
  rating: z.string().min(1, "Please rate the date"),
  vibe: z.string().min(1, "How was the vibe?"),
  secondDate: z.string().min(1, "Would you go on a second date?"),
  notes: z.string().optional(),
});

export default function Feedback() {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      notes: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    toast({
      title: "Feedback Submitted",
      description: "Thanks for helping us make better matches! Your account is now unlocked for more matches.",
    });
    console.log(values);
  }

  return (
    <div className="max-w-md mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-foreground mb-2">Post-Date Feedback</h1>
        <p className="text-muted-foreground">
          To keep the community safe and authentic, please share your experience from your recent date with <span className="font-semibold text-foreground">Sarah</span>.
        </p>
      </header>

      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>How would you rate the experience?</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex justify-between"
                    >
                      {[1, 2, 3, 4, 5].map((val) => (
                        <FormItem key={val} className="flex flex-col items-center space-y-0">
                          <FormControl>
                            <RadioGroupItem value={val.toString()} className="sr-only peer" />
                          </FormControl>
                          <div className="w-10 h-10 rounded-full border border-input flex items-center justify-center cursor-pointer peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground peer-data-[state=checked]:border-primary hover:bg-muted transition-all">
                            {val}
                          </div>
                        </FormItem>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="vibe"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>How was the vibe?</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a vibe" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="awkward">Awkward</SelectItem>
                      <SelectItem value="friendly">Friendly / Platonic</SelectItem>
                      <SelectItem value="fun">Fun & Energetic</SelectItem>
                      <SelectItem value="romantic">Romantic / Sparks flew</SelectItem>
                      <SelectItem value="intense">Intense</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="secondDate"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Would you go on a second date?</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="grid grid-cols-2 gap-4"
                    >
                      <FormItem>
                        <FormControl>
                          <RadioGroupItem value="yes" className="sr-only peer" />
                        </FormControl>
                        <div className="flex items-center justify-center gap-2 p-4 rounded-xl border border-input cursor-pointer peer-data-[state=checked]:bg-secondary peer-data-[state=checked]:border-secondary hover:bg-muted transition-all">
                          <ThumbsUp className="w-4 h-4" />
                          <span>Yes, definitely</span>
                        </div>
                      </FormItem>
                      <FormItem>
                        <FormControl>
                          <RadioGroupItem value="no" className="sr-only peer" />
                        </FormControl>
                        <div className="flex items-center justify-center gap-2 p-4 rounded-xl border border-input cursor-pointer peer-data-[state=checked]:bg-destructive/10 peer-data-[state=checked]:border-destructive/20 peer-data-[state=checked]:text-destructive hover:bg-muted transition-all">
                          <ThumbsDown className="w-4 h-4" />
                          <span>Not a match</span>
                        </div>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Private Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Anything else you want to remember? This is private to you." 
                      className="resize-none" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full h-12 text-base">Submit Feedback</Button>
          </form>
        </Form>
      </div>
    </div>
  );
}