import type { BlogPost } from './blogsPortal';

const IMG_BASE = `${import.meta.env.BASE_URL}images/`;

export const AZURE_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-azure-01-hierarchy-entra-rbac',
    title: '01. Azure Hierarchy, Microsoft Entra ID, RBAC & Managed Identities',
    course: 'Azure',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Master Azure governance across Management Groups, Subscriptions, Resource Groups and Locks, distinguish Azure RBAC from Entra ID roles, and eliminate hardcoded secrets using Managed Identities + DefaultAzureCredential.',
    theoryDefinition:
      'Microsoft Azure organizes cloud governance in a four-tier inheritance hierarchy (Management Group -> Subscription -> Resource Group -> Resource), combining Role-Based Access Control (RBAC) permissions with Microsoft Entra ID Managed Identities for secretless workload authentication.',
    hinglishContent: `Azure architecture aur cloud interviews ki shuruat hamesha ek strong foundation se hoti hai: **Azure Governance Hierarchy, RBAC vs Entra ID roles, aur Managed Identities (IMDS)**! Diagram ko dekhte hue step-by-step samjhein.

1. **4-Level Azure Governance Hierarchy**:
Azure me saari policies aur permissions upar se neeche inherit hoti hain:
- **Management Groups**: Multiple subscriptions ko ek enterprise tree (jaise \`Prod-MG\`, \`NonProd-MG\`) me group karke org-wide **Azure Policies** (e.g., "Allow only India/US regions") enforce karte hain.
- **Subscriptions**: Billing boundary, cost budget, aur API rate-limit quota yahan apply hota hai.
- **Resource Groups (RG)**: Same lifecycle wale resources (API + DB + Storage) ka logical folder hai. RG delete karne par uske andar ke saare resources ek saath delete ho jate hain — isiliye Production DB aur VNet RG par **\`CanNotDelete\` Resource Lock** lagana compulsory rule hai!
- **Resources**: Individual SQL DB, Key Vault, AKS clusters.

2. **Azure RBAC vs Entra ID Roles & Deny Assignments**:
- **Microsoft Entra ID** (purana Azure AD) identity/authentication directory hai (Users, Groups, Service Principals), jabki **Azure RBAC** resources par authorization deta hai (**Security Principal + Role Definition + Scope**).
- Classic RBAC rule: \`Reader\` sirf dekh sakta hai, \`Contributor\` resources manage kar sakta hai *par permissions grant nahi kar sakta*, aur \`Owner\` sab kar sakta hai (RBAC assignment sahit). **Important**: RBAC additive hai par **Explicit Deny (Azure Policy Deny Assignment)** hamesha \`Owner\` ko bhi override kar deta hai!
- Production me \`Contributor\` ki jagah data-plane least-privilege roles (e.g. \`Storage Blob Data Reader\`) **Entra Security Groups** ko dein, individual users ko nahi.

3. **Passwordless Cloud Auth: Managed Identity + \`DefaultAzureCredential\`**:
Kabhi bhi apps me client secrets ya connection passwords store mat karein — wo leak hote hain aur expiry par production down karte hain!
- **System-Assigned Managed Identity**: Resource ke saath 1:1 banti hai (App delete -> Identity auto-deleted).
- **User-Assigned Managed Identity**: Independent identity jise aap multiple VMs/Container Apps/AKS pods par reuse kar sakte hain (multi-region fleet ke liye best!).
- Azure SDKs ka **\`DefaultAzureCredential\`** local laptop par developer ke \`az login\` token se chalta hai, aur Azure cloud me deploy hote hi automatically local **IMDS (169.254.169.254)** endpoint se auto-rotated Entra token fetch karke Key Vault, SQL, aur Blob Storage seamlessly access karta hai!`,
    englishInterview: `Azure structures governance across four cascading inheritance levels: Management Groups (ideal for organization-wide Azure Policies and regulatory compliance), Subscriptions (billing and quota boundaries), Resource Groups (deployment lifecycle containers), and individual Resources. Any Azure RBAC role or policy assigned at a higher scope automatically flows downward, so production VNet and database resource groups should be guarded with CanNotDelete Resource Locks to prevent accidental deletion.

In access control interviews, I distinguish Microsoft Entra ID roles—which manage identity directory objects such as users, groups, and enterprise apps—from Azure RBAC, which pairs a Security Principal, a Role Definition, and a Scope. Following least privilege, CI pipelines and developers receive targeted roles or data-plane permissions such as Key Vault Secrets User via Entra Security Groups rather than broad Owner access, while remembering that explicit Policy Deny Assignments override even Owner permissions.

Finally, the golden rule for cloud application security is eliminating stored client secrets via Managed Identities. System-assigned identities match a single resource lifecycle, whereas user-assigned identities are reusable across clusters and blue/green deployments. Using DefaultAzureCredential in Azure SDKs lets applications authenticate seamlessly with Azure CLI credentials during local development and swap automatically to short-lived Instance Metadata Service (IMDS) tokens in production to access Storage, Key Vault, and Azure SQL with zero embedded credentials.`,
    codeExample: `# Azure CLI: Assign least-privilege RBAC to a System-Assigned Managed Identity (Zero Secrets)
az webapp identity assign --name orders-api-prod --resource-group rg-orders-prod
PRINCIPAL_ID=$(az webapp show -n orders-api-prod -g rg-orders-prod --query identity.principalId -o tsv)

# Input: Resource Group "rg-orders-prod", WebApp "orders-api-prod" System-Assigned Identity
az role assignment create --assignee "$PRINCIPAL_ID" --role "Storage Blob Data Reader" --scope "/subscriptions/0000-sub/resourceGroups/rg-orders-prod/providers/Microsoft.Storage/storageAccounts/ordersblobprod"
az lock create --name LockProdRG --lock-type CanNotDelete --resource-group rg-orders-prod

# Output:
# { "roleDefinitionName": "Storage Blob Data Reader", "principalType": "ServicePrincipal", "scope": ".../ordersblobprod" }
# Lock "LockProdRG" (CanNotDelete) active on rg-orders-prod`,
    diagramImage: `${IMG_BASE}azure-01-hierarchy-entra-rbac.svg`,
    diagramCaption:
      'Azure 4-tier scope hierarchy, RBAC vs Entra roles + Policy Locks, and Managed Identity IMDS passwordless auth',
    tags: ['azure', 'entra-id', 'rbac', 'managed-identity', 'governance'],
    updatedAt: '2026-11-29',
    createdAt: 1764218000000,
  },
  {
    id: 'blog-azure-02-vnet-nsg-privatelink',
    title: '02. Azure Virtual Network (VNet), NSG vs ASG, Peering & Private Endpoints',
    course: 'Azure',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Plan Azure VNet CIDRs accounting for 5 reserved IPs per subnet, design Hub-Spoke non-transitive Peering topologies, separate NSG vs ASG roles, and isolate PaaS databases via Private Endpoints + Private DNS Zones.',
    theoryDefinition:
      'Azure Virtual Networks provide isolated software-defined IPv4/IPv6 network boundaries partitioned into subnets, enforcing L3/L4 stateful filtering via NSGs/ASGs, Hub-Spoke backbone routing, and private PaaS exposure via Azure Private Link.',
    hinglishContent: `Cloud outages aur security breaches ka sabse bada hissa networking misunderstandings se aata hai! Azure VNet design me 4 golden concepts har cloud developer ko pakke yaad hone chahiyein.

1. **VNet CIDR Planning & 5 Reserved Azure IPs**:
Har Azure VNet ko RFC 1918 private range (e.g. \`10.10.0.0/16\`) milti hai jise aap chhote subnets (\`/24\`, \`/26\`) me baant te hain. **Sabse zaroori rule**: Azure har subnet ke **5 IPs reserve** karta hai (\`.0\` network, \`.1\` default gateway, \`.2\` & \`.3\` Azure DNS mapping, aur last broadcast IP)! Matlab ek chhote \`/28\` (16 IPs) subnet me sirf **11 usable IPs** bachte hain! AKS clusters ya App Service VNet Integration subnets ko hamesha bada (\`/24\` ya \`/22\`) plan karein taaki IP exhaustion na ho.

2. **NSG (Network Security Group) vs ASG & NAT Gateway**:
- **NSG**: Stateful Layer-3/4 firewall rules (Priority 100 to 4096 — lower number jeetata hai!). Subnet aur NIC dono par attach ho sakta hai; inbound me pehle Subnet NSG check hota hai phir NIC NSG. Stateful hone ka matlab inbound allow hone par return traffic automatically allowed hota hai.
- **ASG (Application Security Group)**: VMs par IP ranges hardcode karne ke bajaye logical tags (\`WebTierASG\`, \`DbTierASG\`) bana kar clean NSG rules likhte hain!
- **Outbound SNAT Trap**: Default public outbound IPs scale hone par random aur limited SNAT ports dete hain — predictable static outbound whitelist IP aur 64,000 SNAT ports ke liye **Azure NAT Gateway** lagayein (aur SSH/RDP ke liye **Azure Bastion** use karein taaki VMs par public IP hi na rahe!).

3. **VNet Peering Non-Transitivity**:
Hub-Spoke topology me \`Hub VNet\` ko \`Spoke1\` aur \`Spoke2\` se peer karna fast low-latency Azure backbone link deta hai (non-overlapping CIDRs zaroori hain). Lekin **VNet Peering Non-Transitive hota hai!** Agar \`Spoke1 <-> Hub\` aur \`Hub <-> Spoke2\` peered hain, tab bhi \`Spoke1\` seedhe \`Spoke2\` se baat **nahi** kar sakta — uske liye Hub me **Azure Firewall / NVA** aur Spoke par **UDR (User-Defined Route)** chahiye!

4. **Service Endpoints vs Private Endpoint (Private Link)**:
Purana **Service Endpoint** sirf Azure backbone par route shift karta hai, par target SQL/Storage apna public endpoint khula rakhta hai (data exfiltration risk!). Modern Zero-Trust gold standard **Azure Private Endpoint** aapke VNet subnet ke andar database ka private NIC (\`10.10.2.5\`) project karta hai — phir aap SQL/Storage par \`publicNetworkAccess = Disabled\` kar dete hain aur **Private DNS Zone** (\`privatelink.database.windows.net\`) FQDN ko private IP par resolve kar deta hai!`,
    englishInterview: `When architecting an Azure Virtual Network, I size CIDR blocks carefully around Azure's five reserved IP addresses per subnet—network, default gateway, two Azure DNS endpoints, and broadcast—which means a /28 yields only 11 usable addresses and AKS or App Service integration subnets need generous headroom. For ingress and lateral filtering, stateful Network Security Groups evaluate rules by ascending priority at both subnet and NIC levels, and pairing NSGs with Application Security Groups abstracts rules cleanly by logical tier rather than brittle static IPs.

For secure administrative access and predictable egress, I deploy Azure Bastion instead of public VM IPs for browser TLS SSH/RDP, and attach Azure NAT Gateway to outbound subnets to avoid SNAT port exhaustion while exposing fixed allowlisted egress IPs. In enterprise Hub-and-Spoke designs, it is critical to remember that VNet Peering is non-transitive: spokes cannot route to each other through the hub unless explicit User-Defined Routes forward traffic through an Azure Firewall or NVA appliance inside the hub.

Finally, to lock down PaaS services like Azure SQL, Storage, and Key Vault, I strongly prefer Azure Private Endpoints with Private DNS Zones over legacy Service Endpoints. While Service Endpoints keep the service's public IP alive on the Azure backbone, a Private Endpoint injects a private VNet NIC directly so we can set publicNetworkAccess to Disabled completely.`,
    codeExample: `# Azure CLI: Create Hub-Spoke VNet + Private DNS ready Subnet (accounting for 5 reserved Azure IPs)
az network vnet create -g rg-net-prod -n vnet-app-prod --address-prefix 10.20.0.0/16 --subnet-name snet-app --subnet-prefix 10.20.1.0/24
az network vnet subnet create -g rg-net-prod --vnet-name vnet-app-prod -n snet-private-endpoints --address-prefix 10.20.2.0/24

# Input: VNet 10.20.0.0/16 with snet-private-endpoints (/24 = 251 usable IPs after 5 Azure reserved)
az network private-endpoint create -g rg-net-prod -n pe-sql-prod --vnet-name vnet-app-prod --subnet snet-private-endpoints --private-connection-resource-id "/subscriptions/0000/resourceGroups/rg-db/providers/Microsoft.Sql/servers/sql-prod" --group-id sqlServer --connection-name sql-priv-conn
az sql server update -g rg-db -n sql-prod --set publicNetworkAccess=Disabled

# Output:
# Private Endpoint "pe-sql-prod" allocated 10.20.2.4 inside snet-private-endpoints
# sql-prod publicNetworkAccess set to Disabled (zero public internet exposure)`,
    diagramImage: `${IMG_BASE}azure-02-vnet-nsg-privatelink.svg`,
    diagramCaption:
      'Azure VNet reserved IPs, NSG/ASG & NAT Gateway, Hub-Spoke non-transitive peering, and Private Endpoint isolation',
    tags: ['azure', 'vnet', 'nsg', 'peering', 'private-endpoint', 'networking'],
    updatedAt: '2026-11-29',
    createdAt: 1764217900000,
  },
  {
    id: 'blog-azure-03-compute-appservice-aca-aks',
    title: '03. Azure Compute Matrix: App Service vs Container Apps (ACA) vs AKS vs Functions',
    course: 'Azure',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Choose the right Azure compute tier quickly in system design interviews: App Service VIP Deployment Slots vs Container Apps KEDA scale-to-zero vs AKS platform control vs Functions Flex Consumption & Durable orchestrations.',
    theoryDefinition:
      'Azure offers a spectrum of managed compute runtimes trading operational simplicity for infrastructure control: App Service PaaS for web apps, Azure Container Apps for KEDA-driven serverless containers, AKS for full Kubernetes orchestration, and Functions for event-driven serverless tasks.',
    hinglishContent: `Azure architecture interviews me sabse guaranteed decision question hota hai: **"Aap apni microservice ya API ke liye App Service, Azure Container Apps (ACA), AKS, ya Azure Functions me se kya choose karenge aur kyun?"** Upar diagram me crisp comparison diya hai.

1. **Azure App Service (PaaS Web Apps)**:
Agar aapko sirf Java/Spring Boot, .NET, Node ya Python web API chalani hai bina containers/Kubernetes manage kiye, to **App Service** fastest path hai. Iska killer feature hai **Deployment Slots**: aap \`staging\` slot par naya code deploy + smoke test karte hain aur **VIP Swap** click karte hi milliseconds me zero-downtime ke saath staging production ban jata hai (rollback bhi utna hi instant!). Production me Always On enable rakhein aur VNet Integration + Private Endpoints use karein.

2. **Azure Container Apps (ACA — Modern Microservice Sweet Spot!)**:
Agar aap containers (Docker) aur microservices chala rahe hain lekin poori Kubernetes control plane, node upgrades, aur Ingress YAML manage karne ka ops overhead nahi chahiye, to **Azure Container Apps (ACA)** best choice hai!
- Under the hood ye Envoy, **KEDA (event-driven autoscaling)**, aur **Dapr** par chalta hai.
- Zero HTTP traffic par **scale-to-zero** kar sakta hai AND Service Bus queue depth ya Kafka lag dekh kar auto-scale hota hai!
- Built-in **Revision Traffic Splitting** (80% v1 / 20% v2 canary) 1 CLI command me ho jata hai!

3. **Azure Kubernetes Service (AKS)**:
AKS tab choose karein jab aapke paas multiple platform teams hon, custom DaemonSets, Istio Service Mesh, GPU node pools, ya strict multi-cloud Kubernetes portability chahiye ho. Control plane free hai (production me **Uptime SLA** add karein), lekin worker VMs, CNI Overlay IP planning, K8s version upgrades, aur Workload Identity manage karne ki zimmedari aapki team par hoti hai. 2 simple APIs ke liye AKS over-engineering hai!

4. **Azure Functions + Durable Functions**:
Short event-driven tasks (Blob uploaded, Service Bus trigger, Timer cron) ke liye **Azure Functions** best hai. Purane Consumption Plan me Cold Start aur VNet limitation hoti thi — modern **Flex Consumption** plan fast warm instances + VNet access + scale-to-zero teeno deta hai! Stateful fan-out/fan-in workflows ke liye **Durable Functions** use karein, aur har Function me \`HttpClient\` static reuse karein taaki SNAT port exhaustion na ho.`,
    englishInterview: `Selecting the right Azure compute platform hinges on balancing operational velocity against low-level orchestration control. Azure App Service is my go-to PaaS for traditional web APIs and monoliths when teams want built-in TLS, Entra authentication, and Deployment Slots allowing zero-downtime VIP swaps and instant rollbacks without managing containers or clusters.

For containerized microservices, Azure Container Apps (ACA) hits the modern sweet spot between PaaS simplicity and Kubernetes power. Built on managed Kubernetes, KEDA, Envoy, and Dapr without exposing cluster control-plane maintenance, ACA scales down to zero on idle APIs or autoscales dynamically from Azure Service Bus queue depth and HTTP concurrency, while supporting revision traffic splitting for blue-green or canary releases.

I reserve Azure Kubernetes Service (AKS) for larger engineering organizations needing multi-tenant platform governance, custom DaemonSets, Envoy/Istio service meshes, GPU workloads, or multi-cloud Kubernetes portability. With AKS using Azure CNI Overlay and Entra Workload Identity, teams gain deep flexibility at the cost of owning Kubernetes upgrades, Helm/GitOps pipelines, and node sizing.

Finally, Azure Functions fits short event-driven glue tasks—especially on the modern Flex Consumption or Elastic Premium plans combining VNet isolation with minimized cold starts—plus Durable Functions for stateful fan-out/fan-in orchestrations, ensuring static client reuse to avoid SNAT exhaustion.`,
    codeExample: `# Azure CLI: Deploy microservice to Container Apps with KEDA HTTP scaling & 80/20 Canary Traffic Split
az containerapp up --name orders-aca --resource-group rg-aca-prod --image acrprod.azurecr.io/orders:v1 --ingress external --target-port 8080

# Input: New revision v2 deployed alongside v1 for safe 80/20 canary rollout
az containerapp update --name orders-aca -g rg-aca-prod --image acrprod.azurecr.io/orders:v2 --revision-suffix v2
az containerapp ingress traffic set --name orders-aca -g rg-aca-prod --revision-weight orders-aca--v1=80 orders-aca--v2=20

# Output:
# Active traffic weights: orders-aca--v1 -> 80%, orders-aca--v2 -> 20%
# KEDA autoscaler active (minReplicas=1, maxReplicas=10)`,
    diagramImage: `${IMG_BASE}azure-03-compute-appservice-aca-aks.svg`,
    diagramCaption:
      'Azure Compute Decision Matrix: App Service VIP Slots vs Container Apps KEDA vs AKS Control Plane vs Functions',
    tags: ['azure', 'app-service', 'container-apps', 'aks', 'functions'],
    updatedAt: '2026-11-29',
    createdAt: 1764217800000,
  },
  {
    id: 'blog-azure-04-storage-blob-lifecycle-sas',
    title: '04. Azure Storage: LRS/ZRS/GRS Redundancy, Blob Tiers, SAS Tokens & Immutable Containers',
    course: 'Azure',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Choose LRS vs ZRS vs GRS/GZRS redundancy by RPO/SLA, prevent Archive rehydration delays and early-deletion penalties with Lifecycle policies, ban Shared Keys via Entra RBAC + User Delegation SAS, and block ransomware with WORM.',
    theoryDefinition:
      'Azure Storage provides massively scalable object, file, and data-lake persistence with configurable synchronous/asynchronous replication tiers (LRS, ZRS, GRS, GZRS), cost-tiered blob lifecycles, Entra RBAC authorization, and immutable WORM protection.',
    hinglishContent: `Azure Storage sirf files dump karne ki jagah nahi hai — galat redundancy tier, shared access key leak, ya Archive deletion penalty bill aur security dono kharab kar sakti hai!

1. **Redundancy Matrix (LRS -> ZRS -> GRS -> GZRS)**:
- **LRS (11 9s durability)**: Ek single datacenter ke andar 3 synchronous copies (sirf dev/test ya reproducible artifacts ke liye).
- **ZRS (12 9s)**: Ek hi region ke **3 alag Availability Zones** me synchronous copies — production HA ke liye best jab zonal failure survive karna ho!
- **GRS / RA-GRS (16 9s)**: Primary region me 3 copies + **asynchronously** 400+ miles door paired region me copy (kyunki async hai, disaster failover par kuch minutes ka **RPO > 0** data loss possible hai).
- **GZRS**: Primary me ZRS + Secondary me GRS — maximum resilience aur HA + DR dono!

2. **Blob Access Tiers & Cost Traps**:
- **Hot**: Active files (highest GB cost, lowest read fee).
- **Cool (min 30 days)** & **Cold (min 90 days)**: Infrequent backups/logs.
- **Archive (min 180 days — Offline Tier!)**: Sabse sasta storage par **seedha read nahi kar sakte** — pehle **Rehydrate** (Copy/Change tier back to Hot/Cool) karna padta hai jo standard mode me **15 ghante** tak le sakta hai!
- **Early Deletion Penalty**: Agar aapne Cool/Archive blob minimum days (30/90/180) se pehle delete ya overwrite kar diya, to bache hue dino ka penalty charge phir bhi lagega! Automating transitions ke liye **Lifecycle Management Policy** use karein.

3. **Storage Auth Security & Ransomware Defense (WORM)**:
- **Shared Key Disable Karein**: Account Access Keys root password ki tarah poore storage par full control deti hain! Production me **\`allowSharedKeyAccess = false\`** set karein taaki har app **Managed Identity RBAC** (\`Storage Blob Data Contributor\`) use kare.
- Browser se direct PDF/video upload dena ho to Account SAS ke bajaye short-lived (5-15 min) **User Delegation SAS** issue karein jo Entra ID credentials se sign hota hai!
- Ransomware bachav ke liye **Blob Versioning + Soft Delete (14 days)** aur compliance backups par **Time-Based Immutable WORM Policy** lagayein jise even Subscription Owner delete na kar sake.`,
    englishInterview: `Azure Storage durability models trade cost against failure blast radius. LRS maintains three synchronous copies within a single datacenter (suitable for dev or reproducible build outputs), whereas ZRS writes synchronously across three physically isolated Availability Zones inside one region for high availability. For regional disaster recovery, GRS replicates asynchronously to an Azure paired region (introducing a small non-zero RPO), while GZRS combines primary-region ZRS with geo-replication for maximum resilience.

Across Azure Blob Storage access tiers—Hot, Cool, Cold, and Archive—costs shift from storage capacity toward transaction and retrieval fees. Because Archive storage is offline, reading archived blobs requires an explicit rehydration step taking up to 15 hours under standard priority. Moreover, deleting or moving blobs out of Cool (30-day minimum), Cold (90-day minimum), or Archive (180-day minimum) early triggers pro-rated early deletion charges, so automated Lifecycle Management rules should align cleanly with retention policies.

From a security standpoint, storage account keys act like unthrottled root credentials. In production, I set allowSharedKeyAccess to false so workloads authenticate strictly via Microsoft Entra ID RBAC roles like Storage Blob Data Reader. When granting clients temporary direct upload or download URLs, I mint short-lived User Delegation SAS tokens signed by Entra credentials, paired with Blob Versioning, Soft Delete, and time-based WORM Immutability locks against ransomware.`,
    codeExample: `# Azure CLI: Harden Storage Account (ZRS + Disable Shared Keys + Immutable Versioning + User Delegation SAS)
az storage account create -n stordersprod01 -g rg-storage-prod -l centralindia --sku Standard_ZRS --allow-shared-key-access false --min-tls-version TLS1_2
az storage account blob-service-properties update --account-name stordersprod01 -g rg-storage-prod --enable-versioning true --enable-delete-retention true --delete-retention-days 14

# Input: Entra authenticated identity minting a 15-minute write-only User Delegation SAS for direct client upload
EXPIRY=$(date -u -d "+15 minutes" "+%Y-%m-%dT%H:%MZ")
az storage blob generate-sas --account-name stordersprod01 --container-name invoices --name "inv-101.pdf" --permissions cw --expiry "$EXPIRY" --auth-mode login --as-user -o tsv

# Output:
# Storage stordersprod01 created (allowSharedKeyAccess=false, TLS 1.2, ZRS, 14d Soft Delete)
# User Delegation SAS Token: sv=2022-11-02&sr=b&sp=cw&skoid=...&sig=... (valid 15m)`,
    diagramImage: `${IMG_BASE}azure-04-storage-blob-lifecycle-sas.svg`,
    diagramCaption:
      'Azure Storage LRS/ZRS/GRS/GZRS matrix, Hot/Cool/Archive early-deletion penalties, and Entra RBAC + User Delegation SAS',
    tags: ['azure', 'storage', 'blob', 'zrs', 'sas', 'immutable-worm'],
    updatedAt: '2026-11-29',
    createdAt: 1764217700000,
  },
  {
    id: 'blog-azure-05-sql-cosmosdb-redis',
    title: '05. Azure Data Layer: Azure SQL (DTU/vCore + Entra Auth), Cosmos DB Partitioning & Redis',
    course: 'Azure',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Architect Azure SQL with vCore Tiers, Entra passwordless auth, Failover Groups & transient retry resilience, master Cosmos DB PartitionKey cardinality + Consistency levels + RUs, and harden Azure Managed Redis.',
    theoryDefinition:
      'Azure operational data services span relational PaaS Azure SQL (with Entra-only auth and geo-Failover Groups), globally distributed NoSQL Cosmos DB (bounded by logical partition keys, Request Units, and tunable consistency), and Azure Managed Redis Enterprise caching.',
    hinglishContent: `Cloud database design me galat tier ya galat Partition Key choose karne se bill 10x badhta hai aur latency throttle (HTTP 429) aane lagti hai! Aaiye Azure SQL, Cosmos DB, aur Redis ke real production patterns dekhein.

1. **Azure SQL Database (PaaS) — vCore Tiers, Entra Auth & Transient Retries**:
Purane opaque **DTU model** ke bajaye modern **vCore model** choose karein jisme exact CPU/RAM dikhta hai (\`General Purpose\` remote storage = cost effective; \`Business Critical\` local SSD + built-in Read-Scale Replica = ultra-low latency IO!). Dev/Test DBs par **Serverless Auto-Pause** idle hours ka bill zero kar deta hai.
- **Zero Passwords**: SQL sa passwords band karke **Entra-only Authentication** enable karein so Managed Identity short tokens se connect kare! Multi-region DR ke liye **Failover Groups** single stable listener endpoint dete hain. Cloud network/throttling hiccups (error \`40613\`) ke liye client me exponential backoff retry logic zaroori hai!

2. **Azure Cosmos DB — Partition Key, 5 Consistency Levels & RU Optimization**:
Cosmos DB global multi-region writes par **99.999% SLA** aur single-digit ms latency deta hai, par ek galti sab barbad kar deti hai: **Galat Partition Key!**
- **Hot Partition Trap**: Agar aapne \`/country\` ya \`/createdDate\` partition key banayi, to sara traffic ek hi 20GB physical partition par girega aur **HTTP 429 RequestRateTooLarge** throttling aa jayegi! Hamesha high-cardinality uniform key (e.g., \`/tenantId\` + \`/userId\` **Hierarchical Partition Keys**) rakhein.
- **5 Consistency Levels**: \`Strong\` (linearizable) -> \`Bounded Staleness\` -> **\`Session\` (Default — read-your-own-writes per client!)** -> \`Consistent Prefix\` -> \`Eventual\`.
- **RU Cost**: Exact **Point Read** (\`ReadItemAsync(id, pk)\`) sirf **~1 RU** khata hai, jabki cross-partition \`SELECT *\` query 50x RUs jalati hai! Unused JSON paths ko Indexing Policy se exclude karein, aur **Change Feed** se events Functions/Kafka me stream karein.

3. **Azure Managed Redis Enterprise Patterns**:
Entra ID token auth + Private Endpoint + Zone-Redundant clustering enable karein, app startup par singleton \`ConnectionMultiplexer\` reuse karein, aur \`volatile-lru\` eviction policy rakhein.`,
    englishInterview: `Across Azure's operational data layer, Azure SQL Database is my standard relational choice using the vCore purchasing model: General Purpose fits most workloads, Serverless handles intermittent dev/test via auto-pause, and Business Critical delivers local NVMe SSDs plus built-in read-scale replicas for latency-sensitive OLTP systems. For production hardening, I enforce Microsoft Entra-only authentication so applications connect with Managed Identities instead of SQL passwords, isolate access behind Private Endpoints, configure Failover Groups for regional disaster recovery, and apply transient fault retries for cloud throttling codes like 40613.

For globally distributed NoSQL or schema-flexible workloads requiring single-digit millisecond reads and writes, I use Azure Cosmos DB. Designing the PartitionKey is the single most consequential architectural decision: choosing low-cardinality values like date or country creates 20GB hot partitions and triggers HTTP 429 throttling, so I select high-cardinality keys or Hierarchical Partition Keys such as tenantId + userId. Session consistency—the default—guarantees read-your-own-writes without paying Strong consistency latency penalties across regions. Optimizing Request Units (RUs) relies on using Point Reads by id and partitionKey (~1 RU) instead of cross-partition scans, trimming unused index paths, and reacting to writes via the Change Feed.

Complementing both stores, Azure Managed Redis caches hot DTOs using Private Link, Entra authentication, singleton multiplexer reuse, and volatile-lru eviction.`,
    codeExample: `# Azure CLI: Provision Entra-only Private Azure SQL + Cosmos DB Serverless with Hierarchical PK Setup
az sql server create -n sql-core-prod -g rg-data-prod -l centralindia --enable-ad-only-auth --external-admin-principal-type Group --external-admin-name "SQL-Admins-Entra" --external-admin-sid "1111-2222-3333"
az sql db create -g rg-data-prod -s sql-core-prod -n OrdersDB --edition GeneralPurpose --family Gen5 --capacity 2 --zone-redundant true

# Input: Provisioning Cosmos DB container with high-cardinality PartitionKey /tenantId for uniform RU spread
az cosmosdb create -n cosmos-orders-prod -g rg-data-prod --locations regionName=centralindia failoverPriority=0 --default-consistency-level Session --public-network-access Disabled
az cosmosdb sql container create -g rg-data-prod -a cosmos-orders-prod -d AppDb -n Orders --partition-key-path "/tenantId"

# Output:
# OrdersDB (GeneralPurpose 2 vCore, Zone-Redundant, Entra-only Auth) online
# Cosmos container "Orders" active (PK=/tenantId, Consistency=Session, PublicAccess=Disabled)`,
    diagramImage: `${IMG_BASE}azure-05-sql-cosmosdb-redis.svg`,
    diagramCaption:
      'Azure SQL vCore/Entra/Failover Groups, Cosmos DB PartitionKey & RU efficiency, and Azure Managed Redis patterns',
    tags: ['azure', 'azure-sql', 'cosmosdb', 'redis', 'partitioning'],
    updatedAt: '2026-11-29',
    createdAt: 1764217600000,
  },
];
