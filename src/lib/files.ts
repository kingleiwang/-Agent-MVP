import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getNotesRoot } from "./config";

export type TreeNode = {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: TreeNode[];
};

export function ensureNotesRoot() {
  const root = getNotesRoot();
  fs.mkdirSync(root, { recursive: true });
  return root;
}

export function normalizeNotePath(input: string) {
  const clean = (input || "").replaceAll("\\", "/").replace(/^\/+/, "");
  if (!clean || clean.includes("\0")) {
    throw new Error("Invalid note path.");
  }
  if (!clean.endsWith(".md")) {
    throw new Error("Only Markdown (.md) files are supported.");
  }
  return clean;
}

export function resolveNotePath(input: string) {
  const root = ensureNotesRoot();
  const relativePath = normalizeNotePath(input);
  const absolutePath = path.resolve(root, relativePath);
  const relativeFromRoot = path.relative(root, absolutePath);
  if (relativeFromRoot.startsWith("..") || path.isAbsolute(relativeFromRoot)) {
    throw new Error("Note path escapes NOTES_ROOT.");
  }
  return { root, relativePath, absolutePath };
}

export function sha256(content: string) {
  return crypto.createHash("sha256").update(content).digest("hex");
}

export function readNote(input: string) {
  const { relativePath, absolutePath } = resolveNotePath(input);
  if (!fs.existsSync(absolutePath)) {
    throw new Error("Note not found.");
  }
  const stat = fs.statSync(absolutePath);
  if (!stat.isFile()) {
    throw new Error("Path is not a file.");
  }
  const content = fs.readFileSync(absolutePath, "utf8");
  return {
    path: relativePath,
    content,
    hash: sha256(content),
    mtime: stat.mtimeMs,
    size: stat.size,
    title: getTitle(relativePath, content)
  };
}

export function writeNote(input: string, content: string) {
  const { relativePath, absolutePath } = resolveNotePath(input);
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
  fs.writeFileSync(absolutePath, content, "utf8");
  return readNote(relativePath);
}

export function deleteNote(input: string) {
  const { relativePath, absolutePath } = resolveNotePath(input);
  if (fs.existsSync(absolutePath)) {
    fs.unlinkSync(absolutePath);
  }
  return relativePath;
}

export function listMarkdownFiles(root = ensureNotesRoot()) {
  const files: string[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const absolute = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(absolute);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        files.push(path.relative(root, absolute).replaceAll("\\", "/"));
      }
    }
  }
  walk(root);
  return files.sort((a, b) => a.localeCompare(b));
}

export function buildTree(root = ensureNotesRoot()): TreeNode[] {
  function walk(dir: string, rel = ""): TreeNode[] {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() || entry.name.endsWith(".md"))
      .map((entry) => {
        const nextRel = [rel, entry.name].filter(Boolean).join("/").replaceAll("\\", "/");
        const absolute = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          return { name: entry.name, path: nextRel, type: "directory", children: walk(absolute, nextRel) };
        }
        return { name: entry.name, path: nextRel, type: "file" };
      })
      .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "directory" ? -1 : 1));
  }
  return walk(root);
}

export function getTitle(relativePath: string, content: string) {
  const heading = content.split(/\r?\n/).find((line) => /^#\s+/.test(line));
  return heading?.replace(/^#\s+/, "").trim() || path.basename(relativePath, ".md");
}
