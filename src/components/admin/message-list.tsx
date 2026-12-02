"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Mail, MailOpen, Trash2 } from "lucide-react";
import { useAdminDictionary } from "@/components/admin/admin-locale-provider";
import { deleteMessage, setMessageRead, setMessageSpam } from "@/lib/actions/admin";

/**
 * The message list.
 *
 * Read / spam / delete are inline mutations — each one re-checks the admin
 * session server-side before touching the database.
 */
export function MessageList({
  messages,
}: {
  messages: {
    id: string;
    name: string;
    email: string;
    subject: string | null;
    message: string;
    isRead: boolean;
    isSpam: boolean;
    createdAt: Date;
  }[];
}) {
  const dict = useAdminDictionary();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [expanded, setExpanded] = useState<string | null>(null);

  if (messages.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-border bg-surface/50 px-6 py-12 text-center text-sm text-fg-muted">
        {dict.messages.empty}
      </div>
    );
  }

  function run(action: () => Promise<{ ok: boolean }>) {
    startTransition(async () => {
      const result = await action();
      if (result.ok) router.refresh();
    });
  }

  return (
    <ul className="flex flex-col gap-2">
      {messages.map((message) => {
        const isExpanded = expanded === message.id;

        return (
          <li
            key={message.id}
            className="rounded-card border border-border bg-surface px-4 py-3 transition-colors hover:bg-surface-raised"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => setExpanded(isExpanded ? null : message.id)}
                aria-expanded={isExpanded}
                className="flex min-w-0 flex-1 flex-col gap-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">{message.name}</span>
                  <span className="text-xs text-fg-subtle">{message.email}</span>
                  {!message.isRead ? (
                    <span
                      className="size-1.5 rounded-full bg-accent"
                      aria-label={dict.messages.unreadLabel}
                    />
                  ) : null}
                  {message.isSpam ? (
                    <span className="rounded-pill border border-warning/30 bg-warning/10 px-2 py-0.5 text-xs text-warning">
                      {dict.common.spam}
                    </span>
                  ) : null}
                </span>

                {message.subject ? (
                  <span className="text-xs text-fg-muted">{message.subject}</span>
                ) : null}

                <span
                  className={
                    isExpanded ? "text-sm text-fg-muted" : "line-clamp-1 text-sm text-fg-muted"
                  }
                >
                  {message.message}
                </span>
              </button>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => run(() => setMessageRead(message.id, !message.isRead))}
                  disabled={isPending}
                  aria-label={
                    message.isRead ? dict.messages.markAsUnread : dict.messages.markAsRead
                  }
                  title={message.isRead ? dict.messages.markAsUnread : dict.messages.markAsRead}
                  className="inline-flex size-8 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-raised hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
                >
                  {message.isRead ? (
                    <MailOpen className="size-4" aria-hidden="true" />
                  ) : (
                    <Mail className="size-4" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => run(() => setMessageSpam(message.id, !message.isSpam))}
                  disabled={isPending}
                  aria-label={message.isSpam ? dict.messages.notSpam : dict.messages.markAsSpam}
                  title={message.isSpam ? dict.messages.notSpam : dict.messages.markAsSpam}
                  className="inline-flex size-8 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-raised hover:text-warning focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
                >
                  <span className="text-xs font-semibold">SPAM</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!window.confirm(dict.messages.deleteConfirm)) return;
                    run(() => deleteMessage(message.id));
                  }}
                  disabled={isPending}
                  aria-label={dict.messages.deleteMessage}
                  title={dict.messages.deleteMessage}
                  className="inline-flex size-8 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-raised hover:text-danger focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
                >
                  {isPending ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Trash2 className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
