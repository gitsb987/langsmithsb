"""
JSW GBS - AI Agent Command Center
----------------------------------
A desktop recreation of the React/JSX agent dashboard, built with
Tkinter (part of the Python standard library) so it runs with NO
extra installs (no Node, no pip packages).

How to run:
  1. Open this file in VS Code / Visual Studio.
  2. Make sure you're running it with Python 3.8+.
  3. Hit Run (or `python jswgbs_agent_dashboard.py` in a terminal).

Click any agent card to highlight it in the topology diagram.
Click "RUN" on a card to watch its simulated reasoning stream.
"""

import re
import random
import tkinter as tk
from tkinter import font as tkfont

# ── EY Brand Tokens ───────────────────────────────────────────────
EY = {
    "yellow": "#FFE600",
    "yellowDim": "#CCB800",
    "navy": "#0D0D1A",
    "navyMid": "#13131F",
    "navyCard": "#1A1A2E",
    "navyBorder": "#252540",
    "navyHover": "#1E1E34",
    "slate": "#3A3A5C",
    "textPrimary": "#F0F0F8",
    "textSecondary": "#8888AA",
    "textMuted": "#555577",
    "green": "#00D4AA",
    "orange": "#FF8C42",
    "red": "#FF4D6A",
    "blue": "#4D9FFF",
    "purple": "#A855F7",
}

