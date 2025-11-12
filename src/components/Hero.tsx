import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

export const Hero = ({ onSearchClick }: { onSearchClick: () => void }) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-background to-secondary/30 py-20 px-4">
      <div className="container mx-auto max-w-6xl text-center">
        <div className="mb-6 inline-block rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
          Buy Now, Pay Later • 0% APR Available
        </div>
        <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
          Upgrade Your Tech
          <span className="block bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Without Breaking the Bank
          </span>
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground">
          Find the best computer deals, compare specs side-by-side, and get instant BNPL credit approval. 
          Perfect for students and professionals on a budget.
        </p>
        <Button 
          size="lg" 
          className="gap-2 shadow-lg hover:shadow-xl transition-all"
          onClick={onSearchClick}
        >
          <Search className="h-5 w-5" />
          Start Shopping
        </Button>
      </div>
    </section>
  );
};
