EN_DATA.push({
n: "08",
big: "System design English is a small set of moves: 'There are two options…', 'I'd lean towards… because…', 'The trade-off is…', 'If scale grows 10×, I'd…'. Master these and you can discuss any design.",
lead: "Design rounds are conversations about choices. The vocabulary is surprisingly repetitive: presenting options, choosing one with a reason, naming the cost, and explaining what changes at scale or under failure. This lesson gives you those moves as sentence frames, plus a sample conversation.",
why: "Senior and architect interviews are decided largely in design rounds, and they reward people who sound like they weigh options calmly. These phrases make you sound like that even when you're nervous.",
an: {t: "Choosing between train and flight, out loud", s: "When planning a trip with family, you naturally say: 'We could take the train or fly. The train is cheaper and we can carry more luggage, but it takes 18 hours. Since we have a wedding the next morning, I'd lean towards the flight.' That's exactly the shape of a design answer."},
sections: [
 {id: "moves", nav: "The core moves", part: "Phrase bank", h: "The core moves of a design discussion",
  blocks: [{phrases: [
   {h: "Laying out the plan", items: ["Let me start with a simple design and then improve it.", "I'll go through it request by request.", "At a high level, there are [three] main components: [A, B and C]."]},
   {h: "Presenting options", items: ["There are two main options here: [option A] and [option B].", "One approach is [A]. Another is [B].", "We could either [A] or [B]."]},
   {h: "Choosing with a reason", items: ["I'd lean towards [A], because [reason tied to the requirements].", "Given that [reads are much more frequent than writes], [A] makes more sense.", "For this use case, I'd choose [A]."]},
   {h: "Naming the trade-off", items: ["The trade-off is [lower latency] versus [slightly stale data].", "The downside of [A] is [more operational complexity].", "We gain [X], but we pay with [Y].", "That's acceptable here because [reason]."]},
   {h: "Scale and failure", items: ["If traffic grows ten times, the bottleneck would be [the database writes].", "To handle that, I'd [add a cache / shard by user ID].", "If [this service] goes down, [the requests fail over to…].", "To make sure we don't [lose data / double-charge], I'd [use idempotency keys]."]},
   {h: "Inviting the interviewer", items: ["Is there a particular part you'd like me to go deeper on?", "Does this direction make sense before I go into details?", "I can go deeper into [the data model] or [the caching layer]. Which would be more useful?"]}]}]},
 {id: "dialogue", nav: "Sample conversation", part: "Example", h: "A sample design exchange",
  blocks: [{dialogue: [["Interviewer", "How would you store the chat messages?"], ["You", "There are two main options here: a relational database like Postgres, or a wide-column store like Cassandra."], ["You", "Given that we write a lot of messages and mostly read the latest ones per conversation, I'd lean towards Cassandra, partitioned by conversation ID and sorted by time."], ["You", "The trade-off is that ad-hoc queries become harder, but we don't really need them for chat history."], ["Interviewer", "What if one group chat becomes huge?"], ["You", "Good point. Then one partition would get too big. I'd add a time bucket to the partition key, for example conversation ID plus month, so each partition stays a reasonable size."], ["Interviewer", "Makes sense."], ["You", "Is there a particular part you'd like me to go deeper on next, maybe delivery to offline users?"]]}]},
 {id: "fixes", nav: "Natural versions", part: "Fixes", h: "Natural versions",
  blocks: [{fixes: [
   ["\"We will use Kafka.\" (no reason)", "\"I'd use Kafka here, because several services need the same events and we may need to replay them.\"", "Always attach the reason."],
   ["\"This is the best design.\"", "\"For these requirements, I think this works well.\"", "Design choices depend on requirements; avoid absolute claims."],
   ["\"Cache will make it fast.\"", "\"A cache in front of the database will reduce read latency, with the trade-off of some stale reads.\"", "Name what improves and what it costs."],
   ["\"I don't know about sharding much, but…\"", "\"I'd shard by user ID, so each user's data stays on one node.\"", "Don't undermine yourself before answering."]]}]},
 {id: "drill", nav: "Speaking drill", part: "Practise", h: "Speaking drill and Claude practice",
  blocks: [{steps: [["Pick one concept card from Course 10", "For example caching or sharding."], ["Explain one decision using the four moves", "Options → choice with reason → trade-off → what changes at scale."], ["Time it: under 60 seconds", "Then do the next card."]]},
   {prompt: "Act as a senior interviewer in a system design round. Ask me to design a well-known system (for example a URL shortener, a chat app, or a notification service). Push me to make decisions: ask 'Why that choice?', 'What's the trade-off?', and 'What happens at 10 times the traffic?'. Keep your questions short. At the end, give me feedback on how clearly I presented options, justified choices, and named trade-offs, and suggest better phrasing for any awkward sentences."}]}
],
cards: [
 {id: "c-08-1", q: "Four core moves in design discussion, with a phrase each?", a: "Options ('There are two main options…'), choice ('I'd lean towards A, because…'), trade-off ('The trade-off is X versus Y'), scale/failure ('If traffic grows 10×, the bottleneck would be…')."},
 {id: "c-08-2", q: "How do you invite the interviewer to steer?", a: "'Is there a particular part you'd like me to go deeper on?' / 'Does this direction make sense before I go into details?'"},
 {id: "c-08-3", q: "Better version of 'This is the best design'?", a: "'For these requirements, I think this works well', because choices depend on requirements."}]
});