# ── Agent Definitions ──────────────────────────────────────────────
AGENTS = [
    {
        "id": "orchestrator",
        "name": "Orchestrator Agent",
        "initiative": "AI Assisted PR & PO Creation",
        "type": "ORCHESTRATOR",
        "icon": "⬡",
        "color": EY["purple"],
        "status": "running",
        "agentic": True,
        "bot": False,
        "description": (
            "Manages interactions between all Source-to-Pay agents, "
            "orchestrates PR-to-PO activities, and generates alerts for "
            "process breakages."
        ),
        "metrics": {"tasksCoordinated": 142, "agentsManaged": 7, "alertsGenerated": 3},
        "thinkingSteps": [
            "Scanning active agent pipeline for PR-to-PO workflow...",
            "Detected PR #JSW-8821 submitted by Procurement Team - routing to PR Creation Agent",
            "PR validated ✓ - forwarding to Contract Reader for terms extraction",
            "Contract Reader returned 14 clauses - dispatching to PO Creation Agent",
            "PO draft ready - checking delegation matrix for approval routing",
            "PO routed to CFO approval queue (value > Rs.50L threshold)",
            "Monitoring: Vendor Quote Expediting flagged 2 late responses - triggering follow-up",
            "All agents nominal. Next cycle in 45s.",
        ],
        "liveOutput": {
            "title": "Pipeline Status",
            "items": [
                {"label": "PR #JSW-8821", "status": "PO Routed", "color": EY["green"]},
                {"label": "PR #JSW-8819", "status": "Awaiting Quote", "color": EY["orange"]},
                {"label": "PR #JSW-8815", "status": "PO Approved", "color": EY["green"]},
                {"label": "RFQ #RFQ-441", "status": "Expediting", "color": EY["yellow"]},
            ],
        },
    },
    {
        "id": "pr-creation",
        "name": "PR Creation Assistant",
        "initiative": "AI Assisted PR & PO Creation",
        "type": "CONVERSATIONAL",
        "icon": "✦",
        "color": EY["blue"],
        "status": "idle",
        "agentic": True,
        "bot": True,
        "description": (
            "Natural language PR creation agent. Understands purchase "
            "requirements, identifies materials/services, matches buying "
            "channels (RFQ/Catalogue/Rate Contracts), and submits PRs."
        ),
        "metrics": {"prsCreated": 87, "accuracy": "96.4%", "avgTime": "2.3 min"},
        "thinkingSteps": [
            "Received user message: 'I need 500 units of M20 steel bolts for Plant 3'",
            "Entity extraction -> Item: M20 Steel Bolts | Qty: 500 | Location: Plant 3",
            "Querying material master... found SAP code: MT-4421-BOLT-M20",
            "Checking active rate contracts... Rate Contract RC-2024-089 found (Tata Steel, valid till Dec 2025)",
            "Rate Contract price: Rs.45/unit | Market price: Rs.47.2/unit -> 4.7% savings via contract",
            "Routing decision: Rate Contract (fastest, best price) ✓",
            "Generating PR draft... GL Account: 4600-MAINT | Cost Centre: CC-PLANT3",
            "PR submitted: #JSW-8824 | Pending approval from Plant Manager",
        ],
        "liveOutput": {
            "title": "Current Conversation",
            "chat": [
                {"role": "user", "text": "I need 500 units of M20 steel bolts for Plant 3"},
                {
                    "role": "agent",
                    "text": "Found RC-2024-089 (Tata Steel). Rate: Rs.45/unit - saves Rs.1,100 vs market. Creating PR now...",
                },
                {"role": "agent", "text": "PR #JSW-8824 submitted ✓ Approval request sent to Rajesh Kumar (Plant Manager)"},
            ],
        },
    },
    {
        "id": "vendor-expediting",
        "name": "Vendor Quote Expediting",
        "initiative": "AI Assisted PR & PO Creation",
        "type": "MONITORING",
        "icon": "◈",
        "color": EY["orange"],
        "status": "alert",
        "agentic": True,
        "bot": False,
        "description": (
            "Monitors RFQs for late responses, auto-triggers supplier "
            "communications, monitors email responses, and provides daily "
            "buyer reports on expediting outreach."
        ),
        "metrics": {"rfqsMonitored": 34, "quotesExpedited": 12, "responseRate": "78%"},
        "thinkingSteps": [
            "Scanning RFQ tracker... 34 open RFQs across 8 categories",
            "⚠ RFQ-441 (Hydraulic Pumps): Deadline 09-Jun | 3 of 5 vendors have not responded",
            "Drafting expedite email for: Bharat Pumps Ltd, Kirloskar Brothers, Flowmore Ltd",
            "Personalising tone - Bharat Pumps: 2nd reminder (firm), Others: 1st reminder (polite)",
            "Emails dispatched at 09:42 IST",
            "⚠ RFQ-438 (Industrial Cables): 1 vendor response received, parsing quote PDF...",
            "Quote parsed: Unit price Rs.820/mtr | Lead time: 21 days | Payment: 30 days net",
            "Daily report generated - emailing to buyer Priya Sharma",
        ],
        "liveOutput": {
            "title": "RFQ Tracker",
            "rfqs": [
                {"id": "RFQ-441", "item": "Hydraulic Pumps", "deadline": "09-Jun", "responded": 2, "total": 5, "urgency": "high"},
                {"id": "RFQ-438", "item": "Industrial Cables", "deadline": "12-Jun", "responded": 4, "total": 5, "urgency": "low"},
                {"id": "RFQ-435", "item": "Safety Gloves", "deadline": "15-Jun", "responded": 5, "total": 5, "urgency": "none"},
            ],
        },
    },
    {
        "id": "supplier-recommendation",
        "name": "Supplier Recommendation",
        "initiative": "AI Assisted Supplier Rating",
        "type": "ANALYTICS",
        "icon": "◉",
        "color": EY["green"],
        "status": "running",
        "agentic": True,
        "bot": False,
        "description": (
            "Rates suppliers on historical performance (pre/post PO), "
            "recommends top suppliers for purchasing events, and "
            "auto-triggers periodic rating communications to suppliers."
        ),
        "metrics": {"suppliersRated": 218, "avgRating": "7.8/10", "topPerformers": 24},
        "thinkingSteps": [
            "Monthly supplier rating cycle triggered for category: MRO Consumables",
            "Pulling transaction data: 847 POs, 2,341 invoices (Jan-May 2025)",
            "Scoring dimensions: Quality (30%), Delivery (25%), Price (20%), Compliance (15%), Responsiveness (10%)",
            "Computing ratings... 47 suppliers in category",
            "Top 3: Mahindra Logistics (8.9), Grainger India (8.7), Fastenal India (8.4)",
            "Bottom 3 flagged for improvement: RK Traders (4.2), Apex Supply (4.6), Metro Ind (5.1)",
            "Drafting personalised rating letters for all 47 suppliers",
            "Recommendations for next RFQ shortlist: Mahindra, Grainger, Fastenal, Croma Industrial",
        ],
        "liveOutput": {
            "title": "Top Suppliers - MRO",
            "suppliers": [
                {"name": "Mahindra Logistics", "score": 8.9, "trend": "up"},
                {"name": "Grainger India", "score": 8.7, "trend": "flat"},
                {"name": "Fastenal India", "score": 8.4, "trend": "up"},
                {"name": "RK Traders", "score": 4.2, "trend": "down"},
            ],
        },
    },
    {
        "id": "supplier-helpdesk",
        "name": "Supplier Helpdesk (Email)",
        "initiative": "Agentic Supplier Helpdesk",
        "type": "EMAIL AGENT",
        "icon": "⬟",
        "color": EY["yellow"],
        "status": "running",
        "agentic": True,
        "bot": True,
        "description": (
            "Monitors supplier email inboxes, understands query context, "
            "triggers ERP actions, prepares professional responses, and "
            "escalates sensitive/complex queries to humans."
        ),
        "metrics": {"emailsProcessed": 1204, "autoResolved": "82%", "avgResponseTime": "4 min"},
        "thinkingSteps": [
            "New email from: procurement@bharat-valves.com | Subject: Payment status for Inv #BV-2241",
            "Classifying intent: Payment enquiry (confidence 97.3%)",
            "Querying SAP FICO... Invoice #BV-2241 | Amount: Rs.4,82,000 | Status: Cleared on 10-Jun-2025",
            "Payment ref: NEFT-ICICI-20250610-0048 | UTR: 504829183742",
            "Drafting response... formal tone, include UTR and clearance date",
            "Response sent to procurement@bharat-valves.com in 3m 42s",
            "New email: vendor complaining about PO amendment terms - flagging as SENSITIVE",
            "Routing to Vendor Manager: Anita Desai for human intervention",
        ],
        "liveOutput": {
            "title": "Email Queue",
            "emails": [
                {"from": "Bharat Valves", "subject": "Payment status Inv #BV-2241", "status": "Resolved", "time": "3m"},
                {"from": "Kirloskar Bros", "subject": "PO amendment dispute", "status": "Escalated", "time": "8m"},
                {"from": "Tata Steel", "subject": "Delivery schedule confirmation", "status": "Processing", "time": "1m"},
            ],
        },
    },
    {
        "id": "vendor-portal",
        "name": "Vendor Portal Assistant",
        "initiative": "Agentic Supplier Helpdesk",
        "type": "CONVERSATIONAL",
        "icon": "◇",
        "color": "#60A5FA",
        "status": "idle",
        "agentic": True,
        "bot": True,
        "description": (
            "Live conversational agent for supplier portal queries. "
            "Understands context, fetches ERP data, provides professional "
            "responses, escalates complex queries."
        ),
        "metrics": {"sessionCount": 342, "satisfactionScore": "4.6/5", "escalationRate": "11%"},
        "thinkingSteps": [
            "Supplier logged in: Mahindra Logistics (Vendor ID: V-00821)",
            "Supplier query: 'When will my GRN be processed for delivery on 5th June?'",
            "Entity extraction: GRN query | Delivery date: 05-Jun",
            "Querying SAP MM... found delivery DOC-2025-06-1842 | Material: Lubrication Kits",
            "GRN status: Quality inspection in progress (started 10-Jun) | ETA: 13-Jun",
            "Payment will trigger post GRN: expected ~18-Jun (8-day standard cycle)",
            "Composing response with timeline... polite, specific, no jargon",
            "Response delivered in portal chat",
        ],
        "liveOutput": {
            "title": "Portal Chat",
            "chat": [
                {"role": "user", "text": "When will my GRN be processed for delivery on 5th June?"},
                {
                    "role": "agent",
                    "text": "GRN for DOC-2025-06-1842 is under quality inspection. Expected clearance: 13-Jun. Payment by ~18-Jun.",
                },
            ],
        },
    },
    {
        "id": "contract-reader",
        "name": "Contract Reader",
        "initiative": "AI Assisted PR & PO Creation",
        "type": "EXTRACTION",
        "icon": "⬡",
        "color": "#C084FC",
        "status": "running",
        "agentic": True,
        "bot": False,
        "description": (
            "Interfaces with contract intelligence, extracts required "
            "terms/clauses, makes them available as structured inputs for "
            "PO creation and other downstream agents."
        ),
        "metrics": {"contractsProcessed": 156, "clausesExtracted": 2840, "accuracy": "94.1%"},
        "thinkingSteps": [
            "Triggered by PO Creation Agent for Contract ID: CTR-2024-0892 (Tata Steel)",
            "Locating contract in repository... found 48-page PDF (executed 15-Jan-2025)",
            "LLM Call 1/5: Extracting commercial terms - payment terms, pricing schedule",
            "LLM Call 2/5: Extracting delivery terms - lead times, FOB conditions, penalties",
            "LLM Call 3/5: Extracting quality specs - IS standards, rejection criteria",
            "LLM Call 4/5: Extracting amendment clauses and force majeure",
            "LLM Call 5/5: Cross-referencing with PO requirements - mapping fields",
            "Structured output: 14 clauses extracted | Confidence avg: 96.2% | Sent to PO Agent",
        ],
        "liveOutput": {
            "title": "Extracted Clauses",
            "clauses": [
                {"key": "Payment Terms", "value": "Net 45 days from invoice"},
                {"key": "Price Validity", "value": "Till 31-Dec-2025"},
                {"key": "Lead Time", "value": "21 working days"},
                {"key": "Penalty for Delay", "value": "0.5% per week, max 5%"},
            ],
        },
    },
    {
        "id": "po-creation",
        "name": "PO Creation Agent",
        "initiative": "AI Assisted PR & PO Creation",
        "type": "AUTOMATION",
        "icon": "⬢",
        "color": "#34D399",
        "status": "idle",
        "agentic": True,
        "bot": True,
        "description": (
            "Augments PO information from underlying contracts, creates "
            "and releases POs, routes for approvals per delegation of "
            "authority matrix."
        ),
        "metrics": {"posCreated": 634, "autoFillRate": "98.7%", "avgCycleTime": "18 min"},
        "thinkingSteps": [
            "PR #JSW-8821 approved - initiating PO creation",
            "70% of PO fields pre-populated from Purchase Requisition",
            "Invoking Contract Reader for CTR-2024-0892 to fill remaining 30%",
            "Contract terms received - mapping: Payment: Net 45 | Lead Time: 21 days | Penalty: 0.5%/wk",
            "PO draft complete - SAP document PO-2025-4421",
            "Checking Delegation of Authority matrix... PO value: Rs.78.4L",
            "Approval required: Plant Head + CFO (dual approval for >Rs.50L)",
            "PO routed to approval workflow - notifying Deepak Singh & Arun Mehta",
        ],
        "liveOutput": {
            "title": "PO Draft - #PO-2025-4421",
            "poFields": [
                {"field": "Vendor", "value": "Tata Steel Ltd (V-00234)", "source": "PR"},
                {"field": "Material", "value": "HR Coil 2mm - 50 MT", "source": "PR"},
                {"field": "Value", "value": "Rs.78,40,000", "source": "PR"},
                {"field": "Payment Terms", "value": "Net 45 days", "source": "Contract"},
                {"field": "Delivery", "value": "21 working days", "source": "Contract"},
                {"field": "Approval Route", "value": "Plant Head + CFO", "source": "DOA Matrix"},
            ],
        },
    },
]

