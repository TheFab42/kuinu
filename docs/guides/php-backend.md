# Optional PHP backend (PHP 8.1+, PDO MySQL)

Serve only public/ as the document root. backend/ and database/ must not be web accessible. Keep database.local.php outside Git and the document root. The demo endpoint is intentionally unauthenticated and must not be deployed as a production service.

Create an empty kuinu_demo database, install database/migrations/0001_demo_getPizza.sql as a trusted database administrator, and create a local application account with EXECUTE on that procedure only. Copy backend/config/database.example.php to database.local.php and set the DSN and credentials. Use a Unix socket DSN if needed. Do not use the root account in PHP.

Run locally from the repository root:
    php -S 127.0.0.1:8090 -t public

In another terminal:
    curl -i -H 'Content-Type: application/json' -d '{"api":"demo_getPizza"}' http://127.0.0.1:8090/domains/demo/apis/pizza.php

Expected HTTP 200 with two pizza rows. Unknown service: 404; unexpected argument: 400; GET: 405. Missing config or DB failure: generic 500. The original simulated test.php remains unchanged.

ServiceHandler accepts POST JSON objects only over HTTP in this initial implementation. Service definitions are server-owned. inputArgs specifies required scalar arguments in stored procedure parameter order. No arbitrary procedure names from clients. Policies run before database execution; true permits, false denies with 403, or return ['status'=>401,'body'=>...] for a developer-defined denial. A missing policy fails closed. The demo policy always allows and is not authentication. Result mode first (default) returns the first data rowset; all returns every data rowset. Optional transform receives result and validated arguments. ProcedureExecutor drains all rowsets and closes the cursor. No transaction, OUT parameter, session or password policy is imposed by Kuinu. Applications must implement their own authentication, authorization, CSRF protections where applicable, and transaction boundaries.

## Connection configuration and policy integration test

Use either an explicit mysql: PDO DSN (takes precedence) or host/database/charset with optional integer port, or socket/database/charset without host or port. Set KUINU_BACKEND_DEBUG=1 in the local PHP server environment to enable exception messages in server logs; leave it disabled in production because exception messages can contain sensitive data. Browser responses remain generic.

POST {"api":"demo_getPizzaDenied"} to pizza.php: expect HTTP 401 and ["muh"]. The denied service deliberately names a nonexistent procedure, so reaching execution would fail instead. The browser demo calls getPizza then getPizzaDenied; the latter matches the API response rule and addresses kuinu.demo.AuthOrchestrator/accessDenied without passing an orchestrator reference. Expect the AuthOrchestrator denial log and AccessDenied state. This is a synthetic policy test, not real authentication.
