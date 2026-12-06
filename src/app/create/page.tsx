import type { Metadata } from "next";
import { Editor } from "./Editor";

export const metadata: Metadata = { title: "Create a box — dabba" };

export default function CreatePage() {
  return <Editor />;
}
