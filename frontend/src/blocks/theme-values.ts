import type { SlotTheme } from "./types";

export const slotTheme: SlotTheme = {
  AuthForm: {
    error: "text-[15px] text-red-600",
    field: "flex flex-col gap-2",
    form: "flex flex-col gap-5",
    input:
      "h-11 w-full rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-5 text-[15px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-surface)] motion-reduce:transition-none",
    label: "text-[15px] text-[var(--brand-fg-muted)]",
    link: "text-[15px] text-[var(--brand-fg)] underline underline-offset-4 transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:text-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    notice: "text-[15px] text-center text-[var(--brand-fg-muted)]",
    root: "mx-auto w-full max-w-md bg-[var(--brand-surface)] border border-[var(--brand-border)] rounded-[99px] p-9 shadow-sm font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    sso: "flex flex-col gap-3 pt-5 border-t border-[var(--brand-border)]",
    ssoButton:
      "h-11 w-full rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-surface)] px-5 text-[15px] text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-surface)] motion-reduce:transition-none",
    submit:
      "h-11 w-full rounded-[99px] bg-[var(--brand-primary)] px-5 text-[15px] text-[var(--brand-bg)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:bg-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-surface)] motion-reduce:transition-none",
    title:
      "text-[16px] font-medium text-center text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)] mb-5",
  },
  DataForm: {
    actions: "flex items-center justify-end gap-3 pt-5 border-t border-[var(--brand-border)]",
    checkbox:
      "h-4 w-4 rounded-[4px] border border-[var(--brand-border)] bg-[var(--brand-bg)] accent-[var(--brand-primary)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-surface)] motion-reduce:transition-none",
    error: "text-[15px] text-red-600",
    field: "flex flex-col gap-2",
    input:
      "h-11 w-full rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-5 text-[15px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-surface)] motion-reduce:transition-none",
    label: "text-[15px] text-[var(--brand-fg-muted)]",
    notice: "text-[15px] text-[var(--brand-fg-muted)]",
    root: "w-full bg-[var(--brand-surface)] border border-[var(--brand-border)] rounded-[99px] p-9 shadow-sm flex flex-col gap-5 font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    select:
      "h-11 w-full rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-5 text-[15px] text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-surface)] motion-reduce:transition-none",
    submit:
      "h-11 rounded-[99px] bg-[var(--brand-primary)] px-9 text-[15px] text-[var(--brand-bg)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:bg-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-surface)] motion-reduce:transition-none",
    textarea:
      "w-full min-h-[120px] rounded-[8px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-5 py-3 text-[15px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-surface)] motion-reduce:transition-none",
  },
  DataList: {
    action:
      "h-9 rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-surface)] px-5 text-[15px] text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-surface)] motion-reduce:transition-none",
    badge:
      "inline-flex items-center rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-3 py-1 text-[15px] text-[var(--brand-fg)]",
    empty:
      "rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-surface)] p-9 text-center text-[16px] text-[var(--brand-fg-muted)]",
    error:
      "rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-surface)] p-5 text-center text-[15px] text-red-600",
    image: "h-12 w-12 shrink-0 rounded-[50px] object-cover border border-[var(--brand-border)]",
    item: "flex items-center gap-4 rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-surface)] p-5 shadow-sm transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)] motion-reduce:transition-none",
    itemMeta: "ml-auto text-[15px] text-[var(--brand-fg-muted)]",
    itemSubtitle: "text-[15px] text-[var(--brand-fg-muted)]",
    itemTitle: "text-[16px] text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)]",
    list: "flex flex-col gap-3",
    root: "w-full flex flex-col gap-5 font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    search:
      "h-11 w-full rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-surface)] px-5 text-[15px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] shadow-sm transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)] motion-reduce:transition-none",
    skeleton:
      "h-16 w-full rounded-[99px] bg-[var(--brand-hover)] animate-pulse motion-reduce:animate-none",
  },
  DataTable: {
    cell: "px-4 py-3 text-[15px] text-[var(--brand-fg)]",
    empty: "py-9 text-center text-[16px] text-[var(--brand-fg-muted)]",
    error: "py-5 text-center text-[15px] text-red-600",
    filter:
      "h-11 rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-surface)] px-5 text-[15px] text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-surface)] motion-reduce:transition-none",
    head: "border-b border-[var(--brand-border)]",
    headCell:
      "px-4 py-3 text-left text-[15px] font-medium text-[var(--brand-fg-muted)] font-[family-name:var(--brand-font-heading)]",
    pageButton:
      "h-9 min-w-9 rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-surface)] px-4 text-[15px] text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-surface)] motion-reduce:transition-none",
    pagination: "flex items-center justify-end gap-3 pt-5",
    root: "w-full bg-[var(--brand-surface)] rounded-[99px] border border-[var(--brand-border)] p-9 shadow-sm font-[family-name:var(--brand-font-body)] text-[15px] text-[var(--brand-fg)]",
    row: "border-b border-[var(--brand-border)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    search:
      "h-11 flex-1 min-w-[200px] rounded-[99px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-5 text-[15px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.2,0.75,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-surface)] motion-reduce:transition-none",
    skeleton:
      "h-4 w-full rounded-[99px] bg-[var(--brand-hover)] animate-pulse motion-reduce:animate-none",
    table: "w-full border-collapse text-[15px] text-[var(--brand-fg)]",
    toolbar: "flex flex-wrap items-center gap-3 mb-5",
  },
};
