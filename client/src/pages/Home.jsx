import React from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";

function Home() {
  return (
    <div className="max-w-4xl mx-auto mt-10">
      <Card>
        <CardHeader>Welcome to Elevare Academy</CardHeader>
        <CardContent>
          <p>
            Empowering professionals with practical knowledge in
            <strong> Project Planning & Controls</strong>. Explore our
            industry-relevant courses like Primavera P6, MS Project,
            and Power BI for Construction.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default Home;
