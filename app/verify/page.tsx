'use client';

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { db } from "@/lib/db";
import { useUser } from "@/lib/UserContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shield, CheckCircle2, Mail } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Verify() {
  const { userId } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  const { data } = db.useQuery({
    users: {},
  });

  const user = data?.users?.find((u: any) => u.id === userId);

  const [step, setStep] = useState<"email" | "code" | "photos">("email");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (user?.emailVerified) {
      setStep("photos");
    }
    // Set email from user data if available
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const sendCodeMutation = useMutation({
    mutationFn: async () => {
      if (!email || !email.includes('@')) {
        throw new Error('Please enter a valid email address');
      }
      
      const emailToSend = email.trim();
      console.log('🔵 Preparing to send magic code to:', emailToSend);
      
      // Ensure email is a valid string
      if (!emailToSend || typeof emailToSend !== 'string' || emailToSend === '') {
        throw new Error('Email is required and must be a valid string');
      }
      
      // Update user email in InstantDB first (but don't wait for it to complete)
      if (userId && user) {
        db.transact(
          db.tx.users[userId].update({
            email: emailToSend,
            // Preserve all existing fields
            name: user.name || "",
            bio: user.bio || "",
            relationshipGoal: user.relationshipGoal || "",
            photos: user.photos || "",
            interests: user.interests || "",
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
      } else if (userId) {
        // Create new user if they don't exist
        db.transact(
          db.tx.users[userId].update({
            email: emailToSend,
            name: "",
            bio: "",
            relationshipGoal: "",
            photos: "",
            interests: "",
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
      }
      
      // Use InstantDB's built-in magic link functionality
      console.log('🔵 Calling db.auth.sendMagicCode with email:', emailToSend);
      console.log('🔵 db.auth available:', !!db.auth);
      console.log('🔵 db.auth.sendMagicCode available:', typeof db.auth?.sendMagicCode === 'function');
      
      // Call sendMagicCode with an object containing email (not just the string)
      const result = await db.auth.sendMagicCode({ email: emailToSend });
      console.log('✅ Magic code sent successfully. Result:', result);
      
      return result;
    },
    onSuccess: () => {
      toast({
        title: "Code Sent",
        description: "Check your email for the verification code. Also check the browser console (F12) - InstantDB may log the code there in development mode.",
      });
      setStep("code");
      // Log a helpful message
      console.log('📧 Magic code should be sent to:', email);
      console.log('💡 TIP: In development, check the browser console above for the code');
      console.log('💡 TIP: Also check your InstantDB dashboard at https://instantdb.com/dashboard');
    },
    onError: (error: any) => {
      console.error('❌ Error sending magic code:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to send code. Please try again.",
        variant: "destructive",
      });
    },
  });

  const verifyCodeMutation = useMutation({
    mutationFn: async () => {
      if (!code || code.length !== 6) {
        throw new Error('Please enter a 6-digit code');
      }
      
      console.log('🔵 Verifying code for email:', email);
      // Use InstantDB's built-in magic code verification
      await db.auth.signInWithMagicCode({ email, code });
      console.log('✅ Code verified successfully');
    },
    onSuccess: () => {
      // Update user in InstantDB, preserving all existing fields
      if (userId && user) {
        db.transact(
          db.tx.users[userId].update({
            emailVerified: true,
            // Preserve all existing fields
            email: user.email || email || "",
            name: user.name || "",
            bio: user.bio || "",
            relationshipGoal: user.relationshipGoal || "",
            photos: user.photos || "",
            interests: user.interests || "",
            invitedBy: user.invitedBy || "",
            inviteCode: user.inviteCode || "",
            isVerified: user.isVerified ?? false,
            photoVerified: user.photoVerified ?? false,
            verificationCode: user.verificationCode || "",
            verificationAttempts: user.verificationAttempts ?? 0,
            verificationCodeExpiresAt: user.verificationCodeExpiresAt ?? 0,
            createdAt: user.createdAt ?? Date.now(),
          })
        );
      } else if (userId) {
        // Create new user if they don't exist
        db.transact(
          db.tx.users[userId].update({
            email: email || "",
            emailVerified: true,
            name: "",
            bio: "",
            relationshipGoal: "",
            photos: "",
            interests: "",
            invitedBy: "",
            inviteCode: "",
            isVerified: false,
            photoVerified: false,
            verificationCode: "",
            verificationAttempts: 0,
            verificationCodeExpiresAt: 0,
            createdAt: Date.now(),
          })
        );
      }
      setStep("photos");
      toast({
        title: "Email Verified!",
        description: "Now let's verify your photos",
      });
    },
    onError: (error: any) => {
      console.error('❌ Error verifying code:', error);
      toast({
        title: "Invalid Code",
        description: error.message || "The code you entered is incorrect. Please try again.",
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
      router.push("/");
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
              <div>
                <label className="text-[13px] uppercase font-semibold text-muted-foreground block mb-2 text-left">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-[50px] rounded-[12px] text-[17px] border-2 border-border focus:border-primary"
                  disabled={sendCodeMutation.isPending}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && email && email.includes('@') && !sendCodeMutation.isPending) {
                      sendCodeMutation.mutate();
                    }
                  }}
                />
              </div>
              <Button
                onClick={() => sendCodeMutation.mutate()}
                disabled={sendCodeMutation.isPending || !email || !email.includes('@')}
                className="w-full h-[50px] rounded-[12px] bg-primary text-white text-[17px] font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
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

