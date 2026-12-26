export const SITE = {
  name: "Shayon Sanyal",
  url: "https://shayons.github.io",
  title: "Shayon Sanyal | PostgreSQL, Data & AI",
  description:
    "Shayon Sanyal, Principal Solutions Architect and agentic AI tech lead for Databases at AWS, in New York. Agents, retrieval, evals and PostgreSQL, built for production.",
  ogImage: "/og.png",
  jobTitle: "Principal Solutions Architect",
  employer: "AWS",
} as const;

export const NAV = [
  { label: "Work", href: "/#work" },
  { label: "Builds", href: "/#builds" },
  { label: "Writing", href: "/blog/" },
  { label: "Talks", href: "/talks/" },
  { label: "Contact", href: "/#contact" },
] as const;

export const EMAILS = [
  { label: "Work", address: "shayons@amazon.com" },
  { label: "Personal", address: "shayon.sanyal@gmail.com" },
] as const;

export const SOCIALS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/shayonsanyal/" },
  { label: "GitHub", href: "https://github.com/shayons" },
  { label: "X", href: "https://x.com/shayon23" },
] as const;