# Topology layout (mirrors the SVG flow diagram in the original)
FLOW_NODES = [
    {"id": "pr-creation", "label": "PR Creation", "x": 40, "y": 30},
    {"id": "vendor-expediting", "label": "Quote Expediting", "x": 240, "y": 0},
    {"id": "contract-reader", "label": "Contract Reader", "x": 240, "y": 75},
    {"id": "po-creation", "label": "PO Creation", "x": 440, "y": 30},
    {"id": "orchestrator", "label": "Orchestrator", "x": 240, "y": 150},
    {"id": "supplier-recommendation", "label": "Supplier Rec.", "x": 40, "y": 150},
    {"id": "supplier-helpdesk", "label": "Helpdesk Email", "x": 440, "y": 110},
    {"id": "vendor-portal", "label": "Vendor Portal", "x": 440, "y": 190},
]
FLOW_EDGES = [
    ("pr-creation", "vendor-expediting"),
    ("pr-creation", "contract-reader"),
    ("contract-reader", "po-creation"),
    ("vendor-expediting", "po-creation"),
    ("orchestrator", "pr-creation"),
    ("orchestrator", "po-creation"),
    ("orchestrator", "supplier-helpdesk"),
    ("supplier-recommendation", "orchestrator"),
]

STATUS_CFG = {
    "running": ("RUNNING", EY["green"]),
    "idle": ("STANDBY", EY["textMuted"]),
    "alert": ("ALERT", EY["orange"]),
}


