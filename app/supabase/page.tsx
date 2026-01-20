"use client";

import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import CodeCreate from "./code-create";
import CodeRead from "./code-read";
import CodeUpdate from "./code-update";
import CodeDelete from "./code-delete";

export default function AuthPage() {
  const [tableName, setTableName] = useState("project");

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-3xl">Supabase Table</h1>
        <p>/ supabase</p>
      </div>
      <Tabs defaultValue="create">
        <TabsList>
          <TabsTrigger value="create">Create</TabsTrigger>
          <TabsTrigger value="read">Read</TabsTrigger>
          <TabsTrigger value="update">Update</TabsTrigger>
          <TabsTrigger value="delete">Delete</TabsTrigger>
        </TabsList>
        <TabsContent value="create">
          <Input
            placeholder="Enter table name"
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            className="mb-4"
          />
          <CodeCreate tableName={tableName} />
        </TabsContent>
        <TabsContent value="read">
          <Input
            placeholder="Enter table name"
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            className="mb-4"
          />
          <CodeRead tableName={tableName} />
        </TabsContent>
        <TabsContent value="update">
          <Input
            placeholder="Enter table name"
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            className="mb-4"
          />
          <CodeUpdate tableName={tableName} />
        </TabsContent>
        <TabsContent value="delete">
          <Input
            placeholder="Enter table name"
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            className="mb-4"
          />
          <CodeDelete tableName={tableName} />
        </TabsContent>
      </Tabs>
    </main>
  );
}
