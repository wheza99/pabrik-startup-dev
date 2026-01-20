import CodeClient from "./code-client";
import CodeEnv from "./code-env";
import CodeInstall from "./code-install";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function HomePage() {
  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-3xl">Install Supabase JS</h1>
        <p>/ setup</p>
      </div>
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
