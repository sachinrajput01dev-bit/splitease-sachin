import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios/ax";
import { toast } from "~/components/ui/toast";

export const GROUP_CATEGORIES = [
  "trip",
  "hostel",
  "flatmates",
  "party",
  "college",
  "general",
] as const;
export const createGroupSchema = z.object({
  name: z.string().trim().min(1, "Give your group a name").max(80),
  description: z.string().trim().max(500),
  category: z.enum(GROUP_CATEGORIES),
  memberIds: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id"))
    .max(50),
});

export type CreateGroupBody = z.infer<typeof createGroupSchema>;

export default function useCreateGroup(onDone?: () => void) {
  const qc = useQueryClient();

  const { setError, ...form } = useForm<CreateGroupBody>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "trip",
      memberIds: [],
    },
  });

  function showError(message: string, type: string) {
    setError("root", { type, message });
    toast.add({ type: "warning", description: message });
  }

  const mutation = useMutation({
    mutationFn: async (body: CreateGroupBody) => {
      const { data } = await api.post("/create-group", body);
      return data; // { group, members }
    },

    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["current-user","groups"], refetchType:"active"});
      // marks stale, but doesn't refetch now; next mount/focus will
    },
    onError: (err) => {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 400)
          return setError("root", {
            type: "validation_failed",
            message: "Validation failed, check the fields and retry",
          });
        if (err.response?.status === 409)
          return showError(
            "Some invited users do not exist",
            "member_not_found",
          );
      }
      showError("Internal Server Error", "internal_error");
    },
  });

  const onSubmit = form.handleSubmit((body) => mutation.mutate(body));

  return { onSubmit, isPending: mutation.isPending, setError, ...form };
}
