import {Link, Navigate, useLocation, useNavigate} from "react-router-dom";
import '../style/navbar.css';
import {useEffect, useState} from "react";
import Cookies from "universal-cookie";

function NavBar() {
    const [login,setLogin] =useState(localStorage.getItem("userdata"));
    const navigate = useNavigate();
    const location= useLocation();
    const cookies = new Cookies();
    console.log("location",location?.pathname)
    useEffect(() => {
        setLogin(localStorage.getItem("userdata"));
    }, []);
    useEffect(() => {
        const handleStorage = () => {
          setLogin(localStorage.getItem("userdata"));
        }
        window.addEventListener('storage', handleStorage);
        return () => {
          window.removeEventListener('storage', handleStorage);
        }
    }, []);
    const handleLogout = () => {
        localStorage.removeItem("userdata");
        cookies.remove('token')
        setLogin(null);
        setTimeout(()=>{
            navigate('/signin');
            },0);

    }
    return(
        <nav className={'navbar'}>
            <div className={'logo'}>To Do App</div>
            <ul className={'nav-links'}>
                {login && <>
                        <li><Link to={"/"}>List</Link></li>
                        <li><Link to={"/add-list"}>Add List</Link></li>
                        <li><Link onClick={handleLogout}>Logout</Link></li>
                    </>}
                {!login && <>
                { location?.pathname === '/signup' ?
                        <li><Link to={"/signin"}>Login</Link></li> :
                        <li><Link to={"/signup"}>Sign Up</Link></li>
                }
                    </>}
            </ul>
        </nav>
    )
}
export default NavBar;