def humanize_label(key):
    return re.sub(r"(?<!^)(?=[A-Z])", " ", key).upper()


# ── Status Badge ─────────────────────────────────────────────────
def make_status_badge(parent, status):
    label, color = STATUS_CFG.get(status, (status.upper(), EY["textMuted"]))
    frame = tk.Frame(parent, bg=parent["bg"])
    dot = tk.Canvas(frame, width=8, height=8, bg=parent["bg"], highlightthickness=0)
    dot.create_oval(1, 1, 7, 7, fill=color, outline=color)
    dot.pack(side="left", padx=(0, 5))
    tk.Label(
        frame, text=label, fg=color, bg=parent["bg"],
        font=("Consolas", 8, "bold"),
    ).pack(side="left")
    return frame


# ── Metric Card ──────────────────────────────────────────────────
def make_metric_card(parent, label, value, color):
    box = tk.Frame(parent, bg="#000000", highlightbackground=EY["navyBorder"],
                    highlightthickness=1)
    tk.Label(box, text=str(value), fg=color, bg="#0d0d18",
             font=("Segoe UI", 13, "bold")).pack(pady=(8, 2))
    tk.Label(box, text=label, fg=EY["textMuted"], bg="#0d0d18",
             font=("Segoe UI", 7)).pack(pady=(0, 8), padx=4)
    for child in box.winfo_children():
        child.configure(bg="#0d0d18")
    box.configure(bg="#0d0d18")
    return box


