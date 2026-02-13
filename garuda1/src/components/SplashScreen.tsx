import { useEffect, useState } from "react";
import { Shield } from "lucide-react";

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen = ({ onComplete }: SplashScreenProps) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 300);
          return 100;
        }
        return prev + 4;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-6 animate-fade-in">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl gold-gradient flex items-center justify-center animate-pulse-gold">
            <Shield className="w-10 h-10 text-primary-foreground" />
          </div>
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-display font-bold gold-text">Garuda Reviews</h1>
          <p className="text-muted-foreground text-sm mt-1">Verified. Trusted. Local.</p>
        </div>
        <div className="w-48 h-1 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full gold-gradient rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
