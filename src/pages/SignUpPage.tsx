import React, { useState } from "react";
import { motion } from "motion/react";
import { UserPlus, Globe, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate, Link } from "react-router-dom";

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to create account");
      }
      
      localStorage.setItem("authToken", data.token);
      navigate("/");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-all mb-10 group px-4 py-2 hover:bg-background rounded-full w-fit">
          <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
          Back to site
        </Link>

        <div className="bg-background border border-border/50 p-12 rounded-[3.5rem] shadow-2xl shadow-primary/5 backdrop-blur-sm">
          <div className="flex flex-col items-center text-center mb-12">
            <div className="h-20 w-20 bg-primary/5 text-primary rounded-[1.5rem] flex items-center justify-center mb-8">
              <UserPlus className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-4xl font-display font-medium tracking-tight">Create Identity</h1>
            <p className="text-muted-foreground font-medium mt-4">Initialize your architectural seat</p>
          </div>

          <form onSubmit={handleEmailSignUp} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-2">Public Name</label>
              <Input 
                type="text" 
                placeholder="Fayera Tesfahun" 
                className="bg-muted/50 border-none h-14 rounded-2xl px-6 text-lg font-medium focus:ring-2 focus:ring-primary/20 transition-all" 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-2">Email Address</label>
              <Input 
                type="email" 
                placeholder="email@example.com" 
                className="bg-muted/50 border-none h-14 rounded-2xl px-6 text-lg font-medium focus:ring-2 focus:ring-primary/20 transition-all" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-2">Define Key</label>
              <div className="relative group">
                <Input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  className="bg-muted/50 border-none h-14 rounded-2xl px-6 text-lg font-medium pr-14 focus:ring-2 focus:ring-primary/20 transition-all" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="bg-destructive/10 text-destructive p-4 font-medium text-sm rounded-xl border border-destructive/20 text-center">{error}</p>
            )}

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-14 rounded-full text-lg font-bold transition-all shadow-lg hover:shadow-primary/20 shadow-primary/10 mt-4"
            >
              {loading ? "Constructing..." : "Construct Account"}
            </Button>
          </form>

          <div className="mt-12 pt-8 border-t border-border/50 flex flex-col gap-4 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Joined before? <Link to="/login" className="text-primary hover:underline ml-1">Sign in now</Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
