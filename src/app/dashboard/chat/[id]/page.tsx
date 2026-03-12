export default async function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-bold tracking-tight">Chat</h1>
      <p className="text-muted-foreground">Chat conversation &mdash; {id}</p>
    </div>
  );
}
