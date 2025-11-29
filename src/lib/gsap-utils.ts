import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

// Utility: Split text into characters
export function splitTextIntoChars(element: HTMLElement) {
  const text = element.textContent || "";
  element.innerHTML = text
    .split("")
    .map((char) => {
      if (char === " ") return `<span class="inline-block">&nbsp;</span>`;
      return `<span class="inline-block">${char}</span>`;
    })
    .join("");
  return element.querySelectorAll("span");
}

// Utility: Split text into words
export function splitTextIntoWords(element: HTMLElement) {
  const text = element.textContent || "";
  element.innerHTML = text
    .split(" ")
    .map((word) => `<span class="inline-block">${word}&nbsp;</span>`)
    .join("");
  return element.querySelectorAll("span");
}
