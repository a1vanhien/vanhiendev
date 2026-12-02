import { AdminPageHeader } from "@/components/admin/admin-ui";
import { MessageList } from "@/components/admin/message-list";
import { getAdminMessages } from "@/lib/queries/admin";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";

/** The contact-message inbox. */
export default async function AdminMessagesPage() {
  const [messages, dict] = await Promise.all([getAdminMessages(), getAdminDictionary()]);

  return (
    <>
      <AdminPageHeader
        title={dict.messages.title}
        description={dict.messages.description.replace("{count}", String(messages.length))}
      />

      <MessageList messages={messages} />
    </>
  );
}
