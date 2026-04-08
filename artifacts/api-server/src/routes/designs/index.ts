import { Router } from "express";
import { ai } from "@workspace/integrations-gemini-ai";
import { db } from "@workspace/db";
import { designsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  GenerateDesignBody,
  SaveDesignBody,
  GetDesignParams,
  DeleteDesignParams,
} from "@workspace/api-zod";

const router = Router();

const SCHEMA_PROMPT = `You are an expert database architect. Given the following requirements, generate a comprehensive relational database schema.

You MUST return ONLY a valid JSON object with NO markdown formatting, NO code blocks, NO backticks, NO extra text before or after. Just raw JSON.

The JSON must have exactly this structure:
{
  "tables": [
    {
      "name": "table_name",
      "columns": [
        {
          "name": "column_name",
          "type": "SQL_TYPE",
          "constraints": ["NOT NULL", "PRIMARY KEY", etc]
        }
      ],
      "primaryKey": "column_name",
      "indexes": ["column_name_for_index"]
    }
  ],
  "relationships": [
    {
      "type": "one-to-many",
      "from": "table_name.column",
      "to": "table_name.column",
      "description": "brief description"
    }
  ],
  "sqlCommands": {
    "createStatements": [
      "CREATE TABLE table_name (...); "
    ],
    "sampleQueries": [
      "SELECT ... FROM ... WHERE ...;"
    ]
  }
}

Relationship types must be one of: "one-to-one", "one-to-many", "many-to-many".
Include 2-5 sample SELECT queries demonstrating common use cases.
Requirements:
`;

router.post("/generate", async (req, res) => {
  const parsed = GenerateDesignBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { requirements } = parsed.data;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: SCHEMA_PROMPT + requirements }],
        },
      ],
      config: {
        maxOutputTokens: 8192,
        responseMimeType: "application/json",
      },
    });

    const rawText = response.text ?? "";

    let design;
    try {
      design = JSON.parse(rawText);
    } catch {
      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();
      design = JSON.parse(cleaned);
    }

    res.json(design);
  } catch (err) {
    req.log.error({ err }, "Failed to generate design");
    res.status(500).json({ error: "Failed to generate database schema" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const [countResult, recentDesigns] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(designsTable),
      db.select().from(designsTable).orderBy(designsTable.createdAt).limit(5),
    ]);

    const allDesigns = await db.select().from(designsTable);
    const totalTables = allDesigns.reduce((sum, d) => {
      const design = d.design as { tables?: unknown[] };
      return sum + (design.tables?.length ?? 0);
    }, 0);

    res.json({
      totalDesigns: countResult[0]?.count ?? 0,
      totalTables,
      recentDesigns: recentDesigns.map((d) => ({
        ...d,
        createdAt: d.createdAt.toISOString(),
        updatedAt: d.updatedAt.toISOString(),
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats");
    res.status(500).json({ error: "Failed to get stats" });
  }
});

router.get("/", async (req, res) => {
  try {
    const designs = await db
      .select()
      .from(designsTable)
      .orderBy(designsTable.createdAt);
    res.json(
      designs.map((d) => ({
        ...d,
        createdAt: d.createdAt.toISOString(),
        updatedAt: d.updatedAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list designs");
    res.status(500).json({ error: "Failed to list designs" });
  }
});

router.post("/", async (req, res) => {
  const parsed = SaveDesignBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  try {
    const [saved] = await db
      .insert(designsTable)
      .values({
        name: parsed.data.name,
        requirements: parsed.data.requirements,
        design: parsed.data.design,
      })
      .returning();

    res.status(201).json({
      ...saved,
      createdAt: saved!.createdAt.toISOString(),
      updatedAt: saved!.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to save design");
    res.status(500).json({ error: "Failed to save design" });
  }
});

router.get("/:id", async (req, res) => {
  const parsed = GetDesignParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  try {
    const [design] = await db
      .select()
      .from(designsTable)
      .where(eq(designsTable.id, parsed.data.id));

    if (!design) {
      res.status(404).json({ error: "Design not found" });
      return;
    }

    res.json({
      ...design,
      createdAt: design.createdAt.toISOString(),
      updatedAt: design.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get design");
    res.status(500).json({ error: "Failed to get design" });
  }
});

router.delete("/:id", async (req, res) => {
  const parsed = DeleteDesignParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  try {
    await db
      .delete(designsTable)
      .where(eq(designsTable.id, parsed.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete design");
    res.status(500).json({ error: "Failed to delete design" });
  }
});

export default router;
