
// useAddMember.ts
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { api } from "../axios/ax";
import { showError, showSuccess } from "./resolve-settlement" // adjust path
import type { GroupWithMembers } from "../types/group";
import type { GroupMember } from "../types/group";
const schema = z.object({
  email: z.email(),
});

type FormValues = z.infer<typeof schema>;

type FoundUser = { _id: string; name: string; email: string  , image:string};

export default function useAddMember(groupId: string) {
  const qc = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const findUser = useMutation({
    mutationFn: async ({ email }: FormValues) => {
      const { data } = await api.get<FoundUser >("/find-user", {
        params:{email}
      });
      return data
    },
    onError: showError,
  });

  const addMember = useMutation({
    mutationFn: async (userId: string) => {
      const { data } = await api.post<{message:string , member:GroupMember}>(
        "/add-member",
        { userId },
        { params: { groupId } },
      );
      return data;
    },
    onSuccess: (data) => {
      showSuccess(data.message ?? "Member Added");
      qc.setQueryData<GroupWithMembers[]>(["current-user", "groups"], (old) =>
        old?.map((group) =>
          group.group._id === groupId
            ? { ...group, members: [...group.members, data.member] }
            : group,
        ),
      );
      form.reset();
      findUser.reset();
    },
    onError: showError,
    onSettled: () => qc.invalidateQueries({ queryKey: ["groups" , groupId , "balance"] }),
  });

  return {
    form,
    // clear the old result when the email changes
    emailField: form.register("email", { onChange: () => findUser.reset() }),
    search: form.handleSubmit((values) => findUser.mutate(values)),
    foundUser: findUser.data,
    isSearching: findUser.isPending,
    add: () => findUser.data && addMember.mutate(findUser.data._id),
    isAdding: addMember.isPending,
  };
}