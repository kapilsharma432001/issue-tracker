import type { ReactNode } from "react";
import { Navigate } from "react-router";

interface ProtectedRouteProps{
    isLoggedIn: boolean;
    children: ReactNode;
}

function ProtectedRoute({isLoggedIn, children}: ProtectedRouteProps){
    if (!isLoggedIn){
        return <Navigate to = "/login" replace/>
    }

    return children
}

export default ProtectedRoute;