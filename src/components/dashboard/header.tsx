import { Rocket } from 'lucide-react';

export default function Header() {
  return (
    <header className="px-4 py-3 md:px-6 md:py-4 border-b">
      <div className="flex items-center gap-3">
        <Rocket className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-xl font-bold tracking-tight font-headline">
            MarketSight Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            AI-Powered Market Direction & Confidence Analysis
          </p>
        </div>
      </div>
    </header>
  );
}
