"use client";
import type { BundledLanguage } from "@/components/ui/shadcn-io/code-block";
import {
  CodeBlock,
  CodeBlockBody,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFilename,
  CodeBlockFiles,
  CodeBlockHeader,
  CodeBlockItem,
  CodeBlockSelect,
  CodeBlockSelectContent,
  CodeBlockSelectItem,
  CodeBlockSelectTrigger,
  CodeBlockSelectValue,
} from "@/components/ui/shadcn-io/code-block";

interface CodeReadProps {
  tableName: string;
}

const CodeRead = ({ tableName }: CodeReadProps) => {
  const capitalizedTableName =
    tableName.charAt(0).toUpperCase() + tableName.slice(1);

  const code = [
    {
      language: "tsx",
      filename: "your-file.tsx",
      code: `// Fetch data from ${tableName} table
const [${tableName}s, set${capitalizedTableName}s] = useState<${capitalizedTableName}[]>([]);

const fetch${capitalizedTableName}s = async () => {
  const { error, data } = await supabase
    .from("${tableName}s")
    .select("*");
  if (error){
    console.error("Error fetching table:", error.message);
    return;
  }
  set${capitalizedTableName}s(data);
};

useEffect(() => {
  fetch${capitalizedTableName}s();
}, []);
`,
    },
  ];

  return (
    <CodeBlock data={code} defaultValue={code[0].language}>
      <CodeBlockHeader>
        <CodeBlockFiles>
          {(item) => (
            <CodeBlockFilename key={item.language} value={item.language}>
              {item.filename}
            </CodeBlockFilename>
          )}
        </CodeBlockFiles>
        <CodeBlockSelect>
          <CodeBlockSelectTrigger>
            <CodeBlockSelectValue />
          </CodeBlockSelectTrigger>
          <CodeBlockSelectContent>
            {(item) => (
              <CodeBlockSelectItem key={item.language} value={item.language}>
                {item.language}
              </CodeBlockSelectItem>
            )}
          </CodeBlockSelectContent>
        </CodeBlockSelect>
        <CodeBlockCopyButton
          onCopy={() => console.log("Copied code to clipboard")}
          onError={() => console.error("Failed to copy code to clipboard")}
        />
      </CodeBlockHeader>
      <CodeBlockBody>
        {(item) => (
          <CodeBlockItem key={item.language} value={item.language}>
            <CodeBlockContent language={item.language as BundledLanguage}>
              {item.code}
            </CodeBlockContent>
          </CodeBlockItem>
        )}
      </CodeBlockBody>
    </CodeBlock>
  );
};

export default CodeRead;
