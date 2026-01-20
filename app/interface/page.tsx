"use client";

import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import CodeInterface from "./code-interface";
import CodeSql from "./code-sql";

export default function InterfacePage() {
  const [tableName, setTableName] = useState("project");

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-3xl">Supabase SQL & Interface</h1>
        <p>/ interface</p>
      </div>
      <Tabs defaultValue="interface">
        <TabsList>
          <TabsTrigger value="interface">Interface</TabsTrigger>
          <TabsTrigger value="sql">SQL</TabsTrigger>
        </TabsList>
        <TabsContent value="interface">
          <div className="flex space-x-4 mb-4">
            <Input
              placeholder="Enter table name"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
            />
            {/* <SheetTable /> */}
          </div>
          <CodeInterface tableName={tableName} />
        </TabsContent>
        <TabsContent value="sql">
          <div className="flex space-x-4 mb-4">
            <Input
              placeholder="Enter table name"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
            />
            {/* <SheetTable /> */}
          </div>
          <CodeSql tableName={tableName} />
        </TabsContent>
      </Tabs>
    </main>
  );
}
