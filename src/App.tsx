import { useState, useEffect, type FormEvent, useContext } from "react";
import type { Issue, IssueFilter as FilterType } from "./types/issue";
import IssueCard from "./components/IssueCard";
import IssueFilter from "./components/IssueFilter";
import IssueForm from "./components/IssueForm";
import { getIssues, createIssue, resolveIssueById } from "./api/issues";
import { useOnlineStatus } from "./hooks/useOnlineStatus";
import ThemeDemo from "./components/ThemeDemo";
import { useNavigate } from "react-router";
import CounterDemo from "./components/CounterDemo";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { UserContext } from "./session";

function App() {
  const [filter, setFilter] = useState<FilterType>("all");
  const [newTitle, setNewTitle] = useState<string>("");

  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useContext(UserContext);

  const isssuesKey = ["issues", user?.id];

  const {
    data: issues = [],
    isPending: loading,
    error,
  } = useQuery({
    queryKey: isssuesKey,
    queryFn: getIssues,
    enabled: !!user,
    staleTime: 30_000,
    retry: false,
  });

  async function updateIssuesCache(issue: Issue) {
    queryClient.setQueryData(["issue", user?.id, issue.id], issue);

    await queryClient.invalidateQueries({
      queryKey: isssuesKey,
    });
  }

  const openCount = issues.filter((issue) => issue.status === "open").length;
  useEffect(() => {
    document.title = `Issue tracker (${openCount} open)`;
  }, [openCount]);

  // if issue = 'all' then include every issue
  // else include only the issuee whose status matches the selected filter
  const filteredIssues = issues.filter(
    (issue) => filter === "all" || issue.status === filter,
  );

  const createMutation = useMutation({
    mutationFn: createIssue,
    onSuccess: updateIssuesCache,
  });

  const resolveMutation = useMutation({
    mutationFn: resolveIssueById,
    onSuccess: updateIssuesCache,
  });

  function resolveIssue(id: number) {
    if (resolveMutation.isPending) return;

    resolveMutation.mutate(id);
  }

  function handleAddIssue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = newTitle.trim();

    if (!title || createMutation.isPending) return;

    createMutation.mutate(title, {
      onSuccess: (newIssue) => {
        setNewTitle("");
        setFilter("all");
        navigate(`/issues/${newIssue.id}`);
      },
    });
  }
  return (
    <main>
      <h1>Issue Tracker</h1>
      <ThemeDemo />
      <CounterDemo />
      <p>{isOnline ? "✅ Online" : "❌ Disconnected"}</p>
      <div>
        <IssueFilter filter={filter} onFilterChange={setFilter} />
      </div>

      {loading && <p>Loading issues...</p>}
      {error && <p role="alert">{error.message}</p>}
      {!loading && !error && filteredIssues.length === 0 && (
        <p>No issues found.</p>
      )}

      {!loading &&
        !error &&
        filteredIssues.map((issue) => (
          <IssueCard
            key={issue.id}
            issue={issue}
            onResolve={resolveIssue}
            resolvingId={
              resolveMutation.isPending ? resolveMutation.variables : null
            }
          />
        ))}

      {resolveMutation.isError && (
        <p role="alert">Could not resolve issue. Please try again.</p>
      )}

      <IssueForm
        title={newTitle}
        onTitleChange={setNewTitle}
        onSubmit={handleAddIssue}
        saving={createMutation.isPending}
        error={
          createMutation.isError
            ? "Could not create issue. Please try again."
            : ""
        }
      />
    </main>
  );
}

export default App;
