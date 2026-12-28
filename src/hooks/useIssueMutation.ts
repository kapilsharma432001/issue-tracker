import { useContext } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createIssue, resolveIssueById } from "../api/issues";
import { UserContext } from "../session";
import type { Issue } from "../types/issue";

export function useIssueMutations() {
  const queryClient = useQueryClient();
  const user = useContext(UserContext);

  async function updateIssueCache(issue: Issue) {
    queryClient.setQueryData(["issue", user?.id, issue.id], issue);

    await queryClient.invalidateQueries({
      queryKey: ["issues", user?.id],
    });
  }

  const createMutation = useMutation({
    mutationFn: createIssue,
    onSuccess: updateIssueCache,
  });

  const resolveMutation = useMutation({
    mutationFn: resolveIssueById,
    onSuccess: updateIssueCache,
  });

  return { createMutation, resolveMutation };
}
