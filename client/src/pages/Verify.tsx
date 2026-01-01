import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { db } from "@/lib/db";
import { useUser } from "@/lib/UserContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shield, CheckCircle2, Mail } from "lucide-react";
import { useLocation } from "wouter";

export default function Verify() {
  const { userId } = useUser();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data } = db.useQuery({
    users: {},
  });

  const user = data?.users?.find((u: any) => u.id === userId);

  const [step, setStep] = useState<"email" | "code" | "photos">("email");

  useEffect(() => {
    if (user?.emailVerified) {
      setStep("photos");
    }
  }, [user]);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const sendCodeMutation = useMutation({
    mutationFn: () =>
      fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, email: user?.email }),
      }).then((r) => r.json()),
    onSuccess: (data) => {
      toast({
        title: "Code Sent",
        description: `Check your email or see console: ${data.code}`,
      });
      setStep("code");
    },
  });

  const verifyCodeMutation = useMutation({
    mutationFn: () =>
      fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, code }),
      }).then((r) => {
        if (!r.ok) throw new Error("Invalid code");
        return r.json();
      }),
    onSuccess: () => {
      // Update user in InstantDB
      db.transact(
        db.tx.users[userId].update({
          emailVerified: true,
        })
      );
      setStep("photos");
      toast({
        title: "Email Verified!",
        description: "Now let's verify your photos",
      });
    },
    onError: () => {
      toast({
        title: "Invalid Code",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const verifyPhotosMutation = useMutation({
    mutationFn: () =>
      fetch("/api/auth/verify-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      }).then((r) => r.json()),
    onSuccess: () => {
      // Update user in InstantDB
      db.transact(
        db.tx.users[userId].update({
          photoVerified: true,
          isVerified: true,
        })
      );
      toast({
        title: "Verification Complete!",
        description: "Welcome to Vouche!",
      });
      setLocation("/");
    },
  });

  if (!user) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-[20px] shadow-lg p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Shield className="w-8 h-8 text-primary" />
          </div>

          <h1 className="text-[28px] font-bold mb-2">Verify Your Account</h1>
          <p className="text-muted-foreground mb-8">
            We keep Vouche safe by verifying that you're really you.
          </p>

          {step === "email" && (
            <div className="space-y-4">
              <div className="bg-secondary rounded-lg p-4 text-left">
                <p className="text-[15px] text-muted-foreground mb-2">Email:</p>
                <p className="text-[17px] font-semibold">{user.email}</p>
              </div>
              <Button
                onClick={() => sendCodeMutation.mutate()}
                disabled={sendCodeMutation.isPending}
                className="w-full h-[50px] rounded-[12px] bg-primary text-white text-[17px] font-semibold"
              >
                {sendCodeMutation.isPending ? "Sending..." : "Send Verification Code"}
              </Button>
              <p className="text-[13px] text-muted-foreground">
                We'll send a code to your email address.
              </p>
            </div>
          )}

          {step === "code" && (
            <div className="space-y-4">
              <div>
                <label className="text-[13px] uppercase font-semibold text-muted-foreground block mb-2">
                  Enter Code
                </label>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  className="text-center text-[24px] font-bold tracking-widest border-2 border-primary rounded-[12px] h-[60px]"
                />
              </div>
              <Button
                onClick={() => verifyCodeMutation.mutate()}
                disabled={verifyCodeMutation.isPending || code.length !== 6}
                className="w-full h-[50px] rounded-[12px] bg-primary text-white text-[17px] font-semibold"
              >
                {verifyCodeMutation.isPending ? "Verifying..." : "Verify Email"}
              </Button>
              <button
                onClick={() => sendCodeMutation.mutate()}
                className="text-[13px] text-primary font-medium"
              >
                Didn't get the code? Send again
              </button>
            </div>
          )}

          {step === "photos" && (
            <div className="space-y-4">
              <div className="bg-secondary rounded-lg p-6 text-center">
                <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-3" />
                <p className="text-[15px] font-semibold text-foreground mb-1">
                  Email Verified
                </p>
                <p className="text-[13px] text-muted-foreground">
                  Now let's verify your photos to prevent catfishing.
                </p>
              </div>

              <div className="bg-secondary rounded-lg p-4 text-left space-y-2">
                <p className="text-[13px] font-semibold text-muted-foreground">
                  We check that:
                </p>
                <ul className="text-[13px] text-muted-foreground space-y-1">
                  <li>✓ All photos are recent and clear</li>
                  <li>✓ Your face is visible in at least one photo</li>
                  <li>✓ Photos match your profile</li>
                </ul>
              </div>

              <Button
                onClick={() => verifyPhotosMutation.mutate()}
                disabled={verifyPhotosMutation.isPending}
                className="w-full h-[50px] rounded-[12px] bg-primary text-white text-[17px] font-semibold"
              >
                {verifyPhotosMutation.isPending
                  ? "Verifying Photos..."
                  : "Verify Photos"}
              </Button>

              <p className="text-[12px] text-muted-foreground">
                Your photos are reviewed manually by our team. This usually takes 1-2 hours.
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-[13px] text-muted-foreground">
          <Shield className="w-4 h-4 inline mr-1" />
          Your privacy is protected. We never share your verification data.
        </div>
      </div>
    </div>
  );
}
