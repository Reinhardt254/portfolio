"use client";

import { useState } from "react";
import axios from "axios";
import { Trash } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { useRouter } from "next/navigation";

interface formButtonProps {
  data: string;
  name?: string;
}

const FormButton: React.FC<formButtonProps> = ({ data, name }) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);
      await axios.delete(`/api/messages/${data}`);
      toast.success("Message deleted");
      setOpen(false);
      router.refresh();
    } catch (error) {
      console.log(error);
      toast.error("Could not delete message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label="Delete message"
        className="min-h-11 min-w-11 text-red-600 hover:text-red-700 hover:bg-red-500/10 cursor-pointer"
      >
        <Trash className="w-4 h-4" aria-hidden="true" />
      </Button>

      <ConfirmDeleteDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this message?"
        description={
          name
            ? `The message from ${name} will be removed permanently.`
            : "This message will be removed permanently."
        }
        loading={loading}
        onConfirm={handleDelete}
      />
    </>
  );
};

export default FormButton;
