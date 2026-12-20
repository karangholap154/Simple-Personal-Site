import { createElement } from "react";

export const PROFILE = {
  name: "Karan Gholap",
  email: "karangholap@zohomail.in",
  location: "Pune, India",
  timeZone: "Asia/Kolkata",
  githubUsername: "karangholap154",
  buyMeACoffeeUrl: "https://buymeacoffee.com/karangholap",
  social: {
    github: "https://github.com/karangholap154",
    linkedin: "https://linkedin.com/in/karangholap",
    x: "https://x.com/TheKaranGholap",
    instagram: "https://www.instagram.com/thekarangholap",
  },
  handles: {
    github: "@karangholap154",
    linkedin: "in/karangholap",
    x: "@TheKaranGholap",
    instagram: "@thekarangholap",
  },
  otherLinks: [
    { name: "Peerlist", url: "https://peerlist.io/karangholap" },
    { name: "X (Twitter)", url: "https://x.com/TheKaranGholap" },
    { name: "LeetCode", url: "https://leetcode.com/u/karangholap/" },
    { name: "Behance", url: "https://www.behance.net/karangholap" },
    { name: "Product Hunt", url: "https://www.producthunt.com/@karangholap" },
    { name: "Medium", url: "https://medium.com/@karan_gholap" },
    { name: "Hashnode", url: "https://hashnode.com/@karangholap" },
  ],
} as const;

interface XIconProps {
  className?: string;
  size?: number;
}

export const XIcon = ({ className, size = 18 }: XIconProps) =>
  createElement(
    "svg",
    {
      width: className ? undefined : size,
      height: className ? undefined : size,
      viewBox: "0 0 24 24",
      fill: "currentColor",
      className,
      "aria-hidden": true,
    },
    createElement("path", {
      d: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
    }),
  );
