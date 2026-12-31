import type { Issue } from "../types/issue";
import { Link } from "react-router";

interface IssueCardProps{
    issue: Issue;
    onResolve: (id: number) => void;
    resolvingId: number | null;
}

function IssueCard({issue, onResolve, resolvingId}: IssueCardProps) {
    console.log("IssueCard rendered", issue.id)
    return (
        <div>
            <h3>
                <Link to={`/issues/${issue.id}`}>
                    {issue.title}
                </Link>
            </h3>
            <p>Status: {issue.status}</p>

            {issue.status === "open" ? 
            (
                <button onClick={() => onResolve(issue.id)} disabled = {resolvingId !== null}>
                    {resolvingId === issue.id ? "Resolving..." : "Resolve"}
                </button>
                ): 
                (<span>Resolved ✅</span>)}
        </div>
    )
}

export default IssueCard;