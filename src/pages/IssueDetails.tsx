import { useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { getIssueById } from "../api/issues";
import { UserContext } from "../session";

function IssueDetails() {
  const { id } = useParams();
  const user = useContext(UserContext);

  const issueId = Number(id);

  const validId = Number.isSafeInteger(issueId) && issueId > 0;

  const {
    data: issue,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["issue", user?.id, issueId],
    queryFn: () => getIssueById(issueId),
    enabled: validId && !!user,
    staleTime: 30_000,
    retry: false,
  });

  if (!validId) {
    return <p>Invalid issue id</p>;
  }

  if (isPending) {
    return <p>Loading issue...</p>;
  }

  if (isError) {
    return <p>Could not load issue</p>;
  }

  return (
    <main>
      <Link to="/">Back to Issues</Link>
      <h1>{issue.title}</h1>
      <p>ID: {issue.id}</p>
      <p>Status: {issue.status}</p>
    </main>
  );
}

export default IssueDetails;
