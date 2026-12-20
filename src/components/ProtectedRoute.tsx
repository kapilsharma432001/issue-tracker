
import { useContext, type ReactNode } from "react";
import { Navigate } from "react-router";
import { UserContext } from "../session";

interface ProtectedRouteProps{
    children: ReactNode;
}

function ProtectedRoute({children}: ProtectedRouteProps){
    const user = useContext(UserContext);

    if (!user){
        return <Navigate to = "/login" replace/>
    }

    return children
}

export default ProtectedRoute;