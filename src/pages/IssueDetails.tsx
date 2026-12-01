import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getIssueById } from "../api/issues";
import type { Issue } from "../types/issue";

function IssueDetails(){
    const { id } = useParams();

    const [issue, setIssue] = useState<Issue | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
            let ignore = false;

            async function loadIssue(){
                try{
                    const issueId = Number(id);
                    
                    if(!id || !Number.isInteger(issueId) || issueId<=0){
                        throw new Error("Invalid issue ID");
                    }

                    const data = await getIssueById(issueId);

                    if(!ignore) setIssue(data);
                }catch{
                    if(!ignore){
                        setError("Could not load issue");
                    }
                }finally{
                    if(!ignore) setLoading(false);
                }
            }


            loadIssue();

            return () => {
                ignore = true;
            }
    }, [id]);

    return (
        <main>
            <Link to = "/">Back to Issues</Link>

            {loading && <p>Loading issue...</p>}
            {error && <p role = "alert">{error}</p>}

            {!loading && !error &&issue &&(
                <div>
                    <h1>{issue.title}</h1>
                    <p>ID: {issue.id}</p>
                    <p>Status: {issue.status}</p>
                </div>
            )}
        </main>
    )
}

export default IssueDetails;