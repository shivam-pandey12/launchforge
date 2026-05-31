import type { Metadata } from "next";
import { NewProjectClient } from "@/components/projects/new-project-client";

export const metadata: Metadata = {
  title: "New Project"
};

export default function NewProjectPage() {
  return <NewProjectClient />;
}
