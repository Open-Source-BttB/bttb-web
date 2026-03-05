export interface Feature {
  id: number;
  title: string;
  description: string;
  icon: {
    name: string;
    svgPath: string;
    color: string;
  };
  theme: {
    background: string;
    iconBg: string;
    textColor: string;
  };
  image?: {
    url: string;
    alt: string;
  };
}

export const features: Feature[] = [
  {
    id: 1,
    title: "Daily Guided Meditations",
    description:
      "Start your day with peaceful guided meditations designed to center your mind and spirit. Our expert instructors lead you through transformative practices that reduce stress and increase mindfulness.",
    icon: {
      name: "sun",
      svgPath:
        "M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z",
      color: "text-blue-600",
    },
    theme: {
      background: "bg-gradient-to-br from-blue-50 to-indigo-100",
      iconBg: "bg-blue-200",
      textColor: "text-blue-600",
    },
  },
  {
    id: 2,
    title: "Personalized Workout Plans",
    description:
      "Receive customized spiritual workout plans based on your goals and experience level. Whether you're a beginner or advanced practitioner, we adapt to your journey.",
    icon: {
      name: "check",
      svgPath:
        "M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
      color: "text-green-600",
    },
    theme: {
      background: "bg-gradient-to-br from-green-50 to-emerald-100",
      iconBg: "bg-green-200",
      textColor: "text-green-600",
    },
  },
  {
    id: 3,
    title: "Community Connection",
    description:
      "Join a supportive community of spiritual seekers. Share experiences, get encouragement, and grow together with like-minded individuals on their personal transformation journey.",
    icon: {
      name: "users",
      svgPath:
        "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
      color: "text-purple-600",
    },
    theme: {
      background: "bg-gradient-to-br from-purple-50 to-pink-100",
      iconBg: "bg-purple-200",
      textColor: "text-purple-600",
    },
  },
  {
    id: 4,
    title: "Progress Tracking",
    description:
      "Monitor your spiritual growth with detailed progress tracking. Visualize your journey, celebrate milestones, and stay motivated with insights into your practice patterns.",
    icon: {
      name: "chart",
      svgPath:
        "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
      color: "text-orange-600",
    },
    theme: {
      background: "bg-gradient-to-br from-orange-50 to-amber-100",
      iconBg: "bg-orange-200",
      textColor: "text-orange-600",
    },
  },
  {
    id: 5,
    title: "Expert Instruction",
    description:
      "Learn from world-renowned spiritual teachers and wellness experts. Access premium content including video courses, audio sessions, and written guides from trusted practitioners.",
    icon: {
      name: "book",
      svgPath:
        "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
      color: "text-teal-600",
    },
    theme: {
      background: "bg-gradient-to-br from-teal-50 to-cyan-100",
      iconBg: "bg-teal-200",
      textColor: "text-teal-600",
    },
  },
];

// Email magic link content
export interface EmailContent {
  id: number;
  title: string;
  description: string;
  icon: {
    name: string;
    svgPath: string;
    color: string;
  };
  theme: {
    background: string;
    iconBg: string;
    textColor: string;
  };
}

export const emailMagicLinkContent: EmailContent = {
  id: 1,
  title: "Magic Link Sent!",
  description: "We've sent a sign-in link to",
  icon: {
    name: "check",
    svgPath: "M5 13l4 4L19 7",
    color: "text-green-600",
  },
  theme: {
    background: "bg-white border-2 border-green-200",
    iconBg: "bg-green-100",
    textColor: "text-green-600",
  },
};

// Hero section content
export interface HeroContent {
  id: number;
  title: string;
  description: string;
}

export const heroContent: HeroContent = {
  id: 1,
  title: "Transform Your Spiritual Journey",
  description:
    "Daily spiritual workouts designed to strengthen your mind, body, and spirit. Join thousands who have found peace and purpose through guided practice.",
};

// Authentication content (overridden by site.auth when set in config/sites)
export interface AuthContent {
  id: number;
  title: string;
  description: string;
  ctaTitle: string;
  signInText: string;
  signUpText: string;
}

const defaultAuthenticated: AuthContent = {
  id: 1,
  title: "Ready for Your Daily Workout?",
  description: "Continue your spiritual journey with today's guided session.",
  ctaTitle: "Start Daily Workout",
  signInText: "Sign In",
  signUpText: "Create Account",
};

const defaultNonAuthenticated: AuthContent = {
  id: 2,
  title: "Join Our Spiritual Community",
  description:
    "Enter your email to receive a magic sign-in link and access personalized workouts, track your progress, and connect with like-minded individuals on their spiritual journey.",
  ctaTitle: "Send Magic Link",
  signInText: "Sign In",
  signUpText: "Create Account",
};

function getAuthContent(): { authenticated: AuthContent; nonAuthenticated: AuthContent } {
  try {
    const { site } = require('@/config/sites')
    if (site?.auth) {
      return {
        authenticated: {
          ...defaultAuthenticated,
          title: site.auth.authenticatedTitle,
          description: site.auth.authenticatedDescription,
          ctaTitle: site.auth.authenticatedCtaTitle,
        },
        nonAuthenticated: {
          ...defaultNonAuthenticated,
          title: site.auth.nonAuthenticatedTitle,
          description: site.auth.nonAuthenticatedDescription,
          ctaTitle: site.auth.nonAuthenticatedCtaTitle,
        },
      }
    }
  } catch {
    // ignore when config not available
  }
  return {
    authenticated: defaultAuthenticated,
    nonAuthenticated: defaultNonAuthenticated,
  }
}

const authContent = getAuthContent()
export const authenticatedContent: AuthContent = authContent.authenticated;
export const nonAuthenticatedContent: AuthContent = authContent.nonAuthenticated;
