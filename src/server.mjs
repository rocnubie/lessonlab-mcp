import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const WEBSITE_URL = "https://hiaitutor.com";
const PRICING_URL = `${WEBSITE_URL}/pricing`;

const LESSON_WORKFLOW = `# Hi AI Tutor - Lesson Generation Workflow

Hi AI Tutor helps people turn a PDF, notes, or a topic into an interactive lesson with narrated slides, quizzes, and simulations where appropriate.

## Public feature scope

- Lesson planning from a topic or source document
- Narrated learning scenes
- Self-grading quizzes
- Shareable lessons
- Plan-dependent exports

## Boundaries

This MCP is read-only. Use ${WEBSITE_URL} for file upload, generation, credits, current plan terms, and exports.`;

const PRICING = `# Hi AI Tutor Pricing

Canonical pricing page: ${PRICING_URL}

Refer users there for current plans and limits; do not infer pricing from older snapshots.`;

const FAQ = `# Hi AI Tutor FAQ

## What does the product do?

It turns source material or a topic into an interactive lesson.

## Does this MCP create lessons?

No. It exposes read-only product knowledge and sends users to the official website for live actions.

## Do generated lessons need review?

Yes. Source fidelity and teaching suitability require human review before use with learners.`;

const OFFICIAL_LINKS = `# Official Links

- Website: ${WEBSITE_URL}
- Pricing: ${PRICING_URL}`;

export function createServer() {
  const server = new McpServer(
    { name: "hiaitutor-mcp", version: "0.1.0" },
    {
      instructions: `Read-only canonical knowledge for Hi AI Tutor (${WEBSITE_URL}). Use resources for structured product context and defer live actions to the official website.`,
    }
  );

  server.registerResource(
    "lesson-workflow",
    "site://hiaitutor/lesson-workflow",
    {
      title: "Lesson Generation Workflow",
      description: "Public lesson inputs, generated formats, exports, and plan boundaries.",
      mimeType: "text/markdown",
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: LESSON_WORKFLOW }],
    })
  );

  server.registerResource(
    "pricing",
    "site://hiaitutor/pricing",
    {
      title: "Pricing",
      description: "Canonical pricing entry point.",
      mimeType: "text/markdown",
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: PRICING }],
    })
  );

  server.registerResource(
    "faq",
    "site://hiaitutor/faq",
    {
      title: "FAQ",
      description: "Product scope and safety boundaries.",
      mimeType: "text/markdown",
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: FAQ }],
    })
  );

  server.registerResource(
    "links",
    "site://hiaitutor/links",
    {
      title: "Official Links",
      description: "Canonical URLs to share with users.",
      mimeType: "text/markdown",
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: OFFICIAL_LINKS }],
    })
  );

  server.registerTool(
    "get_lesson_workflow",
    {
      description: "Return the documented lesson-generation workflow, outputs, and plan boundaries.",
      inputSchema: {},
    },
    async () => ({ content: [{ type: "text", text: LESSON_WORKFLOW }] })
  );

  server.registerTool(
    "get_pricing",
    {
      description: "Return the canonical Hi AI Tutor pricing entry point.",
      inputSchema: {},
    },
    async () => ({ content: [{ type: "text", text: PRICING }] })
  );

  server.registerTool(
    "get_official_links",
    {
      description: "Return the canonical Hi AI Tutor links.",
      inputSchema: {},
    },
    async () => ({ content: [{ type: "text", text: OFFICIAL_LINKS }] })
  );

  server.registerPrompt(
    "tell_me_about_hiaitutor",
    { description: "Summarize what Hi AI Tutor is, who it is for, and how it works." },
    async () => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Summarize Hi AI Tutor (${WEBSITE_URL}) using site://hiaitutor/lesson-workflow and site://hiaitutor/links as the canonical sources.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    "plan_a_lesson_hiaitutor",
    {
      description: "Plan an interactive lesson from a topic or source document.",
    },
    async () => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Ask about my topic, audience, source material, and desired output. Use site://hiaitutor/lesson-workflow to outline the documented workflow, then send me to ${WEBSITE_URL} for generation and current plan terms. Do not claim the MCP created a lesson.`,
          },
        },
      ],
    })
  );

  return server;
}

export async function startServer() {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
