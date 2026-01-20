import CodeClient from "./setup/code-client";
import CodeEnv from "./setup/code-env";
import CodeInstall from "./setup/code-install";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Home() {
  return (
    <main className="space-y-6">
      <h1 className="text-3xl">Install Supabase JS</h1>
      <Tabs defaultValue="install">
        <TabsList>
          <TabsTrigger value="install">Install</TabsTrigger>
          <TabsTrigger value="env">Env</TabsTrigger>
          <TabsTrigger value="client">Client</TabsTrigger>
        </TabsList>
        <TabsContent value="install">
          <CodeInstall />
        </TabsContent>
        <TabsContent value="env">
          <CodeEnv />
        </TabsContent>
        <TabsContent value="client">
          <CodeClient />
        </TabsContent>
      </Tabs>
    </main>
  );
}
