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

interface CodeUpdateProps {
  tableName: string;
}

const CodeUpdate = ({ tableName }: CodeUpdateProps) => {
  const capitalizedTableName =
    tableName.charAt(0).toUpperCase() + tableName.slice(1);

  const code = [
    {
      language: "tsx",
      filename: "your-file.tsx",
      code: `// Update data in ${tableName} table
const [selected${capitalizedTableName}, setSelected${capitalizedTableName}] = useState({});
const [new${capitalizedTableName}Data, setNew${capitalizedTableName}Data] = useState({});

const handleUpdate = async (id: string) => {
  const { error } = await supabase
    .from("${tableName}s")
    .update(new${capitalizedTableName}Data)
    .eq("id", id);
  if (error) {
    console.error("Error updating table:", error.message);
    return;
  }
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

export default CodeUpdate;
