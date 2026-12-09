import prismadb from "@/lib/prismadb";
import PageHeader from "@/components/dashboard/PageHeader";
import FormButton from "../components/form";

export default async function MessagesPage() {
  const messages = await prismadb.message.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <PageHeader
        title="Messages"
        description={`${messages.length} contact ${
          messages.length === 1 ? "message" : "messages"
        }`}
      />

      {messages.length === 0 ? (
        <div className="rounded-lg border border-border bg-card px-4 py-12 text-center">
          <p className="text-sm text-muted-foreground">No messages yet.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <ul className="divide-y divide-border">
            {messages.map((message) => (
              <li key={message.id} className="px-4 py-4 sm:px-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {message.name}
                    </p>
                    <a
                      href={`mailto:${message.email}`}
                      className="text-sm text-link hover:underline cursor-pointer"
                    >
                      {message.email}
                    </a>
                    <time
                      dateTime={message.createdAt.toISOString()}
                      className="mt-1 block text-xs text-muted-foreground"
                    >
                      {message.createdAt.toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </div>
                  <FormButton data={message.id} name={message.name} />
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm text-foreground">
                  {message.message}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