# ── Live Output Renderer ───────────────────────────────────────────
def render_live_output(parent, agent, bg):
    o = agent["liveOutput"]

    if "items" in o:
        for item in o["items"]:
            row = tk.Frame(parent, bg="#0d0d18")
            tk.Frame(row, bg=item["color"], width=3).pack(side="left", fill="y")
            inner = tk.Frame(row, bg="#0d0d18")
            tk.Label(inner, text=item["label"], fg=EY["textSecondary"], bg="#0d0d18",
                     font=("Segoe UI", 9)).pack(side="left", padx=8, pady=4)
            tk.Label(inner, text=item["status"], fg=item["color"], bg="#0d0d18",
                     font=("Segoe UI", 8, "bold")).pack(side="right", padx=8, pady=4)
            inner.pack(side="left", fill="x", expand=True)
            row.pack(fill="x", pady=2)
        return

    if "chat" in o:
        for msg in o["chat"]:
            is_user = msg["role"] == "user"
            wrap = tk.Frame(parent, bg=bg)
            bubble_bg = (agent["color"] if is_user else "#2a2a40")
            bubble = tk.Label(
                wrap, text=msg["text"], fg=EY["textPrimary"], bg=bubble_bg,
                font=("Segoe UI", 9), wraplength=320, justify="left", padx=10, pady=6,
            )
            if is_user:
                bubble.pack(anchor="e")
            else:
                bubble.pack(anchor="w")
            wrap.pack(fill="x", pady=3)
        return

    if "rfqs" in o:
        for rfq in o["rfqs"]:
            urgency_color = {"high": EY["red"], "low": EY["orange"], "none": EY["green"]}[rfq["urgency"]]
            row = tk.Frame(parent, bg="#0d0d18")
            tk.Frame(row, bg=urgency_color, width=3).pack(side="left", fill="y")
            inner = tk.Frame(row, bg="#0d0d18")
            top = tk.Frame(inner, bg="#0d0d18")
            tk.Label(top, text=rfq["id"], fg=EY["textPrimary"], bg="#0d0d18",
                     font=("Segoe UI", 9, "bold")).pack(side="left")
            tk.Label(top, text=rfq["deadline"], fg=EY["textSecondary"], bg="#0d0d18",
                     font=("Segoe UI", 9)).pack(side="right")
            top.pack(fill="x", padx=8, pady=(4, 0))
            bottom = tk.Frame(inner, bg="#0d0d18")
            tk.Label(bottom, text=rfq["item"], fg=EY["textSecondary"], bg="#0d0d18",
                     font=("Segoe UI", 9)).pack(side="left")
            done_color = EY["green"] if rfq["responded"] == rfq["total"] else EY["orange"]
            tk.Label(bottom, text=f"{rfq['responded']}/{rfq['total']} responded",
                     fg=done_color, bg="#0d0d18", font=("Segoe UI", 8)).pack(side="right")
            bottom.pack(fill="x", padx=8, pady=(0, 4))
            inner.pack(side="left", fill="x", expand=True)
            row.pack(fill="x", pady=2)
        return

    if "suppliers" in o:
        for s in o["suppliers"]:
            row = tk.Frame(parent, bg="#0d0d18")
            tk.Label(row, text=s["name"], fg=EY["textSecondary"], bg="#0d0d18",
                     font=("Segoe UI", 9)).pack(side="left", padx=8, pady=5)
            score_color = EY["green"] if s["score"] >= 7 else (EY["orange"] if s["score"] >= 5 else EY["red"])
            trend_color = {"up": EY["green"], "down": EY["red"], "flat": EY["textMuted"]}[s["trend"]]
            trend_sym = {"up": "↑", "down": "↓", "flat": "→"}[s["trend"]]
            right = tk.Frame(row, bg="#0d0d18")
            tk.Label(right, text=str(s["score"]), fg=score_color, bg="#0d0d18",
                     font=("Segoe UI", 9, "bold")).pack(side="left", padx=4)
            tk.Label(right, text=trend_sym, fg=trend_color, bg="#0d0d18",
                     font=("Segoe UI", 9, "bold")).pack(side="left", padx=4)
            right.pack(side="right", padx=8, pady=5)
            row.pack(fill="x", pady=2)
        return

    if "emails" in o:
        for e in o["emails"]:
            status_color = {"Resolved": EY["green"], "Escalated": EY["red"], "Processing": EY["orange"]}[e["status"]]
            row = tk.Frame(parent, bg="#0d0d18")
            tk.Frame(row, bg=status_color, width=3).pack(side="left", fill="y")
            inner = tk.Frame(row, bg="#0d0d18")
            top = tk.Frame(inner, bg="#0d0d18")
            tk.Label(top, text=e["from"], fg=EY["textPrimary"], bg="#0d0d18",
                     font=("Segoe UI", 9, "bold")).pack(side="left")
            tk.Label(top, text=e["status"], fg=status_color, bg="#0d0d18",
                     font=("Segoe UI", 8, "bold")).pack(side="right")
            top.pack(fill="x", padx=8, pady=(4, 0))
            tk.Label(inner, text=f"{e['subject']} · {e['time']} ago", fg=EY["textMuted"],
                     bg="#0d0d18", font=("Segoe UI", 8)).pack(anchor="w", padx=8, pady=(0, 4))
            inner.pack(side="left", fill="x", expand=True)
            row.pack(fill="x", pady=2)
        return

    if "clauses" in o:
        for c in o["clauses"]:
            row = tk.Frame(parent, bg="#0d0d18")
            tk.Label(row, text=c["key"], fg=EY["textMuted"], bg="#0d0d18",
                     font=("Segoe UI", 8)).pack(side="left", padx=8, pady=5)
            tk.Label(row, text=c["value"], fg=EY["textPrimary"], bg="#0d0d18",
                     font=("Segoe UI", 9)).pack(side="right", padx=8, pady=5)
            row.pack(fill="x", pady=2)
        return

    if "poFields" in o:
        source_color = {"Contract": EY["purple"], "DOA Matrix": EY["orange"], "PR": EY["blue"]}
        for f in o["poFields"]:
            row = tk.Frame(parent, bg="#0d0d18")
            tk.Label(row, text=f["field"], fg=EY["textMuted"], bg="#0d0d18",
                     font=("Segoe UI", 8), width=14, anchor="w").pack(side="left", padx=8, pady=4)
            tk.Label(row, text=f["value"], fg=EY["textPrimary"], bg="#0d0d18",
                     font=("Segoe UI", 9)).pack(side="left", padx=4, pady=4, expand=True)
            col = source_color.get(f["source"], EY["blue"])
            tk.Label(row, text=f["source"], fg=col, bg="#0d0d18",
                     font=("Segoe UI", 7, "bold")).pack(side="right", padx=8, pady=4)
            row.pack(fill="x", pady=2)
        return


