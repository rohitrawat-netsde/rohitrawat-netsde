import type { BlogPost } from './blogsPortal';

const IMG_BASE = `${import.meta.env.BASE_URL}images/`;

export const AZURE_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-azure-06-keyvault-appconfig-secrets',
    title: '06. Azure Key Vault, RBAC Access Model, App Configuration & Zero-Secret Rotation',
    course: 'Azure',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Distinguish Key Vault Secrets vs HSM Keys vs Certificates, migrate from legacy Access Policies to Azure RBAC + Purge Protection, resolve unversioned Key Vault References safely, and pair Azure App Configuration feature flags with Sentinel refresh.',
    theoryDefinition:
      'Azure centralizes cryptographic material and configuration governance using Azure Key Vault (with Azure RBAC, Soft-Delete, Purge Protection, and HSM key isolation) alongside Azure App Configuration for centralized settings, canary Feature Flags, and Sentinel-driven refresh.',
    hinglishContent: `Enterprise security me secrets leak na hon aur bina app code redeploy kiye keys rotate ho jayein — iske liye Azure ke do powerhouse services ek saath use hote hain: **Azure Key Vault** aur **Azure App Configuration**!

1. **Key Vault ke 3 Pillars: Secrets vs Keys vs Certificates**:
- **Secrets**: Encrypted key-value blobs (external third-party Stripe keys, legacy webhooks). Caller value read karta hai.
- **Keys (RSA / EC / HSM)**: Cryptographic signing aur CMK (Customer-Managed Key) encryption ke liye — **private key material kabhi Key Vault se bahar nahi aata!** Crypto operation Vault ke andar hota hai.
- **Certificates**: TLS certificates lifecycle (Digicert/GlobalSign integration + expiry se pehle Event Grid rotation alert).

2. **Access Policies (Legacy) vs Azure RBAC + Purge Protection**:
Purane Vaults me **Vault Access Policies** use hoti thin jahan management aur fine-grained permissions limited thin. Modern production standard hai **\`enableRbacAuthorization = true\`** (e.g., \`Key Vault Secrets User\` role sirf specific secret ya RG par)!
- **CRITICAL Rule**: Production Key Vault par hamesha **Soft-Delete + Purge Protection** ON rakhein! Agar koi attacker ya galat script Key Vault delete kar de, to Purge Protection 90 dino tak permanent wipe block karta hai (CMK encryption keys khone ka matlab saara DB data forever lock ho jana!).

3. **Zero-Secret Rotation & Azure App Configuration Split**:
- App Service aur Container Apps me directly env var likhein: \`@Microsoft.KeyVault(SecretUri=https://kv.vault.azure.net/secrets/ApiKey/)\` — notice end me **version GUID chhod dein** taaki Vault me naya version aate hi platform auto-pick kar le!
- **Rate-Limit Trap**: Har HTTP request par Key Vault SDK call mat karein (throttling lagti hai!). **Azure App Configuration** me saari non-secret settings + Feature Flags (\`PercentageFilter\` 10% rollout, \`TargetingFilter\` beta users) rakhein, aur secrets ke liye App Config me sirf Key Vault URI pointer save karein. Ek **Sentinel Key** update karte hi SDK poori fleet ka cache bina restart ke refresh kar deta hai, aur **Immutable Snapshots** instant config rollback dete hain! AKS pods me **Secrets Store CSI Driver** Vault secrets ko \`tmpfs\` RAM volume me mount karta hai.`,
    englishInterview: `Azure Key Vault protects sensitive credentials across three resource types: Secrets for opaque application tokens, Keys backed by software or FIPS HSM modules where private key material never leaves the Vault boundary, and Certificates automating TLS issuance and renewal alerts. Rather than legacy Vault Access Policies, modern architectures enable the Azure RBAC authorization model so Managed Identities receive granular roles like Key Vault Secrets User scoped even down to individual secrets. Production vaults must always enable Soft-Delete and Purge Protection to prevent irreversible data loss if a vault storing Customer-Managed Keys is deleted.

To avoid exhausting Key Vault API rate limits, applications should never fetch secrets on every incoming HTTP request. Platform integrations such as App Service, Container Apps, and the AKS Secrets Store CSI Driver load secrets at startup or mount them in tmpfs memory, while omitting the secret version GUID inside Key Vault references allows automated periodic pickup whenever a secret rotates.

For holistic configuration hygiene, I pair Key Vault with Azure App Configuration: non-sensitive JSON settings and dynamic Feature Flags (such as percentage canary filters) reside cleanly in App Configuration, while secret entries store Key Vault reference pointers. Applications consume one unified configuration tree via Managed Identity, watching a single Sentinel Key for zero-restart fleet refresh and taking immutable configuration snapshots for safe release rollbacks.`,
    codeExample: `# Azure CLI: Provision RBAC-secured Key Vault with Purge Protection + App Configuration Pointer
az keyvault create -n kv-orders-prod01 -g rg-sec-prod -l centralindia --enable-rbac-authorization true --enable-purge-protection true --retention-days 90
az appconfig create -n appcs-orders-prod -g rg-sec-prod -l centralindia --sku Standard

# Input: Creating secret & linking unversioned Key Vault reference inside App Configuration
az keyvault secret set --vault-name kv-orders-prod01 -n StripeKey --value "sk_live_demo_rotated"
az appconfig kv set-keyvault -n appcs-orders-prod --key "Payment:StripeKey" --secret-identifier "https://kv-orders-prod01.vault.azure.net/secrets/StripeKey"

# Output:
# Key Vault "kv-orders-prod01" online (RBAC=true, SoftDelete=90d, PurgeProtection=true)
# AppConfig key "Payment:StripeKey" points cleanly to unversioned latest Key Vault secret`,
    diagramImage: `${IMG_BASE}azure-06-keyvault-appconfig-secrets.svg`,
    diagramCaption:
      'Key Vault Secrets/Keys/Certs with RBAC + Purge Protection, unversioned KV references, and App Configuration Sentinel',
    tags: ['azure', 'key-vault', 'app-configuration', 'rbac', 'feature-flags'],
    updatedAt: '2026-11-29',
    createdAt: 1764217500000,
  },
  {
    id: 'blog-azure-07-servicebus-eventgrid-eventhubs',
    title: '07. Azure Messaging: Service Bus (Queues/Topics/DLQ) vs Event Grid vs Event Hubs',
    course: 'Azure',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Pick cleanly between Azure Service Bus (commands, FIFO sessions, DLQ), Event Grid (reactive push events), and Event Hubs (high-throughput Kafka-compatible streams), plus master Service Bus Peek-Lock & MaxDeliveryCount survival patterns.',
    theoryDefinition:
      'Azure separates enterprise messaging into three specialized brokers: Azure Service Bus for transactional enterprise commands and queues/topics, Azure Event Grid for lightweight serverless event routing, and Azure Event Hubs for partitioned high-throughput streaming.',
    hinglishContent: `Azure architect interviews me sabse zyada poocha jane wala messaging question hai: **"Service Bus, Event Grid, aur Event Hubs — teeno me kya farq hai aur real system me kaunsa kab lagate hain?"** Upar diagram me inka crystal-clear breakdown dekhein!

1. **Three Messaging Services Comparison**:
- **Azure Service Bus (Commands / Financial Workflows)**: Jab message miss hona bilkul allowed nahi hai (Order Payment, Invoice Generation). Isme **Queues (1:1)** aur **Topics/Subscriptions (1:N SQL filtering)** hote hain, saath hi **FIFO Sessions**, Duplicate Detection, Scheduled delivery, Transactions, aur built-in **Dead-Letter Queue (\`$DeadLetterQueue\`)**.
- **Azure Event Grid (Reactive Push Notifications)**: Lightweight discrete state facts ("BlobCreated", "KeyVaultSecretNearExpiry") jo CloudEvents format me sub-second push hote hain Functions ya Webhooks ko! Yaad rakhein Event Grid me consumer-pull backlog buffer nahi hota — ye trigger routing engine hai!
- **Azure Event Hubs (Big Data / IoT / Telemetry Streaming)**: Jab aapko **lakho events/second** (IoT sensors, clickstreams, app logs) ingest karne hon! Ye **partitioned append-only log** hai jo natively **Apache Kafka protocol** bhi support karta hai — multiple Consumer Groups apna independent offset rakh kar history **replay** kar sakte hain aur Capture se data Parquet/Avro me direct Data Lake me dump hota hai!

2. **Service Bus Peek-Lock Survival & Dead-Letter Queue (DLQ)**:
Service Bus do receive modes deta hai: \`ReceiveAndDelete\` (risky, at-most-once — crash par message lost!) aur default **\`PeekLock\`** (safe at-least-once!).
- \`PeekLock\` me worker message lock karta hai (default 60s), kaam poora hone par \`CompleteMessageAsync()\` bhejta hai. Agar kaam 2 minute chalne wala hai to SDK background lock renewal use karein!
- Agar message baar-baar crash ho (poison pill) to \`MaxDeliveryCount\` (default 10) cross hote hi Service Bus use automatically **\`$DeadLetterQueue\`** sub-queue me daal deta hai taaki main queue block na ho! Production me hamesha \`DeadLetterMessages > 0\` par Azure Monitor alert lagayein. Storage Queues sirf simple 80GB+ non-FIFO cost-sensitive backlogs ke liye rakhein.`,
    englishInterview: `Selecting the right Azure messaging backbone starts by separating commands, discrete state notifications, and high-volume telemetry streams. Azure Service Bus is an enterprise broker built for reliable business workflows—such as order processing or payments—providing 1:1 Queues, 1:N Topics with rule-based Subscriptions, FIFO ordering via Sessions, duplicate detection, and transactional guarantees.

Azure Event Grid is a reactive pub/sub push router designed for discrete state notifications like Storage BlobCreated or Key Vault expiration events. It pushes CloudEvents directly to serverless handlers such as Azure Functions or webhooks in sub-second latency without maintaining a durable consumer-pull backlog. By contrast, Azure Event Hubs is a partitioned append-only ingestion log engineered for millions of telemetry, IoT, or clickstream events per second, offering Kafka protocol compatibility, independent Consumer Group offsets with time-travel replay, and automatic Event Hubs Capture to Data Lake storage.

In production Service Bus deployments, I avoid ReceiveAndDelete and rely on PeekLock mode for at-least-once delivery guarantees, renewing message locks automatically for long-running tasks. When poison messages repeatedly fail processing beyond MaxDeliveryCount, Service Bus isolates them cleanly into the built-in Dead-Letter Queue so healthy traffic never stalls—making DeadLetterMessages metrics a critical operational alert alongside idempotent consumer processing.`,
    codeExample: `# Azure CLI: Provision Zone-Redundant Service Bus Namespace, Topic/Subscription + DLQ Inspection Rule
az servicebus namespace create -n sb-orders-prod -g rg-msg-prod -l centralindia --sku Premium --zone-redundant true
az servicebus topic create -n order-events --namespace-name sb-orders-prod -g rg-msg-prod
az servicebus topic subscription create -n billing-sub --topic-name order-events --namespace-name sb-orders-prod -g rg-msg-prod --max-delivery-count 5 --dead-lettering-on-message-expiration true

# Input: Query active vs dead-lettered message counts on billing-sub to catch poison pills
az servicebus topic subscription show -n billing-sub --topic-name order-events --namespace-name sb-orders-prod -g rg-msg-prod --query "{Active:countDetails.activeMessageCount, DeadLetter:countDetails.deadLetterMessageCount}" -o json

# Output:
# {
#   "Active": 0,
#   "DeadLetter": 0
# }`,
    diagramImage: `${IMG_BASE}azure-07-servicebus-eventgrid-eventhubs.svg`,
    diagramCaption:
      'Service Bus vs Event Grid vs Event Hubs architecture comparison and Peek-Lock Dead-Letter Queue survival workflow',
    tags: ['azure', 'service-bus', 'event-grid', 'event-hubs', 'messaging', 'dlq'],
    updatedAt: '2026-11-29',
    createdAt: 1764217400000,
  },
  {
    id: 'blog-azure-08-frontdoor-appgw-apim',
    title: '08. Global Edge & Ingress: Azure Front Door + WAF, Application Gateway & API Management',
    course: 'Azure',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Route global Anycast HTTP traffic securely with Azure Front Door Premium + Private Link, understand Regional Application Gateway (AGIC) vs Traffic Manager vs L4 Load Balancer, enforce APIM policies, and lock down Origin bypass holes.',
    theoryDefinition:
      'Azure edge and ingress tiers stack global Layer-7 routing and WAF protection (Azure Front Door) over regional VNet-internal Layer-7 load balancing (Application Gateway) and API governance policies (Azure API Management), sealed by Private Link origin locking.',
    hinglishContent: `Azure load balancing me 4 naam sunne me similar lagte hain — **Front Door, Application Gateway, Traffic Manager, aur Azure Load Balancer** — plus **API Management (APIM)**! System design interview me inka exact placement aur **Origin Bypass Security Trap** pata hona bahut zaroori hai.

1. **Global Edge vs Regional Ingress (Exact Matrix)**:
- **Azure Front Door (Global L7 + Anycast CDN + WAF)**: Duniya bhar ke edge POPs par TLS terminate karke static cache aur OWASP WAF protection deta hai, aur multi-region Active-Active / Active-Passive backend failover seconds me karta hai! **Front Door Premium** seedhe **Private Link** ke through aapke private internal App Service/Container Apps/ILB se connect kar sakta hai (beech me App Gateway lagana aksar duplicate hop ho jata hai unless VNet routing chahiye!).
- **Application Gateway (Regional VNet L7 + WAF + AGIC)**: Ek single Azure region ke VNet ke andar chalta hai; URL path-based routing (\`/api/*\` vs \`/web/*\`), cookie affinity, aur AKS ke saath **AGIC (Application Gateway Ingress Controller)** deta hai.
- **Traffic Manager vs Azure Load Balancer**: Traffic Manager sirf **DNS-level** global routing hai (WAF nahi hota, client DNS TTL cache ki wajah se failover slow hota hai). **Azure Load Balancer** ultra-low latency **Layer-4 (TCP/UDP)** regional balancer hai (DB/MQTT/non-HTTP ke liye).

2. **Azure API Management (APIM) — API Governance Engine**:
APIM sirf routing nahi karta — incoming JWT validate karna (\`validate-jwt\`), per-subscription Rate Limiting / Quotas, XML/JSON transformation, Developer OpenAPI portal, aur Azure OpenAI **LLM Token Rate Limiting** policies enforce karta hai! Production me APIM ko VNet (External/Internal) me integrate karke backends protect karte hain.

3. **CRITICAL Security Trap: WAF Origin Bypass**:
Kai teams Front Door WAF + APIM laga deti hain par unka backend \`myapi.azurewebsites.net\` abhi bhi public internet par open rehta hai! Attackers direct backend hit karke WAF & Rate Limit bypass kar dete hain!
- **Fix**: Backends par **Public Access Disable + Front Door Premium Private Link** lagayein, ya App Service Access Restrictions me sirf \`AzureFrontDoor.Backend\` service tag + **\`X-Azure-FDID\`** header check enforce karein!`,
    englishInterview: `I select Azure ingress and load-balancing services by operating layer and geographic scope. Azure Front Door operates globally at Layer 7 over Microsoft's Anycast edge network, terminating TLS close to end users, caching static responses, filtering SQLi/XSS attacks via global WAF policies, and providing fast active-active multi-region failover. By contrast, Traffic Manager performs DNS-level global routing without TLS termination or WAF and depends on DNS TTL propagation during failover.

Within a single Azure region's Virtual Network, Application Gateway provides Layer-7 HTTP routing, SSL offloading, regional WAF rules, and native AKS integration via AGIC, whereas Azure Load Balancer handles ultra-low-latency Layer-4 TCP/UDP traffic for non-HTTP services or internal databases. Above compute backends, Azure API Management (APIM) acts as an enterprise API Gateway applying declarative policies for JWT validation, rate limits, subscription quotas, OpenAPI portals, and LLM token throttling.

A major production vulnerability is deploying Front Door WAF or APIM while leaving the underlying origin App Service or Container App open directly over public DNS, allowing attackers to bypass edge filtering entirely. To seal the origin, I pair Azure Front Door Premium with Private Link to private VNet origins—often removing redundant regional Application Gateway hops—or enforce Access Restrictions validating both the AzureFrontDoor.Backend service tag and the unique X-Azure-FDID header.`,
    codeExample: `# Azure CLI: Lock Down App Service Origin so ONLY your specific Azure Front Door instance can reach it
FD_GUID="a1b2c3d4-0000-1111-2222-fdidexample"

# Input: App Service "api-orders-prod" exposed behind Front Door Premium (FD_GUID)
az webapp config access-restriction add -g rg-edge-prod -n api-orders-prod --rule-name AllowMyFrontDoorOnly --priority 100 --action Allow --service-tag AzureFrontDoor.Backend --http-header x-azure-fdid="$FD_GUID"

# Output:
# Access restriction rule "AllowMyFrontDoorOnly" (Priority 100) added
# Direct internet bypass requests without matching X-Azure-FDID header rejected with HTTP 403 Forbidden`,
    diagramImage: `${IMG_BASE}azure-08-frontdoor-appgw-apim.svg`,
    diagramCaption:
      'Azure Front Door Global WAF + Private Link vs Regional App Gateway vs APIM policies and Origin Lock-down',
    tags: ['azure', 'front-door', 'application-gateway', 'apim', 'waf', 'ingress'],
    updatedAt: '2026-11-29',
    createdAt: 1764217300000,
  },
  {
    id: 'blog-azure-09-bicep-iac-github-oidc',
    title: '09. Infrastructure as Code (Bicep vs Terraform) & Secretless CI/CD via GitHub OIDC',
    course: 'Azure',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Compare Azure-native Bicep (zero remote state file, Day-0 APIs, Deployment Stacks) vs multi-cloud Terraform (Remote Blob State + Lease Locking), preview blast radius with What-If, and deploy securely without secrets using Entra OIDC Federated Credentials.',
    theoryDefinition:
      'Azure Infrastructure as Code eliminates Portal configuration drift through declarative templates—native Bicep/ARM Deployment Stacks or multi-cloud Terraform backed by locked Azure Blob state—deployed via secretless OpenID Connect (OIDC) Workload Identity Federation in CI/CD.',
    hinglishContent: `Production cloud infra kabhi manual Portal clicks ("ClickOps") se nahi banani chahiye — ek galat checkbox kisi aur environment me recreate nahi ho pata aur audit trail gayab ho jata hai! Azure par IaC ke liye **Bicep** vs **Terraform** aur **Secretless OIDC CI/CD** modern gold standard hain.

1. **Azure Bicep vs Terraform — Sahi Choice Kab?**:
- **Azure Bicep (Native DSL)**: ARM JSON ke upar clean readable syntax hai. **2 Huge Advantages**:
  1. **Day-0 Support**: Naya Azure service/property release hote hi Day 1 par Bicep me available hota hai!
  2. **No Remote State File Headache**: Azure Resource Manager khud live infrastructure state maintain karta hai (zero state drift/corruption file manage karni padti hai!). Plus **Azure Deployment Stacks** orphaned resources ko automatically track & clean kar deta hai, aur private Azure Container Registry (ACR) me reusable org Bicep modules publish hote hain.
- **Terraform (HCL)**: Agar company AWS + Azure + Cloudflare multi-cloud chala rahi hai ya cross-provider SaaS (Datadog, Auth0, GitHub) ek saath provision karti hai, to Terraform best hai! **Critical Rule**: Kabhi bhi \`.tfstate\` Git me ya laptop par mat rakhein — remote **Azure Storage Blob Backend** use karein (automatic Azure Blob lease locking concurrent CI runs ko state corrupt karne se rokta hai, plus Managed Identity/Entra auth use karein \`use_azuread_auth = true\`!).

2. **Blast-Radius Preview (\`what-if\` / \`plan\`) & \`azd\`**:
Production apply karne se pehle PR pipeline me hamesha **\`az deployment group what-if\`** (ya \`terraform plan\`) chalayein taaki reviewers dekh sakein kaunse resources Create, Modify, ya **Delete** (red warning!) hone wale hain! Rapid developer scaffolding ke liye **Azure Developer CLI (\`azd up\`)** ek command me Bicep infra + app code deploy karta hai.

3. **Secretless CI/CD: GitHub Actions / Azure DevOps OIDC Federation**:
Purane pipelines me \`AZURE_CREDENTIALS\` JSON client secret GitHub Secrets me store hota tha — expiry par deploy fail aur secret leak ka risk! Modern **Workload Identity Federation (OIDC)** me Microsoft Entra App Registration par **Federated Credential** lagate hain scoped strictly to \`repo:org/app:environment:production\`. Har deploy par GitHub ek short-lived OIDC JWT mint karta hai aur Entra use bina kisi stored password ke 1-hour Azure deploy token deta hai — fork/PRs kabhi prod token nahi le sakte!`,
    englishInterview: `To eliminate manual portal configuration drift, I automate all Azure environments using Infrastructure as Code with either Azure-native Bicep or Terraform. Bicep is ideal for Azure-focused teams because it compiles directly to ARM JSON with Day-0 support for newly launched Azure APIs, requires no remote state file management because Azure Resource Manager acts as live state, publishes versioned internal modules via private Azure Container Registries, and cleans up deleted resources cleanly using Deployment Stacks.

I select Terraform when organizations span multiple clouds (such as Azure alongside AWS, Cloudflare, or Datadog) or need unified HCL cross-provider graphs. With Terraform on Azure, remote state belongs strictly inside a locked, versioned Azure Storage Blob container authenticated via Entra ID rather than local disks or storage keys, relying on Azure Blob leases to serialize concurrent pipeline updates safely.

Regardless of tooling, PR workflows always execute az deployment group what-if or terraform plan to inspect destructive changes before approval. Most importantly, I replace static long-lived AZURE_CREDENTIALS client secrets with passwordless OpenID Connect (OIDC) Workload Identity Federation: Microsoft Entra trusts signed short-lived GitHub Actions or Azure DevOps JWTs scoped explicitly to protected branch or environment subjects like environment:production, ensuring leaked secrets cannot compromise cloud subscriptions.`,
    codeExample: `# Azure CLI: Configure Secretless OIDC Federated Credential + Run Bicep What-If Drift Check
APP_OBJ_ID=$(az ad app show --id "1111-app-client-id" --query id -o tsv)

# Input: GitHub Actions protected environment "production" linked via OIDC (zero client secrets!)
az ad app federated-credential create --id "$APP_OBJ_ID" --parameters '{"name":"gh-prod","issuer":"https://token.actions.githubusercontent.com","subject":"repo:nextgen/orders-api:environment:production","audiences":["api://AzureADTokenExchange"]}'
az deployment group what-if --resource-group rg-orders-prod --template-file ./infra/main.bicep --parameters env=prod

# Output:
# Federated credential "gh-prod" active (OIDC JWT -> Entra short-lived token)
# What-If result: +1 Create (KeyVault), ~1 Modify (AppConfig), 0 Delete`,
    diagramImage: `${IMG_BASE}azure-09-bicep-iac-github-oidc.svg`,
    diagramCaption:
      'Azure Bicep vs Terraform state model, Deployment what-if blast preview, and Secretless GitHub OIDC Federation',
    tags: ['azure', 'bicep', 'terraform', 'iac', 'oidc', 'cicd'],
    updatedAt: '2026-11-29',
    createdAt: 1764217200000,
  },
  {
    id: 'blog-azure-10-monitor-appinsights-finops',
    title: '10. Azure Monitor, Log Analytics KQL, Application Insights Tracing & FinOps Cost Guards',
    course: 'Azure',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Correlate distributed failures across Azure services using OpenTelemetry Application Insights & KQL queries, prevent Log Analytics bill spikes via sampling & Basic Logs tier, and cut cloud spend 30–50% with FinOps governance.',
    theoryDefinition:
      'Azure observability unifies Log Analytics KQL log warehousing, OpenTelemetry-backed Application Insights distributed dependency maps, and Action Group alerting alongside FinOps governance tags, automated scaling schedules, and Reservation cost commitments.',
    hinglishContent: `Final Azure topic cover karta hai do critical production skills jo engineers ko architect banate hain: **Deep Incident Debugging (Azure Monitor + App Insights + KQL)** aur **FinOps Cloud Cost Control**!

1. **Workspace-Based Application Insights + OpenTelemetry**:
Legacy standalone App Insights deprecate ho chuka hai; modern setup **Log Analytics Workspace-based Application Insights** + **Azure Monitor OpenTelemetry Distro** use karta hai! Ye automatically aapke Java/Spring, .NET, Node ya Python apps me incoming HTTP calls, outgoing SQL queries, Redis hits, aur Service Bus messages ko trace karta hai aur **Application Map** par poori service dependency graph dikhata hai!
- **Bill Explosion Trap**: Agar aap 100% noisy debug traces aur healthcheck pings Log Analytics me bhej dein, to monitoring bill aapke compute bill se bada ho jayega! Fix: **Adaptive / Fixed-Percentage Sampling (10–20%)** lagayein (error traces retain karein), aur **Daily Ingestion Cap + Alert** set karein.

2. **KQL (Kusto Query Language) Incident Triage**:
Log Analytics me **KQL** SQL jaisa super-fast pipe language hai:
\`AppRequests | where TimeGenerated > ago(1h) and Success == false | summarize FailCount=count(), P95=percentile(DurationMs, 95) by Name\`
Ek slow/failed request mile to uske **\`OperationId\` (W3C traceId)** par pivot karke \`union AppRequests, AppDependencies, AppExceptions | where OperationId == "..."\` chalaiye — poora microservice hop-by-hop millisecond root cause seconds me dikh jata hai! Production me Key Vault audit logs, SQL diagnostics, aur NSG Flow Logs bhi Log Analytics me stream karein aur **Dynamic Threshold Alerts + Action Groups** (Teams/Slack/PagerDuty) lagayein.

3. **FinOps & Azure Cost Optimization (5 Quick Wins)**:
- **Mandatory Tags via Azure Policy**: \`env\`, \`owner\`, \`costCenter\` tag enforce karein taaki Cost Analysis dashboard par exact team spend dikhe.
- **Non-Prod Auto-Shutdown**: Dev/Staging SQL Serverless auto-pause aur Dev AKS clusters night/weekend par 0 nodes scale karein.
- **Orphaned Resources Cleanup**: Unattached Managed Disks, unused Public IPs, aur unused NAT Gateways monthly delete karein.
- **Basic Logs Tier**: High-volume firewall/audit logs ko expensive Analytics table ke bajaye saste **Basic Logs** / Archive storage par bhejein.
- **Savings Plans & Reservations**: Steady baseline prod compute/SQL ke liye **1–3 yr Azure Savings Plan / Reserved Instances** + Subscription Budget Alerts (50% / 80% / 100%).`,
    englishInterview: `Azure Monitor centralizes metrics, platform diagnostics, and OpenTelemetry traces inside a Log Analytics Workspace powering Application Insights. Using the modern Azure Monitor OpenTelemetry Distro, microservices automatically emit correlated W3C distributed traces mapping HTTP requests, SQL queries, Redis calls, and Service Bus messages onto an end-to-end Application Map. During outages, Kusto Query Language (KQL) lets engineers filter failed or high-percentile p95 requests and pivot by OperationId across AppRequests, AppDependencies, and AppExceptions within seconds, backed by Dynamic Threshold Metric Alerts and Action Groups.

Controlling observability ingestion cost is just as important as visibility. Without sampling, noisy health probes and debug logs inflate Log Analytics bills rapidly, so I configure fixed-percentage OpenTelemetry sampling in production, filter out noisy health endpoints, set Workspace Daily Caps, and route high-volume security or firewall dumps to lower-cost Basic Logs or Azure Storage archives.

From a FinOps perspective, I enforce mandatory governance tags (env, owner, costCenter) through Azure Policy for clear chargeback reporting, set multi-threshold Subscription Budget alerts, automate non-production shutdowns via Serverless SQL auto-pause and scaled-down AKS dev pools, clean up orphaned Managed Disks and idle Public IPs regularly, and commit predictable baseline production capacity to Azure Compute Savings Plans or Reserved Instances.`,
    codeExample: `// KQL (Log Analytics): Find slow or failing endpoints & trace cross-service dependencies
// Input: Last 1h AppRequests & AppDependencies telemetry in Log Analytics Workspace
AppRequests
| where TimeGenerated > ago(1h) and (Success == false or DurationMs > 1000)
| summarize FailCount = countif(Success == false), P95Ms = percentile(DurationMs, 95) by Name
| order by P95Ms desc

// Trace root cause by OperationId across microservices & SQL:
// union AppRequests, AppDependencies, AppExceptions | where OperationId == "4bf92f3577b34da6a3ce929d0e0e4736" | order by TimeGenerated asc

// Output:
// Name                   | FailCount | P95Ms
// POST /api/orders/pay   | 12        | 2480.5   <-- Inspect OperationId dependencies -> SQL lock timeout`,
    diagramImage: `${IMG_BASE}azure-10-monitor-appinsights-finops.svg`,
    diagramCaption:
      'Application Insights OpenTelemetry App Map, KQL incident investigation, ingestion sampling, and FinOps cost governance',
    tags: ['azure', 'azure-monitor', 'kql', 'application-insights', 'finops', 'opentelemetry'],
    updatedAt: '2026-11-29',
    createdAt: 1764217100000,
  },
];
