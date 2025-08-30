import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function Analytics() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header 
        title="Analytics"
        subtitle="Track your content performance and engagement"
      />
      
      <main className="flex-1 p-6 overflow-y-auto" data-testid="analytics-main">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Performance Analytics</h3>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Analytics dashboard will be implemented here.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