# ── Agent Card ──────────────────────────────────────────────────
class AgentCard(tk.Frame):
    def __init__(self, parent, agent, app):
        super().__init__(parent, bg=EY["navyCard"], highlightbackground=EY["navyBorder"],
                          highlightthickness=1, padx=14, pady=12)
        self.agent = agent
        self.app = app
        self.thinking_active = False
        self.thinking_idx = 0
        self.run_button = None
        self.thinking_text = None
        self._build()
        self.bind("<Button-1>", self._on_click)

    def _on_click(self, _event=None):
        self.app.select_agent(self.agent["id"])

    def _build(self):
        a = self.agent
        bg = EY["navyCard"]

        # accent line
        tk.Frame(self, bg=a["color"], height=2).pack(fill="x", pady=(0, 8))

        # header row
        header = tk.Frame(self, bg=bg)
        icon_box = tk.Label(header, text=a["icon"], fg=a["color"], bg=bg,
                             font=("Segoe UI", 16), width=2)
        icon_box.pack(side="left", padx=(0, 10))
        title_box = tk.Frame(header, bg=bg)
        tk.Label(title_box, text=a["name"], fg=EY["textPrimary"], bg=bg,
                 font=("Segoe UI", 11, "bold"), anchor="w").pack(anchor="w")
        tk.Label(title_box, text=a["initiative"], fg=EY["textMuted"], bg=bg,
                 font=("Segoe UI", 8), anchor="w").pack(anchor="w")
        title_box.pack(side="left", fill="x", expand=True)
        make_status_badge(header, a["status"]).pack(side="right")
        header.pack(fill="x", pady=(0, 8))

        # type / agentic / bot badges
        badges = tk.Frame(self, bg=bg)
        self._make_tag(badges, a["type"], a["color"]).pack(side="left", padx=(0, 5))
        if a.get("agentic"):
            self._make_tag(badges, "AGENTIC", EY["textMuted"]).pack(side="left", padx=(0, 5))
        if a.get("bot"):
            self._make_tag(badges, "BOT", EY["textMuted"]).pack(side="left", padx=(0, 5))
        badges.pack(fill="x", pady=(0, 8), anchor="w")

        # description
        tk.Label(self, text=a["description"], fg=EY["textSecondary"], bg=bg,
                 font=("Segoe UI", 9), wraplength=420, justify="left", anchor="w").pack(
            fill="x", pady=(0, 10))

        # metrics
        metrics_row = tk.Frame(self, bg=bg)
        for key, val in a["metrics"].items():
            card = make_metric_card(metrics_row, humanize_label(key), val, a["color"])
            card.pack(side="left", fill="both", expand=True, padx=3)
        metrics_row.pack(fill="x", pady=(0, 10))

        # live output
        out_title = a["liveOutput"]["title"].upper()
        tk.Label(self, text=f"◈ {out_title}", fg=EY["textMuted"], bg=bg,
                 font=("Consolas", 8, "bold"), anchor="w").pack(fill="x", pady=(0, 4))
        out_box = tk.Frame(self, bg="#0d0d18", highlightbackground=EY["navyBorder"],
                            highlightthickness=1)
        render_live_output(out_box, a, bg)
        out_box.pack(fill="x", pady=(0, 10))

        # thinking stream
        think_header = tk.Frame(self, bg=bg)
        tk.Label(think_header, text="⧡ AGENT REASONING", fg=EY["textMuted"], bg=bg,
                 font=("Consolas", 8, "bold")).pack(side="left")
        self.run_button = tk.Button(
            think_header, text="RUN ▶", fg=a["color"], bg="#0d0d18",
            activebackground="#1a1a30", activeforeground=a["color"],
            font=("Consolas", 8, "bold"), relief="flat", padx=10, pady=2,
            highlightbackground=a["color"], highlightthickness=1,
            command=self._start_thinking, cursor="hand2",
        )
        self.run_button.pack(side="right")
        think_header.pack(fill="x", pady=(0, 6))

        self.thinking_text = tk.Text(
            self, height=8, bg="#000000", fg=EY["textSecondary"],
            font=("Consolas", 9), wrap="word", relief="flat", padx=10, pady=8,
            state="disabled", highlightbackground=EY["navyBorder"], highlightthickness=1,
        )
        self.thinking_text.tag_configure("warn", foreground=EY["orange"])
        self.thinking_text.tag_configure("ok", foreground=EY["green"])
        self.thinking_text.tag_configure("normal", foreground=EY["textSecondary"])
        self.thinking_text.tag_configure("arrow", foreground=a["color"])
        self.thinking_text.pack(fill="x")

        # propagate background click handler to children so the whole
        # card is clickable
        for widget in self._all_children(self):
            widget.bind("<Button-1>", self._on_click, add="+")

    @staticmethod
    def _all_children(widget):
        children = []
        for child in widget.winfo_children():
            children.append(child)
            children.extend(AgentCard._all_children(child))
        return children

    def _make_tag(self, parent, text, color):
        return tk.Label(
            parent, text=text, fg=color, bg="#1c1c30",
            font=("Consolas", 7, "bold"), padx=6, pady=2,
        )

    def _start_thinking(self):
        self.thinking_active = True
        self.thinking_idx = 0
        self.run_button.configure(text="RE-RUN ↺")
        self.thinking_text.configure(state="normal")
        self.thinking_text.delete("1.0", "end")
        self.thinking_text.configure(state="disabled")
        self._schedule_next_step(first=True)

    def _schedule_next_step(self, first=False):
        if not self.thinking_active:
            return
        steps = self.agent["thinkingSteps"]
        if self.thinking_idx >= len(steps):
            return
        delay = 400 if first else int(800 + random.random() * 600)
        self.after(delay, self._reveal_step)

    def _reveal_step(self):
        steps = self.agent["thinkingSteps"]
        step = steps[self.thinking_idx]
        tag = "warn" if step.startswith("⚠") else ("ok" if "✓" in step else "normal")
        self.thinking_text.configure(state="normal")
        self.thinking_text.insert("end", "› ", "arrow")
        self.thinking_text.insert("end", step + "\n", tag)
        self.thinking_text.see("end")
        self.thinking_text.configure(state="disabled")
        self.thinking_idx += 1
        self._schedule_next_step()


