window.CONCEPTS = [
{
 id: "mcp", emoji: "🔌", name: "Model Context Protocol (MCP)",
 lead: "An open standard for connecting AI apps to external tools and data: services write one server, apps write one client, and any compliant pair works together.",
 analogy: {emoji: "🔌", title: "USB-C", paras: [
  "One port for chargers, drives and screens from any brand. Before it, every phone had its own cable."],
  punch: "One port, any device."},
 why: {compare: {head: ["", "Without MCP", "With MCP"], rows: [["10 apps × 10 services", "100 integrations", "10 clients + 10 servers"], ["New service", "Change every app", "Write one server"]]}},
 steps: ["Pick or write a server for the system.", "Configure the host with the server.", "Discover tools (get_tools).", "Give tools to the agent.", "Limit scopes and calls."],
 uses: [{t: "Coding agent", rows: [["Servers", "GitHub, filesystem"]]}, {t: "Research agent", rows: [["Servers", "Playwright browser"]]}],
 tools: "MCP SDKs, langchain-mcp-adapters, Claude Desktop/Code, many IDEs.",
 helps: ["Reusable integrations", "Ecosystem of servers"],
 hurts: ["Untrusted servers", "Tool overload"],
 oneliner: "MCP standardises agent-to-tool integration so each service writes one server and each app one client, turning N×M integrations into N+M.",
 hook: "One port, any device."
},
{
 id: "host-client-server", emoji: "🧩", name: "MCP host, client and server",
 lead: "The host is the AI app; it runs one client per connected server; each server exposes a toolkit (tools, resources, prompts) for one system.",
 analogy: {emoji: "📺", title: "a TV with several input ports", paras: [
  "The TV (host) has an HDMI port (client) for each device (server): set-top box, console, laptop. Each device brings its own content; the TV shows it all."],
  punch: "One port per device."},
 why: {paras: ["Knowing the roles explains where auth, failures and logs live: the server talks to the external API; the client handles the connection; the host decides what the agent sees."]},
 steps: ["Host reads config.", "Starts a client per server.", "Client lists the server's tools.", "Agent calls a tool; client forwards it.", "Server executes and returns."],
 uses: [{t: "educosys_claude", rows: [["Host", "the CLI agent"], ["Servers", "GitHub, filesystem"]]}],
 tools: "MultiServerMCPClient.",
 helps: ["Debugging integrations"],
 hurts: ["Confusing client with server"],
 oneliner: "The host app runs one MCP client per server; servers expose toolkits for external systems; the agent sees the combined tools.",
 hook: "One port per device."
},
{
 id: "mcp-transports", emoji: "📡", name: "stdio vs streamable HTTP",
 lead: "Two ways a client talks to a server: stdio runs the server as a local process; streamable HTTP reaches a remote server over the network with auth.",
 analogy: {emoji: "🍳", title: "your cook vs a restaurant", paras: [
  "Telling the cook in your own kitchen what to make (stdio) vs phoning a restaurant, which needs an address and payment (HTTP + auth)."],
  punch: "Kitchen or restaurant."},
 why: {compare: {head: ["", "stdio", "Streamable HTTP"], rows: [["Where", "Local process", "Remote service"], ["Auth", "Local env vars", "Tokens/OAuth"], ["Best for", "Dev tools, personal", "Shared, multi-user"]]}},
 steps: ["Local tool? stdio (npx/python command).", "Shared or SaaS? streamable HTTP.", "Add auth for HTTP.", "Monitor latency and failures."],
 uses: [{t: "Course demos", rows: [["Transport", "stdio"]]}, {t: "Company gateway", rows: [["Transport", "HTTP"]]}],
 tools: "FastMCP mcp.run(transport=...).",
 helps: ["Choosing deployment"],
 hurts: ["Running untrusted local servers"],
 oneliner: "I use stdio for local MCP servers launched as processes and streamable HTTP with auth for remote, shared servers.",
 hook: "Kitchen or restaurant."
},
{
 id: "fastmcp-server", emoji: "🛠️", name: "Building a server with FastMCP",
 lead: "Decorate Python functions with @mcp.tool(); their signatures become input schemas and docstrings become descriptions, and any MCP host can call them.",
 analogy: {emoji: "🏪", title: "putting your shop on a delivery app", paras: [
  "List your items with clear descriptions once, and every customer on the app can order, without each customer phoning you."],
  punch: "List once, everyone can order."},
 why: {paras: ["Internal APIs become usable by every agent your company runs, with one implementation."]},
 steps: ["mcp = FastMCP(name).", "@mcp.tool() on each function with a clear docstring.", "Validate inputs; limit paths and commands.", "mcp.run(transport='stdio').", "Register in the host config."],
 uses: [{t: "Course", rows: [["Servers", "TerminalCmdRunner, EducosysFileSystem"]]}, {t: "Company", rows: [["Server", "deploy, tickets, billing APIs"]]}],
 tools: "FastMCP, MCP Python SDK.",
 helps: ["Exposing internal tools"],
 hurts: ["shell=True without limits"],
 oneliner: "With FastMCP I expose functions as MCP tools via decorators, writing strong docstrings and adding input validation and limits.",
 hook: "List once, everyone can order."
},
{
 id: "skills", emoji: "📇", name: "Agent skills (SKILL.md)",
 lead: "A folder packaging know-how for a repeated task: a SKILL.md with frontmatter (name, description, when_to_use) and instructions, plus optional scripts, templates and references.",
 analogy: {emoji: "🍛", title: "recipe cards in a kitchen drawer", paras: [
  "The cook pulls the 'biryani' card when biryani is ordered, along with the spice chart clipped to it, instead of memorising every recipe."],
  punch: "Pull the card when the dish is ordered."},
 why: {paras: ["Repeated tasks (PPTs, debugging, tests, releases) need specific steps and templates; skills make the agent consistent without bloating every prompt."]},
 steps: ["Create skills_dir/<name>/SKILL.md.", "Write frontmatter with trigger words.", "Write step-by-step instructions.", "Add scripts/templates/resources.", "Register and test triggering."],
 uses: [{t: "python_debug", rows: [["Contains", "steps + run_debugger.py"]]}, {t: "write_tests", rows: [["Contains", "steps + pytest_template.py"]]}],
 tools: "Claude skills, LangChain deepagents skills, the capstone SkillRegistry.",
 helps: ["Consistent procedures"],
 hurts: ["Vague descriptions that never trigger"],
 oneliner: "A skill is a SKILL.md with metadata and instructions plus optional scripts and templates, packaging know-how for repeated tasks.",
 hook: "Pull the card when ordered."
},
{
 id: "progressive-disclosure", emoji: "🪜", name: "Progressive disclosure",
 lead: "Load skill information in tiers: metadata for all skills always, the full body only when a request matches, and support files only when the instructions need them.",
 analogy: {emoji: "📖", title: "a book's contents page", paras: [
  "You read the contents page (metadata), open the chapter you need (body), and look at the appendix only if the chapter points you there (support files)."],
  punch: "Contents, chapter, appendix."},
 why: {paras: ["Keeps the system prompt small and focused even with dozens of skills, saving tokens and avoiding context rot."]},
 steps: ["Inject name/description/when_to_use lines.", "Provide load_skill(name).", "Return body + support file list.", "Agent reads support files via read_file.", "Measure tokens and trigger accuracy."],
 uses: [{t: "25 skills", rows: [["Always loaded", "~900 tokens of metadata"]]}],
 tools: "load_skill tool, read_file tool.",
 helps: ["Many skills", "Lower cost"],
 hurts: ["Extra tool call latency"],
 oneliner: "Progressive disclosure keeps only skill metadata in the prompt, loads the body on match and support files on demand.",
 hook: "Contents, chapter, appendix."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "mcp": {
  alt: "Left: three apps each wired to three services with tangled lines. Right: apps and services all plugging into one MCP connector.",
  key: [["Tangled wires", "custom integrations"], ["One connector", "the protocol"], ["Apps / services", "clients / servers"]],
  draw: I => [
   I.text(150, 30, "without", {size: 14, weight: 700}), I.text(450, 30, "with MCP", {size: 14, weight: 700}),
   ...[0, 1, 2].map(i => I.box(20, 60 + i * 70, 70, 44, "app")), ...[0, 1, 2].map(i => I.box(210, 60 + i * 70, 70, 44, "svc")),
   ...[0, 1, 2].flatMap(i => [0, 1, 2].map(j => `<path d="M90 ${82 + i * 70} L210 ${82 + j * 70}" class="thin"/>`)),
   ...[0, 1, 2].map(i => I.box(330, 60 + i * 70, 70, 44, "app")), ...[0, 1, 2].map(i => I.box(520, 60 + i * 70, 70, 44, "svc")),
   I.box(425, 110, 70, 90, "MCP", {accent: true}),
   ...[0, 1, 2].flatMap(i => [`<path d="M400 ${82 + i * 70} L425 155" class="thin"/>`, `<path d="M495 155 L520 ${82 + i * 70}" class="thin"/>`]),
   I.tag(150, 280, "N × M", {w: 80}), I.tag(460, 280, "N + M", {w: 80})
  ]},
 "host-client-server": {
  alt: "A TV labelled host with three ports labelled client, each connected to a device: GitHub, files, Gmail.",
  key: [["TV", "MCP host (agent app)"], ["Ports", "MCP clients"], ["Devices", "MCP servers"]],
  draw: I => [
   I.box(30, 60, 230, 170, "Host (agent app)", {accent: true}),
   ...[0, 1, 2].map(i => [`<rect x="230" y="${100 + i * 40}" width="30" height="24" rx="4" class="box-o"/>`, I.text(200, 112 + i * 40, "client", {size: 12})]),
   ...["GitHub", "Files", "Gmail"].map((t, i) => [I.arrow(264, 112 + i * 40, 380, 70 + i * 80), I.box(384, 46 + i * 80, 190, 48, null), I.text(479, 70 + i * 80, t + " server", {size: 13.5, weight: 600})]),
   I.tag(300, 278, "one client per server", {w: 180})
  ]},
 "mcp-transports": {
  alt: "Left: a cook in your own kitchen (stdio, local). Right: a phone call to a restaurant with a key icon (HTTP with auth).",
  key: [["Own kitchen", "stdio local process"], ["Phoning a restaurant", "streamable HTTP"], ["Key", "auth"]],
  draw: I => [
   I.box(20, 40, 260, 190, "Local: stdio"), I.person(90, 160, {c: "sky", label: "host"}), I.pot(210, 150, {c: "orange"}), I.text(210, 200, "server process", {size: 12.5}),
   I.box(320, 40, 260, 190, "Remote: HTTP"), I.phone(390, 140, "call"), I.arrow(420, 140, 470, 140, {accent: true}), I.box(474, 110, 90, 60, "server"), I.text(450, 210, "needs auth", {size: 12.5, weight: 600}),
   I.tag(300, 270, "kitchen or restaurant", {w: 180})
  ]},
 "fastmcp-server": {
  alt: "A Python function with an @mcp.tool decorator becomes a listing on a delivery app that several agents can order from.",
  key: [["@mcp.tool function", "your code"], ["App listing", "tool with schema + description"], ["Customers", "any MCP host"]],
  draw: I => [
   I.box(20, 50, 220, 170, "server.py"), I.text(36, 100, "@mcp.tool()", {size: 13, anchor: "start", weight: 700}), I.text(36, 126, "def run_command(cmd):", {size: 12.5, anchor: "start"}), I.text(36, 152, '  """Run a shell cmd"""', {size: 12.5, anchor: "start", cls: "t soft"}),
   I.arrow(244, 135, 300, 135, {accent: true}),
   I.box(304, 80, 130, 110, "Listing", {accent: true}), I.text(369, 128, "run_command", {size: 12.5}), I.text(369, 150, "schema + desc", {size: 11.5, cls: "t soft"}),
   ...[0, 1, 2].map(i => [I.arrow(438, 135, 490, 60 + i * 75), I.box(494, 38 + i * 75, 92, 44, null), I.text(540, 60 + i * 75, "agent " + (i + 1), {size: 12.5})]),
   I.tag(300, 266, "list once, everyone can order", {w: 230})
  ]},
 "skills": {
  alt: "A kitchen drawer with recipe cards labelled python_debug, write_tests, release; one card pulled out with a spice chart clipped to it.",
  key: [["Drawer", "skills_dir"], ["Recipe card", "SKILL.md"], ["Clipped chart", "scripts / templates"]],
  draw: I => [
   I.box(30, 140, 300, 120, "skills_dir"),
   ...["python_debug", "write_tests", "release"].map((t, i) => [`<rect x="${50 + i * 92}" y="170" width="84" height="70" rx="6" class="box"/>`, I.text(92 + i * 92, 205, t, {size: 10.5, weight: 600})]),
   I.arrow(180, 136, 380, 90, {accent: true}),
   I.box(384, 30, 200, 130, "write_tests/SKILL.md", {accent: true}), I.text(400, 80, "name, description", {size: 12, anchor: "start"}), I.text(400, 104, "steps 1…5", {size: 12, anchor: "start"}),
   `<rect x="470" y="170" width="114" height="60" rx="6" class="box-d"/>`, I.text(527, 200, "template.py", {size: 12}),
   I.tag(450, 268, "pull the card when needed", {w: 210})
  ]},
 "progressive-disclosure": {
  alt: "Three stacked steps: contents page (all skill names), chapter (one skill body), appendix (a support file).",
  key: [["Contents page", "metadata always loaded"], ["Chapter", "skill body on match"], ["Appendix", "support files on demand"]],
  draw: I => [
   I.box(30, 190, 180, 70, null), I.text(120, 216, "Tier 1: names", {size: 13.5, weight: 700}), I.text(120, 238, "always", {size: 12, cls: "t soft"}),
   I.box(210, 120, 180, 70, null, {accent: true}), I.text(300, 146, "Tier 2: body", {size: 13.5, weight: 700}), I.text(300, 168, "on match", {size: 12, cls: "t soft"}),
   I.box(390, 50, 180, 70, null), I.text(480, 76, "Tier 3: files", {size: 13.5, weight: 700}), I.text(480, 98, "if needed", {size: 12, cls: "t soft"}),
   I.tag(160, 60, "contents → chapter → appendix", {w: 240})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
