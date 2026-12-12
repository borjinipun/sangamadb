# App spec: Connector (`connector/`, .NET 10)

Runs as a hardened container or Windows service inside the customer network. Outbound HTTPS only
(TLS 1.3 set in the client, with a client certificate). It listens on no port.

## Projects
- `Sangama.Scrubber`: library using `Microsoft.SqlServer.TransactSql.ScriptDom`
- `Sangama.Connector`: worker service (poll, collect, benchmark, execute)
- `Sangama.Lint`: command-line tool for CI pipelines

## Tool catalog (fixed; the cloud can only name a tool and pass validated parameters)
`sql.blocking_tree`, `sql.wait_stats`, `sql.log_space`, `sql.job_history`, `sql.error_log_codes`,
`querystore.top_regressions`, `sql.index_usage`, `sql.schema_metadata`, `security.principal_check`,
`clone.benchmark`. Each is a hand-written parameterised query shipped with the connector.
There is no "run this SQL" tool.

Collection: command timeout 5 s, `SET LOCK_TIMEOUT 1000`, read uncommitted isolation, at most one
concurrent diagnostic per instance, capped row counts.

## Scrubber [careful]
Everything leaving the network passes through it. **Fail closed:** if it cannot parse something, that
item is not sent.
- Replace every literal (string, N-string, number, date, binary, money) with `@p1…`, by visiting the
  parsed tree, never with regular expressions.
- Remove all comments.
- Execution plan XML: send an allow-list of operator names, object names, row and cost numbers only.
  Drop `StatementText`, `ScalarString`, `ConstValue`, `ParameterCompiledValue`, `ParameterRuntimeValue`.
- Error log, job history and deadlock graphs: send codes, severities, ids and resource names, never
  message text or input buffers.
- Object definitions (views, procedures, filtered indexes, constraints): scrub literals too.
- Statistics histograms: never collected.
- Logins and host names: replace with a keyed hash (key stays local); the console can show them only
  if the customer turns this off.
- Names of tables and columns still leave. Offer a customer deny-list that masks chosen names.
- Output `literalsRemoved` and `scrubberVersion`.

Tests: a corpus of at least 100 statements with planted canary values in literals, comments, plans and
error text. No canary may appear in any serialised output.

## Database accounts
Start from this, and verify each grant on a test instance of every supported version.
```sql
USE [master];
CREATE LOGIN [CORP\svc_sangama_ro] FROM WINDOWS;
GRANT VIEW SERVER STATE TO [CORP\svc_sangama_ro];
GRANT VIEW ANY DEFINITION TO [CORP\svc_sangama_ro];
USE [msdb];                       -- needed for job history; the source script omits it
CREATE USER [CORP\svc_sangama_ro] FOR LOGIN [CORP\svc_sangama_ro];
GRANT SELECT ON dbo.sysjobs TO [CORP\svc_sangama_ro];
GRANT SELECT ON dbo.sysjobhistory TO [CORP\svc_sangama_ro];
USE [CoreBankingDB];              -- repeat per user database
CREATE USER [CORP\svc_sangama_ro] FOR LOGIN [CORP\svc_sangama_ro];
ALTER ROLE db_denydatareader ADD MEMBER [CORP\svc_sangama_ro];
ALTER ROLE db_denydatawriter ADD MEMBER [CORP\svc_sangama_ro];
GRANT SHOWPLAN TO [CORP\svc_sangama_ro];
GRANT VIEW DATABASE STATE TO [CORP\svc_sangama_ro];  -- Query Store; 2022 also offers VIEW DATABASE PERFORMANCE STATE
```
Reading the error log needs extra rights that differ by version. Make that tool optional.
SQL Server 2016 left extended support in July 2026; report it as a risk when found.
`ONLINE = ON` depends on edition: report support and set the `online` parameter accordingly.

## Execution (R5) [careful]
Off by default (`Execution:Enabled=false`). Before running anything the connector itself must:
1. Re-render the script from `type` + `params` with a C# port of `renderAction()` and require the same
   hash (shared test vectors).
2. Verify each approval's WebAuthn assertion against approver public keys that the **customer**
   enrolled in a local file: ES256 signature over `authenticatorData || SHA256(clientDataJSON)`, type
   `webauthn.get`, expected origin and RP id hash, user-verified flag, challenge =
   SHA-256 of the canonical signed payload.
3. Apply the approval rules locally (slots, distinct people, no self-approval).
4. Check expiry (15 minutes from last approval), unused nonce, maintenance window, and pre-flight
   (health, open transactions; for KILL the same `login_time` and query hash).
5. Get a short-lived credential for `svc_sangama_exec` from HashiCorp Vault. If Vault is unreachable,
   refuse.
6. Execute, report the exit code, revoke the credential.
This means a compromised control plane alone cannot change a database.

One exception to the expiry rule: the **revocation** of an `ACCESS_GRANT` may run at its TTL on the
original signatures (they cover `rollbackHash` and `ttlHours` through the action). It may only run that
rollback script, and it skips anything that existed before the grant.

Before enabling execution, run every `renderAction()` template and rollback on a SQL Server container.
The templates are unit-tested as text only and have not been run against SQL Server.

Ansible and PowerShell JEA runners come after direct T-SQL execution, behind the same checks.

## CI linter (R3)
`sangama-lint <files> --fail-on error --report`. Rules:
SG001 UPDATE/DELETE without WHERE · SG002 DROP or TRUNCATE of a table · SG003 `ALTER TABLE` or offline
index work without `SET LOCK_TIMEOUT` · SG004 unbatched large data change · SG005 `SELECT *` ·
SG006 new foreign key without supporting index · SG007 naming standard (configurable).
SG001–SG003 are errors, the rest warnings. Print line, rule and suggested fix locally. SQL never leaves
the pipeline.

## Resilience
Control plane unreachable: keep observing, queue nothing destructive, retry with backoff.
