# AGT-03: Access provisioning (R5) [careful]
- **Trigger:** ServiceNow request item (`access_request`).
- **Tools:** `security.principal_check` (group membership, existing roles and permissions).
- **Policy is code, not model:** a per-tenant policy file lists which AD groups may get SELECT on which
  schemas, maximum TTL and separation-of-duty pairs. Reject `db_owner`, `sysadmin`, write permissions
  and sensitive schemas. The model only maps the request text to database and schema, and its mapping is
  shown to approvers next to the original text.
- **Action:** `ACCESS_GRANT` (dual approval). v1 supports Windows/AD principals and SELECT only.
- **Rollback and expiry:** record whether the user or grant already existed; revoke only what this run
  added. Revocation is pre-approved as part of the original signature and runs at TTL. A failed
  revocation raises an alert and retries.
- **Bills:** $45 when executed successfully and revocation is scheduled.
- **Tests:** over-privileged request, sensitive schema, requester is approver, pre-existing grant.
