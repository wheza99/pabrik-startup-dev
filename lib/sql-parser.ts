export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  defaultValue?: string;
  comment?: string;
}

export interface TableInfo {
  name: string;
  columns: ColumnInfo[];
  constraints: string[];
}

export interface TypeScriptInterface {
  name: string;
  properties: Array<{
    name: string;
    type: string;
    optional: boolean;
    comment?: string;
  }>;
}

// PostgreSQL to TypeScript type mapping
const typeMapping: Record<string, string> = {
  // UUID types
  uuid: "string",

  // String types
  "character varying": "string",
  varchar: "string",
  text: "string",
  char: "string",
  character: "string",

  // Numeric types
  integer: "number",
  int: "number",
  int4: "number",
  bigint: "number",
  int8: "number",
  smallint: "number",
  int2: "number",
  decimal: "number",
  numeric: "number",
  real: "number",
  float4: "number",
  "double precision": "number",
  float8: "number",

  // Boolean types
  boolean: "boolean",
  bool: "boolean",

  // Date/Time types
  timestamp: "Date",
  "timestamp without time zone": "Date",
  "timestamp with time zone": "Date",
  timestamptz: "Date",
  date: "Date",
  time: "string",
  timetz: "string",

  // Binary types (bytea will be handled as string in TypeScript)
  bytea: "string",

  // JSON types - using Record<string, unknown> instead of any
  json: "Record<string, unknown>",
  jsonb: "Record<string, unknown>",

  // Array types - using unknown[] instead of any[]
  array: "unknown[]",
};

