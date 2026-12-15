// Prompt Library and Skill Library manager (P:components/LibraryManager.tsx): pure rules and texts.
import type { UiMessage } from "../../../shared/i18n/messages";

export type LibraryKind = "prompts" | "skills";

export interface LibraryItem {
  id: string;
  customer_id: string | null;
  name: string;
  description: string;
  tags: string[];
  status: "draft" | "published";
  content?: string;
  updated_at: string;
  current_version_number: number;
  source_url?: string | null;
  license?: string | null;
  author?: string | null;
}

export interface PromptVersion { id: string; version_number: number; content: string; created_at: string }
export interface Customer { id: string; name: string }
export interface LibraryMeta { name: string; description: string; tags: string[]; status: LibraryItem["status"] }

export interface LibraryCopy {
  title: UiMessage; subtitle: UiMessage; add: UiMessage; addTitle: UiMessage; editTitle: UiMessage;
  content: UiMessage; hint: UiMessage; empty: UiMessage; search: UiMessage; placeholder: string;
  deleteTitle: UiMessage; deleteMsg: UiMessage; publishMsg: UiMessage;
}

export const COPY: Record<LibraryKind, LibraryCopy> = {
  prompts: {
    title: "Prompt Library",
    subtitle: "Create prompts here and publish them to the Prompts page in every user dashboard.",
    add: "Add prompt", addTitle: "Add prompt", editTitle: "Edit prompt",
    content: "Prompt content", hint: "Use {{variable}} for values users fill in.",
    empty: "No prompts yet. Add the first one.", search: "Search prompts",
    placeholder: "You are a helpful assistant. Summarize {{text}} in {{language}}.",
    deleteTitle: "Delete prompt?", deleteMsg: "Delete {name}? Users will no longer see it. Version history is kept.",
    publishMsg: "{name} will appear in the Prompts page of the users it is scoped to.",
  },
  skills: {
    title: "Skill Library",
    subtitle: "Store agent skills (SKILL.md style content) and publish them to the Skills page in every user dashboard.",
    add: "Add skill", addTitle: "Add skill", editTitle: "Edit skill",
    content: "Skill content (SKILL.md)", hint: "Markdown, usually starting with a name and description header.",
    empty: "No skills yet. Add the first one.", search: "Search skills",
    placeholder: "---\nname: my-skill\ndescription: When to use this skill\n---\n\n# Instructions\n...",
    deleteTitle: "Delete skill?", deleteMsg: "Delete {name}? Users will no longer see it. Version history is kept.",
    publishMsg: "{name} will appear in the Skills page of the users it is scoped to.",
  },
};

// One page serves /prompt-repository and /skills-repository.
export function libraryKind(pathname: string): LibraryKind {
  return /\/skills-repository\/?$/.test(pathname) ? "skills" : "prompts";
}

// Same match as the source: name, description and tags, case-insensitive; an empty needle keeps everything.
export function filterItems<T extends Pick<LibraryItem, "name" | "description" | "tags">>(items: readonly T[], needle: string): T[] {
  const q = needle.trim().toLowerCase();
  if (!q) return [...items];
  return items.filter((i) => `${i.name} ${i.description} ${i.tags.join(" ")}`.toLowerCase().includes(q));
}

// The scope sent on create: every admin-panel user is a platform admin, so "platform" means null.
export const createCustomerId = (scope: string): string | null => (scope !== "platform" ? scope : null);
