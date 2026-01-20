"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import CodeSheet from "./code-sheet";
import CodeCard from "./code-card";

export default function TablePage() {
  const [tableName, setTableName] = useState("");

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-3xl">Table Layout</h1>
        <p>/ table</p>
      </div>
      <Tabs defaultValue="sheet">
        <TabsList>
          <TabsTrigger value="sheet">Sheet</TabsTrigger>
          <TabsTrigger value="card">Card</TabsTrigger>
        </TabsList>
        <Textarea
          placeholder="Table Schema"
          value={tableName}
          onChange={(e) => setTableName(e.target.value)}
          className="mb-4"
        />
        <TabsContent value="sheet">
          <CodeSheet tableName={tableName} />
        </TabsContent>
        <TabsContent value="card">
          <CodeCard tableName={tableName} />
        </TabsContent>
      </Tabs>
    </main>
  );
}