export function parseCreateTableSQL(sql: string): TableInfo | null {
  try {
    // Clean up the SQL string
    const cleanSQL = sql.trim().replace(/\s+/g, " ");

    // Extract table name
    const tableNameMatch = cleanSQL.match(
      /create\s+table\s+(?:public\.)?(\w+)\s*\(/i
    );
    if (!tableNameMatch) {
      return null;
    }

    const tableName = tableNameMatch[1];

    // Extract the content between parentheses
    const contentMatch = cleanSQL.match(/\((.*)\)\s*tablespace/i);
    if (!contentMatch) {
      return null;
    }

    const content = contentMatch[1];

    // Split by commas, but be careful with nested parentheses
    const parts = splitByCommaRespectingParentheses(content);

    const columns: ColumnInfo[] = [];
    const constraints: string[] = [];

    for (const part of parts) {
      const trimmedPart = part.trim();

      if (trimmedPart.toLowerCase().startsWith("constraint")) {
        constraints.push(trimmedPart);
      } else {
        // Parse column definition
        const column = parseColumnDefinition(trimmedPart);
        if (column) {
          columns.push(column);
        }
      }
    }

    return {
      name: tableName,
      columns,
      constraints,
    };
  } catch (error) {
    console.error("Error parsing SQL:", error);
    return null;
  }
}

function splitByCommaRespectingParentheses(str: string): string[] {
  const parts: string[] = [];
  let current = "";
  let parenthesesLevel = 0;

  for (let i = 0; i < str.length; i++) {
    const char = str[i];

    if (char === "(") {
      parenthesesLevel++;
    } else if (char === ")") {
      parenthesesLevel--;
    } else if (char === "," && parenthesesLevel === 0) {
      parts.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  if (current.trim()) {
    parts.push(current.trim());
  }

  return parts;
}

function parseColumnDefinition(definition: string): ColumnInfo | null {
  try {
    // Remove extra whitespace
    const cleanDef = definition.trim().replace(/\s+/g, " ");

    // Extract column name (first word)
    const parts = cleanDef.split(" ");
    if (parts.length < 2) {
      return null;
    }

    const columnName = parts[0];

    // Extract type (could be multiple words like "character varying" or "timestamp without time zone")
    let type = "";
    let i = 1;

    // Handle complex types
    if (parts[i] === "character" && parts[i + 1] === "varying") {
      type = "character varying";
      i += 2;
    } else if (parts[i] === "timestamp") {
      if (
        parts[i + 1] === "without" &&
        parts[i + 2] === "time" &&
        parts[i + 3] === "zone"
      ) {
        type = "timestamp without time zone";
        i += 4;
      } else if (
        parts[i + 1] === "with" &&
        parts[i + 2] === "time" &&
        parts[i + 3] === "zone"
      ) {
        type = "timestamp with time zone";
        i += 4;
      } else {
        type = "timestamp";
        i += 1;
      }
    } else if (parts[i] === "double" && parts[i + 1] === "precision") {
      type = "double precision";
      i += 2;
    } else {
      type = parts[i];
      i += 1;
    }

    // Check for constraints and modifiers
    const remainingParts = parts.slice(i);
    const nullable =
      !remainingParts.includes("not") ||
      !remainingParts.some(
        (part, idx) => part === "not" && remainingParts[idx + 1] === "null"
      );

    // Check for default value
    let defaultValue: string | undefined;
    const defaultIndex = remainingParts.findIndex(
      (part) => part.toLowerCase() === "default"
    );
    if (defaultIndex !== -1 && defaultIndex + 1 < remainingParts.length) {
      defaultValue = remainingParts[defaultIndex + 1];
    }

    return {
      name: columnName,
      type,
      nullable,
      isPrimaryKey: false, // Will be determined from constraints
      isForeignKey: false, // Will be determined from constraints
      defaultValue,
    };
  } catch (error) {
    console.error("Error parsing column definition:", error);
    return null;
  }
}

export function convertToTypeScriptInterface(
  tableInfo: TableInfo
): TypeScriptInterface {
  // Convert table name to PascalCase for interface name
  const interfaceName = toPascalCase(tableInfo.name);

  // Process constraints to identify primary and foreign keys
  const primaryKeys = new Set<string>();
  const foreignKeys = new Set<string>();

  for (const constraint of tableInfo.constraints) {
    if (constraint.toLowerCase().includes("primary key")) {
      const pkMatch = constraint.match(/primary\s+key\s*\(([^)]+)\)/i);
      if (pkMatch) {
        const keys = pkMatch[1].split(",").map((k) => k.trim());
        keys.forEach((key) => primaryKeys.add(key));
      }
    }

    if (constraint.toLowerCase().includes("foreign key")) {
      const fkMatch = constraint.match(/foreign\s+key\s*\(([^)]+)\)/i);
      if (fkMatch) {
        const keys = fkMatch[1].split(",").map((k) => k.trim());
        keys.forEach((key) => foreignKeys.add(key));
      }
    }
  }

  const properties = tableInfo.columns.map((column) => {
    // Update column info with constraint information
    const isPrimaryKey = primaryKeys.has(column.name);

    // Map PostgreSQL type to TypeScript type
    let tsType = typeMapping[column.type.toLowerCase()] || "any";

    // Add special comments for UUID types
    let comment = "";
    if (column.type.toLowerCase() === "uuid") {
      comment = "UUID";
    } else if (column.type.toLowerCase() === "bytea") {
      comment = "bytea in PostgreSQL, but will be string in TypeScript";
    } else if (column.type.toLowerCase().includes("timestamp")) {
      comment = "ISO date string";
    }

    // Handle nullable types
    if (column.nullable && !isPrimaryKey) {
      tsType = `${tsType} | null`;
    }

    return {
      name: column.name,
      type: tsType,
      optional: column.nullable && !isPrimaryKey,
      comment: comment || undefined,
    };
  });

  return {
    name: interfaceName,
    properties,
  };
}

export function generateTypeScriptInterfaceCode(
  tsInterface: TypeScriptInterface
): string {
  let code = `export interface ${tsInterface.name} {\n`;

  for (const prop of tsInterface.properties) {
    const optional = prop.optional ? "?" : "";
    const comment = prop.comment ? ` // ${prop.comment}` : "";
    code += `  ${prop.name}${optional}: ${prop.type};${comment}\n`;
  }

  code += "}";
  return code;
}

function toPascalCase(str: string): string {
  return str
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join("");
}

// Main function to convert SQL DDL to TypeScript interface
export function sqlToTypeScriptInterface(sql: string): string | null {
  const tableInfo = parseCreateTableSQL(sql);
  if (!tableInfo) {
    return null;
  }

  const tsInterface = convertToTypeScriptInterface(tableInfo);
  return generateTypeScriptInterfaceCode(tsInterface);
}
