'use client';

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { useUser } from "@/lib/UserContext";
import { useRouter } from "next/navigation";
import VerificationGate from "@/components/VerificationGate";

const formSchema = z.object({
  rating: z.string().min(1, "Please rate the date"),
  vibe: z.string().min(1, "Required"),
  secondDate: z.string().min(1, "Required"),
  notes: z.string().optional(),
});

export default function Feedback() {
  const { toast } = useToast();
  const { userId } = useUser();
  const router = useRouter();

  const { data } = db.useQuery({
    matches: {},
    feedback: {},
    users: {},
  });

  const allMatches = data?.matches || [];
  const allUsers = data?.users || [];
  
  const matches = allMatches
    .filter((m: any) => (m.user1Id === userId || m.user2Id === userId) && m.status === "date_completed")
    .map((match: any) => {
      const otherUserId = match.user1Id === userId ? match.user2Id : match.user1Id;
      const otherUser = allUsers.find((u: any) => u.id === otherUserId);
      return {
        ...match,
        otherUser,
      };
    });

  // Filter out matches that already have feedback
  const completedMatch = useMemo(() => {
    const userFeedback = (data?.feedback || []).filter((f: any) => f.fromUserId === userId);
    const feedbackMatchIds = new Set(userFeedback.map((f: any) => f.matchId));
    return matches.find((m: any) => !feedbackMatchIds.has(m.id));
  }, [matches, data?.feedback, userId]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      notes: "",
      vibe: "friendly",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!completedMatch) {
      toast({
        title: "No Date to Review",
        description: "You don't have any completed dates to review.",
        variant: "destructive",
      });
      return;
    }

    // Generate ID for new feedback
    const feedbackId = crypto.randomUUID();
    db.transact(
      db.tx.feedback[feedbackId].update({
        matchId: completedMatch.id,
        fromUserId: userId,
        rating: parseInt(values.rating),
        vibe: values.vibe,
        secondDate: values.secondDate === "yes",
        notes: values.notes || "",
        createdAt: Date.now(),
      })
    );

    toast({
      title: "Feedback Submitted",
      description: "Thank you. Your feedback helps us improve matches.",
    });
    router.push("/");
  }

  if (!completedMatch) {
    return (
      <VerificationGate>
        <div className="max-w-md mx-auto text-center py-12">
          <h1 className="text-[34px] font-bold mb-4">No Feedback Pending</h1>
          <p className="text-muted-foreground">
            You don't have any completed dates to review right now.
          </p>
        </div>
      </VerificationGate>
    );
  }

  return (
    <VerificationGate>
      <div className="max-w-md mx-auto">
        {/* Header removed - Layout component now provides it */}
        <p className="text-[17px] text-muted-foreground leading-snug mb-6">
          Share your experience with {completedMatch.otherUser?.name || "your match"} to unlock new matches.
        </p>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="bg-white rounded-[12px] p-4 shadow-sm">
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="text-[17px] font-semibold">How was the date?</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex justify-between px-2"
                    >
                      {[1, 2, 3, 4, 5].map((val) => (
                        <FormItem key={val} className="flex flex-col items-center space-y-0 cursor-pointer">
                          <FormControl>
                            <RadioGroupItem value={val.toString()} className="sr-only peer" />
                          </FormControl>
                          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-[17px] font-medium text-muted-foreground peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-white transition-all">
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
          </div>

          <div className="bg-white rounded-[12px] p-4 shadow-sm">
            <FormField
              control={form.control}
              name="vibe"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="text-[17px] font-semibold">The Vibe</FormLabel>
                  <FormControl>
                    <div className="flex flex-col gap-2">
                      {['Awkward', 'Friendly', 'Romantic'].map((option) => {
                        const value = option.toLowerCase();
                        return (
                          <label key={value} className={`flex items-center justify-between p-3 rounded-[10px] border ${field.value === value ? 'border-primary bg-primary/5' : 'border-transparent bg-secondary'} cursor-pointer transition-all`}>
                             <span className={`${field.value === value ? 'text-primary font-semibold' : 'text-foreground'} text-[16px]`}>{option}</span>
                             <input 
                               type="radio" 
                               className="sr-only" 
                               value={value} 
                               checked={field.value === value}
                               onChange={() => field.onChange(value)}
                             />
                             {field.value === value && <CheckCircle2 className="w-5 h-5 text-primary" />}
                          </label>
                        )
                      })}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="bg-white rounded-[12px] p-4 shadow-sm">
            <FormField
              control={form.control}
              name="secondDate"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="text-[17px] font-semibold">Second Date?</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="grid grid-cols-2 gap-3"
                    >
                      <FormItem>
                        <FormControl>
                          <RadioGroupItem value="yes" className="sr-only peer" />
                        </FormControl>
                        <div className="flex items-center justify-center h-[50px] rounded-[12px] bg-secondary text-[17px] font-medium text-foreground peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-white cursor-pointer transition-colors">
                          Yes
                        </div>
                      </FormItem>
                      <FormItem>
                        <FormControl>
                          <RadioGroupItem value="no" className="sr-only peer" />
                        </FormControl>
                        <div className="flex items-center justify-center h-[50px] rounded-[12px] bg-secondary text-[17px] font-medium text-foreground peer-data-[state=checked]:bg-muted-foreground peer-data-[state=checked]:text-white cursor-pointer transition-colors">
                          No
                        </div>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="bg-white rounded-[12px] p-4 shadow-sm">
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[17px] font-semibold">Private Notes</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="What stood out? (Optional)" 
                      className="resize-none bg-secondary border-0 rounded-[10px] min-h-[100px] text-[17px] focus-visible:ring-0" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Button type="submit" className="w-full h-[50px] rounded-[12px] text-[17px] font-semibold bg-primary text-white hover:bg-primary/90">
            Submit Feedback
          </Button>
        </form>
      </Form>
      </div>
    </VerificationGate>
  );
}
