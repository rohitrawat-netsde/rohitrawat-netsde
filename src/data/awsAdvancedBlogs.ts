import type { BlogPost } from './blogsPortal';

const IMG_BASE = `${import.meta.env.BASE_URL}images/`;

export const AWS_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-aws-06-kms-secrets-ssm-encryption',
    title: '06. AWS Security: KMS Envelope Encryption, Secrets Manager Rotation vs SSM Parameter Store',
    course: 'AWS',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Solve AWS KMS 4KB payload limits cleanly with Envelope Encryption (DEKs), cut S3 KMS costs 99% via Bucket Keys, pick Secrets Manager vs free SSM Parameter Store SecureString, and cache runtime secrets properly.',
    theoryDefinition:
      'AWS cryptography centers on Envelope Encryption via AWS KMS Customer Managed Keys generating Data Encryption Keys (DEKs), paired with AWS Secrets Manager for automated credential rotation and AWS Systems Manager Parameter Store for hierarchical SecureString configuration.',
    hinglishContent: `AWS security interviews me teen classic sawal hamesha pooche jate hain: **KMS 4KB limit aur Envelope Encryption kaise kaam karta hai**, **Secrets Manager vs SSM Parameter Store kab choose karein**, aur **KMS Key Policy trap kya hai**!

1. **AWS KMS Envelope Encryption (4KB Limit Solution)**:
KMS \`Encrypt\` API direct **sirf max 4 KB** payload encrypt kar sakti hai — aap 500MB file KMS ko nahi bhej sakte! Iska solution hai **Envelope Encryption**:
- App \`kms:GenerateDataKey\` call karti hai -> KMS do cheezein deta hai: ek **Plaintext Data Key (DEK)** aur wahi DEK KMS Master Key se encrypted (**Encrypted DEK**).
- App RAM ke andar AES-GCM se locally 500MB file ko Plaintext DEK se fast encrypt karti hai, phir Plaintext DEK memory se turant wipe kar deti hai, aur Encrypted DEK ko encrypted data/EBS/S3 ke saath store kar deti hai! Decrypt ke waqt KMS sirf chhoti Encrypted DEK ko decrypt karta hai!
- **S3 Cost Saver**: S3 me lakho objects SSE-KMS se encrypt karne par har object PUT/GET KMS call bill banata hai — **S3 Bucket Keys** enable karne se S3 ek short-lived bucket key reuse karke **KMS API costs 99% tak kam** kar deta hai!

2. **Secrets Manager vs SSM Parameter Store**:
- **AWS Secrets Manager ($0.40/secret/month + API fees)**: Jab aapko **automatic zero-downtime secret rotation** chahiye (built-in Lambda rotation blueprints for RDS, Aurora, Redshift!) ya cross-account secret sharing!
- **SSM Parameter Store (\`Standard\` Tier = FREE!)**: Hierarchical config paths (\`/prod/orders/db_host\`, \`/prod/orders/stripe_key\`) jahan **\`SecureString\`** aapke KMS key se free encrypt hota hai! Agar auto-rotation nahi chahiye, SSM 90% startups ka paisa bachata hai.

3. **Runtime Caching Trap & KMS Key Policy Rule**:
- **Anti-Pattern**: Har incoming API request par \`secretsmanager:GetSecretValue\` call karna — latency + API throttling + unnecessary bill! Fix: Container boot par cache karein ya **AWS Parameters and Secrets Lambda Extension** local HTTP cache use karein!
- **KMS Key Policy Gotcha**: S3/EC2 ke opposite, **KMS Key Policy me jab tak Root Account trust delegate na ho**, tab tak IAM policies akele kisi ko decrypt permission nahi de saktin! Plus GuardDuty & Security Hub CSPM hamesha enable rakhein.`,
    englishInterview: `Because AWS KMS symmetric keys limit direct Encrypt and Decrypt calls to 4 KB payloads, large objects across S3, EBS, and RDS rely on Envelope Encryption. An application or AWS service invokes KMS GenerateDataKey to receive a plaintext Data Encryption Key (DEK) alongside a KMS-encrypted copy of that DEK. Data is encrypted locally in memory with AES using the plaintext DEK, the plaintext key is discarded, and the small encrypted DEK is stored alongside the ciphertext. On S3 buckets handling millions of files, enabling S3 Bucket Keys generates temporary bucket-level data keys so KMS API call costs drop by up to 99 percent.

To manage secrets and configuration, I choose between AWS Secrets Manager and SSM Parameter Store based on lifecycle needs. Secrets Manager charges per secret per month and excels when automated rotation is required—such as rotating RDS or Aurora credentials seamlessly via built-in Lambda rotation functions—or for cross-account distribution. SSM Parameter Store Standard tier offers free hierarchical configuration trees and supports KMS-backed SecureString encryption, making it ideal for non-rotating API keys and feature parameters.

To avoid throttling and per-request latency, workloads load secrets at startup or read from the local AWS Parameters and Secrets Lambda Extension cache rather than invoking Secrets Manager per HTTP call. Finally, I remember that KMS Key Policies must explicitly delegate trust to the account root before IAM identity policies take effect.`,
    codeExample: `# AWS CLI: Generate KMS Envelope Data Key + Compare Secrets Manager vs Free SSM SecureString
aws kms generate-data-key --key-id alias/prod-orders-cmk --key-spec AES_256 --query "{CiphertextBlob:CiphertextBlob,PlaintextLength:length(Plaintext)}"

# Input: Storing non-rotating third-party API token safely in FREE SSM Parameter Store SecureString
aws ssm put-parameter --name "/prod/orders/webhook-secret" --type SecureString --key-id "alias/prod-orders-cmk" --value "whsec_live_12345" --overwrite

# Output:
# KMS returned Encrypted DEK (CiphertextBlob) + 256-bit Plaintext DEK for local fast encryption
# SSM SecureString "/prod/orders/webhook-secret" stored encrypted under KMS at $0/month Standard tier`,
    diagramImage: `${IMG_BASE}aws-06-kms-secrets-ssm-encryption.svg`,
    diagramCaption:
      'KMS Envelope Encryption (4KB limit workaround), Bucket Keys cost guard, and Secrets Manager vs SSM Parameter Store',
    tags: ['aws', 'kms', 'envelope-encryption', 'secrets-manager', 'ssm'],
    updatedAt: '2026-11-29',
    createdAt: 1764218500000,
  },
  {
    id: 'blog-aws-07-sqs-sns-eventbridge-kinesis',
    title: '07. Event-Driven AWS: SQS (Visibility/DLQ/FIFO) vs SNS vs EventBridge vs Kinesis',
    course: 'AWS',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Design decoupled AWS event architectures using SNS -> SQS Fan-Out, EventBridge content filtering and Pipes, Kinesis sharded streams, SQS Visibility Timeout + Long Polling + ReportBatchItemFailures partial batch recovery, and Step Functions Sagas.',
    theoryDefinition:
      'AWS event-driven architectures decouple producers from consumers via pull buffering (Amazon SQS), 1:N topic push fan-out (SNS), schema-routed serverless event buses (EventBridge), ordered replayable streaming shards (Kinesis), and stateful workflow orchestration (Step Functions).',
    hinglishContent: `AWS serverless aur microservices interviews me messaging stack compare karne par sabse deep architectural testing hoti hai — **SQS vs SNS vs EventBridge vs Kinesis + Step Functions**!

1. **Exact Broker Selection Guide**:
- **Amazon SQS (Pull Queue — Buffer & Decouple)**: Consumers apni speed par pull karte hain! **Standard SQS** virtually unlimited throughput aur at-least-once delivery deta hai; **FIFO SQS** strict order per \`MessageGroupId\` + 5-min \`DeduplicationId\` deta hai! Hamesha **Long Polling (\`WaitTimeSeconds = 20\`)** lagayein taaki khali receive API calls par paisa waste na ho!
- **Amazon SNS (1:N Push Pub/Sub)**: Classic **SNS -> Multiple SQS Queues (Fan-Out)** pattern! Jab ek Order place ho -> SNS Topic push karta hai -> Billing Queue, Warehouse Queue, Email Queue independently process karti hain bina tight coupling ke!
- **Amazon EventBridge (Smart Content Router)**: SNS se next level — incoming JSON payload ke fields (\`detail.amount > 1000\`) par filter lagakar natively 20+ AWS services, SaaS (Stripe/Zendesk), ya **Step Functions** trigger karta hai! **EventBridge Pipes** SQS/DynamoDB Streams ko zero Lambda glue code ke connect karta hai.
- **Amazon Kinesis Data Streams / MSK**: Real-time ordered streaming analytics (clickstream, logs) jahan **multiple consumers independent checkpoint par replay** kar sakein (1 MB/s write per shard).

2. **SQS Production Traps (\`VisibilityTimeout\` & Partial Batch Failures)**:
- **Visibility Timeout Trap**: Agar aapka Lambda max 30s chalta hai aur SQS Visibility Timeout sirf 30s hai, to retry ke dauran same message 2 workers ke paas ek saath visible ho sakta hai! AWS rule: **\`VisibilityTimeout >= 6 * Lambda Timeout\`** rakhein aur **\`maxReceiveCount\` ke saath Redrive Dead-Letter Queue (DLQ)** zaroor attach karein!
- **Partial Batch Failure Trap**: Lambda SQS se 10 messages ek batch me uthata hai. Agar #7 crash ho aur function exception phenk de, to **#1 se #6 bhi reprocess** ho jayenge! Fix: **\`FunctionResponseTypes: ["ReportBatchItemFailures"]\`** enable karke sirf failed \`itemIdentifier\` return karein! Multi-step long transactions (Wait states, human approvals, Saga compensation) ke liye Lambda \`sleep()\` ke bajaye **AWS Step Functions** use karein.`,
    englishInterview: `I match AWS event and messaging services to delivery semantics and routing complexity. Amazon SQS acts as a durable pull buffer protecting downstream databases from traffic spikes: Standard SQS provides near-unlimited throughput with at-least-once delivery, while FIFO SQS guarantees strict per-MessageGroupId ordering and deduplication. Enabling Long Polling (WaitTimeSeconds=20) eliminates costly empty receive calls, setting VisibilityTimeout to at least six times consumer Lambda timeout prevents premature double processing, and attaching a Redrive Dead-Letter Queue isolates poison messages safely.

For one-to-many decoupling, the SNS-to-SQS Fan-Out pattern broadcasts events from a single SNS Topic into independent SQS queues processed at each subscriber's own pace. When routing depends on inspecting JSON payload attributes or integrating SaaS events and AWS state changes natively across targets, Amazon EventBridge provides schema-aware rules and zero-code EventBridge Pipes. Conversely, Amazon Kinesis Data Streams (or Amazon MSK) fits high-throughput real-time event logs needing shard ordering and multi-consumer historical replay.

Two resilience patterns stand out in Lambda architectures: returning ReportBatchItemFailures from SQS triggers prevents replaying already-succeeded items inside a partially failed 10-message batch, and modeling multi-step Saga workflows or idle pauses inside AWS Step Functions replaces expensive sleep loops inside Lambdas.`,
    codeExample: `# AWS CLI: Create DLQ + Primary SQS Queue with 20s Long Polling & Redrive Policy (maxReceiveCount=5)
DLQ_ARN=$(aws sqs create-queue --queue-name orders-dlq --query QueueUrl --output text)
# Assume resolved ARN for DLQ -> arn:aws:sqs:ap-south-1:123456789012:orders-dlq

# Input: Main SQS queue with 180s visibility timeout (>= 6x 30s Lambda), 20s Long Polling & DLQ redrive
aws sqs create-queue --queue-name orders-queue --attributes '{"VisibilityTimeout":"180","ReceiveMessageWaitTimeSeconds":"20","RedrivePolicy":"{\"deadLetterTargetArn\":\"arn:aws:sqs:ap-south-1:123456789012:orders-dlq\",\"maxReceiveCount\":\"5\"}"}'

# Output:
# Queue "orders-queue" created: LongPolling=20s, Visibility=180s, DLQ Redrive after 5 failures`,
    diagramImage: `${IMG_BASE}aws-07-sqs-sns-eventbridge-kinesis.svg`,
    diagramCaption:
      'SNS-SQS Fan-Out, EventBridge rules/Pipes vs Kinesis shards, Visibility Timeout, and Partial Batch Failure handling',
    tags: ['aws', 'sqs', 'sns', 'eventbridge', 'kinesis', 'step-functions'],
    updatedAt: '2026-11-29',
    createdAt: 1764218400000,
  },
  {
    id: 'blog-aws-08-cloudfront-waf-alb-apigw',
    title: '08. Edge & API Delivery: CloudFront + OAC, WAF Origin Lock, ALB Target Groups & API Gateway',
    course: 'AWS',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Serve private S3 + APIs globally through CloudFront OAC and AWS WAF, prevent direct ALB WAF-bypass holes using VPC Origins / Prefix Lists, choose HTTP API vs REST API on API Gateway, and align ALB Deregistration Delay with graceful shutdown.',
    theoryDefinition:
      'AWS edge delivery layers CloudFront global Anycast caching and AWS WAF filtering in front of private Origin Access Control (OAC) S3 buckets, Layer-7 Application Load Balancers (ALBs), Network Load Balancers (NLBs), and managed API Gateway endpoints.',
    hinglishContent: `Production web apps aur APIs ko low-latency global speed + DDoS/WAF protection dene ke liye **CloudFront, WAF, ALB/NLB, Route 53, aur API Gateway** ka sahi wiring samajhna zaroori hai — specially ek dangerous **WAF Origin Bypass Hole** jo aksar junior setups me reh jata hai!

1. **Amazon CloudFront + OAC + AWS WAF Edge Shield**:
CloudFront 400+ global edge POPs par TLS handshake karke static/cacheable responses yahin se serve karta hai (built-in **AWS Shield Standard** L3/L4 DDoS protection free milta hai!).
- **S3 Static Origins**: Purane OAI ki jagah modern **Origin Access Control (OAC)** use karein — ye private S3 buckets (with Block Public Access ON + SSE-KMS!) ko safely serve karta hai!
- **Edge Logic**: Lightweight URL/header rewrites ke liye sub-millisecond **CloudFront Functions** use karein (Lambda@Edge se 6x cheaper!), heavy auth/dynamic rendering par hi Lambda@Edge lagayein. Edge par **AWS WAF** attach karke bots/SQLi/rate-limits origin tak pahunchne se pehle block karein!

2. **CRITICAL Trap: CloudFront WAF Bypass on Public ALB**:
Agar aapka ALB public subnet me open (\`0.0.0.0/0\`) hai, to attackers direct ALB DNS hit karke CloudFront WAF bypass kar denge! **Fix**: ALB Security Group me **AWS Managed Prefix List (\`com.amazonaws.global.cloudfront.origin-facing\`)** ONLY allow karein + secret custom \`X-Origin-Verify\` header check lagayein — ya modern **CloudFront VPC Origins** use karke seedhe **Private Subnet ALB** se connect karein!

3. **ALB vs NLB & API Gateway (HTTP vs REST)**:
- **ALB (Layer 7)**: HTTP/gRPC path/host routing, Cognito/OIDC auth, aur Fargate/EKS \`ip\` target mode. Deploy par **502 Bad Gateway** rokne ke liye ALB Target Group **Deregistration Delay** aur app graceful shutdown align karein!
- **NLB (Layer 4 TCP/UDP)**: Ultra-low latency, static Elastic IPs, aur AWS PrivateLink producer endpoint.
- **API Gateway**: Naye serverless microservices ke liye **HTTP API** choose karein (**~70% sasta**, lower latency, native JWT Authorizer!) — **REST API** sirf tab jab API Keys/Usage Plans, WAF direct attachment, ya Private VPC API chahiyein! Route 53 Alias + Health Check multi-region failover complete karta hai.`,
    englishInterview: `I layer AWS edge and ingress architecture to maximize edge caching while sealing origin infrastructure from direct bypass attacks. Amazon CloudFront terminates TLS across global Points of Presence alongside free AWS Shield Standard DDoS protection and AWS WAF rules for bot and rate-limit filtering. For private static SPAs or assets, Origin Access Control (OAC) replaces legacy OAI so S3 buckets keep Block Public Access fully enabled while still supporting SSE-KMS encryption; lightweight header rewrites run on low-cost CloudFront Functions rather than Lambda@Edge.

When fronting dynamic APIs on an Application Load Balancer behind CloudFront, leaving the ALB open to 0.0.0.0/0 lets attackers hit the origin hostname directly and bypass WAF. I lock the origin down using either CloudFront VPC Origins directly into private ALBs, or by restricting ALB Security Groups strictly to the AWS CloudFront origin-facing Managed Prefix List alongside a rotated custom origin header verified by the ALB listener.

For load balancing inside a VPC, ALB handles Layer-7 HTTP/gRPC path routing (aligning target deregistration delay with application graceful shutdown to avoid deploy 502s), whereas NLB serves Layer-4 TCP/UDP traffic with static Elastic IPs and PrivateLink endpoints. For serverless gateways, API Gateway HTTP APIs cut costs roughly 70 percent with built-in JWT authorizers, reserving REST APIs for usage plans or private API topologies.`,
    codeExample: `# AWS CLI: Look up AWS CloudFront Origin-Facing Prefix List to lock down ALB Security Group
aws ec2 describe-managed-prefix-lists --filters "Name=prefix-list-name,Values=com.amazonaws.global.cloudfront.origin-facing" --query "ManagedPrefixLists[0].{Id:PrefixListId,Name:PrefixListName}" --output json

# Input: Restricting ALB Security Group HTTPS ingress exclusively to CloudFront global edge IPs
aws ec2 authorize-security-group-ingress --group-id sg-alb-prod --ip-permissions "IpProtocol=tcp,FromPort=443,ToPort=443,PrefixListIds=[{PrefixListId=pl-3b927c52,Description=CloudFront Edge Only}]"

# Output:
# PrefixListId resolved: "pl-3b927c52"
# sg-alb-prod now drops direct internet traffic bypassing CloudFront WAF`,
    diagramImage: `${IMG_BASE}aws-08-cloudfront-waf-alb-apigw.svg`,
    diagramCaption:
      'CloudFront + OAC + WAF Origin Lock-down (VPC Origins / Prefix List), ALB vs NLB, and HTTP vs REST API Gateway',
    tags: ['aws', 'cloudfront', 'oac', 'waf', 'alb', 'api-gateway'],
    updatedAt: '2026-11-29',
    createdAt: 1764218300000,
  },
  {
    id: 'blog-aws-09-iac-cdk-terraform-oidc',
    title: '09. AWS IaC (CDK vs Terraform State Locking) & Secretless CI/CD via GitHub OIDC',
    course: 'AWS',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Compare AWS CDK high-level constructs + cdk diff vs Terraform S3 native .tflock state locking, safeguard prod databases with RemovalPolicy.RETAIN, and eliminate static AWS_ACCESS_KEY_ID secrets via GitHub Actions IAM OIDC federation.',
    theoryDefinition:
      'AWS Infrastructure as Code manages reproducible cloud topology declaratively via CloudFormation-backed AWS CDK constructs or multi-cloud Terraform using encrypted lock-protected S3 remote state, deployed securely using short-lived STS tokens via GitHub OIDC identity federation.',
    hinglishContent: `AWS console me manually VPCs aur IAM roles click karke banana ("ClickOps") kabhi scale nahi hota — production audit, disaster recovery aur PR code review ke liye **IaC (AWS CDK vs Terraform)** aur **Secretless OIDC CI/CD** mandatory skills hain!

1. **AWS CDK vs CloudFormation vs Terraform — Kab Kaunsa?**:
- **CloudFormation**: Raw declarative JSON/YAML templates (zero external tooling, Drift Detection built-in), par bade projects me thousands of lines verbose ho jati hain.
- **AWS CDK (TypeScript / Python / Java / Go)**: Code likh kar CloudFormation synthesize karta hai! Iska killer superpower hain **L2/L3 Constructs**: sirf 10 lines ka \`new ecsPatterns.ApplicationLoadBalancedFargateService()\` likhne par CDK best-practice VPC routing, least-privilege IAM roles, aur Security Groups automatic generate kar deta hai! \`cdk diff\` deploy se pehle exact resource aur IAM blast preview deta hai. **Golden Rule**: Production RDS/S3 par hamesha **\`RemovalPolicy.RETAIN\` + \`deletionProtection: true\`** lagayein taaki accidental stack destroy DB na udaye!
- **Terraform (HCL)**: Jab team multi-cloud (AWS + Azure/Cloudflare/Datadog) manage kare. Remote state hamesha domain-wise split karke encrypted **S3 bucket (Versioning + KMS ON + Block Public Access)** me rakhein — aur **Terraform 1.10+** me **\`use_lockfile = true\`** S3 ke native conditional write (\`.tflock\`) se concurrency lock deta hai (extra DynamoDB lock table ki zaroorat bhi nahi rahi!).

2. **Secretless CI/CD: GitHub Actions AWS OIDC Federation**:
Purane pipelines me GitHub Secrets me long-lived **\`AWS_ACCESS_KEY_ID\` + \`AWS_SECRET_ACCESS_KEY\`** paste karna huge security risk tha! Modern standard **IAM OIDC Identity Provider (\`token.actions.githubusercontent.com\`)** use karta hai:
- Har CI run par GitHub ek signed short-lived JWT bhejta hai aur **\`sts:AssumeRoleWithWebIdentity\`** 15m–1h scoped STS credentials deta hai — **ZERO static secrets!**
- IAM Role Trust Policy me \`StringEquals\` condition strict rakhein (\`"repo:org/app:environment:production"\`) aur PR merge se pehle \`terraform plan\` / \`cdk diff\` comment review compulsory rakhein taaki koi unreviewed destroy command production tak na pahunche!`,
    englishInterview: `To prevent manual console configuration drift across AWS accounts, I provision all infrastructure declaratively using either AWS CDK or Terraform. AWS CDK lets teams author reusable TypeScript, Java, or Python components whose L2 and L3 constructs automatically wire least-privilege IAM policies, VPC subnets, Security Groups, and CloudFormation outputs in concise, unit-testable code using assertions. During pull requests, cdk diff previews exact resource replacements and IAM changes before deployment, while CloudFormation Drift Detection alerts teams if emergency hotfixes occur manually, and production databases or buckets always enforce RemovalPolicy.RETAIN alongside deletion protection.

When teams operate across AWS plus third-party providers like Cloudflare, MongoDB Atlas, or Datadog, Terraform provides a unified plan-and-apply graph across providers. Remote Terraform state should always be split by blast-radius domain (network, persistence, compute) and stored inside a versioned, KMS-encrypted S3 bucket with concurrency locking enabled via Terraform 1.10's native S3 lockfiles (use_lockfile = true) or DynamoDB locks, blocking public bucket access completely.

Equally vital in CI/CD security is eliminating static AKIA IAM access keys from GitHub or GitLab secrets. By registering GitHub's OpenID Connect provider inside AWS IAM and configuring aws-actions/configure-aws-credentials with sts:AssumeRoleWithWebIdentity, pipelines exchange short-lived signed OIDC tokens for temporary STS role credentials scoped strictly via trust policy sub claims—ensuring only protected production environments can deploy production stacks.`,
    codeExample: `# AWS CLI: Create GitHub OIDC Trust Policy + Inspect Terraform S3 Backend Native Lock Configuration
# trust-policy.json enforces strict environment:production claim so PRs cannot assume prod deploy role
cat << 'EOF' > trust-policy-preview.txt
Condition: StringEquals { "token.actions.githubusercontent.com:sub": "repo:nextgen/orders-api:environment:production" }
EOF

# Input: Checking active AWS OIDC Providers & S3 State Versioning status
aws iam list-open-id-connect-providers --output table
aws s3api get-bucket-versioning --bucket prod-tf-state-orders --output json

# Output:
# OpenIDConnectProvider: arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com
# S3 Terraform state bucket Versioning: { "Status": "Enabled" } (supports native use_lockfile = true locking)`,
    diagramImage: `${IMG_BASE}aws-09-iac-cdk-terraform-oidc.svg`,
    diagramCaption:
      'AWS CDK L2 constructs & CloudFormation vs Terraform S3 native locking and Secretless GitHub OIDC STS AssumeRole',
    tags: ['aws', 'cdk', 'terraform', 'iac', 'oidc', 'cloudformation'],
    updatedAt: '2026-11-29',
    createdAt: 1764218200000,
  },
  {
    id: 'blog-aws-10-cloudwatch-otel-finops',
    title: '10. CloudWatch Logs Insights, AWS Distro for OpenTelemetry (ADOT) & FinOps Cost Guards',
    course: 'AWS',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Cut CloudWatch bills with Log Retention policies, Infrequent Access log class and EMF metrics, trace distributed microservices via OpenTelemetry ADOT + X-Ray, and apply AWS FinOps levers (S3 Gateway Endpoints, Graviton, Compute Savings Plans & Budgets).',
    theoryDefinition:
      'AWS observability integrates structured CloudWatch Logs Insights querying, Embedded Metric Format (EMF), and vendor-neutral ADOT/X-Ray distributed tracing with FinOps cost governance powered by Graviton instances, Compute Savings Plans, and Cost Anomaly Detection.',
    hinglishContent: `Final AWS topic cover karta hai cloud engineering ke do sabse high-leverage production skills: **Observability at Scale (CloudWatch + EMF + OpenTelemetry ADOT)** aur **AWS FinOps Cost Optimization**!

1. **CloudWatch Logs Insights, EMF & Cost Traps**:
- **Retention Trap**: Naye CloudWatch Log Groups by default **\`Never Expire\`** rehte hain — saalo purane debug logs silently storage bill badhate rehte hain! Hamesha **30–90 days retention** (aur verbose debug logs par **Infrequent Access Log Class — 50% cheaper ingest!**) set karein, compliance archive ke liye S3 export lagayein.
- **EMF (Embedded Metric Format)**: Har request par \`PutMetricData\` API call karne ke bajaye structured JSON log ke andar special \`_aws\` EMF block print karein — CloudWatch automatically custom metrics extract kar leta hai at **fraction of the cost** aur zero blocking API call!
- **Logs Insights**: \`fields @timestamp, traceId, status | filter status >= 500 | stats count(), pct(latencyMs, 95) by route\` se gigabytes logs seconds me query ho jate hain (plus multi-region **AWS CloudTrail** hamesha ON rakhein!).

2. **Distributed Tracing: X-Ray & ADOT (AWS Distro for OpenTelemetry)**:
Vendor lock-in avoid karne ke liye **ADOT** (OpenTelemetry collector sidecar/layer) lagayein jo standard OTLP traces **AWS X-Ray** ya Managed Prometheus/Grafana ko export karta hai. Request ID API Gateway -> Lambda -> SQS -> DynamoDB/RDS ke across trace hoti hai so aapko turant dikh jata hai ki p99 spike Lambda cold start se aaya ya DynamoDB 429 throttle se! Remember: **Metric Dimensions me kabhi \`userId\`/\`orderId\` high-cardinality values mat daalein!**

3. **AWS FinOps — 5 Immediate 30–50% Cost Reducers**:
1. **Free S3 & DynamoDB Gateway Endpoints** lagayein (NAT Gateway $0.045/GB bill turant zero!).
2. **Graviton ARM64** par EC2/Fargate/Lambda/RDS migrate karein (~20–40% better price/perf).
3. Unattached EBS volumes, orphaned snapshots aur idle Elastic IPs auto-clean karein.
4. Steady EC2 + Fargate + Lambda usage par **Compute Savings Plan** (flexible!) aur batch/EKS pods par **Spot** lagayein.
5. Mandatory cost tags (\`env\`, \`owner\`, \`service\`) + **AWS Budgets & Cost Anomaly Detection** Slack alerts ON rakhein!`,
    englishInterview: `Effective AWS observability balances deep incident diagnostics against ingestion costs. I emit structured JSON logs with explicit trace correlation IDs and query failures within seconds using CloudWatch Logs Insights. Because new CloudWatch Log Groups default to Never Expire retention, enforcing 30-to-90-day retention limits, moving high-volume debug streams to the 50-percent-cheaper Infrequent Access log class, and emitting custom metrics asynchronously via CloudWatch Embedded Metric Format (EMF) logs rather than costly PutMetricData calls cuts telemetry bills substantially without losing visibility.

For end-to-end distributed tracing across API Gateway, ECS Fargate, Lambda, SQS, and databases, I prefer the AWS Distro for OpenTelemetry (ADOT) over proprietary instrumentation so applications stay portable while visualizing end-to-end Service Maps and X-Ray cold-start or throttling subsegments—making sure metric dimensions remain low-cardinality while high-cardinality user or order IDs stay inside logs and trace spans.

Finally, my AWS FinOps checklist targets the biggest cloud bill drivers immediately: attaching free Gateway VPC Endpoints for S3 and DynamoDB to eliminate NAT Gateway transfer fees, adopting Graviton ARM64 compute across EC2/Fargate/RDS/Lambda, cleaning up unattached EBS volumes and idle Elastic IPs, committing predictable compute baselines to flexible Compute Savings Plans (plus Spot for batch/Karpenter pods), and enabling mandatory cost-allocation tags with AWS Budgets and Cost Anomaly Detection alerts.`,
    codeExample: `# CloudWatch Logs Insights Query + AWS CLI FinOps Untagged/Unused Resource Audit
# Query inside CloudWatch Logs Insights (find high p95 latency routes across structured JSON logs):
# Input: Log group /aws/ecs/orders-api last 1 hour telemetry
fields @timestamp, route, status, latencyMs, traceId
| filter status >= 500 or latencyMs > 800
| stats count() as hits, pct(latencyMs, 95) as p95Latency by route
| sort p95Latency desc

# FinOps CLI check: Find unattached ("available") EBS volumes costing monthly money
aws ec2 describe-volumes --filters Name=status,Values=available --query "Volumes[*].{ID:VolumeId,SizeGB:Size,Type:VolumeType}" --output table

# Output:
# Logs Insights: route=/api/checkout | hits=14 | p95Latency=1840.2 ms
# Available (orphan) EBS volumes listed for safe snapshot & cleanup`,
    diagramImage: `${IMG_BASE}aws-10-cloudwatch-otel-finops.svg`,
    diagramCaption:
      'CloudWatch Logs Insights & EMF metrics, ADOT OpenTelemetry X-Ray tracing, and AWS FinOps cost-cutting playbook',
    tags: ['aws', 'cloudwatch', 'opentelemetry', 'xray', 'finops', 'cost-optimization'],
    updatedAt: '2026-11-29',
    createdAt: 1764218100000,
  },
];
