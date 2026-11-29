import type { BlogPost } from './blogsPortal';

const IMG_BASE = `${import.meta.env.BASE_URL}images/`;

export const AWS_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-aws-01-iam-sts-orgs-scp',
    title: '01. AWS Organizations, SCPs, IAM Roles/STS Temporary Creds & Least Privilege',
    course: 'AWS',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Design multi-account AWS security with Organizations and Service Control Policies (SCPs), understand exact IAM evaluation logic where Explicit Deny always wins, and eliminate AKIA static access keys via STS Roles + IRSA/EKS Pod Identity.',
    theoryDefinition:
      'AWS Identity and Access Management (IAM) governs API authorization through JSON identity, resource, permission-boundary, and AWS Organizations SCP policies evaluated under Explicit-Deny-wins logic alongside short-lived AWS STS temporary role credentials.',
    hinglishContent: `AWS security aur cloud architecture interviews ka sabse foundational sawal hota hai: **"Multi-account AWS environment kaise isolate karte hain, aur IAM policy evaluation me Allow/Deny kaise resolve hota hai?"** Upar diagram me poori evaluation hierarchy crystal clear hai.

1. **AWS Organizations & SCPs (Guardrails vs Grants!)**:
Production startups aur enterprises sab kuch ek single AWS account me nahi rakhte — **Multi-Account Isolation** (Separate Accounts under OUs: \`Security\`, \`SharedServices\`, \`Sandbox\`, \`Prod\`) use karte hain! Agar Dev/Sandbox compromise ho bhi jaye, Production isolated rehta hai. Account boundaries par **SCP (Service Control Policy)** lagate hain (e.g., "Deny CloudTrail delete" ya "Allow only \`ap-south-1\` & \`us-east-1\`"). **Interview Catch**: SCP khud koi permission **grant NAHI** karta! Wo sirf maximum ceiling set karta hai — account ke andar IAM user/role ko phir bhi explicitly \`Allow\` chahiye!

2. **IAM Policy Evaluation Rules (Explicit Deny Always Wins)**:
Jab koi API request (\`s3:PutObject\`) aati hai, AWS exact order check karta hai:
- Default sab kuch **Implicit Deny** hota hai.
- Agar kahin bhi (SCP, Permission Boundary, Session Policy, Resource Policy, ya Identity Policy me) ek **Explicit Deny** mila -> **Request BLOCKED (Cannot be overridden!)**.
- Agar Explicit Allow hai (aur SCP + Boundary bhi allow karte hain) -> **Allowed!**
- **Cross-Account Exception**: Same account me Identity Policy OR Resource Policy ka Allow kaafi hai, par **different AWS account** ke beech **Identity Policy AND Resource Policy DONO** ka explicit Allow zaroori hai!

3. **IAM Roles + AWS STS vs Static Access Keys**:
Kabhi bhi \`AKIA...\` long-lived IAM User access keys EC2 ya code me store mat karein! Human logins ke liye **IAM Identity Center (SSO) + MFA** use karein, aur workloads ke liye **IAM Roles** (\`sts:AssumeRole\`) jo har ghante auto-rotated temporary credentials (\`ASIA...\`) dete hain:
- EC2 **Instance Profile**, ECS **Task Role**, Lambda **Execution Role**, aur EKS **Pod Identity / IRSA**.
- External third-party SaaS ko cross-account Role dein to Confused Deputy attack rokne ke liye **\`sts:ExternalId\`** condition lagayein, scale ke liye **ABAC (Tag-based rules)** use karein, aur **IAM Access Analyzer + Policy Simulator** se public/cross-account exposures verify karein.`,
    englishInterview: `For enterprise AWS blast-radius isolation, I structure environments across separate AWS Accounts grouped into Organizational Units under AWS Organizations rather than placing dev, staging, and production in one account. Service Control Policies enforce maximum guardrails at OU or account level—such as forbidding disabling CloudTrail or restricting allowed AWS regions—while keeping in mind that SCPs never grant permissions on their own; they only bound what local IAM policies can allow.

When evaluating any AWS API call, execution starts from a default Implicit Deny. Next, AWS checks every applicable layer—SCPs, Permission Boundaries, Session Policies, Resource-Based Policies, and Identity Policies—and any single Explicit Deny terminates evaluation immediately as denied. Within a single account, either an identity or resource policy allow suffices, whereas cross-account calls require explicit Allow statements on both caller identity and target resource policies (unless assuming a target role directly via STS).

Crucially, production workloads should never embed static AKIA IAM User keys. Instead, human engineers authenticate via AWS IAM Identity Center with MFA, and compute relies on AWS STS short-lived temporary tokens through EC2 Instance Profiles, ECS Task Roles, Lambda Execution Roles, or EKS Pod Identity / IRSA. For third-party cross-account roles I enforce sts:ExternalId conditions against confused-deputy attacks, scale policies cleanly with ABAC tags, and audit over-privileged access with IAM Access Analyzer.`,
    codeExample: `# AWS CLI: Verify current STS Role identity & Simulate IAM permission before deploying
aws sts get-caller-identity --output json

# Input: IAM Role "arn:aws:iam::123456789012:role/orders-ecs-task" checking s3:GetObject on bucket
aws iam simulate-principal-policy --policy-source-arn "arn:aws:iam::123456789012:role/orders-ecs-task" --action-names "s3:GetObject" "s3:DeleteBucket" --resource-arns "arn:aws:s3:::prod-invoices/a.pdf" --query "EvaluationResults[*].{Action:EvalActionName,Decision:EvalDecision}" --output table

# Output:
# { "Account": "123456789012", "Arn": "arn:aws:sts::123456789012:assumed-role/orders-ecs-task/..." }
# | Action         | Decision      |
# | s3:GetObject   | allowed       |
# | s3:DeleteBucket| implicitDeny  |`,
    diagramImage: `${IMG_BASE}aws-01-iam-sts-orgs-scp.svg`,
    diagramCaption:
      'AWS Organizations SCPs vs IAM Policy evaluation order, STS temporary credentials, and ExternalId / ABAC guardrails',
    tags: ['aws', 'iam', 'sts', 'organizations', 'scp', 'least-privilege'],
    updatedAt: '2026-11-29',
    createdAt: 1764219000000,
  },
  {
    id: 'blog-aws-02-vpc-subnets-tgw-privatelink',
    title: '02. AWS VPC Networking: Public vs Private Subnets, NAT Gateway, Transit Gateway & PrivateLink',
    course: 'AWS',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Architect multi-AZ AWS VPCs respecting 5 reserved AWS IPs per subnet, distinguish Stateful Security Groups vs Stateless NACLs (ephemeral ports trap), replace VPC Peering meshes with Transit Gateway, and save NAT Gateway fees using S3/DDB Gateway Endpoints & PrivateLink.',
    theoryDefinition:
      'Amazon VPC establishes software-defined isolated virtual networks segmented across Availability Zone subnets, governed by Route Tables, Stateful Security Groups, Stateless NACLs, Internet/NAT Gateways, Transit Gateway hubs, and PrivateLink VPC Endpoints.',
    hinglishContent: `AWS VPC networking me sirf public/private subnet banana kaafi nahi — interview me **5 reserved IPs, NACL ephemeral ports, NAT Gateway data charges, aur Transit Gateway non-transitivity** sabse zyada pooche jate hain!

1. **Public vs Private Subnet & 5 Reserved AWS IPs**:
Ek subnet public hai ya private — ye uske naam se nahi, uski **Route Table** se decide hota hai!
- **Public Subnet**: Route table me \`0.0.0.0/0 -> Internet Gateway (IGW)\` hota hai (ALB aur NAT Gateway yahin rehte hain).
- **Private App Subnet**: \`0.0.0.0/0 -> NAT Gateway\` (sirf outbound updates/APIs ja sakti hain; internet se direct inbound nahi!). Production HA ke liye **har AZ me alag NAT Gateway** rakhein warna 1 AZ down hote hi saare private pods ka outbound band ho jayega!
- **Private DB Subnet**: Zero internet route table — sirf internal VPC CIDR.
- **5 Reserved IPs Trap**: Har AWS subnet me **5 IPs** reserved hote hain (\`.0\` network, \`.1\` VPC router, \`.2\` DNS, \`.3\` future use, \`.255\` broadcast) -> \`/28\` subnet me sirf 11 IPs usable milte hain!

2. **Security Group (Stateful) vs NACL (Stateless)**:
- **Security Group (Instance/ENI level)**: **Stateful** (inbound allow par return traffic automatic allow!), sirf \`Allow\` rules support karta hai, aur doosre Security Group ko source refer kar sakta hai (e.g., \`sg-rds\` allows port 5432 ONLY from \`sg-app\`!).
- **Network ACL (Subnet level)**: **Stateless**! Rule number order me evaluate hota hai aur explicit \`DENY\` (IP blocklist) support karta hai — **par trap ye hai**: kyunki NACL stateless hai, agar outbound **ephemeral ports (1024–65535)** open nahi kiye to inbound HTTP response client ko wapas nahi ja payega! EC2 SSH ke liye public Bastion ke bajaye **SSM Session Manager** use karein.

3. **Gateway Endpoints (FREE!) vs Interface PrivateLink & Transit Gateway**:
Agar aapki ECS/EC2 app NAT Gateway se hokar S3 ya DynamoDB call kare, AWS har GB par **$0.045 NAT data processing fee** leta hai! Immediately **S3 & DynamoDB Gateway VPC Endpoints** lagayein — ye Route Table entry banate hain aur **100% FREE + private AWS backbone** par chalte hain! Baaki AWS services (Secrets Manager, ECR, SQS) ke liye **Interface Endpoints (AWS PrivateLink)** VPC ENI banate hain. Aur 10+ VPCs connect karne ke liye non-transitive Peering mesh ke bajaye **AWS Transit Gateway** hub lagayein + **VPC Flow Logs** on rakhein.`,
    englishInterview: `In Amazon VPC architecture, whether a subnet is public or private depends strictly on its Route Table: public subnets route 0.0.0.0/0 to an Internet Gateway to host ALBs and NAT Gateways, private application subnets route outbound traffic to zonal NAT Gateways for high availability across at least two Availability Zones, and isolated database subnets have no internet route at all. Every AWS subnet reserves five IP addresses—the first four and the broadcast address—which shapes CIDR sizing for container-dense subnets.

To control traffic, I rely primarily on Stateful Security Groups at the ENI level rather than hardcoding CIDRs, referencing application Security Group IDs directly inside database rules so return traffic is allowed automatically. By contrast, Subnet-level Network ACLs are Stateless, evaluating numbered rules sequentially and supporting explicit Deny blocks for IP blacklisting while requiring explicit ephemeral port rules (1024–65535) for return flows. For admin shell access, I replace public SSH jump boxes with AWS Systems Manager Session Manager.

At scale, VPC Peering is non-transitive and creates unmanageable N*(N-1)/2 meshes, so enterprise multi-VPC and VPN/Direct Connect topologies standardize on AWS Transit Gateway hubs. Equally important for both zero-trust security and cost optimization, adding free S3 and DynamoDB Gateway VPC Endpoints avoids routing heavy bucket transfers through metered NAT Gateways, while AWS PrivateLink Interface Endpoints keep ECR, Secrets Manager, and KMS traffic cleanly off the public internet alongside VPC Flow Logs for visibility.`,
    codeExample: `# AWS CLI: Create Private S3 Gateway Endpoint (eliminates NAT Gateway $0.045/GB fee!) & inspect VPC subnets
VPC_ID="vpc-0a1b2c3d4e"
RT_PRIV="rtb-01122334455"

# Input: Private Route Table routing S3 traffic currently through metered NAT Gateway
aws ec2 create-vpc-endpoint --vpc-id "$VPC_ID" --service-name com.amazonaws.ap-south-1.s3 --route-table-ids "$RT_PRIV" --vpc-endpoint-type Gateway
aws ec2 describe-subnets --filters "Name=vpc-id,Values=$VPC_ID" --query "Subnets[*].{Subnet:SubnetId,AZ:AvailabilityZone,CIDR:CidrBlock,FreeIPs:AvailableIpAddressCount}" --output table

# Output:
# S3 Gateway Endpoint "vpce-099887766" attached to rtb-01122334455 (pl-78a54011 -> local free backbone route)
# Subnets table lists AZ, CIDR & usable FreeIPs (total minus 5 AWS reserved IPs)`,
    diagramImage: `${IMG_BASE}aws-02-vpc-subnets-tgw-privatelink.svg`,
    diagramCaption:
      'AWS VPC public/private subnets, 5 reserved IPs, Stateful SG vs Stateless NACL, Transit Gateway, and S3 Gateway Endpoint',
    tags: ['aws', 'vpc', 'privatelink', 'nat-gateway', 'transit-gateway', 'security-group'],
    updatedAt: '2026-11-29',
    createdAt: 1764218900000,
  },
  {
    id: 'blog-aws-03-compute-ec2-ecs-eks-lambda',
    title: '03. AWS Compute Matrix: EC2/ASG vs ECS Fargate vs EKS vs Lambda Cold Starts',
    course: 'AWS',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Pick the optimal AWS compute runtime in system design interviews: EC2 Auto Scaling + Graviton ARM64, ECS on Fargate serverless containers, EKS + Karpenter node provisioning, and AWS Lambda cold starts + SnapStart + RDS Proxy.',
    theoryDefinition:
      'AWS spans four compute abstraction layers from raw IaaS virtual machines (EC2 Auto Scaling) through AWS-native container orchestration (ECS Fargate) and managed Kubernetes (EKS) to event-driven FaaS execution (AWS Lambda).',
    hinglishContent: `AWS System Design rounds me har application ke liye pehla question hota hai: **"Yahan EC2 Auto Scaling, ECS Fargate, Amazon EKS, ya AWS Lambda me se kya choose karna chahiye?"** Galat choice cost aur team ops overhead dono badha deti hai — chaliye exact tradeoffs samjhein.

1. **EC2 + Auto Scaling Groups (ASG) — When Raw Control Matters**:
Custom Linux kernel tuning, specialized licensing, ya ultra-low latency networking ke liye EC2 best hai. **Cost Game-Changer**: x86 ke bajaye **AWS Graviton (ARM64)** instances choose karein — typically **20–40% better price-performance** milti hai! Buying models: steady baseline par **Savings Plans / Reserved**, spikes par On-Demand, aur stateless batch/ML worker queues par **EC2 Spot** (up to 70–90% discount, 2-min interruption warning handle karke!).

2. **ECS with AWS Fargate (90% Microservices Sweet Spot!)**:
Agar aap Docker containers chala rahe hain aur Kubernetes YAML + cluster control plane upgrades ka bojh nahi chahiye, to **Amazon ECS on Fargate** best AWS-native choice hai! Har task ko isolated micro-VM sandbox, dedicated ENI, aur scoped **Task IAM Role** milta hai, zero EC2 servers patch karne padte hain, aur ALB Target Tracking se cleanly scale hota hai (Fargate Spot se non-critical tasks aur saste ho jate hain).

3. **Amazon EKS (Managed Kubernetes + Karpenter)**:
EKS tab choose karein jab org multi-cloud K8s portability chahti ho, shared platform engineering team Helm/ArgoCD/Istio run kar rahi ho, ya custom DaemonSets/operators lagane hon. Modern EKS clusters me slow Cluster Autoscaler ki jagah **Karpenter** use karein jo pod specs dekh kar seconds me optimal Graviton/Spot EC2 instances spin karta hai! Trade-off: ~$73/month control plane fee + VPC CNI IP planning + K8s upgrade lifecycle.

4. **AWS Lambda — Warm Reuse, Cold Starts & RDS Explosion Trap**:
Event-driven glue (S3 trigger, SQS workers, EventBridge, lightweight webhooks; max 15-min timeout) ke liye Lambda unbeatable hai!
- **Cold Start & Memory Scaling**: Lambda me CPU directly RAM ke proportional milta hai (**1,769 MB = 1 full vCPU**!). SDK/DB clients hamesha \`handler()\` ke bahar initialize karein taaki warm containers reuse karein, aur Java/Python/.NET cold starts kam karne ke liye **Lambda SnapStart** ya Provisioned Concurrency lagayein.
- **CRITICAL DB TRAP**: Traffic spike par 1,000 concurrent Lambdas seedhe RDS Postgres par 1,000 TCP connections khol kar DB crash kar deti hain! Hamesha **Amazon RDS Proxy** beech me lagayein ya connectionless **DynamoDB HTTP API** use karein!`,
    englishInterview: `Choosing compute on AWS is a trade-off between infrastructure control and operational simplicity. EC2 behind Multi-AZ Auto Scaling Groups suits workloads requiring kernel tuning, legacy OS dependencies, or custom hardware, pairing AWS Graviton ARM64 instances with Compute Savings Plans for baseline load and Spot instances for fault-tolerant batch workers.

For containerized microservices without Kubernetes operational tax, Amazon ECS on AWS Fargate is the pragmatic AWS-native default. Teams define a Task Definition, assign least-privilege per-task IAM Roles, attach an Application Load Balancer with Target Tracking scaling, and run isolated containers without ever patching EC2 hosts. I choose Amazon EKS when organizations specifically benefit from Kubernetes portability, shared Helm or ArgoCD GitOps tooling, custom operators, or service meshes—combining EKS Pod Identity for IAM with Karpenter for rapid right-sized Graviton and Spot node provisioning.

AWS Lambda excels for bursty event-driven glue up to 15 minutes per invocation. Because CPU scales linearly with allocated memory (reaching 1 full vCPU at 1,769 MB), tuning memory often lowers both duration and bill. Initializing SDK clients outside the handler leverages warm container reuse, while Lambda SnapStart or Provisioned Concurrency mitigates runtime cold starts. Crucially, high-concurrency Lambda bursts against RDS relational databases must sit behind Amazon RDS Proxy to pool connections and avoid exhausting DB limits.`,
    codeExample: `# AWS CLI: Update ECS Fargate Service scaling & inspect Lambda SnapStart + Memory config
aws ecs describe-services --cluster prod-ecs-cluster --services orders-fargate-svc --query "services[0].{Status:status,Desired:desiredCount,Running:runningCount,Launch:launchType}"

# Input: High-concurrency Lambda needing faster Java cold start (SnapStart) + proportional CPU (1769 MB)
aws lambda update-function-configuration --function-name invoice-pdf-fn --memory-size 1769 --snap-start ApplyOn=PublishedVersions --timeout 30

# Output:
# ECS Service: { "Status": "ACTIVE", "Desired": 4, "Running": 4, "Launch": "FARGATE" }
# Lambda updated: MemorySize=1769 MB (1 full vCPU), SnapStart=PublishedVersions`,
    diagramImage: `${IMG_BASE}aws-03-compute-ec2-ecs-eks-lambda.svg`,
    diagramCaption:
      'AWS Compute Decision Matrix: EC2 Graviton/Spot vs ECS Fargate vs EKS Karpenter vs Lambda SnapStart & RDS Proxy',
    tags: ['aws', 'ec2', 'ecs', 'fargate', 'eks', 'lambda', 'rds-proxy'],
    updatedAt: '2026-11-29',
    createdAt: 1764218800000,
  },
  {
    id: 'blog-aws-04-s3-classes-presigned-security',
    title: '04. Amazon S3: Storage Classes, Lifecycle Policies, Presigned URLs & Zero-Public Block',
    course: 'AWS',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Compare S3 storage tiers including Intelligent-Tiering and Glacier Instant Retrieval, offload large uploads via S3 Presigned URLs and Multipart cleanup rules, cut KMS costs 99% with Bucket Keys, and lock down buckets with Block Public Access + Object Lock WORM.',
    theoryDefinition:
      'Amazon S3 delivers 11 nines of multi-AZ durability with strong read-after-write consistency, spanning tiered lifecycle classes, Presigned URL client uploads, HTTPS-enforcing bucket policies, SSE-KMS Bucket Keys, and immutable Object Lock compliance.',
    hinglishContent: `Amazon S3 AWS ki sabse foundational service hai (**99.999999999% — Eleven 9s durability** aur **strong read-after-write consistency** every put/delete ke baad!). Lekin production S3 setups me cost traps aur accidental public bucket leaks sabse zyada news me aate hain.

1. **S3 Storage Classes & Intelligent-Tiering**:
- **S3 Standard**: High-frequency active files (replicated across >= 3 AZs!).
- **S3 Intelligent-Tiering**: Agar aapko access patterns unpredictable lagte hain, ye **zero retrieval fee** par objects automatically Frequent -> Infrequent (30d) -> Archive Instant Access tiers me move karta hai!
- **Standard-IA (min 30d) & Glacier Instant Retrieval**: Backups jinhe crash ke waqt **millisecond latency** par read karna ho!
- **Glacier Flexible Retrieval (min 90d, mins–hours)** & **Deep Archive (min 180d, ~12 hours restore)**: Compliance archives (note: minimum storage duration se pehle delete karne par early deletion fee lagti hai!). **S3 Express One Zone** AI/ML training ke liye single-digit ms latency deta hai.

2. **Presigned URLs & Multipart Orphan Cost Trap**:
Kabhi bhi user ki 500MB video/PDF ko apni Spring/Node API server se proxy karke S3 par mat upload karaiye (RAM/bandwidth waste)! Backend sirf authorization check karke **5-minute S3 Presigned PUT URL** generate kare, aur browser directly S3 par upload kare!
- 100 MB+ files ke liye **Multipart Upload** use karein. **Hidden Bill Trap**: Agar client ka upload beech me fail/cancel ho jaye, incomplete parts S3 me latke rehte hain aur storage bill banate rehte hain! Hamesha Lifecycle Rule **\`AbortIncompleteMultipartUpload (DaysAfterInitiation: 7)\`** lagayein!

3. **Zero-Trust S3 Hardening & KMS Bucket Keys**:
- **Block Public Access**: Account aur Bucket dono level par **ALL 4 flags ON** rakhein! Static frontend SPAs public karne ke liye S3 public mat banayein — **CloudFront + OAC (Origin Access Control)** use karein!
- **HTTPS Only + SSE-KMS Cost Fix**: Bucket Policy me \`aws:SecureTransport == false\` DENY lagayein. Agar SSE-KMS encryption on ki hai aur lakho objects hain, to **S3 Bucket Keys** ON karein — ye KMS API calls aur bill **99% tak kam** kar deta hai!
- **Ransomware Guard**: **S3 Versioning + Object Lock (WORM Compliance Mode)** lagane par even AWS Root User bhi lock expire hone se pehle backup delete nahi kar sakta!`,
    englishInterview: `Amazon S3 provides eleven nines of durability across multiple Availability Zones with strong read-after-write consistency. Selecting the right storage class balances storage savings against minimum retention windows and retrieval fees: S3 Standard serves active objects, Standard-IA (30-day minimum) and Glacier Instant Retrieval serve infrequent backups needing millisecond reads, Glacier Flexible Retrieval (90 days) and Deep Archive (180 days) handle multi-hour compliance archives, while S3 Intelligent-Tiering automatically optimizes unpredictable access patterns with zero retrieval fees.

For application data paths, I avoid proxying large client uploads through backend web servers; instead, authenticated APIs mint short-lived S3 Presigned URLs so clients upload directly over TLS. For payloads above 100 MB using Multipart Uploads, adding a mandatory 7-day AbortIncompleteMultipartUpload lifecycle rule stops failed uploads from accumulating silent storage charges. Also, routing VPC traffic through a free S3 Gateway Endpoint avoids metered NAT Gateway transfer fees.

On bucket security, I enforce S3 Block Public Access across accounts and buckets—serving static SPAs privately through CloudFront Origin Access Control rather than public buckets—enforce TLS via aws:SecureTransport bucket policy conditions, enable S3 Bucket Keys to slash SSE-KMS encryption API calls by up to 99%, and pair S3 Versioning with Compliance-mode S3 Object Lock (WORM) so ransomware cannot erase backups.`,
    codeExample: `# AWS CLI: Harden S3 Bucket (Block Public Access + Bucket Key + Cleanup Incomplete Multiparts)
BUCKET="prod-orders-docs-123"
aws s3api put-public-access-block --bucket "$BUCKET" --public-access-block-configuration "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"

# Input: Generating 10-minute Presigned PUT URL for direct client upload + checking abort-multipart rule
aws s3 presign "s3://$BUCKET/uploads/invoice-88.pdf" --expires-in 600

# Output:
# Public access blocked across all 4 S3 flags on prod-orders-docs-123
# Presigned URL: https://prod-orders-docs-123.s3.ap-south-1.amazonaws.com/uploads/invoice-88.pdf?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=600...`,
    diagramImage: `${IMG_BASE}aws-04-s3-classes-presigned-security.svg`,
    diagramCaption:
      'S3 storage classes, Presigned URL direct upload + incomplete multipart cleanup, Block Public Access, and WORM Object Lock',
    tags: ['aws', 's3', 'presigned-url', 'lifecycle', 'object-lock', 'kms'],
    updatedAt: '2026-11-29',
    createdAt: 1764218700000,
  },
  {
    id: 'blog-aws-05-rds-aurora-dynamodb-redis',
    title: '05. AWS Databases: RDS/Aurora Multi-AZ & Proxy, DynamoDB Single-Table PK & ElastiCache',
    course: 'AWS',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Separate RDS Multi-AZ failover vs Read Replicas, leverage Amazon Aurora 6-copy storage & Serverless v2, master DynamoDB Access-Pattern modeling (avoid Scan(), use Query/GSIs/TTL), and adopt ElastiCache Valkey.',
    theoryDefinition:
      'AWS operational databases match workload shape across managed relational engines (RDS Multi-AZ and distributed Amazon Aurora paired with RDS Proxy), serverless key-value/document scale (DynamoDB Query + GSIs), and sub-millisecond caching (ElastiCache Valkey/Redis).',
    hinglishContent: `AWS System Design interviews me database selection aur scaling patterns par depth dekhi jati hai — specially **RDS Multi-AZ vs Read Replica**, **Amazon Aurora architecture**, **DynamoDB Partitioning**, aur **ElastiCache Valkey**!

1. **RDS Multi-AZ vs Read Replicas vs Amazon Aurora**:
- **RDS Multi-AZ (Synchronous Standby)**: Yeh sirf **High Availability failover** ke liye hota hai! Standby instance ko aap SELECT queries ke liye read **NAHI** kar sakte.
- **RDS Read Replicas (Asynchronous)**: Heavy SELECT analytics offload karne ya cross-region DR ke liye use hota hai (eventual replication lag possible).
- **Amazon Aurora**: Cloud-native distributed storage engine jahan data **3 AZs ke 6 copies** me spread hota hai! Failover < 30 seconds me hota hai, **15 low-lag Read Replicas** lag sakte hain, aur **Aurora Serverless v2** sub-second granularity par ACUs auto-scale karta hai! Remember: Lambda / Serverless backends ke saath **Amazon RDS Proxy** lagayein taaki connection storms na aayein aur IAM DB Authentication smoothly chale!

2. **Amazon DynamoDB — Access Patterns & Single-Table Thinking**:
Relational DBA mindset se DynamoDB use karenge to bill aur latency dono phat jayenge!
- **Zero Hot-Path \`Scan()\`**: \`Scan()\` poore table ke saare items read karta hai — production API me **banned!** Hamesha **Access Patterns pehle design** karein with **Partition Key (PK) + Sort Key (SK)** (e.g., \`PK = TENANT#42\`, \`SK = ORDER#2026-11-29#101\`) aur fast **\`Query()\`** with \`begins_with\` / \`BETWEEN\` chalayein! Alternative queries ke liye **GSIs** (sparse GSIs cost aur kam karte hain) lagayein.
- **Capacity Modes & Free TTL**: Spiky/unpredictable traffic ke liye **On-Demand**; predictable steady load ke liye **Provisioned + Auto-Scaling**. Yaad rakhein **Strongly Consistent Read** double RCU kharch karta hai vs Eventual Read, aur **DynamoDB TTL** expired sessions/logs **bilkul FREE** delete karta hai! **DynamoDB Streams** atomic event pipelines trigger karta hai.

3. **ElastiCache (Valkey / Redis OSS)**:
AWS ab **Valkey** (Linux Foundation open-source Redis fork) strongly recommend karta hai — **ElastiCache Serverless for Valkey** ~33% cheaper hai, zero shard sizing chahiye, aur in-transit TLS + at-rest KMS + IAM auth cleanly support karta hai. DynamoDB ke saath microsecond caching sirf tab lagayein jab DAX justify ho.`,
    englishInterview: `For relational workloads on AWS, I carefully distinguish RDS Multi-AZ from Read Replicas: RDS Multi-AZ synchronously replicates to a standby in another Availability Zone strictly for high-availability failover and cannot serve read traffic, whereas asynchronous Read Replicas scale read-heavy queries and cross-region disaster recovery. When scaling higher, Amazon Aurora decouples compute from a shared 6-way distributed storage volume spanning three Availability Zones, enabling rapid failovers, up to 15 low-lag replicas, and fine-grained Aurora Serverless v2 auto-scaling—paired with Amazon RDS Proxy whenever serverless Lambdas risk exhausting connection limits.

For massive predictable single-digit millisecond NoSQL scale, I model Amazon DynamoDB tables around known access patterns upfront rather than relational joins. Production paths strictly avoid full-table Scan operations in favor of high-cardinality Partition Keys paired with composite Sort Keys queried via Query and selective sparse Global Secondary Indexes. Note that strongly consistent reads consume twice the capacity units of eventually consistent reads, On-Demand fits spiky traffic whereas Provisioned Auto-Scaling optimizes steady workloads, and DynamoDB TTL expires stale items with zero WCU cost while DynamoDB Streams trigger asynchronous workflows.

For caching, Amazon ElastiCache Serverless with Valkey (the open-source Redis fork) eliminates manual shard management at lower cost with TLS, KMS, and VPC security.`,
    codeExample: `# AWS CLI: Provision DynamoDB On-Demand Table with PK+SK + Enable Free TTL + Point-in-Time Recovery
aws dynamodb create-table --table-name OrdersCore --attribute-definitions AttributeName=PK,AttributeType=S AttributeName=SK,AttributeType=S --key-schema AttributeName=PK,KeyType=HASH AttributeName=SK,KeyType=RANGE --billing-mode PAY_PER_REQUEST

# Input: Enable zero-cost TTL expiry on "expiresAt" attribute + PITR continuous backup
aws dynamodb update-time-to-live --table-name OrdersCore --time-to-live-specification "Enabled=true, AttributeName=expiresAt"
aws dynamodb update-continuous-backups --table-name OrdersCore --point-in-time-recovery-specification PointInTimeRecoveryEnabled=true

# Output:
# Table OrdersCore ACTIVE (PK+SK Composite Key, PAY_PER_REQUEST)
# TTL enabled on "expiresAt" (auto-deletes expired records at 0 WCU cost) + PITR 35-day recovery ON`,
    diagramImage: `${IMG_BASE}aws-05-rds-aurora-dynamodb-redis.svg`,
    diagramCaption:
      'RDS Multi-AZ vs Aurora 6-copy storage + RDS Proxy, DynamoDB PK/SK Query patterns, and ElastiCache Valkey Serverless',
    tags: ['aws', 'rds', 'aurora', 'dynamodb', 'elasticache', 'valkey'],
    updatedAt: '2026-11-29',
    createdAt: 1764218600000,
  },
];
