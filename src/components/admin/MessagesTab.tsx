import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ConfirmDialog from "./ConfirmDialog";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

const MessagesTab = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [messageToDelete, setMessageToDelete] = useState<ContactMessage | null>(null);

  const { data: messages, isLoading } = useQuery<ContactMessage[]>({
    queryKey: ["admin-messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as ContactMessage[];
    },
  });

  const updateMessageStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("contact_messages")
        .update({ status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Message status updated" });
      queryClient.invalidateQueries({ queryKey: ["admin-messages"] });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : String(err);
      toast({
        title: "Failed to update status",
        description: msg,
        variant: "destructive",
      });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("contact_messages")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Message deleted" });
      queryClient.invalidateQueries({ queryKey: ["admin-messages"] });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : String(err);
      toast({
        title: "Failed to delete message",
        description: msg,
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-muted-foreground" /> Submission Inbox
        </h2>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <Skeleton key={n} className="h-28 w-full rounded-lg" />
          ))}
        </div>
      ) : messages?.length === 0 ? (
        <div className="text-center py-12 border border-dashed rounded-lg border-border">
          <p className="text-muted-foreground text-sm">No messages received yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages?.map((msg) => (
            <div
              key={msg.id}
              className="p-4 sm:p-5 bg-secondary/30 border border-border rounded-lg space-y-3 relative group overflow-hidden"
            >
              <div className="flex justify-between items-start flex-col sm:flex-row gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-sm flex items-center flex-wrap gap-1.5 break-words">
                    <span>{msg.name}</span>
                    <span className="text-xs font-normal text-muted-foreground break-all">
                      ({msg.email})
                    </span>
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5 break-words">
                    Subject: <span className="text-foreground font-medium">{msg.subject}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-start shrink-0">
                  <select
                    value={msg.status}
                    onChange={(e) =>
                      updateMessageStatusMutation.mutate({ id: msg.id, status: e.target.value })
                    }
                    aria-label={`Status for message from ${msg.name}`}
                    className="bg-background text-foreground border border-border rounded px-2 py-1 text-xs outline-none"
                  >
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                  </select>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    aria-label={`Delete message from ${msg.name}`}
                    onClick={() => setMessageToDelete(msg)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              <p className="text-sm bg-background/40 p-3 rounded text-foreground/90 whitespace-pre-wrap leading-relaxed break-words">
                {msg.message}
              </p>
              <div className="text-[10px] text-muted-foreground flex justify-between flex-wrap gap-1">
                <span>Submitted: {new Date(msg.created_at).toLocaleString()}</span>
                <span className="capitalize font-semibold text-primary/80">
                  Status: {msg.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!messageToDelete}
        onOpenChange={(open) => {
          if (!open) setMessageToDelete(null);
        }}
        title="Delete message?"
        description={
          messageToDelete
            ? `This will permanently delete the message from ${messageToDelete.name}.`
            : "This action cannot be undone."
        }
        isConfirming={deleteMessageMutation.isPending}
        onConfirm={async () => {
          if (messageToDelete) {
            await deleteMessageMutation.mutateAsync(messageToDelete.id);
          }
        }}
      />
    </div>
  );
};

export default MessagesTab;
