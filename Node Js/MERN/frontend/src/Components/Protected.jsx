import {Navigate} from "react-router-dom";

export default function Protected ({children}) {
    if(!localStorage.getItem('userdata')){
        return <Navigate to="/signin" replace/>
    }
    return children
}