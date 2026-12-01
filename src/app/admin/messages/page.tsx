import { AdminPageHeader } from "@/components/admin/admin-ui";
import { MessageList } from "@/components/admin/message-list";
import { getAdminMessages } from "@/lib/queries/admin";

/** The contact-message inbox. */
export default async function AdminMessagesPage() {
  const messages = await getAdminMessages();

  return (
    <>
      <AdminPageHeader
        title="Messages"
        description={`${messages.length} message${messages.length === 1 ? "" : "s"} from the contact form.`}
      />

      <MessageList messages={messages} />
    </>
  );
}
