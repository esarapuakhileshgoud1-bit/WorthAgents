import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function Templates() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header 
        title="Templates"
        subtitle="Manage your content templates and formats"
      />
      
      <main className="flex-1 p-6 overflow-y-auto" data-testid="templates-main">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Content Templates</h3>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Templates management interface will be implemented here.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