# ── Flow Diagram ───────────────────────────────────────────────────
class FlowDiagram(tk.Frame):
    def __init__(self, parent):
        super().__init__(parent, bg=EY["navyCard"], highlightbackground=EY["navyBorder"],
                          highlightthickness=1, padx=16, pady=12)
        tk.Label(self, text="◈ AGENT TOPOLOGY - SOURCE TO PAY PIPELINE",
                 fg=EY["textMuted"], bg=EY["navyCard"], font=("Consolas", 8, "bold"),
                 anchor="w").pack(fill="x", pady=(0, 8))
        self.canvas = tk.Canvas(self, height=240, bg=EY["navyCard"], highlightthickness=0)
        self.canvas.pack(fill="x")
        self.agents_by_id = {a["id"]: a for a in AGENTS}
        self.selected_id = None
        self.canvas.bind("<Configure>", lambda e: self._draw())
        self._draw()

    def set_selected(self, agent_id):
        self.selected_id = agent_id
        self._draw()

    def _draw(self):
        self.canvas.delete("all")
        width = max(self.canvas.winfo_width(), 600)
        scale = width / 600.0
        node_w, node_h = 130 * scale, 32 * scale

        def pos(node):
            return node["x"] * scale + 10, node["y"] * scale + 10

        # edges
        for a_id, b_id in FLOW_EDGES:
            a = next(n for n in FLOW_NODES if n["id"] == a_id)
            b = next(n for n in FLOW_NODES if n["id"] == b_id)
            ax, ay = pos(a)
            bx, by = pos(b)
            self.canvas.create_line(
                ax + node_w, ay + node_h / 2, bx, by + node_h / 2,
                fill=EY["navyBorder"], dash=(4, 3),
            )

        # nodes
        for n in FLOW_NODES:
            agent = self.agents_by_id.get(n["id"])
            x, y = pos(n)
            is_active = self.selected_id == n["id"]
            outline = agent["color"] if is_active and agent else EY["navyBorder"]
            fill = (agent["color"] + "") if False else ("#2a1f3a" if is_active else "#1A1A2E")
            self.canvas.create_rectangle(
                x, y, x + node_w, y + node_h, fill=fill, outline=outline,
                width=2 if is_active else 1,
            )
            text_color = agent["color"] if (is_active and agent) else EY["textSecondary"]
            self.canvas.create_text(
                x + node_w / 2, y + node_h / 2, text=n["label"],
                fill=text_color, font=("Segoe UI", 8, "bold" if is_active else "normal"),
            )
            status_color = EY["textMuted"]
            if agent:
                status_color = {"running": EY["green"], "alert": EY["orange"]}.get(
                    agent["status"], EY["textMuted"]
                )
            self.canvas.create_oval(x + 6, y + node_h / 2 - 3, x + 12, y + node_h / 2 + 3,
                                     fill=status_color, outline=status_color)


# ── Header Stats (live clock) ───────────────────────────────────────
class HeaderStats(tk.Frame):
    STATS = [
        ("Active Agents", "6/8", EY["green"]),
        ("PRs Today", "23", EY["blue"]),
        ("POs Created", "17", EY["yellow"]),
        ("Alerts", "2", EY["orange"]),
    ]

    def __init__(self, parent):
        super().__init__(parent, bg=EY["navyMid"])
        for label, value, color in self.STATS:
            box = tk.Frame(self, bg=EY["navyMid"])
            tk.Label(box, text=value, fg=color, bg=EY["navyMid"],
                     font=("Segoe UI", 14, "bold")).pack()
            tk.Label(box, text=label, fg=EY["textMuted"], bg=EY["navyMid"],
                     font=("Segoe UI", 7)).pack()
            box.pack(side="left", padx=12)

        clock_box = tk.Frame(self, bg=EY["navyMid"])
        self.clock_label = tk.Label(clock_box, fg=EY["textSecondary"], bg=EY["navyMid"],
                                     font=("Consolas", 11))
        self.clock_label.pack()
        tk.Label(clock_box, text="IST · LIVE", fg=EY["textMuted"], bg=EY["navyMid"],
                 font=("Segoe UI", 7)).pack()
        clock_box.pack(side="left", padx=(20, 0))

        self._tick()

    def _tick(self):
        import datetime
        now = datetime.datetime.now().strftime("%I:%M:%S %p")
        self.clock_label.configure(text=now)
        self.after(1000, self._tick)


