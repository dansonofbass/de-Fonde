export const services = [
  {
    slug: "trading-cashbacks",
    title: "Trading Cashbacks",
    description:
      "Explore activity-based partner benefits, subject to approval and eligibility.",
    icon: "coins",
    intro: "A considered approach to trading benefits.",
    items: [
      [
        "Partner benefits",
        "Any activity-based benefit requires written partner approval and clearly published terms.",
      ],
      [
        "Eligibility comes first",
        "Availability depends on your country, the relevant broker entity and campaign conditions.",
      ],
      [
        "Here to help",
        "Our support team will explain approved conditions when a programme becomes available.",
      ],
    ],
  },
  {
    slug: "competitions-rewards",
    title: "Competitions & Rewards",
    description:
      "Community events, shared challenges and opportunities to connect.",
    icon: "trophy",
    intro: "More ways to be part of the community.",
    items: [
      [
        "Active competitions",
        "There are no approved competitions open for entry.",
      ],
      [
        "Upcoming events",
        "New events will appear here with dates, eligibility and complete rules.",
      ],
    ],
  },
  {
    slug: "market-analysis",
    title: "Market Analysis",
    description:
      "A wider perspective on the markets, with timely insights and ideas.",
    icon: "chart",
    intro: "Stay informed. See the bigger picture.",
    items: [
      [
        "Technical & fundamental analysis",
        "Explore price structure, economic developments and the context behind market moves.",
      ],
      [
        "Economic calendar",
        "Understand upcoming economic releases and why they may matter.",
      ],
      [
        "Market outlooks & ideas",
        "Educational perspectives to help you develop your own thinking. No personalised investment advice.",
      ],
    ],
  },
  {
    slug: "community-of-traders",
    title: "Community of Traders",
    description: "A supportive space to learn, share ideas and grow together.",
    icon: "users",
    intro: "Different perspectives. A shared passion.",
    items: [
      [
        "Market discussions",
        "Exchange perspectives and discuss the stories shaping the markets.",
      ],
      [
        "Resources & events",
        "Discover educational resources and community conversations.",
      ],
      [
        "Dedicated support",
        "Find the right community channel for questions and assistance.",
      ],
    ],
  },
  {
    slug: "trading-utilities",
    title: "Trading Utilities",
    description: "Useful tools and resources to support your everyday trading.",
    icon: "layers",
    intro: "Bring a little more clarity to your routine.",
    items: [
      ["Indicators", "Tools for exploring technical market conditions."],
      [
        "Risk management & calculators",
        "Resources for understanding position sizing and exposure.",
      ],
      [
        "Platform tools & calendars",
        "Practical resources to support planning and organisation.",
      ],
    ],
  },
] as const;
export const nav = [
  ["/", "Home"],
  ["/what-we-do", "What We Do"],
  ["/partners", "Partners"],
  ["/newsletter", "Newsletter"],
  ["/about", "About"],
] as const;
export const legal = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      [
        "Who we are",
        "de Fønde is an independent affiliate and community hub. The legal operator, address, jurisdiction and privacy contact must be supplied before launch.",
      ],
      [
        "Newsletter data",
        "We process your email address, subscription status and consent records to provide the editorial newsletter you request. Subscription requires double opt-in. We do not collect trading credentials or financial account information.",
      ],
      [
        "Your choices",
        "You can unsubscribe through the secure link included in our emails. Unsubscribed addresses are suppressed from future mail. Request access, correction or deletion through the operator contact once published.",
      ],
      [
        "Providers and retention",
        "Supabase stores subscription records and Resend delivers transactional emails. Provider agreements, international transfer safeguards, lawful basis and a documented retention schedule require operator review.",
      ],
      [
        "Optional measurement",
        "Referral measurement is off by default. If you consent, we record only a partner identifier, country code and date. No raw IP address or fingerprint is stored.",
      ],
    ],
  },
  terms: {
    title: "Terms & Conditions",
    sections: [
      [
        "Independent information",
        "de Fønde provides community and educational content. We are not a broker, asset manager or regulated investment adviser. We do not execute trades or accept deposits.",
      ],
      [
        "Use of content",
        "Information is general and may become outdated. It is not personalised advice or a recommendation to trade. You are responsible for your own decisions.",
      ],
      [
        "Third parties",
        "Broker services are provided under the broker’s own terms and country restrictions. Any approved campaign has separate eligibility, dates and rules.",
      ],
      [
        "Operator details",
        "Legal entity, governing law, dispute process and contact details remain pending legal review.",
      ],
    ],
  },
  "affiliate-disclosure": {
    title: "Affiliate Disclosure",
    sections: [
      [
        "Our relationship",
        "de Fønde is an independent affiliate and community hub. We may earn a commission from approved partner referrals at no extra cost to you.",
      ],
      [
        "Your decision",
        "A referral relationship does not guarantee suitability, returns or eligibility. Review the broker’s terms and risks independently.",
      ],
      [
        "Promotions",
        "Registration cashback is not offered. Other benefits and competitions remain unavailable unless written approvals, permitted countries and current terms are published.",
      ],
    ],
  },
  "risk-disclosure": {
    title: "Risk Disclosure",
    sections: [
      [
        "Capital is at risk",
        "CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage. You should consider whether you understand how CFDs work and whether you can afford the risk of losing your money.",
      ],
      [
        "No guarantees",
        "Trading can result in losses. Past performance is not a reliable indicator of future results. Educational market commentary is not personalised investment advice.",
      ],
      [
        "Jurisdiction warnings",
        "Broker invitations remain disabled until the applicable approved warning, current retail-loss percentage where required, effective date and review date are configured.",
      ],
    ],
  },
};
export type LegalKey = keyof typeof legal;
