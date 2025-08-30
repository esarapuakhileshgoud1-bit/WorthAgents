import { PlusCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  title: string;
  subtitle: string;
  onQuickCreate?: () => void;
  onGenerateContent?: () => void;
}

export default function Header({ 
  title, 
  subtitle, 
  onQuickCreate, 
  onGenerateContent 
}: HeaderProps) {
  return (
    <header className="bg-card border-b border-border p-6" data-testid="page-header">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">{title}</h2>
          <p className="text-muted-foreground" data-testid="page-subtitle">{subtitle}</p>
        </div>
        <div className="flex items-center space-x-4">
          {onQuickCreate && (
            <Button 
              variant="secondary" 
              onClick={onQuickCreate}
              data-testid="button-quick-create"
            >
              <PlusCircle className="mr-2" size={16} />
              Quick Create
            </Button>
          )}
          {onGenerateContent && (
            <Button 
              onClick={onGenerateContent}
              data-testid="button-generate-content"
            >
              <Sparkles className="mr-2" size={16} />
              Generate Content
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
