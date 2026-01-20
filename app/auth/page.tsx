import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CodeLogin from "./code-login";
import CodeRegister from "./code-register";

export default function AuthPage() {
  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-3xl">Supabase Authentication</h1>
        <p>/ auth</p>
      </div>
      <Tabs defaultValue="login">
        <TabsList>
          <TabsTrigger value="login">Login</TabsTrigger>
          <TabsTrigger value="register">Register</TabsTrigger>
        </TabsList>
        <TabsContent value="login">
          <CodeLogin />
        </TabsContent>
        <TabsContent value="register">
          <CodeRegister />
        </TabsContent>
      </Tabs>
    </main>
  );
}
