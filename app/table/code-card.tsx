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
import {
  sqlToTypeScriptInterface,
  parseCreateTableSQL,
  convertToTypeScriptInterface,
} from "@/lib/sql-parser";

interface CodeCardProps {
  tableName: string;
}

const CodeCard = ({ tableName }: CodeCardProps) => {
  // Check if tableName contains SQL DDL
  const isSQLDDL = tableName.toLowerCase().includes("create table");

  let generatedCode = "";

  if (isSQLDDL) {
    // Parse SQL DDL and generate TypeScript interface
    const interfaceCode = sqlToTypeScriptInterface(tableName);

    // Parse table info for dynamic component generation
    const tableInfo = parseCreateTableSQL(tableName);
    const tsInterface = tableInfo
      ? convertToTypeScriptInterface(tableInfo)
      : null;

    if (interfaceCode && tableInfo && tsInterface) {
      // Generate complete data table component with CRUD operations
      const tablePascalCase = tsInterface.name;
      const tableLowerCase = tableInfo.name.toLowerCase();

      // Generate column definitions dynamically
      const columnDefs = tsInterface.properties
        .filter((prop) => prop.name !== "id") // Skip id column for display
        .map((prop) => {
          const isNumeric = prop.type.includes("number");
          const isDate = prop.type.includes("Date");
          const isJSON =
            prop.type.includes("Record<string, unknown>") ||
            prop.type.includes("unknown[]");

          return `  {
    accessorKey: "${prop.name}",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        ${prop.name.charAt(0).toUpperCase() + prop.name.slice(1)}
        <ArrowUpDown />
      </Button>
    ),
    cell: ({ row }) => {
      const value = row.getValue("${prop.name}") as ${
            isJSON ? "unknown" : prop.type
          };
      ${
        isDate
          ? `
      if (value instanceof Date) {
        return <div>{value.toLocaleDateString()}</div>;
      }
      return <div>{value?.toString() || ''}</div>;`
          : isNumeric
          ? `
      return <div className="text-right font-medium">{String(value || '')}</div>;`
          : isJSON
          ? `
      return <div className="capitalize">{typeof value === 'object' ? JSON.stringify(value) : String(value || '')}</div>;`
          : `
      return <div className="capitalize">{String(value || '')}</div>;`
      }
    },
  }`;
        })
        .join(",\n");

      // Generate form fields dynamically
      const formFields = tsInterface.properties
        .filter(
          (prop) =>
            prop.name !== "id" &&
            prop.name !== "created_at" &&
            prop.name !== "updated_at"
        )
        .map((prop) => {
          const fieldName = prop.name;
          const fieldLabel =
            fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
          const isOptional = prop.optional;

          return `          <div className="grid gap-3">
            <Label htmlFor="${fieldName}">${fieldLabel}${
            !isOptional ? " *" : ""
          }</Label>
            <Input 
              id="${fieldName}" 
              name="${fieldName}"
              value={formData.${fieldName} || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, ${fieldName}: e.target.value }))}
              ${!isOptional ? "required" : ""}
            />
          </div>`;
        })
        .join("\n");

      generatedCode = `"use client";

${interfaceCode}

import * as React from "react";
import { useState, useEffect } from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronDown, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Sample data - replace with actual data from Supabase
const sampleData: ${tablePascalCase}[] = [];

export default function ${tablePascalCase}DataTable() {
  const [data, setData] = useState<${tablePascalCase}[]>(sampleData);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const [isCardOpen, setIsCardOpen] = useState(false);
  const [editData, setEditData] = useState<${tablePascalCase} | null>(null);

  // CRUD Operations using Supabase
  const fetch${tablePascalCase}s = async () => {
    const { error, data: fetchedData } = await supabase
      .from("${tableLowerCase}s")
      .select("*");
    if (error) {
      console.error("Error fetching ${tableLowerCase}s:", error.message);
      return;
    }
    setData(fetchedData || []);
  };

  const handleCreate = async (newData: Partial<${tablePascalCase}>) => {
    const { error } = await supabase
      .from("${tableLowerCase}s")
      .insert(newData)
      .single();
    if (error) {
      console.error("Error creating ${tableLowerCase}:", error.message);
      return;
    }
    fetch${tablePascalCase}s();
  };

  const handleUpdate = async (id: string, updateData: Partial<${tablePascalCase}>) => {
    const { error } = await supabase
      .from("${tableLowerCase}s")
      .update(updateData)
      .eq("id", id);
    if (error) {
      console.error("Error updating ${tableLowerCase}:", error.message);
      return;
    }
    fetch${tablePascalCase}s();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from("${tableLowerCase}s")
      .delete()
      .eq("id", id);
    if (error) {
      console.error("Error deleting ${tableLowerCase}:", error.message);
      return;
    }
    fetch${tablePascalCase}s();
  };

  const handleEdit = (record: ${tablePascalCase}) => {
    setEditData(record);
    setIsCardOpen(true);
  };

  const handleSave = (formData: Partial<${tablePascalCase}>) => {
    if (editData) {
      handleUpdate(editData.id, formData);
    } else {
      handleCreate(formData);
    }
  };

  // Define columns inside component where handleEdit and handleDelete are available
  const columns: ColumnDef<${tablePascalCase}>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
${columnDefs},
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const record = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleEdit(record)}>
                Edit ${tablePascalCase}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleDelete(record.id)}>
                Delete ${tablePascalCase}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  useEffect(() => {
    fetch${tablePascalCase}s();
  }, []);

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  return (
    <div className="w-full">
      <div className="flex justify-between py-4 gap-2">
        <Input
          placeholder="Filter records..."
          value={(table.getColumn("${
            tsInterface.properties.find((p) => p.name !== "id")?.name || "name"
          }")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("${
              tsInterface.properties.find((p) => p.name !== "id")?.name ||
              "name"
            }")?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="ml-auto">
                Columns <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button 
            variant="outline" 
            onClick={() => {
              setEditData(null);
              setIsCardOpen(true);
            }}
          >
            New ${tablePascalCase}
          </Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="text-muted-foreground flex-1 text-sm">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
      
      {/* Card Component for Create/Edit */}
      {isCardOpen && (
        <${tablePascalCase}Card 
          onClose={() => {
            setIsCardOpen(false);
            setEditData(null);
          }}
          editData={editData}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

// Card Component Definition
function ${tablePascalCase}Card({ 
  onClose, 
  editData, 
  onSave 
}: {
  onClose: () => void;
  editData?: ${tablePascalCase} | null;
  onSave: (data: Partial<${tablePascalCase}>) => void;
}) {
  const [formData, setFormData] = useState<Partial<${tablePascalCase}>>({});

  useEffect(() => {
    if (editData) {
      setFormData(editData);
    } else {
      setFormData({});
    }
  }, [editData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setFormData({});
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-md mx-4">
        <CardHeader>
          <CardTitle>
            {editData ? \`Edit \${editData.id}\` : \`Create New ${tablePascalCase}\`}
          </CardTitle>
          <CardDescription>
            {editData ? 'Make changes to the record here.' : 'Add a new record to the table.'}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent>
            <div className="grid gap-4">
${formFields}
            </div>
          </CardContent>
          <CardFooter className="flex justify-between pt-8">
            <div className="flex w-full items-center justify-end space-x-2 ">
              <Button variant="outline" type="button" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">
                {editData ? 'Update' : 'Create'} ${tablePascalCase}
              </Button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
        `; // Error parsing SQL DDL\n// Please check your SQL syntax`;
    }
  } else {
    generatedCode = `// Please input the sql migration for table schema`;
  }

  const code = [
    {
      language: "tsx",
      filename: isSQLDDL ? "types.ts" : "your-file.tsx",
      code: generatedCode,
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

export default CodeCard;
