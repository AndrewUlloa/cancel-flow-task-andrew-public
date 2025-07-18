import { Metadata } from "next";
import FlowLayout from "@/components/FlowLayout";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Migrate Mate | Subscription Flow",
};

interface FlowLayoutWrapperProps {
  children: ReactNode;
}

/**
 * Layout applied to all pages inside the `(flow)` route group. It injects the
 * consistent FlowLayout chrome and makes it trivial for each step to enable a
 * back button by exporting `export const showBack = true` from the page.
 */
export default function FlowLayoutWrapper({ children }: FlowLayoutWrapperProps) {
  // Next.js automatically merges page exports into props, so we can look for a
  // custom boolean flag `showBack` on the child component. Pages can opt-in by
  // defining `export const showBack = true`.
  // (When "children" is a React element, it holds `type` with the original
  // component where we can inspect custom properties.)

  let showBack = false;
  let title = "";

  // Attempt to get metadata from child (if it was set via `export const metadata`)
  if (Array.isArray(children)) {
    // children is usually just a single element – keep the behaviour simple.
    const [child] = children as any[];
    if (child?.type) {
      showBack = Boolean((child.type as any).showBack);
      title = (child.type as any).flowTitle || title;
    }
  } else if (typeof children === "object" && children !== null && (children as any).type) {
    const childType = (children as any).type as any;
    showBack = Boolean(childType.showBack);
    title = childType.flowTitle || title;
  }

  // Fallback title if page did not supply one
  if (!title) {
    title = "Subscription";
  }

  return (
    <FlowLayout title={title} showBack={showBack}>
      {children}
    </FlowLayout>
  );
}