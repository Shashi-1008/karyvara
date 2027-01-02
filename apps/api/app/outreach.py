"""Industry outreach packs. Agents draft; the Head approves; humans send."""

INDUSTRY_PACKS: dict[str, dict[str, str]] = {
    "healthcare": {
        "agent": "Healthcare Outreach",
        "pain": "missed appointments, phone booking load, no online presence",
        "offer": "online booking, reminders and a patient-friendly website",
        "compliance": "No patient data in outreach. No medical claims. Privacy first.",
        "risk": "medium",
    },
    "automotive": {
        "agent": "Automotive Outreach",
        "pain": "service bookings by phone, no repeat-customer follow-up, weak local search presence",
        "offer": "service booking, reminders and local search visibility",
        "compliance": "No pricing promises without Head approval.",
        "risk": "low",
    },
    "finance": {
        "agent": "Finance Outreach",
        "pain": "manual onboarding, slow document collection, low trust online",
        "offer": "secure onboarding flow and a trust-first website",
        "compliance": "No financial advice, no return promises, no regulated claims.",
        "risk": "medium",
    },
    "general": {
        "agent": "Sales",
        "pain": "manual work, weak online presence, slow follow-up",
        "offer": "a website and automation that saves staff time",
        "compliance": "No pricing or deadline promises without Head approval.",
        "risk": "low",
    },
}


def pack_for(industry: str) -> dict[str, str]:
    return INDUSTRY_PACKS.get(industry, INDUSTRY_PACKS["general"])


def draft_outreach(company_name: str, contact_name: str | None, industry: str, notes: str) -> tuple[str, str]:
    pack = pack_for(industry)
    greeting = f"Hi {contact_name}," if contact_name else "Hello,"
    draft = (
        f"{greeting}\n\n"
        f"I work with {industry.replace('_', ' ')} businesses dealing with {pack['pain']}. "
        f"For {company_name}, we could build {pack['offer']}.\n\n"
        "Open to a short call this week to see if it fits? No pressure either way.\n\n"
        "Best regards,\nTAG"
    )
    return pack["agent"], draft
