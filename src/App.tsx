import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate, Link } from "react-router-dom";
import { 
  Github, 
  Linkedin, 
  Mail, 
  ExternalLink, 
  Code2, 
  Cpu, 
  Database, 
  Globe, 
  MessageSquare,
  ArrowRight,
  Menu,
  X,
  User,
  ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import LoginPage from "@/src/pages/LoginPage";
import SignUpPage from "@/src/pages/SignUpPage";

interface UserProfile {
  id: number;
  name: string;
  email: string;
}

interface Project {
  id: number;
  title: string;
  description: string;
  tags: string[];
  image: string;
}

function PortfolioContent() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [dbStatus, setDbStatus] = useState<"connected" | "mock" | "loading">("loading");
  const [formStatus, setFormStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [user, setUser] = useState<UserProfile | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) return;

      try {
        const response = await fetch("/api/auth/me", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else {
          localStorage.removeItem("authToken");
        }
      } catch (err) {
        console.error("Auth check failed:", err);
      }
    };
    
    checkAuth();
  }, []);

  useEffect(() => {
    fetch("/api/health")
      .then(res => res.json())
      .then(data => setDbStatus(data.database))
      .catch(() => setDbStatus("mock"));

    fetch("/api/projects")
      .then((res) => res.json())
      .then((data) => setProjects(data))
      .catch((err) => console.error("Error fetching projects:", err));
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsMenuOpen(false);
  };

  const handleSignOut = async () => {
    localStorage.removeItem("authToken");
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/10 selection:text-primary font-sans antialiased">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => scrollToSection('hero')}
            className="text-xl font-display font-black tracking-tight cursor-pointer"
          >
            FAYERA <span className="text-primary">TESFAHUN</span>
          </motion.div>

          <div className="hidden md:flex gap-8 text-sm font-medium items-center">
            {["About", "Projects", "Skills", "Contact"].map((item) => (
              <button
                key={item}
                onClick={() => scrollToSection(item.toLowerCase())}
                className="text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                {item}
              </button>
            ))}
            {user ? (
              <div className="flex items-center gap-4 ml-4">
                <Badge variant="secondary" className="gap-1.5 py-1 px-3">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  Authenticated
                </Badge>
                <Button variant="ghost" onClick={handleSignOut} className="text-muted-foreground hover:text-destructive">Sign Out</Button>
              </div>
            ) : (
              <Link to="/login">
                <Button variant="outline" size="sm" className="rounded-full px-5">
                  Sign In
                </Button>
              </Link>
            )}
          </div>

          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="fixed top-16 left-0 w-full z-40 bg-background border-b md:hidden overflow-hidden"
          >
            <div className="flex flex-col gap-6 p-10 items-center text-lg font-medium">
              {["About", "Projects", "Skills", "Contact"].map((item) => (
                <button
                  key={item}
                  onClick={() => scrollToSection(item.toLowerCase())}
                  className="hover:text-primary transition-colors"
                >
                  {item}
                </button>
              ))}
              {user ? (
                <button onClick={handleSignOut} className="text-destructive">Sign Out</button>
              ) : (
                <Link to="/login" onClick={() => setIsMenuOpen(false)}>Login</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        {/* Hero Section */}
        <section id="hero" className="relative min-h-[90vh] flex items-center justify-center pt-16 overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
          
          <div className="container px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-8">
                <code className="bg-primary/10 px-1.5 py-0.5 rounded text-[10px]">v1.4.0</code>
                Full-Stack Software Engineer
              </div>
              <h1 className="text-5xl md:text-8xl font-display font-medium tracking-tight mb-8">
                Building <span className="text-muted-foreground">reliable</span> <br />
                digital systems.
              </h1>
              <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-12 leading-relaxed">
                Focused on developing high-performance applications with the PERN stack. 
                Merging clean architecture with intentional design.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button size="lg" onClick={() => scrollToSection('projects')} className="rounded-full px-10 h-14 text-base">
                  See my work
                </Button>
                <Button size="lg" variant="outline" onClick={() => scrollToSection('about')} className="rounded-full px-10 h-14 text-base">
                  The Story
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-32 border-t border-border/50">
          <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-5xl font-display font-medium tracking-tight mb-10 leading-tight">
                Architectural <br />
                <span className="text-muted-foreground italic">purity</span> in code.
              </h2>
              <div className="space-y-8 text-muted-foreground text-lg leading-relaxed">
                <p>
                  I'm Fayera Tesfahun. My approach to software engineering is rooted in stability and scalability. 
                  Every system I build is designed to handle complexity with ease.
                </p>
                <p>
                  Specializing in the PERN stack, I bridge the gap between robust backend logic and fluid user interfaces. 
                  I believe software should be as durable as it is beautiful.
                </p>
                <div className="flex gap-6 pt-6 items-center">
                  <a href="#" className="p-3 rounded-xl bg-muted hover:bg-primary hover:text-primary-foreground transition-all"><Github className="h-5 w-5" /></a>
                  <a href="#" className="p-3 rounded-xl bg-muted hover:bg-primary hover:text-primary-foreground transition-all"><Linkedin className="h-5 w-5" /></a>
                  <a href="#" className="p-3 rounded-xl bg-muted hover:bg-primary hover:text-primary-foreground transition-all"><Mail className="h-5 w-5" /></a>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative aspect-square rounded-[3rem] overflow-hidden group shadow-2xl"
            >
              <img 
                src="https://picsum.photos/seed/developer/1000/1000" 
                alt="Fayera Tesfahun" 
                className="object-cover w-full h-full grayscale-[0.5] group-hover:grayscale-0 transition-all duration-1000"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-12">
                <div>
                  <p className="text-white/60 text-xs uppercase tracking-widest mb-1 font-bold">Base Location</p>
                  <p className="text-white text-xl font-medium">Addis Ababa, Ethiopia</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Projects Section */}
        <section id="projects" className="py-32 bg-muted/30">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
              <div className="max-w-xl">
                <h2 className="text-4xl md:text-5xl font-display font-medium tracking-tight mb-6">Selected works.</h2>
                <p className="text-muted-foreground text-lg italic font-light leading-relaxed">
                  "Details are not the details. They make the design."
                </p>
              </div>
              <Tabs defaultValue="all" className="w-full md:w-auto" onValueChange={setActiveTab}>
                <TabsList className="bg-background/50 border backdrop-blur p-1 rounded-full">
                  <TabsTrigger value="all" className="rounded-full px-8 py-2">All</TabsTrigger>
                  <TabsTrigger value="fullstack" className="rounded-full px-8 py-2">Fullstack</TabsTrigger>
                  <TabsTrigger value="ai" className="rounded-full px-8 py-2">AI Systems</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {projects
                .filter(p => activeTab === 'all' || (activeTab === 'ai' && p.title.includes('AI')) || (activeTab === 'fullstack' && !p.title.includes('AI')))
                .map((project, idx) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="group overflow-hidden border-none bg-background shadow-xl hover:shadow-2xl transition-all duration-500 rounded-[2rem]">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <img 
                        src={project.image} 
                        alt={project.title} 
                        className="object-cover w-full h-full transition-transform duration-1000 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-all duration-500" />
                      <div className="absolute top-6 right-6">
                        <Button size="icon" variant="secondary" className="rounded-full blur-backdrop p-2">
                          <ExternalLink className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                    <CardHeader className="pt-8 px-8">
                      <div className="flex flex-wrap gap-2 mb-4">
                        {project.tags.map(tag => (
                          <span key={tag} className="text-[10px] font-black uppercase tracking-wider text-primary border border-primary/20 px-3 py-1 rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <CardTitle className="text-3xl font-display font-medium tracking-tight group-hover:text-primary transition-colors">
                        {project.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-8 pb-10 pt-2">
                      <p className="text-muted-foreground leading-relaxed line-clamp-3 italic">
                        {project.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Skills Section */}
        <section id="skills" className="py-32 border-b border-border/50">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-4xl md:text-5xl font-display font-medium tracking-tight mb-24 text-center">Technological stack.</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { icon: <Code2 className="h-7 w-7" />, title: "Frontend", items: ["React", "TypeScript", "Tailwind CSS", "Animate.css"] },
                { icon: <Database className="h-7 w-7" />, title: "Backend", items: ["Node.js", "Express", "PostgreSQL", "REST APIs"] },
                { icon: <Cpu className="h-7 w-7" />, title: "Languages", items: ["JavaScript", "Python", "SQL", "C++"] },
                { icon: <Globe className="h-7 w-7" />, title: "DevOps", items: ["Git", "Docker", "Vite", "Cloud Run"] },
              ].map((skill, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-muted/30 p-10 rounded-[2.5rem] hover:bg-background hover:shadow-xl transition-all duration-500"
                >
                  <div className="mb-8 p-4 bg-background w-fit rounded-[1.25rem] text-primary shadow-sm">
                    {skill.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-6 tracking-tight uppercase">{skill.title}</h3>
                  <ul className="space-y-4">
                    {skill.items.map(item => (
                      <li key={item} className="text-muted-foreground flex items-center gap-3 font-medium">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary/30" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-32 bg-background">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-24">
              <div>
                <h2 className="text-5xl md:text-6xl font-display font-medium tracking-tight mb-10 leading-tight">Start a <br /><span className="text-muted-foreground">conversation.</span></h2>
                <p className="text-muted-foreground text-lg mb-12 leading-relaxed">
                  I'm currently available for full-stack engineering roles and new project collaborations.
                </p>
                <div className="space-y-8">
                  <div className="flex items-start gap-6 group">
                    <div className="p-4 rounded-2xl bg-muted group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <Mail className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Direct Email</p>
                      <p className="text-xl font-medium">brafra088@gmail.com</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-6 group">
                    <div className="p-4 rounded-2xl bg-muted group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <MessageSquare className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Availability</p>
                      <p className="text-xl font-medium">Open for opportunities</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-muted/30 p-12 rounded-[3rem] border border-border/50">
                {formStatus === "success" ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-20 text-center"
                  >
                    <div className="h-20 w-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mb-8">
                      <Globe className="h-10 w-10" />
                    </div>
                    <h3 className="text-3xl font-display font-medium mb-4">Message sent.</h3>
                    <p className="text-muted-foreground mb-12">I will get back to you shortly.</p>
                    <Button variant="outline" onClick={() => setFormStatus("idle")} className="rounded-full px-8">Send another</Button>
                  </motion.div>
                ) : (
                  <form className="space-y-6" onSubmit={async (e) => {
                    e.preventDefault();
                    setFormStatus("loading");
                    setErrorMessage("");
                    
                    const form = e.currentTarget;
                    const formData = new FormData(form);
                    const data = Object.fromEntries(formData);
                    
                    try {
                      const response = await fetch('/api/contact', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data)
                      });
                      
                      if (!response.ok) throw new Error("Failed to send message");
                      
                      setFormStatus("success");
                      form.reset();
                    } catch (err) {
                      setFormStatus("error");
                      setErrorMessage("Transmission Failed. Please try again.");
                    }
                  }}>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-2">Your Name</label>
                      <Input name="name" placeholder="John Doe" className="bg-background border-none h-14 rounded-2xl px-6" required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-2">Email Address</label>
                      <Input name="email" type="email" placeholder="email@example.com" className="bg-background border-none h-14 rounded-2xl px-6" required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-2">Message</label>
                      <Textarea name="message" placeholder="How can I help you today?" className="bg-background border-none min-h-[180px] rounded-[1.5rem] px-6 py-5 resize-none" required />
                    </div>
                    
                    {formStatus === "error" && (
                      <p className="bg-destructive/10 text-destructive p-4 rounded-xl text-sm font-medium">{errorMessage}</p>
                    )}
                    
                    <Button 
                      type="submit" 
                      disabled={formStatus === "loading"}
                      className="w-full h-14 rounded-full text-base font-bold transition-all shadow-lg hover:shadow-primary/20 shadow-primary/10"
                    >
                      {formStatus === "loading" ? "Sending..." : "Send Message"}
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-20 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
          <div>
            <div className="text-2xl font-display font-medium mb-4 tracking-tighter">
              FAYERA <span className="text-muted-foreground">TESFAHUN</span>
            </div>
            <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-muted border border-border/50 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              <div className={`h-2.5 w-2.5 rounded-full ${dbStatus === 'connected' ? 'bg-green-500' : dbStatus === 'mock' ? 'bg-amber-500' : 'bg-red-500 animate-pulse'}`} />
              {dbStatus === 'connected' ? 'Systems Online' : dbStatus === 'mock' ? 'Running Mock Data' : 'Database Error'}
            </div>
          </div>
          
          <div className="flex flex-col md:items-end gap-8">
            <div className="flex gap-10 text-xs font-bold uppercase tracking-widest">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Resume</a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Privacy</a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">GitHub</a>
            </div>
            <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em]">
              © 2026 FT // SOFTWARE ENGINEER
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PortfolioContent />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
      </Routes>
    </BrowserRouter>
  );
}
