import { useState, useEffect, useCallback, type FormEvent, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { setFilter, resetFilter } from "./store/preferenceSlice";
import IssueCard from "./components/IssueCard";
import IssueFilter from "./components/IssueFilter";
import IssueForm from "./components/IssueForm";
import { useOnlineStatus } from "./hooks/useOnlineStatus";
import ThemeDemo from "./components/ThemeDemo";
import { useNavigate } from "react-router";
import CounterDemo from "./components/CounterDemo";
import { useIssues } from "./hooks/useIssues";
import { useIssueMutations } from "./hooks/useIssueMutation";
import type { IssueFilter as FilterType } from "./types/issue";

function App() {
  console.log("App rendered !!")
  const [newTitle, setNewTitle] = useState<string>("");

  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const handleFilterChange = useCallback(
    (value: FilterType) => {
      dispatch(setFilter(value));
    },
    [dispatch]
  )

  const filter = useAppSelector(
    state => state.preferences.filter
  )

  const {
    data: issues = [],
    isPending: loading,
    error
  } = useIssues();

  const {
    createMutation, resolveMutation
  } = useIssueMutations();

  const openCount = issues.filter((issue) => issue.status === "open").length;
  useEffect(() => {
    document.title = `Issue tracker (${openCount} open)`;
  }, [openCount]);

  // if issue = 'all' then include every issue
  // else include only the issuee whose status matches the selected filter
  const filteredIssues = useMemo(() => {
    console.log("Filtering Issues");

    return issues.filter(
      issue => filter === "all" || issue.status === filter
    )
  }, [issues, filter])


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
        dispatch(resetFilter());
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
        <IssueFilter filter={filter} onFilterChange={handleFilterChange} />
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
