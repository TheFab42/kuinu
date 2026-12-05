# Using Kuinu from another application

Place an import map before the first module script. Map the prefix `kuinu/` to the framework directory (with trailing slash). The demo uses a local mapping. For remote use, replace that mapping with a pinned public release URL, for example `https://cdn.jsdelivr.net/gh/TheFab42/kuinu@v0.1.0/public/kuinuCore/` once that tag exists.

Import application base classes using `kuinu/Orchestrator.js`, `kuinu/InteractionComponent.js`, and `kuinu/API.js`. Supply the application domain model URL explicitly to the Kuinu constructor. All JSON module paths resolve relative to the JSON file that declares them, including nested domains.

The demo API endpoint is hosted by the application, not by the framework CDN. Serve only the public directory as the web document root. The public PHP entry point includes the backend service file, which uses an allowlist and a simulated stored-procedure adapter. No real database or authentication is implemented in this demo.

Run locally from the repository root with `php -S localhost:8081 -t public` and open `http://localhost:8081/`. In the browser console, the demo should log an empty array and two sample records. The API accepts POST JSON with `api` equal to `demo_getEmpty` or `demo_getApps` and a nonempty string `id`.
