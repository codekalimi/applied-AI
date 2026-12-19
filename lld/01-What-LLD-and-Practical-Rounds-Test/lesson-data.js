LC_DATA.push({
n: "01",
big: "LLD rounds reward clean, extensible models that work; practical rounds reward working, tested code built step by step; concurrency rounds reward code that stays correct when threads interleave.",
lead: "Between 'solve this algorithm' and 'design Twitter' sits a third kind of round that many strong candidates underprepare: design and build real classes, or real working code, in 45–60 minutes. This lesson explains the three variants, where candidates commonly report them, and what interviewers score.",
why: "Several of your target companies are commonly reported to use these rounds heavily. They're very learnable: a method, a handful of patterns, and practice on 10–15 classic problems takes you a long way.",
an: {t: "Designing a modular kitchen", s: "A good modular-kitchen designer doesn't start drilling. They ask how the family cooks, list the units (sink, hob, tall unit), decide how they connect (standard sizes, so a drawer can be swapped later), then build the most-used part first. If the family later wants a dishwasher, it slots in without breaking the counter. LLD is the same: clear units, clean connections, easy to extend."},
sections: [
 {id: "types", nav: "Three round types", part: "Know the format", h: "Three kinds of 'build it' rounds",
  blocks: [{table: {cols: ["Round", "What you do", "Commonly reported at", "Scored on"], rows: [
   ["Low-level / object-oriented design (LLD)", "Design classes and interfaces for a small system (parking lot, cache, expense sharing), then code the core", "Rippling, Atlassian, Microsoft, many product companies", "Modelling, separation of responsibilities, extensibility, code quality, communication"],
   ["Concurrency / multithreading", "Write thread-safe code: blocking queues, ordered execution, rate limiters, worker pools", "Databricks; systems-heavy teams at others", "Correctness under interleaving, no deadlocks, choosing the right primitive, explaining guarantees"],
   ["Practical coding", "Build working code from a written spec in a real editor, in stages, often with tests; or fix bugs in an existing codebase", "Stripe; also Rippling and others", "Working code, incremental delivery, tests, reading specs carefully, clean structure"]]}},
   {callout: {cls: "warn", t: "Check before each loop", s: "These are patterns from public candidate reports, not official formats. Ask your recruiter what each round covers; they usually tell you ('a design round focused on object-oriented code', 'a practical coding round in your own IDE')."}}]},
 {id: "vs", nav: "How it differs", part: "Positioning", h: "How LLD differs from algorithms and system design",
  blocks: [{table: {cols: ["", "Algorithms (Course 12)", "LLD (this course)", "System design (Courses 10–11)"], rows: [
   ["Unit of design", "A function", "Classes, interfaces, modules", "Services, databases, queues"],
   ["Main question", "Is it correct and efficient?", "Is it clean, correct and easy to extend?", "Does it scale and stay reliable?"],
   ["Typical output", "20–30 lines", "100–200 lines across several classes", "Boxes and arrows, no code"],
   ["Follow-ups", "Better complexity", "'Add a new vehicle type / payment method / eviction policy'", "10× scale, failures, consistency"]]}}]},
 {id: "rubric", nav: "What's scored", part: "The rubric", h: "What interviewers score in LLD",
  blocks: [{grid: [["Requirements and scope", "Asked good questions; picked a sensible core; said what's out of scope."], ["Modelling", "Right entities and relationships; responsibilities in the right class."], ["Extensibility", "New types or rules can be added without rewriting existing code (interfaces, strategies)."], ["Code quality", "Readable names, small methods, no duplication, sensible errors, type hints."], ["Correctness", "Edge cases handled; it would actually run; a quick test or walkthrough."], ["Communication", "Explains trade-offs and alternatives while designing; adapts to follow-ups."]], cols: 3}]},
 {id: "mistakes", nav: "Common mistakes", part: "Avoid", h: "Common mistakes",
  blocks: [{table: {cols: ["Mistake", "Instead"], rows: [
   ["Drawing 15 classes before writing any code", "5–7 core classes, then code the main flow"],
   ["One 'Manager' class that does everything", "Split responsibilities; the manager coordinates, others do the work"],
   ["Inheritance for every variation", "Prefer composition and strategies; inherit only for true is-a relationships"],
   ["Forcing design patterns everywhere", "Use a pattern only when it solves a stated change (Lesson 03)"],
   ["Ignoring concurrency when asked 'what if two users book at once?'", "Name the race and the fix (lock, atomic operation), Lessons 10–12"],
   ["Never running or walking through the code", "Trace the main flow with a tiny example before time is up"]]}}]}
],
cards: [
 {id: "c-01-1", q: "What three 'build it' round types does this course prepare you for?", a: "Low-level/object-oriented design, concurrency/multithreading, and practical coding (working, tested code from a spec)."},
 {id: "c-01-2", q: "Six things scored in an LLD round?", a: "Requirements and scope, modelling, extensibility, code quality, correctness, communication."},
 {id: "c-01-3", q: "How is LLD different from system design?", a: "LLD designs classes and interfaces and writes code (~100–200 lines); system design designs services and data stores at scale, without code."}]
});
