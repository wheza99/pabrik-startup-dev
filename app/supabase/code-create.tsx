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

interface CodeCreateProps {
  tableName: string;
}

const CodeCreate = ({ tableName }: CodeCreateProps) => {
  const capitalizedTableName =
    tableName.charAt(0).toUpperCase() + tableName.slice(1);

  const code = [
    {
      language: "tsx",
      filename: "your-file.tsx",
      code: `// Create table for ${tableName}
const [new${capitalizedTableName}, setNew${capitalizedTableName}] = useState({});

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  const { error } = await supabase
    .from("${tableName}s")
    .insert(new${capitalizedTableName})
    .single();
  if (error) {
    console.error("Error creating table:", error.message);
    return;
  }
  setNew${capitalizedTableName}({});
};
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

export default CodeCreate;
