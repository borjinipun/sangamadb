# AGT-05: Knowledge assistant (R4)
- **Interface:** console chat. Teams and Slack later.
- **Sources:** uploaded runbooks and post-mortems (Markdown or text) with code and revision. Show a
  warning at upload: remove customer data first; reject files where `findPii` finds anything.
- **Retrieval:** chunk by heading; D1 FTS5 plus Vectorize (embedding model set by variable, namespace =
  tenant id); merge ranks. Always filter by tenant.
- **Answer rules:** use only retrieved text; every step cites `CODE rev N`; verify in code that each
  citation exists in the retrieved set; if nothing relevant, say so and recommend Tier-3 escalation.
- **Live data:** optional read-only tools with scrubbing, as for other agents.
- **No write path at all.** **Bills:** nothing.
- **Tests:** no match → refusal; invented citation rejected; other tenant's document never returned.
