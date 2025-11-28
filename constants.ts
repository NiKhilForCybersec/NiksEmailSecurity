import { NodeData, SimulationStep, SecurityStatus } from './types';

// Updated Node Layout: Vertical Security Stack
export const NODES: NodeData[] = [
  {
    id: 'sender',
    label: 'Attacker',
    subLabel: 'badguy.com',
    position: [-12, 0, 0],
    type: 'sender',
    color: '#ef4444' // Red
  },
  {
    id: 'internet',
    label: 'Internet',
    subLabel: 'Public Network',
    position: [-8, 0, 0],
    type: 'cloud',
    color: '#94a3b8' // Slate
  },
  {
    id: 'dns',
    label: 'DNS',
    subLabel: 'MX Lookup',
    position: [-8, 3, 0],
    type: 'dns',
    color: '#f59e0b' // Amber
  },
  // --- SEG Vertical Stack (x = -3) ---
  {
    id: 'seg_auth',
    label: 'Authentication',
    subLabel: 'SPF / DKIM',
    position: [-3, 0, 0], // Base of stack
    type: 'seg_component',
    color: '#8b5cf6' // Violet
  },
  {
    id: 'seg_policy',
    label: 'Policy',
    subLabel: 'Filtering',
    position: [-3, 1.5, 0],
    type: 'seg_component',
    color: '#8b5cf6'
  },
  {
    id: 'seg_header',
    label: 'Headers',
    subLabel: 'Analysis',
    position: [-3, 3, 0],
    type: 'seg_component',
    color: '#8b5cf6'
  },
  {
    id: 'seg_url',
    label: 'URL Rep',
    subLabel: 'Rewriting',
    position: [-3, 4.5, 0],
    type: 'seg_component',
    color: '#8b5cf6'
  },
  {
    id: 'seg_sandbox',
    label: 'Sandbox',
    subLabel: 'Detonation',
    position: [-0.5, 4.5, 0], // To the right of URL node
    type: 'seg_component',
    color: '#d946ef' // Fuchsia
  },
  {
    id: 'seg_av',
    label: 'Antivirus',
    subLabel: 'Malware Scan',
    position: [-3, 6, 0],
    type: 'seg_component',
    color: '#8b5cf6'
  },
  {
    id: 'seg_scoring',
    label: 'Scoring',
    subLabel: 'ML / BEC',
    position: [-3, 7.5, 0], // Top of stack
    type: 'seg_component',
    color: '#8b5cf6'
  },
  // --- End SEG ---
  {
    id: 'mailserver',
    label: 'Company Server',
    subLabel: 'Exchange/G-Suite',
    position: [5, 0, 0],
    type: 'server',
    color: '#06b6d4' // Cyan
  },
  {
    id: 'inbox',
    label: 'Nikhil\'s Inbox',
    subLabel: 'nikhil@company.com',
    position: [9, 0, 0],
    type: 'inbox',
    color: '#22c55e' // Green
  }
];

// Helper positions for the steps
const getNodePos = (id: string) => NODES.find(n => n.id === id)!.position;

const POS_SENDER = getNodePos('sender');
const POS_INTERNET = getNodePos('internet');
const POS_DNS = getNodePos('dns');
const POS_SEG_AUTH = getNodePos('seg_auth');
const POS_SEG_POLICY = getNodePos('seg_policy');
const POS_SEG_HEADER = getNodePos('seg_header');
const POS_SEG_URL = getNodePos('seg_url');
const POS_SEG_SANDBOX = getNodePos('seg_sandbox');
const POS_SEG_AV = getNodePos('seg_av');
const POS_SEG_SCORING = getNodePos('seg_scoring');
const POS_MAILSERVER = getNodePos('mailserver');
const POS_INBOX = getNodePos('inbox');

// Camera Focus Points (Adjusted for Vertical Stack)
const FOCUS_START: [number, number, number] = [-6, 2, 0];
const FOCUS_STACK_LOW: [number, number, number] = [-3, 2, 0];
const FOCUS_STACK_MID: [number, number, number] = [-2, 4.5, 0];
const FOCUS_STACK_HIGH: [number, number, number] = [-2, 6, 0];
const FOCUS_END: [number, number, number] = [6, 1, 0];

