import { useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { getIssues } from "../api/issues";
import { UserContext } from "../session";


export function useIssues(){
    const user = useContext(UserContext);

    return useQuery({
        queryKey: ["issues", user?.id],
        queryFn: getIssues,
        enabled: !!user,
        staleTime: 30_000,
        retry: false
    });
}