# ── Main App ─────────────────────────────────────────────────────
class App(tk.Tk):
    FILTERS = ["ALL", "COMMERCIAL", "PROCUREMENT", "HELPDESK"]

    def __init__(self):
        super().__init__()
        self.title("JSW GBS - AI Agent Command Center")
        self.configure(bg=EY["navy"])
        self.geometry("1440x900")

        self.selected_id = None
        self.filter_var = "ALL"
        self.cards = {}

        self._build_topbar()
        self._build_body()

    # ── Top nav ──────────────────────────────────────────────────
    def _build_topbar(self):
        bar = tk.Frame(self, bg=EY["navyMid"], height=64)
        bar.pack(fill="x", side="top")

        left = tk.Frame(bar, bg=EY["navyMid"])
        logo = tk.Label(left, text="EY", fg=EY["navy"], bg=EY["yellow"],
                         font=("Segoe UI", 13, "bold"), padx=8, pady=2)
        logo.pack(side="left", padx=(20, 12), pady=14)

        tk.Frame(left, bg=EY["navyBorder"], width=1, height=30).pack(side="left", pady=14)

        title_box = tk.Frame(left, bg=EY["navyMid"])
        tk.Label(title_box, text="JSW GBS", fg=EY["textPrimary"], bg=EY["navyMid"],
                 font=("Segoe UI", 11, "bold")).pack(anchor="w")
        tk.Label(title_box, text="AI AGENT COMMAND CENTER", fg=EY["textMuted"],
                 bg=EY["navyMid"], font=("Segoe UI", 7)).pack(anchor="w")
        title_box.pack(side="left", padx=12)

        filters_box = tk.Frame(left, bg=EY["navyMid"])
        self.filter_buttons = {}
        for f in self.FILTERS:
            btn = tk.Button(
                filters_box, text=f, font=("Segoe UI", 8, "bold"),
                relief="flat", padx=10, pady=4, cursor="hand2",
                command=lambda f=f: self.set_filter(f),
            )
            btn.pack(side="left", padx=1)
            self.filter_buttons[f] = btn
        filters_box.pack(side="left", padx=24)
        left.pack(side="left")

        HeaderStats(bar).pack(side="right", padx=20)

        self._refresh_filter_buttons()

    def _refresh_filter_buttons(self):
        for f, btn in self.filter_buttons.items():
            active = f == self.filter_var
            btn.configure(
                fg=EY["navy"] if active else EY["textMuted"],
                bg=EY["yellow"] if active else EY["navyMid"],
                activebackground=EY["yellow"] if active else EY["navyHover"],
                activeforeground=EY["navy"] if active else EY["textPrimary"],
            )

    def set_filter(self, f):
        self.filter_var = f
        self._refresh_filter_buttons()
        self._apply_filter()

    # ── Body ─────────────────────────────────────────────────────
    def _build_body(self):
        outer = tk.Frame(self, bg=EY["navy"])
        outer.pack(fill="both", expand=True)

        # scrollable area
        canvas = tk.Canvas(outer, bg=EY["navy"], highlightthickness=0)
        scrollbar = tk.Scrollbar(outer, orient="vertical", command=canvas.yview)
        self.content = tk.Frame(canvas, bg=EY["navy"])

        self.content.bind(
            "<Configure>", lambda e: canvas.configure(scrollregion=canvas.bbox("all"))
        )
        canvas.create_window((0, 0), window=self.content, anchor="nw", tags="content")
        canvas.configure(yscrollcommand=scrollbar.set)

        canvas.pack(side="left", fill="both", expand=True, padx=(24, 0), pady=16)
        scrollbar.pack(side="right", fill="y")

        def _on_resize(event):
            canvas.itemconfigure("content", width=event.width)

        canvas.bind("<Configure>", _on_resize)

        def _on_mousewheel(event):
            canvas.yview_scroll(int(-1 * (event.delta / 120)), "units")

        canvas.bind_all("<MouseWheel>", _on_mousewheel)

        # Flow diagram
        self.flow = FlowDiagram(self.content)
        self.flow.pack(fill="x", pady=(0, 20), padx=(0, 24))

        # Section header
        section = tk.Frame(self.content, bg=EY["navy"])
        title_box = tk.Frame(section, bg=EY["navy"])
        tk.Label(title_box, text="AI Agents - Source to Pay", fg=EY["textPrimary"],
                 bg=EY["navy"], font=("Segoe UI", 13, "bold")).pack(anchor="w")
        self.section_sub = tk.Label(
            title_box, fg=EY["textMuted"], bg=EY["navy"], font=("Segoe UI", 9),
        )
        self.section_sub.pack(anchor="w")
        title_box.pack(side="left")

        status_pill = tk.Frame(section, bg="#0a2a22", highlightbackground=EY["green"],
                                highlightthickness=1, padx=10, pady=4)
        tk.Label(status_pill, text="● All systems operational", fg=EY["green"],
                 bg="#0a2a22", font=("Segoe UI", 9)).pack()
        status_pill.pack(side="right")
        section.pack(fill="x", pady=(0, 16), padx=(0, 24))

        # Agent grid
        self.grid_frame = tk.Frame(self.content, bg=EY["navy"])
        self.grid_frame.pack(fill="x", padx=(0, 24))

        for a in AGENTS:
            self.cards[a["id"]] = AgentCard(self.grid_frame, a, self)

        self._apply_filter()

        # Footer
        footer = tk.Frame(self.content, bg=EY["navy"])
        tk.Frame(footer, bg=EY["navyBorder"], height=1).pack(fill="x", pady=(20, 12))
        f_inner = tk.Frame(footer, bg=EY["navy"])
        logo = tk.Label(f_inner, text="EY", fg=EY["navy"], bg=EY["yellow"],
                         font=("Segoe UI", 9, "bold"), padx=6, pady=1)
        logo.pack(side="left", padx=(0, 10))
        tk.Label(f_inner, text="Building a better working world · JSW GBS AI Transformation",
                 fg=EY["textMuted"], bg=EY["navy"], font=("Segoe UI", 9)).pack(side="left")
        tk.Label(f_inner, text="Confidential · Internal Demo · June 2025",
                 fg=EY["textMuted"], bg=EY["navy"], font=("Segoe UI", 8)).pack(side="right")
        f_inner.pack(fill="x")
        footer.pack(fill="x", pady=(0, 24), padx=(0, 24))

    # ── Filtering ────────────────────────────────────────────────
    def _matches_filter(self, agent):
        f = self.filter_var
        if f == "ALL":
            return True
        if f == "COMMERCIAL":
            return "PR" in agent["initiative"] or "PO" in agent["initiative"]
        if f == "PROCUREMENT":
            return "Supplier Rating" in agent["initiative"]
        if f == "HELPDESK":
            return "Helpdesk" in agent["initiative"]
        return True

    def _apply_filter(self):
        visible = [a for a in AGENTS if self._matches_filter(a)]

        for a in AGENTS:
            self.cards[a["id"]].grid_forget()

        cols = 2
        for idx, a in enumerate(visible):
            row, col = divmod(idx, cols)
            self.cards[a["id"]].grid(row=row, column=col, sticky="nsew", padx=8, pady=8)

        for c in range(cols):
            self.grid_frame.grid_columnconfigure(c, weight=1)

        self.section_sub.configure(
            text=f"{len(visible)} agents · Click any card to inspect · "
                 f"Press RUN to watch agent reasoning"
        )

    # ── Selection ────────────────────────────────────────────────
    def select_agent(self, agent_id):
        self.selected_id = None if self.selected_id == agent_id else agent_id
        self.flow.set_selected(self.selected_id)
        for aid, card in self.cards.items():
            is_sel = aid == self.selected_id
            color = self.cards[aid].agent["color"]
            card.configure(
                bg=EY["navyHover"] if is_sel else EY["navyCard"],
                highlightbackground=(color if is_sel else EY["navyBorder"]),
                highlightthickness=2 if is_sel else 1,
            )


if __name__ == "__main__":
    app = App()
    app.mainloop()
