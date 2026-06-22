export interface AiIntakeParams {
  topic: string;
  audience: string;
  domain: string;
  riskLevel: "Low" | "Medium" | "High" | "Critical";
  locale: string;
  duration: number; // in minutes
}

export interface GeneratedOutline {
  sections: string[];
}

export interface GeneratedSlide {
  title: string;
  content: string[];
}

export interface GeneratedQuestion {
  questionText: string;
  options: string[];
  correctAnswerIdx: number;
}

export interface AiGenerationResult {
  title: string;
  outline: GeneratedOutline;
  slides: GeneratedSlide[];
  questions: GeneratedQuestion[];
  warnings: string[];
}

export const mockAiTemplates: Record<string, AiGenerationResult> = {
  safety: {
    title: "High-Risk Hazard Recognition & Safe Operating Practices",
    outline: {
      sections: [
        "Introduction to Site Hazards",
        "High-Risk Area Boundaries",
        "Personal Protective Equipment (PPE)",
        "Emergency Escalation Protocols"
      ]
    },
    slides: [
      {
        title: "Understanding Site Hazards",
        content: [
          "Identify electrical grid structures, scaffolding zones, and heavy load areas.",
          "Maintain situational awareness and respect warning indicators.",
          "Report unstable structures immediately to the Site Supervisor."
        ]
      },
      {
        title: "High-Risk Area Boundaries",
        content: [
          "Only certified personnel are allowed past designated high-risk safety lines.",
          "Always verify your site access permit details before entrance.",
          "Use three-point contact when climbing scaffolding or ladder structures."
        ]
      },
      {
        title: "Emergency Escalation",
        content: [
          "In case of incident, initiate the local evacuation alarm.",
          "Report coordinates of the incident to the operations desk.",
          "Do not re-enter the site bounds until formal clearance is declared."
        ]
      }
    ],
    questions: [
      {
        questionText: "What is the first action in an emergency scenario?",
        options: [
          "Report coordinates to the team leader",
          "Initiate the local evacuation alarm",
          "Re-enter the site to recover equipment",
          "Modify local security settings"
        ],
        correctAnswerIdx: 1
      },
      {
        questionText: "Who is authorized to enter high-risk zone boundaries?",
        options: [
          "Any employee on shift",
          "Only certified personnel with active permits",
          "External delivery agents",
          "Support session agents"
        ],
        correctAnswerIdx: 1
      }
    ],
    warnings: [
      "Review local regulatory guidelines for high-risk zones.",
      "Ensure translated versions are reviewed by native language specialists."
    ]
  },
  compliance: {
    title: "Code of Conduct & Information Security Standards",
    outline: {
      sections: [
        "Data Classification Levels",
        "Access Authorization Boundaries",
        "Password Complexity Guidelines",
        "Incident Notification Paths"
      ]
    },
    slides: [
      {
        title: "Data Classification Standards",
        content: [
          "Information is classified as Public, Proprietary, or Restricted.",
          "Restricted records must never be stored on unencrypted external media.",
          "Double-verify recipient addresses before exporting restricted data logs."
        ]
      },
      {
        title: "Access Controls & Passwords",
        content: [
          "Passwords must exceed 12 characters and include complex symbols.",
          "Multi-Factor Authentication (MFA) is mandatory for off-network access.",
          "Never share security credentials with support agents or colleagues."
        ]
      }
    ],
    questions: [
      {
        questionText: "Which data classification level prohibits unencrypted storage?",
        options: [
          "Public",
          "Proprietary",
          "Restricted",
          "Open Source"
        ],
        correctAnswerIdx: 2
      }
    ],
    warnings: [
      "Align data retention policies with national legal frameworks.",
      "Verify MFA rules conform to active security standards."
    ]
  }
};
