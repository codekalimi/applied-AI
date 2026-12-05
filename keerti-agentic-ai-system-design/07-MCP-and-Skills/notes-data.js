window.NOTES = {
brand: "Lesson 07 · MCP + Skills",
footer: "A visual explanation of Days 8 and 9 of Keerti Purswani's Agentic AI System Design course (Educosys), written from the class recordings, the whiteboard pages, the 'MCP' code document and the skills section of the 'Educosys Claude Capstone Project' document.",
hero: {
 h1: "MCP is a standard plug for giving an agent tools from outside (GitHub, files, browsers). Skills are packaged know-how the agent loads only when needed. One extends what an agent can do; the other, how it does it.",
 lead: "Day 8 introduces the <b>Model Context Protocol (MCP)</b>: an app (the <b>MCP host</b>) runs <b>clients</b> that connect to <b>servers</b>, each offering a toolkit (GitHub, filesystem, Gmail, Playwright), over a <b>transport</b> (stdio or streamable HTTP). LangChain's <code>langchain-mcp-adapters</code> and <code>MultiServerMCPClient</code> turn server tools into agent tools; you can also write your own server with <b>FastMCP</b>. Day 9 adds <b>skills</b>: folders with a <code>SKILL.md</code> (frontmatter + instructions) plus optional scripts, templates and references, loaded through <b>progressive disclosure</b>, and wires both into educosys_claude.",
 three: "Use MCP when the agent needs to reach a system: connect to an existing server (or write one with FastMCP), get its tools, and give them to the agent with call limits. Use skills when the agent keeps repeating a task that needs specific instructions: write a SKILL.md, list only names and descriptions in the system prompt, and let the agent load the full skill and its support files when the request matches. Together they make an agent extensible without changing its code.",
 stations: [["why", "Why MCP", "N×M integrations"], ["arch", "Architecture", "Host, client, server", 1], ["transport", "Transports", "stdio, streamable HTTP"], ["code", "Using MCP servers", "GitHub, FS, Playwright", 1], ["custom", "Your own server", "FastMCP"], ["skills", "Skills", "Packaged know-how", 1], ["disclosure", "Progressive disclosure", "Three tiers"], ["capstone", "In educosys_claude", "MCP + skills wired in"]]
},
sections: [
{id: "live", nav: "From the class", part: "From the live classes", h2: "Clarifications from the Day 8 and Day 9 sessions",
 html: `<div class="grid2">
 <div class="card"><h4>Building on the capstone first</h4><p>Day 8 opened by adding hybrid retrieval (Qdrant sparse + dense, 1536-dimension embeddings), short-term memory with a summariser in config.yaml, and file/terminal tools to educosys_claude, then a quick HNSW intuition: a layered graph lets search skip most nodes instead of visiting them one by one.</p></div>
 <div class="card"><h4>A real near-miss</h4><p>With file tools enabled, the agent removed the .memory directory even though the delete tool had been taken out: it found another way (a terminal command). Tool restrictions must cover every path to an action, which is why lesson 08's guardrails matter.</p></div>
 <div class="card"><h4>How the LLM sees MCP tools</h4><p>The GitHub server's <code>create_or_update_file</code> tool arrives with a name, a description and arguments (repository owner, path, content…). That description is all the model uses to decide, exactly like a tool you write yourself.</p></div>
 <div class="card"><h4>One client per server, no code changes</h4><p>"Do I create only one client? No. It depends on the number of servers." Servers live in a JSON config; adding another server doesn't change the code, since it's loaded and a client is created. stdio servers run as subprocesses. You could even expose your own coding agent as an MCP server.</p></div>
 <div class="card"><h4>Why skills, not a long prompt</h4><p>PDF or PPT instructions (theme, header, footer, page numbers…) are "too long to be a prompt". Ten of those in every prompt is wasteful, so only name and description are always loaded and the rest comes when needed.</p></div>
 <div class="card"><h4>Untrusted skills are a risk</h4><p>A student asked about skills from outside sources. A skill's instructions "can be anything", including malicious steps, so read them or use verified sources only, and keep tool permissions tight.</p></div>
 </div>`},
{id: "why", nav: "Why MCP", part: "Why a protocol", h2: "Without a standard, every agent writes its own integration for every tool",
 html: `<div class="two"><div>
 <p>On the whiteboard: <b>standardisation / protocol</b>. If 10 agent apps each integrate 10 services (GitHub, Slack, Gmail…), that's 100 custom integrations. With a protocol, each service writes <b>one server</b> and each app writes <b>one client</b>: 10 + 10.</p>
 <p>A server exposes a <b>toolkit</b> (a set of tools; servers can also expose resources and prompts). The agent doesn't care how GitHub's API works; it sees tools like "list repository files".</p>
 </div><div>
 <div class="analogy"><h4>Analogy: USB-C</h4><p>Before USB-C every phone had its own charger. Now one port fits chargers, drives and screens from any brand. MCP is that port for agents: any compliant server plugs into any compliant host.</p></div>
 </div></div>`},
{id: "arch", nav: "Architecture", part: "Host, clients and servers", h2: "The app is the host; it keeps one client per server",
 html: `<div data-w="mcpsteps"></div>
 <div class="flowbox" style="margin-top:12px"><span class="n o">MCP host (your agent app)</span><span class="a">→</span><span class="n">client 1 ↔ GitHub server</span><span class="a">·</span><span class="n">client 2 ↔ filesystem server</span><span class="a">·</span><span class="n">client 3 ↔ Gmail server</span><span class="a">·</span><span class="n">…</span></div>`},
{id: "transport", nav: "Transports", part: "How client and server talk", h2: "stdio for local servers, streamable HTTP for remote ones",
 html: `<div class="grid2"><div class="card"><h4>stdio</h4><p>The host starts the server as a local process (<code>npx …</code>, <code>python server.py</code>, docker) and talks over standard input/output. Simple, fast, local. Used in all the course demos.</p></div>
 <div class="card"><h4>Streamable HTTP</h4><p>The server runs somewhere else (a company service, a SaaS) and the client talks over HTTP, with authentication. Used for shared, remote or multi-user servers.</p></div></div>
 <div class="analogy" style="margin-top:14px"><h4>Analogy: talking to a cook</h4><p>stdio is talking to the cook in your own kitchen. Streamable HTTP is calling a restaurant to order: same request, different channel, and now you need an address and payment (auth).</p></div>`},
{id: "code", nav: "Using servers", part: "Using existing MCP servers", h2: "MultiServerMCPClient + create_agent: a few lines connect GitHub, filesystem or a browser",
 html: `<div class="two"><div>
 <div class="term">client = MultiServerMCPClient({
  "github": {
    "command": "npx",
    "args": ["-y", "@modelcontextprotocol/server-github"],
    "env": {"GITHUB_PERSONAL_ACCESS_TOKEN": TOKEN},
    "transport": "stdio"},
  "filesystem": {
    "command": "npx",
    "args": ["-y", "@modelcontextprotocol/server-filesystem", PATH],
    "transport": "stdio"}})
tools = await client.get_tools()
agent = create_agent("openai:gpt-4o-mini", tools)
await agent.ainvoke({"messages": "what files are in repo X?"})</div>
 </div><div>
 <ul class="clean"><li><b>GitHub server</b>: list repo files, read code, issues, PRs (needs a token).</li><li><b>Filesystem server</b>: list, read, create files, limited to the directories you pass.</li><li><b>Playwright server</b>: drive a real browser ("go to Google, search MCP, summarise the top result").</li></ul>
 <div class="card bad"><h4>Browser agents loop</h4><p>The Playwright demo adds <code>ModelCallLimitMiddleware(run_limit=15)</code> and <code>ToolCallLimitMiddleware</code> (5 each for navigate, snapshot, click) with <code>exit_behavior="end"</code>, so a confused agent can't click forever.</p></div>
 </div></div>`},
{id: "custom", nav: "Own server", part: "Writing your own MCP server", h2: "FastMCP: decorate Python functions and they become tools any MCP host can use",
 html: `<div class="two"><div>
 <div class="term">mcp = FastMCP("TerminalCmdRunner")

@mcp.tool()
def run_command(command: str) -> str:
    """Run a shell command and return its output"""
    r = subprocess.run(command, shell=True,
                       capture_output=True, text=True)
    return r.stdout + r.stderr or "(no output)"

if __name__ == "__main__":
    mcp.run(transport="stdio")</div>
 </div><div>
 <p>The course builds two: a <b>terminal command runner</b> (run_command, run_in_directory) and a tiny <b>filesystem server</b> (addFile, addFolder). The docstring becomes the tool description the LLM reads, so write it well.</p>
 <div class="card bad"><h4>Careful</h4><p><code>shell=True</code> with LLM-chosen commands is powerful and dangerous. Real servers need allow-lists, a working-directory limit, timeouts and approval for destructive commands (lesson 08).</p></div>
 </div></div>`},
{id: "skills", nav: "Skills", part: "Skills", h2: "Repeated tasks need instructions, references, examples and scripts: package them as a skill",
 html: `<div class="two"><div>
 <p>From the whiteboard: making a PPT needs instructions about slide count, theme, colours, header and footer; designing software needs a tech stack and conventions. Typing that into the prompt every time is wasteful. A <b>skill</b> packages <b>English instructions, references/examples and scripts</b> for a repeated task.</p>
 <div class="term">skills_dir/
  python_debug/
    SKILL.md        <span class="d"># required: frontmatter + instructions</span>
    scripts/        <span class="d"># optional helpers</span>
    resources/      <span class="d"># optional reference docs</span>
  write_tests/
    SKILL.md
    templates/pytest_template.py</div>
 </div><div>
 <div class="term">---
name: python_debug
description: Debug Python errors and tracebacks
when_to_use: error, traceback, exception
---
You are an expert Python debugger. Follow these steps...
1. Ask for the full traceback if not provided.
...</div>
 <div class="analogy"><h4>Analogy: recipe cards in a kitchen drawer</h4><p>The cook doesn't memorise every dish. The drawer has cards labelled "biryani", "dosa"; when someone orders biryani, the cook pulls that card (and any spice chart clipped to it).</p></div>
 </div></div>`},
{id: "disclosure", nav: "Progressive disclosure", part: "Progressive disclosure", h2: "Load names first, full instructions when relevant, support files only if needed",
 html: `<div data-w="tiers"></div>
 <div class="card" style="margin-top:14px"><h4>Why not just put every skill in the system prompt?</h4><p>With 30 skills of 2,000 tokens each, every call would carry 60,000 tokens of mostly irrelevant instructions: costly, slow, and it dilutes attention (lesson 04's context rot). A one-line listing per skill costs a few hundred tokens.</p></div>`},
{id: "capstone", nav: "In the capstone", part: "MCP and skills in educosys_claude", h2: "A SkillRegistry, a load_skill tool, and MCP servers configured per project",
 html: `<div class="two"><div>
 <ol class="steps"><li><b>SkillRegistry.load()</b> walks the skills folder, parses every SKILL.md (regex splits frontmatter and body; YAML parsed), skips folders without one, and can hot-reload.</li><li><b>build_skills_prompt()</b> returns only "name: description | when_to_use" lines, appended to the system prompt at startup.</li><li><b>load_skill(name)</b> returns the full body plus a list of support files (not their contents), raising SkillNotFoundError with the available names otherwise.</li><li>The agent reads support files with <code>read_file</code> if the instructions mention them.</li><li><b>MCP</b>: GitHub and filesystem servers configured in a config file, with the project's working directory as the filesystem root.</li></ol>
 </div><div>
 <div class="card"><h4>Skills vs MCP vs tools</h4><table class="stack"><tr><th></th><th>Gives the agent</th></tr><tr><td>Tool</td><td>One action (a function)</td></tr><tr><td>MCP server</td><td>A standard toolkit for an external system</td></tr><tr><td>Skill</td><td>Know-how: instructions, examples, scripts for a task</td></tr></table></div>
 </div></div>`}
],
widgets: {
 mcpsteps: {type: "steps", title: "One request through MCP", items: [
  ["1 · Host starts clients", "<p>The agent app (host) reads its config and starts one MCP client per server (GitHub, filesystem…).</p>"],
  ["2 · Discover tools", "<p>Each client asks its server what tools it offers (name, description, input schema). <code>get_tools()</code> collects them.</p>"],
  ["3 · Agent picks a tool", "<p>The LLM sees all the tools and decides, e.g., <code>list_repository_files</code>.</p>"],
  ["4 · Client calls server", "<p>The matching client sends the call over the transport; the server talks to GitHub's API.</p>"],
  ["5 · Result back", "<p>The server returns the result; it becomes a tool message the LLM reads to answer or call the next tool.</p>"]]},
 tiers: {type: "tabs", title: "The three tiers", items: [
  ["Tier 1 · Metadata", "<div class='card'><h4>Always loaded</h4><p>name + description + when_to_use for every skill, in the system prompt. Tiny.</p></div>", "<div class='term'>=== Available Skills ===\n- python_debug: Debug Python errors | when_to_use: error, traceback\n- write_tests: Generate pytest tests | when_to_use: test, coverage</div>"],
  ["Tier 2 · Body", "<div class='card'><h4>Loaded on match</h4><p>When a request matches, the agent calls <code>load_skill</code> and gets the full instructions.</p></div>", "<div class='term'>load_skill(\"python_debug\")\n→ You are an expert Python debugger...\n--- Support Files Available ---\n  .../scripts/run_debugger.py</div>"],
  ["Tier 3 · Support files", "<div class='card'><h4>Read if needed</h4><p>Scripts, templates and references are listed, and read with <code>read_file</code> only when the instructions call for them.</p></div>", "<div class='term'>read_file(\".../templates/pytest_template.py\")</div>"]]}
},
oneline: "MCP is a protocol where a host app runs one client per server (GitHub, filesystem, Playwright, or your own FastMCP server) over stdio or streamable HTTP, turning external systems into agent tools; skills are SKILL.md packages of instructions, examples and scripts loaded by progressive disclosure (names always, body on match, support files if needed).",
qa: [
 ["What problem does MCP solve?", "It standardises how agents connect to tools, turning N×M custom integrations into N clients + M servers.", ""],
 ["What are host, client and server?", "The host is the agent app; it runs one client per server; each server exposes a toolkit for a system.", ""],
 ["What transports does MCP use?", "stdio for local process servers, streamable HTTP for remote servers.", ""],
 ["How do you use MCP tools in LangChain?", "MultiServerMCPClient with server configs, get_tools(), then pass them to create_agent.", ""],
 ["How do you build an MCP server?", "FastMCP: decorate functions with @mcp.tool(), docstrings become descriptions, run with a transport.", ""],
 ["Why limit tool calls for browser agents?", "They can loop; ModelCallLimit and ToolCallLimit middleware stop runaway runs.", ""],
 ["What's in a skill?", "A folder with SKILL.md (frontmatter: name, description, when_to_use; body: instructions) plus optional scripts, templates, resources.", ""],
 ["What is progressive disclosure?", "Load only skill metadata into the prompt; load the full body on match; read support files only when needed.", ""],
 ["Skill vs tool vs MCP server?", "A tool is one action; an MCP server is a standard toolkit for a system; a skill is know-how for a task.", ""],
 ["What are MCP security risks?", "Over-powerful servers, prompt injection through tool outputs, leaked tokens; restrict scopes, approve actions, trust only vetted servers.", ""]
],
gloss: [
 ["MCP", "Model Context Protocol: a standard for connecting agents to tools and data."],
 ["MCP host", "The application running the agent and MCP clients."],
 ["MCP client", "Connection from the host to one server."],
 ["MCP server", "A program exposing tools (and resources, prompts) for a system."],
 ["Toolkit", "The set of tools one server offers."],
 ["stdio", "Transport over a local process's standard input/output."],
 ["Streamable HTTP", "Transport for remote MCP servers."],
 ["MultiServerMCPClient", "LangChain adapter connecting to several MCP servers."],
 ["FastMCP", "Python library to build MCP servers with decorators."],
 ["Playwright MCP", "Server that lets an agent drive a browser."],
 ["ToolCallLimitMiddleware", "Stops an agent after N calls to a tool."],
 ["Skill", "A packaged set of instructions, examples and scripts for a task."],
 ["SKILL.md", "The required file of a skill: frontmatter + instructions."],
 ["Progressive disclosure", "Loading skill details in tiers, only as needed."],
 ["SkillRegistry", "The capstone's in-memory catalogue of skills."]
]
};