export const STEPS: SimulationStep[] = [
  {
    id: 'start',
    title: 'External Sender',
    description: 'The attacker sends a phishing email pretending to be payroll.',
    technicalDetails: [
      'Source: attacker@badguy.com',
      'Target: nikhil@company.com',
      'Protocol: SMTP (Port 25)',
      'Payload: Urgent Subject + Link + Attachment'
    ],
    position: POS_SENDER,
    status: SecurityStatus.PENDING,
    cameraFocus: FOCUS_START,
    nodeHighlight: 'sender'
  },
  {
    id: 'internet',
    title: 'Internet Routing',
    description: 'Email traverses public internet hops.',
    technicalDetails: [
      'TLS Encryption (StartTLS) typically negotiated',
      'Routing through public bgp/routers',
      'No security inspection yet'
    ],
    position: POS_INTERNET,
    status: SecurityStatus.PENDING,
    cameraFocus: FOCUS_START,
    nodeHighlight: 'internet'
  },
  {
    id: 'dns',
    title: 'DNS MX Lookup',
    description: 'Sending server resolves destination Mail Exchanger (MX).',
    technicalDetails: [
      'Query: MX record for company.com',
      'Response: seg-cluster.protection.outlook.com',
      'Directs traffic to the SEG, not the final mailbox'
    ],
    position: POS_DNS,
    status: SecurityStatus.PROCESSING,
    cameraFocus: FOCUS_START,
    nodeHighlight: 'dns'
  },
  {
    id: 'seg_connect',
    title: 'Authentication: Connection',
    description: 'Gateway accepts connection and checks IP Reputation.',
    technicalDetails: [
      'RBL (Real-time Blackhole List) Check',
      'Geo-IP Check',
      'Sender IP Reputation Score',
      'Decision: Accept Connection'
    ],
    position: POS_SEG_AUTH,
    status: SecurityStatus.PROCESSING,
    cameraFocus: FOCUS_STACK_LOW,
    nodeHighlight: 'seg_auth'
  },
  {
    id: 'spf',
    title: 'Authentication: SPF',
    description: 'Verifying if the sending IP is authorized for the domain.',
    technicalDetails: [
      'Extract MAIL FROM domain (badguy.com)',
      'DNS TXT lookup: v=spf1 ...',
      'Check if Sending IP is in range',
      'Result: PASS (Attacker owns their own domain)'
    ],
    position: POS_SEG_AUTH,
    status: SecurityStatus.CLEAN,
    cameraFocus: FOCUS_STACK_LOW,
    nodeHighlight: 'seg_auth'
  },
  {
    id: 'dkim',
    title: 'Authentication: DKIM',
    description: 'Verifying cryptographic signature of the email headers.',
    technicalDetails: [
      'Retrieve Public Key from DNS (selector._domainkey)',
      'Decrypt DKIM-Signature header',
      'Verify hash of body/headers',
      'Result: PASS (Attacker signed their own mail)'
    ],
    position: POS_SEG_AUTH,
    status: SecurityStatus.CLEAN,
    cameraFocus: FOCUS_STACK_LOW,
    nodeHighlight: 'seg_auth'
  },
  {
    id: 'dmarc',
    title: 'Authentication: DMARC',
    description: 'Checking alignment between Header From and Auth domains.',
    technicalDetails: [
      'Lookup _dmarc record',
      'Check SPF Alignment',
      'Check DKIM Alignment',
      'Result: PASS (Aligned infrastructure)'
    ],
    position: POS_SEG_AUTH,
    status: SecurityStatus.CLEAN,
    cameraFocus: FOCUS_STACK_LOW,
    nodeHighlight: 'seg_auth'
  },
  {
    id: 'seg_policy',
    title: 'Policy Check',
    description: 'Applying organization policies based on auth results.',
    technicalDetails: [
      'Input: Auth Passed',
      'Check Blocklists / Allowlists',
      'Check Tenant Policies',
      'Decision: Continue to Deep Analysis'
    ],
    position: POS_SEG_POLICY,
    status: SecurityStatus.PROCESSING,
    cameraFocus: FOCUS_STACK_LOW,
    nodeHighlight: 'seg_policy'
  },
  {
    id: 'header',
    title: 'Header Analysis',
    description: 'Looking for spoofing anomalies and malformed headers.',
    technicalDetails: [
      'Display Name Spoofing Check',
      'Reply-To Mismatches',
      'Suspicious X-Originating-IP',
      'Result: Suspicious indicators found'
    ],
    position: POS_SEG_HEADER,
    status: SecurityStatus.WARNING,
    cameraFocus: FOCUS_STACK_MID,
    nodeHighlight: 'seg_header'
  },
  {
    id: 'url',
    title: 'URL Reputation',
    description: 'Scanning links and rewriting them for click-time protection.',
    technicalDetails: [
      'Extract URLs',
      'Check against Safe Browsing / Threat Feeds',
      'Action: Rewrite URL',
      'Status: Suspicious domain detected'
    ],
    position: POS_SEG_URL,
    status: SecurityStatus.WARNING,
    cameraFocus: FOCUS_STACK_MID,
    nodeHighlight: 'seg_url'
  },
  {
    id: 'sandbox',
    title: 'Attachment Sandboxing',
    description: 'Detonating attachment in a virtual environment.',
    technicalDetails: [
      'File type: PDF (with embedded script)',
      'Action: Execute in VM',
      'Monitor: Process spawning, Network calls',
      'Result: Benign (Attacker used clean PDF link)'
    ],
    position: POS_SEG_SANDBOX,
    status: SecurityStatus.CLEAN,
    cameraFocus: FOCUS_STACK_MID,
    nodeHighlight: 'seg_sandbox'
  },
  {
    id: 'av',
    title: 'Anti-Malware / AV',
    description: 'Scanning for known virus signatures.',
    technicalDetails: [
      'Hash lookup (SHA256)',
      'Heuristic analysis',
      'Result: Clean (Zero-day variant used)'
    ],
    position: POS_SEG_AV,
    status: SecurityStatus.CLEAN,
    cameraFocus: FOCUS_STACK_HIGH,
    nodeHighlight: 'seg_av'
  },
  {
    id: 'scoring',
    title: 'Scoring & BEC Detection',
    description: 'The email security engine runs Business Email Compromise (BEC) and impersonation detection models. It flags linguistic patterns, identity impersonation, and financial fraud indicators as suspicious, but the confidence score is below the hard-block threshold. The message is treated as a medium-risk BEC candidate and will be surfaced to the user with additional warning instead of being silently blocked.',
    technicalDetails: [
      'BEC/impersonation model analyzes sender identity, display name, and reply-to redirection.',
      'Language model detects urgency, financial request patterns, and executive impersonation cues.',
      'Risk score = MEDIUM (e.g., 65/100) – below automatic block/quarantine threshold.',
      'Message is marked for end-user awareness rather than hard-blocked.',
      'High-confidence BEC (>90 risk) would be quarantined or blocked by policy.'
    ],
    position: POS_SEG_SCORING,
    status: SecurityStatus.WARNING,
    cameraFocus: FOCUS_STACK_HIGH,
    nodeHighlight: 'seg_scoring'
  },
  {
    id: 'final_policy',
    title: 'Final Policy Action',
    description: 'The secure email gateway compiles all reputation, SPF/DKIM/DMARC, URL, attachment, malware, phishing, and BEC signals. In this scenario, the message does not cross the hard-block threshold, so it is delivered to Nikhil’s mailbox with a prominent warning banner and an [EXTERNAL] subject tag. This models how many enterprises handle medium-confidence phishing/BEC: bring it to the user’s attention while still allowing visibility.',
    technicalDetails: [
      'Aggregated verdict: suspicious but below hard-block policy threshold.',
      'Applied policy: deliver to mailbox with [EXTERNAL] subject tagging and security warning banner.',
      'High-confidence malware/BEC/phishing would be quarantined or rejected at the gateway.',
      'This email reaches Nikhil, but UI and headers clearly indicate elevated risk.',
      'Security teams can still retrospectively search, hunt, and tune policies based on this case.'
    ],
    position: POS_SEG_SCORING,
    status: SecurityStatus.WARNING,
    cameraFocus: FOCUS_STACK_HIGH,
    nodeHighlight: 'seg_scoring'
  },
  {
    id: 'handoff',
    title: 'Handoff to Mail Server',
    description: 'Secure Gateway delivers processed mail to Company Cloud.',
    technicalDetails: [
      'Delivery via SMTP/TLS',
      'Recipient: Exchange Online / Google Workspace',
      'Internal routing logic applies'
    ],
    position: POS_MAILSERVER,
    status: SecurityStatus.PROCESSING,
    cameraFocus: FOCUS_END,
    nodeHighlight: 'mailserver'
  },
  {
    id: 'delivery',
    title: 'Final Delivery',
    description: 'Email lands in Nikhil\'s Inbox with safety warnings.',
    technicalDetails: [
      'Subject: [EXTERNAL] Urgent: Payroll Update',
      'Banner: "External Sender - Be Cautious"',
      'Status: Delivered'
    ],
    position: POS_INBOX,
    status: SecurityStatus.WARNING,
    cameraFocus: FOCUS_END,
    nodeHighlight: 'inbox'
  }
];